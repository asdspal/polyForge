export class PolyForgeError extends Error {
  readonly code: string;

  readonly statusCode: number;

  readonly meta?: Record<string, unknown>;

  constructor(
    message: string,
    code = 'UNKNOWN_ERROR',
    statusCode = 500,
    meta?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'PolyForgeError';
    this.code = code;
    this.statusCode = statusCode;
    this.meta = meta;
    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class ValidationError extends PolyForgeError {
  constructor(message = 'Invalid input', meta?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 400, meta);
    this.name = 'ValidationError';
  }
}

export class AuthError extends PolyForgeError {
  constructor(message = 'Authentication failed', statusCode = 401, meta?: Record<string, unknown>) {
    super(message, 'AUTH_ERROR', statusCode, meta);
    this.name = 'AuthError';
  }
}

export class BlockchainError extends PolyForgeError {
  constructor(message = 'Blockchain operation failed', meta?: Record<string, unknown>) {
    super(message, 'BLOCKCHAIN_ERROR', 500, meta);
    this.name = 'BlockchainError';
  }
}

export class CompilationError extends PolyForgeError {
  readonly issues: { message: string; line?: number }[];

  constructor(message = 'Compilation failed', issues: { message: string; line?: number }[] = []) {
    super(message, 'COMPILATION_ERROR', 422, { issues });
    this.name = 'CompilationError';
    this.issues = issues;
  }
}

export class RateLimitError extends PolyForgeError {
  constructor(message = 'Too many requests', retryAfterSeconds?: number) {
    super(message, 'RATE_LIMIT_ERROR', 429, {
      retryAfterSeconds,
    });
    this.name = 'RateLimitError';
  }
}

export type KnownPolyForgeError =
  | ValidationError
  | AuthError
  | BlockchainError
  | CompilationError
  | RateLimitError;
