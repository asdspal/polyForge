import {
  AuthError,
  BlockchainError,
  CompilationError,
  PolyForgeError,
  RateLimitError,
  ValidationError,
} from '@/types/errors';

interface EthereumError {
  code?: number | string;
  message?: string;
  reason?: string;
  data?: unknown;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const ETHEREUM_ERROR_CODES = new Set([
  'CALL_EXCEPTION',
  'INSUFFICIENT_FUNDS',
  'NONCE_EXPIRED',
  'REPLACEMENT_UNDERPRICED',
  'UNPREDICTABLE_GAS_LIMIT',
  -32000, // Generic RPC error
  -32603, // Internal error
]);

const toBlockchainError = (error: EthereumError): BlockchainError => {
  const reason = error.reason ?? error.message ?? 'Blockchain error';
  return new BlockchainError(reason, {
    code: error.code,
    data: error.data,
  });
};

const errorMessageMap: Record<string, string> = {
  VALIDATION_ERROR: 'One or more fields are invalid. Please review the highlighted inputs.',
  AUTH_ERROR: 'Session expired. Please sign in again to continue.',
  BLOCKCHAIN_ERROR:
    'The transaction failed on-chain. Please review the contract and try again with updated parameters.',
  COMPILATION_ERROR:
    'Compilation failed. Inspect the error list below to fix the highlighted issues.',
  RATE_LIMIT_ERROR:
    'Too many requests in a short period. Please wait a moment before trying again.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again or contact support.',
};

export const handleError = (error: unknown): PolyForgeError => {
  if (error instanceof PolyForgeError) {
    return error;
  }

  if (error instanceof Error) {
    if (error.name === 'ZodError') {
      return new ValidationError('Input validation failed', {
        issues: (error as unknown as { issues?: unknown[] }).issues,
      });
    }

    return new PolyForgeError(error.message, 'UNKNOWN_ERROR', 500);
  }

  if (typeof error === 'object' && error !== null) {
    const ethError = error as EthereumError;

    if (ETHEREUM_ERROR_CODES.has(ethError.code ?? '')) {
      return toBlockchainError(ethError);
    }

    if ('statusCode' in ethError && typeof ethError.statusCode === 'number') {
      const meta =
        'meta' in ethError && isRecord((ethError as { meta?: unknown }).meta)
          ? (ethError as { meta: Record<string, unknown> }).meta
          : undefined;

      return new PolyForgeError(
        ethError.message ?? 'Request failed',
        ethError.code?.toString() ?? 'UNKNOWN_ERROR',
        ethError.statusCode,
        meta,
      );
    }
  }

  return new PolyForgeError('An unknown error occurred', 'UNKNOWN_ERROR', 500);
};

export const toUserMessage = (error: PolyForgeError): string => {
  if (error instanceof CompilationError && error.meta?.issues) {
    return 'Compilation failed. Review the errors listed in the panel below.';
  }

  if (error instanceof ValidationError) {
    return errorMessageMap.VALIDATION_ERROR;
  }

  if (error instanceof AuthError) {
    return errorMessageMap.AUTH_ERROR;
  }

  if (error instanceof BlockchainError) {
    return errorMessageMap.BLOCKCHAIN_ERROR;
  }

  if (error instanceof RateLimitError) {
    const retryAfter = (error.meta?.retryAfterSeconds as number | undefined) ?? null;

    if (retryAfter) {
      return `${errorMessageMap.RATE_LIMIT_ERROR} Retry after ${retryAfter} seconds.`;
    }

    return errorMessageMap.RATE_LIMIT_ERROR;
  }

  return errorMessageMap[error.code] ?? errorMessageMap.UNKNOWN_ERROR;
};
