import { z } from 'zod';
import type { ContextVerifierPort, VerificationContext } from '@/application/ports/context-verifier';
import type { EvidenceRecord, GeoPoint, IssueCategory } from '@/domain/models/triage';

const WEATHER_CATEGORIES: ReadonlySet<IssueCategory> = new Set<IssueCategory>([
  'FLOOD_WEATHER',
  'ELECTRICAL_HAZARD',
  'STREETLIGHT_POWER',
]);
const HEAVY_RAIN_MM = 10;
/** WMO weather codes for drizzle, rain, showers and thunderstorms. */
const WET_CODES = new Set([51, 53, 55, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]);

const GeocodeSchema = z.object({
  results: z.array(z.object({ latitude: z.number(), longitude: z.number(), name: z.string() })).optional(),
});

const ForecastSchema = z.object({
  current: z.object({ weather_code: z.number(), precipitation: z.number() }),
  daily: z.object({ precipitation_sum: z.array(z.number().nullable()) }),
});

type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

/** Corroborates flood / storm reports against live Open-Meteo observations (no API key needed). */
export class OpenMeteoWeatherVerifier implements ContextVerifierPort {
  constructor(
    private readonly timeoutMs: number,
    private readonly fetchImpl: FetchLike = fetch,
  ) {}

  private async getJson(url: string, signal?: AbortSignal): Promise<unknown> {
    const timeout = AbortSignal.timeout(this.timeoutMs);
    const response = await this.fetchImpl(url, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Open-Meteo responded ${String(response.status)}`);
    }
    return response.json();
  }

  private async resolvePoint(context: VerificationContext, signal?: AbortSignal): Promise<GeoPoint | null> {
    if (context.coordinates) {
      return context.coordinates;
    }
    if (context.location.city.length === 0) {
      return null;
    }
    const query = new URLSearchParams({ name: context.location.city, count: '1', countryCode: 'IN' });
    const data = GeocodeSchema.parse(
      await this.getJson(`https://geocoding-api.open-meteo.com/v1/search?${query.toString()}`, signal),
    );
    const first = data.results?.[0];
    return first ? { latitude: first.latitude, longitude: first.longitude } : null;
  }

  async verify(context: VerificationContext, signal?: AbortSignal): Promise<readonly EvidenceRecord[]> {
    if (!WEATHER_CATEGORIES.has(context.category)) {
      return [];
    }
    const point = await this.resolvePoint(context, signal);
    if (!point) {
      return [];
    }
    const query = new URLSearchParams({
      latitude: point.latitude.toFixed(4),
      longitude: point.longitude.toFixed(4),
      current: 'precipitation,weather_code',
      daily: 'precipitation_sum',
      past_days: '1',
      forecast_days: '1',
      timezone: 'auto',
    });
    const data = ForecastSchema.parse(
      await this.getJson(`https://api.open-meteo.com/v1/forecast?${query.toString()}`, signal),
    );
    return [toEvidence(data)];
  }
}

export function toEvidence(data: z.infer<typeof ForecastSchema>): EvidenceRecord {
  const rainfall = data.daily.precipitation_sum.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  const raining = WET_CODES.has(data.current.weather_code);
  const statement = `Rainfall in the last 48 h: ${rainfall.toFixed(1)} mm${raining ? ' · raining now' : ''}`;
  if (rainfall >= HEAVY_RAIN_MM || raining) {
    return {
      statement,
      source: 'PUBLIC_DATA',
      status: 'VERIFIED',
      note: 'Live Open-Meteo observation supports a weather-related report.',
    };
  }
  return {
    statement,
    source: 'PUBLIC_DATA',
    status: 'UNVERIFIED',
    note: 'Little recent rain recorded. Check for a burst pipe or blocked drain.',
  };
}
