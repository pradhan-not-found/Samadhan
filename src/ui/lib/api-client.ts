/** Typed browser client for Samadhan's API. Every call is same-origin and cookie-authenticated. */
export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly recovery: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

interface ErrorBody {
  readonly error?: { readonly message?: string; readonly recovery?: string };
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

export async function apiFetch<T>(path: string, method: Method = 'GET', body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? null : JSON.stringify(body),
    });
  } catch {
    throw new ApiClientError('Could not reach Samadhan.', 'Check your connection and try again.', 0);
  }
  const json = (await response.json().catch(() => ({}))) as unknown;
  if (!response.ok) {
    const error = (json as ErrorBody).error;
    throw new ApiClientError(
      error?.message ?? 'Something went wrong.',
      error?.recovery ?? 'Please try again.',
      response.status,
    );
  }
  return json as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return error.recovery ? `${error.message} ${error.recovery}` : error.message;
  }
  return 'Something went wrong. Please try again.';
}
