'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useClientValue } from './use-client-value';

interface RecognitionResultEvent {
  readonly resultIndex: number;
  readonly results: ArrayLike<{ readonly isFinal: boolean; readonly 0: { readonly transcript: string } }>;
}

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}

type RecognitionConstructor = new () => Recognition;

function recognitionConstructor(): RecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const scope = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

function createRecognition(
  Constructor: RecognitionConstructor,
  lang: string,
  onText: (text: string) => void,
  onStop: () => void,
): Recognition {
  const instance = new Constructor();
  instance.lang = lang;
  instance.continuous = true;
  instance.interimResults = false;
  instance.onresult = (event) => {
    for (let index = event.resultIndex; index < event.results.length; index++) {
      const result = event.results[index];
      if (result?.isFinal) {
        onText(result[0].transcript.trim());
      }
    }
  };
  instance.onend = onStop;
  instance.onerror = onStop;
  return instance;
}

/**
 * Browser speech-to-text (Web Speech API) for the voice modality. Defaults to Indian English,
 * which also transcribes Hinglish; the transcript is sent to Gemini as a separate field.
 */
export function useDictation(onFinal: (text: string) => void, lang = 'en-IN') {
  const supported = useClientValue(() => recognitionConstructor() !== null, false);
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);
  const callback = useRef(onFinal);

  useEffect(() => {
    callback.current = onFinal;
  }, [onFinal]);

  useEffect(
    () => () => {
      recognition.current?.stop();
    },
    [],
  );

  const toggle = useCallback(() => {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const Constructor = recognitionConstructor();
    if (!Constructor) {
      return;
    }
    const instance = createRecognition(
      Constructor,
      lang,
      (text) => {
        callback.current(text);
      },
      () => {
        setListening(false);
      },
    );
    recognition.current = instance;
    instance.start();
    setListening(true);
  }, [lang, listening]);

  return { supported, listening, toggle };
}
