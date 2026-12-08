'use client';

import { useState, type ChangeEvent, type SyntheticEvent } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { ImageInputError, prepareImage } from '../lib/image';
import type { CivicReport } from '../lib/types';
import { useDictation } from '../lib/use-dictation';

interface Coordinates {
  readonly latitude: number;
  readonly longitude: number;
}

interface PhotoAttachment {
  readonly name: string;
  readonly dataUrl: string;
}

type Busy = 'idle' | 'locating' | 'image' | 'submitting';

function locate(): Promise<Coordinates | null> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: Number(position.coords.latitude.toFixed(4)),
          longitude: Number(position.coords.longitude.toFixed(4)),
        });
      },
      () => {
        resolve(null);
      },
      { timeout: 8000, maximumAge: 60000 },
    );
  });
}

function useReportFields() {
  const [text, setText] = useState('');
  const [transcript, setTranscript] = useState('');
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [image, setImage] = useState<PhotoAttachment | null>(null);
  const dictation = useDictation((spoken) => {
    setTranscript((current) => `${current} ${spoken}`.trim());
  });

  const reset = () => {
    setText('');
    setTranscript('');
    setLocation('');
    setCoordinates(null);
    setImage(null);
  };

  return {
    text,
    setText,
    transcript,
    setTranscript,
    location,
    setLocation,
    coordinates,
    setCoordinates,
    image,
    setImage,
    dictation,
    reset,
  };
}

type ReportFields = ReturnType<typeof useReportFields>;

function useAttachments(fields: ReportFields, setBusy: (busy: Busy) => void, setError: (error: string) => void) {
  const fetchLocation = async () => {
    setBusy('locating');
    const point = await locate();
    setBusy('idle');
    if (point) {
      fields.setCoordinates(point);
      fields.setLocation((current) => current || `${String(point.latitude)}, ${String(point.longitude)}`);
    } else {
      setError('Location permission was denied. Please type a landmark instead.');
    }
  };

  const onImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    setBusy('image');
    setError('');
    try {
      fields.setImage({ name: file.name, dataUrl: await prepareImage(file) });
    } catch (caught) {
      setError(caught instanceof ImageInputError ? caught.message : 'This photo could not be processed.');
    } finally {
      setBusy('idle');
    }
  };

  return { fetchLocation, onImage };
}

function isEmpty({ text, transcript, image }: ReportFields): boolean {
  return !text.trim() && !transcript.trim() && !image;
}

/** The report form's fields, busy state and error, with the location, photo and submit handlers. */
export function useReportSubmission(onSubmitted: (report: CivicReport) => void) {
  const fields = useReportFields();
  const [busy, setBusy] = useState<Busy>('idle');
  const [error, setError] = useState('');
  const { fetchLocation, onImage } = useAttachments(fields, setBusy, setError);

  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isEmpty(fields)) {
      setError('Please enter a description, use voice input or upload a photo.');
      return;
    }
    setBusy('submitting');
    setError('');
    try {
      const { text, transcript, location, coordinates, image } = fields;
      const { report } = await apiFetch<{ report: CivicReport }>('/api/reports', 'POST', {
        text,
        voiceTranscript: transcript,
        location,
        coordinates,
        imageDataUrl: image?.dataUrl ?? null,
      });
      fields.reset();
      onSubmitted(report);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy('idle');
    }
  };

  return { ...fields, busy, error, fetchLocation, onImage, submit };
}

/** Everything the report form's markup reads from `useReportSubmission`. */
export type ReportSubmission = ReturnType<typeof useReportSubmission>;
