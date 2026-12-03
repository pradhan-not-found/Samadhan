export const ERROR_CODES = [
  'INVALID_INPUT',
  'UNSUPPORTED_MEDIA',
  'PAYLOAD_TOO_LARGE',
  'FORBIDDEN_ORIGIN',
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'RATE_LIMITED',
  'PROVIDER_ERROR',
  'INTERNAL_ERROR',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export interface AppErrorOptions {
  readonly code: ErrorCode;
  readonly httpStatus: number;
  readonly userMessage: string;
  readonly recovery: string;
  readonly retryable: boolean;
  readonly internalDetail?: string;
  readonly retryAfterSeconds?: number;
}

export interface PublicErrorBody {
  readonly error: {
    readonly code: ErrorCode;
    readonly message: string;
    readonly recovery: string;
    readonly retryable: boolean;
    readonly requestId: string;
  };
}

/** Typed error whose public shape never leaks stack traces or provider internals. */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly httpStatus: number;
  readonly userMessage: string;
  readonly recovery: string;
  readonly retryable: boolean;
  readonly internalDetail: string | undefined;
  readonly retryAfterSeconds: number | undefined;

  constructor(options: AppErrorOptions) {
    super(options.internalDetail ?? options.userMessage);
    this.name = 'AppError';
    this.code = options.code;
    this.httpStatus = options.httpStatus;
    this.userMessage = options.userMessage;
    this.recovery = options.recovery;
    this.retryable = options.retryable;
    this.internalDetail = options.internalDetail;
    this.retryAfterSeconds = options.retryAfterSeconds;
  }

  toPublicBody(requestId: string): PublicErrorBody {
    return {
      error: {
        code: this.code,
        message: this.userMessage,
        recovery: this.recovery,
        retryable: this.retryable,
        requestId,
      },
    };
  }
}

export function invalidInput(message: string, recovery = 'Check the form and try again.'): AppError {
  return new AppError({
    code: 'INVALID_INPUT',
    httpStatus: 400,
    userMessage: message,
    recovery,
    retryable: false,
  });
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }
  return new AppError({
    code: 'INTERNAL_ERROR',
    httpStatus: 500,
    userMessage: 'Something went wrong while processing the report.',
    recovery: 'Please retry. If anyone is in danger, call 112 now.',
    retryable: true,
    internalDetail: error instanceof Error ? error.message : 'Unknown error',
  });
}

function simpleError(code: ErrorCode, httpStatus: number, userMessage: string, recovery: string): AppError {
  return new AppError({ code, httpStatus, userMessage, recovery, retryable: false });
}

export const unauthenticated = (): AppError =>
  simpleError('UNAUTHENTICATED', 401, 'Please sign in to continue.', 'Sign in and try again.');

export const forbidden = (): AppError =>
  simpleError('FORBIDDEN', 403, 'You do not have permission for this action.', 'Use a department admin account.');

export const notFound = (what: string): AppError =>
  simpleError('NOT_FOUND', 404, `${what} not found.`, 'Check the ID and try again.');

export const conflict = (message: string): AppError =>
  simpleError('CONFLICT', 409, message, 'Refresh to see the latest status.');
