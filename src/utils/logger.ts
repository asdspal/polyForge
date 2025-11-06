type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogMetadata = Record<string, unknown>;

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  requestId?: string;
  userId?: string;
  metadata?: LogMetadata;
}

export interface LoggerOptions {
  isProduction?: boolean;
  transport?: (entry: LogEntry) => void;
}

export class Logger {
  private requestId: string | null = null;
  private userId: string | null = null;

  private readonly productionOverride?: boolean;
  private readonly transport?: (entry: LogEntry) => void;

  constructor(options: LoggerOptions = {}) {
    this.productionOverride = options.isProduction;
    this.transport = options.transport;
  }

  setContext(requestId: string, userId?: string): void {
    this.requestId = requestId;
    this.userId = userId ?? null;
  }

  setAuthContext(userId?: string, _walletAddress?: string): void {
    this.userId = userId ?? null;
  }

  clearContext(): void {
    this.requestId = null;
    this.userId = null;
  }

  debug(message: string, metadata?: LogMetadata): void {
    this.log('debug', message, metadata);
  }

  info(message: string, metadata?: LogMetadata): void {
    this.log('info', message, metadata);
  }

  warn(message: string, metadata?: LogMetadata): void {
    this.log('warn', message, metadata);
  }

  error(message: string, metadata?: LogMetadata): void {
    this.log('error', message, metadata);
  }

  private log(level: LogLevel, message: string, metadata?: LogMetadata): void {
    if (!this.shouldLog(level)) {
      return;
    }

    const sanitizedMetadata = this.sanitizeMetadata(metadata);
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(this.requestId ? { requestId: this.requestId } : {}),
      ...(this.userId ? { userId: this.userId } : {}),
      ...(sanitizedMetadata ? { metadata: sanitizedMetadata } : {}),
    };

    const consoleMethod = this.getConsoleMethod(level);
    consoleMethod(JSON.stringify(entry));

    if (this.isProduction()) {
      this.sendToExternalService(entry);
    }
  }

  private shouldLog(level: LogLevel): boolean {
    if (level === 'debug' && this.isProduction()) {
      return false;
    }
    return true;
  }

  private getConsoleMethod(
    level: LogLevel,
  ): (message?: unknown, ...optionalParams: unknown[]) => void {
    switch (level) {
      case 'error':
        return console.error;
      case 'warn':
        return console.warn;
      case 'debug':
        return console.debug ?? console.log;
      case 'info':
      default:
        return console.log;
    }
  }

  private isProduction(): boolean {
    if (typeof this.productionOverride === 'boolean') {
      return this.productionOverride;
    }
    return typeof process !== 'undefined' && Boolean(process.env?.NODE_ENV === 'production');
  }

  private sanitizeMetadata(metadata?: LogMetadata): LogMetadata | undefined {
    if (!metadata) {
      return undefined;
    }

    const result: LogMetadata = {};

    for (const [key, value] of Object.entries(metadata)) {
      const sanitized = this.sanitizeValue(value);
      if (sanitized !== undefined) {
        result[key] = sanitized;
      }
    }

    return Object.keys(result).length > 0 ? result : undefined;
  }

  private sanitizeValue(value: unknown): unknown {
    if (value instanceof Error) {
      return {
        name: value.name,
        message: value.message,
        stack: value.stack,
      };
    }

    if (value instanceof Date) {
      return value.toISOString();
    }

    if (typeof value === 'bigint') {
      return value.toString();
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.sanitizeValue(item)).filter((item) => item !== undefined);
    }

    if (value instanceof Map) {
      const mapped: Record<string, unknown> = {};
      for (const [mapKey, mapValue] of value.entries()) {
        const sanitized = this.sanitizeValue(mapValue);
        if (sanitized !== undefined) {
          mapped[String(mapKey)] = sanitized;
        }
      }
      return Object.keys(mapped).length > 0 ? mapped : undefined;
    }

    if (value instanceof Set) {
      return Array.from(value)
        .map((item) => this.sanitizeValue(item))
        .filter((item) => item !== undefined);
    }

    if (value !== null && typeof value === 'object') {
      const nested: Record<string, unknown> = {};
      for (const [nestedKey, nestedValue] of Object.entries(value as Record<string, unknown>)) {
        const sanitized = this.sanitizeValue(nestedValue);
        if (sanitized !== undefined) {
          nested[nestedKey] = sanitized;
        }
      }
      return Object.keys(nested).length > 0 ? nested : undefined;
    }

    if (typeof value === 'function') {
      return value.name || 'anonymous';
    }

    if (typeof value === 'symbol') {
      return value.toString();
    }

    if (value === undefined) {
      return undefined;
    }

    return value;
  }

  private sendToExternalService(entry: LogEntry): void {
    if (!this.transport) {
      return;
    }

    try {
      this.transport(entry);
    } catch (error) {
      const fallback = {
        timestamp: new Date().toISOString(),
        level: 'error' as const,
        message: 'Logger transport failed',
        metadata: {
          transportError:
            error instanceof Error
              ? { name: error.name, message: error.message }
              : { message: String(error) },
        },
      };
      console.error(JSON.stringify(fallback));
    }
  }
}

export const logger = new Logger();
