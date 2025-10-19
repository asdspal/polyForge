import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { Logger, type LogEntry } from './logger';

type ConsoleMethod = 'log' | 'info' | 'warn' | 'error' | 'debug';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isLogEntry = (value: unknown): value is LogEntry => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.level === 'string' &&
    typeof value.message === 'string' &&
    typeof value.timestamp === 'string'
  );
};

const mockConsoleMethods = (methods: ConsoleMethod[]) => {
  const spies = new Map<ConsoleMethod, ReturnType<typeof vi.spyOn>>();

  methods.forEach((method) => {
    spies.set(
      method,
      vi.spyOn(console, method).mockImplementation(() => {
        return undefined;
      }),
    );
  });

  return spies;
};

const parseLogCall = (spy: ReturnType<typeof vi.spyOn>, index = 0): LogEntry => {
  const call = spy.mock.calls[index]?.[0];
  if (typeof call !== 'string') {
    throw new Error('Expected console call with JSON payload');
  }

  const parsed: unknown = JSON.parse(call);
  if (!isLogEntry(parsed)) {
    throw new Error('Console payload is not a valid LogEntry');
  }

  return parsed;
};

describe('Logger', () => {
  let consoleSpies: Map<ConsoleMethod, ReturnType<typeof vi.spyOn>>;

  beforeEach(() => {
    consoleSpies = mockConsoleMethods(['log', 'info', 'warn', 'error', 'debug']);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('writes structured JSON entries for info logs', () => {
    const logger = new Logger();

    logger.info('Test message', { feature: 'logging' });

    const spy = consoleSpies.get('log');
    expect(spy).toBeDefined();
    expect(spy?.mock.calls.length).toBe(1);

    const entry = parseLogCall(spy!);
    expect(entry.level).toBe('info');
    expect(entry.message).toBe('Test message');
    expect(entry.metadata).not.toBeUndefined();
    expect(entry.metadata).toEqual({ feature: 'logging' });
    expect(entry.timestamp).toBeDefined();
  });

  it('includes request and user context when set', () => {
    const logger = new Logger();

    logger.setContext('req-123', 'user-456');
    logger.warn('Context-aware log');

    const spy = consoleSpies.get('warn');
    expect(spy?.mock.calls.length).toBe(1);

    const entry = parseLogCall(spy!);
    expect(entry.requestId).toBe('req-123');
    expect(entry.userId).toBe('user-456');
  });

  it('clears context when clearContext is called', () => {
    const logger = new Logger();

    logger.setContext('req-123', 'user-456');
    logger.clearContext();
    logger.info('No context');

    const spy = consoleSpies.get('log');
    const entry = parseLogCall(spy!);

    expect(entry.requestId).toBeUndefined();
    expect(entry.userId).toBeUndefined();
  });

  it('sanitizes Error metadata into serializable objects', () => {
    const logger = new Logger();
    const error = new Error('Boom');

    logger.error('Captured failure', { cause: error });

    const spy = consoleSpies.get('error');
    const entry = parseLogCall(spy!);

    expect(entry.metadata?.cause).toMatchObject({
      name: 'Error',
      message: 'Boom',
    });
    expect((entry.metadata?.cause as { stack?: string })?.stack).toBeDefined();
  });

  it('omits debug logs when running in production mode', () => {
    const logger = new Logger({ isProduction: true });

    logger.debug('Should not appear');

    const debugSpy = consoleSpies.get('debug');
    const logSpy = consoleSpies.get('log');

    expect(debugSpy?.mock.calls.length ?? 0).toBe(0);
    expect(logSpy?.mock.calls.length ?? 0).toBe(0);
  });

  it('sends payloads to custom transport in production mode', () => {
    const transport = vi.fn();
    const logger = new Logger({ isProduction: true, transport });

    logger.info('Transport test', { id: 1 });

    expect(transport).toHaveBeenCalledTimes(1);
    const firstCall = transport.mock.calls[0];
    expect(firstCall).toBeDefined();
    const payload: unknown = firstCall?.[0];
    expect(isLogEntry(payload)).toBe(true);
    const logPayload = payload as LogEntry;
    expect(logPayload).toMatchObject({
      level: 'info',
      message: 'Transport test',
      metadata: { id: 1 },
    });
  });

  it('logs fallback error when transport throws', () => {
    const failingTransport = vi.fn(() => {
      throw new Error('network down');
    });
    const logger = new Logger({ isProduction: true, transport: failingTransport });

    logger.error('Primary error');

    const errorSpy = consoleSpies.get('error');
    expect(errorSpy?.mock.calls.length).toBe(2);

    const fallbackEntry = parseLogCall(errorSpy!, 1);
    expect(fallbackEntry.message).toBe('Logger transport failed');
    expect(fallbackEntry.metadata?.transportError).toMatchObject({
      name: 'Error',
      message: 'network down',
    });
  });

  it('serializes complex metadata types (Map, Set, BigInt)', () => {
    const logger = new Logger();
    const map = new Map<string, number>([
      ['alpha', 1],
      ['beta', 2],
    ]);
    const set = new Set(['x', 'y']);
    const bigIntValue = 12345678901234567890n;

    logger.info('Complex metadata', {
      map,
      set,
      bigIntValue,
    });

    const entry = parseLogCall(consoleSpies.get('log')!);
    expect(entry.metadata).toEqual({
      map: { alpha: 1, beta: 2 },
      set: ['x', 'y'],
      bigIntValue: bigIntValue.toString(),
    });
  });
});
