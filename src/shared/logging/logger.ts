type LogLevel = 'info' | 'warn' | 'error';

export interface LogContext {
  readonly requestId?: string;
  readonly stage?: string;
  readonly latencyMs?: number;
  readonly meta?: Readonly<Record<string, string | number | boolean>>;
}

/** PII patterns common in Indian citizen reports: phones, Aadhaar, PAN, emails, API keys. */
const REDACTIONS: readonly (readonly [RegExp, string])[] = [
  [/AIza[0-9A-Za-z_-]{35}/g, '[REDACTED_KEY]'],
  [/[\w.+-]+@[\w-]+\.[\w.]+/g, '[REDACTED_EMAIL]'],
  [/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[REDACTED_AADHAAR]'],
  [/\b[A-Z]{5}\d{4}[A-Z]\b/g, '[REDACTED_PAN]'],
  [/(\+91[\s-]?)?\b[6-9]\d{9}\b/g, '[REDACTED_PHONE]'],
];

export function redactPii(value: string): string {
  return REDACTIONS.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), value);
}

/** Structured JSON logs; report text is never logged, and messages are PII-redacted. */
export function logEvent(level: LogLevel, message: string, context: LogContext = {}): void {
  const entry = JSON.stringify({
    level,
    time: new Date().toISOString(),
    message: redactPii(message),
    ...context,
  });
  if (level === 'error') {
    console.error(entry);
  } else {
    console.warn(entry);
  }
}
