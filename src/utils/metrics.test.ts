import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Metrics, metrics, type Metric } from './metrics';

const advanceTimers = async (ms: number) => {
  vi.advanceTimersByTime(ms);
  await vi.runOnlyPendingTimersAsync();
};

describe('Metrics class', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-01T00:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('records timer durations in milliseconds using provided time source', () => {
    let currentTime = 0;
    const timeProvider = () => currentTime;

    const metricsInstance = new Metrics({
      autoStart: false,
      timeProvider,
      dateProvider: () => new Date('2025-01-01T00:00:01.000Z'),
    });

    const stopTimer = metricsInstance.timer('compilation.duration', { version: '0.8.20' });

    currentTime += 123.45;
    const measured = stopTimer();

    expect(measured).toBeCloseTo(123.45, 2);

    const snapshot = metricsInstance.getSnapshot();
    expect(snapshot).toHaveLength(1);
    expect(snapshot[0]).toMatchObject({
      name: 'compilation.duration',
      value: 123.45,
      unit: 'ms',
      tags: { version: '0.8.20' },
      timestamp: '2025-01-01T00:00:01.000Z',
    });
  });

  it('handles non-finite timer durations gracefully', () => {
    const metricsInstance = new Metrics({
      autoStart: false,
      timeProvider: () => Number.NaN,
    });

    const stopTimer = metricsInstance.timer('bad.timer');
    const duration = stopTimer();

    expect(duration).toBe(0);
    expect(metricsInstance.getSnapshot()).toHaveLength(1);
    expect(metricsInstance.getSnapshot()[0].value).toBe(0);
  });

  it('records count metrics with default value and tags copy', () => {
    const tags = { type: 'deploy', stage: 'test' };
    const metricsInstance = new Metrics({ autoStart: false });

    const metric = metricsInstance.count('deployment.requests', undefined, tags);

    expect(metric).toBeTruthy();
    expect(metric).toMatchObject({
      name: 'deployment.requests',
      value: 1,
      unit: 'count',
      tags,
    });

    // Mutate original tags to ensure immutability
    tags.stage = 'modified';
    expect(metricsInstance.getSnapshot()[0].tags).toEqual({
      type: 'deploy',
      stage: 'test',
    });
  });

  it('records gauge metrics with optional unit and tags', () => {
    const metricsInstance = new Metrics({ autoStart: false });

    const defaultGauge = metricsInstance.gauge('memory.usage', 512);
    const bytesGauge = metricsInstance.gauge('traffic.outbound', 1_024, {
      unit: 'bytes',
      tags: { region: 'us-east' },
    });

    expect(defaultGauge?.unit).toBe('count');
    expect(bytesGauge).toMatchObject({
      name: 'traffic.outbound',
      value: 1_024,
      unit: 'bytes',
      tags: { region: 'us-east' },
    });
  });

  it('ignores metrics with non-finite values', () => {
    const metricsInstance = new Metrics({ autoStart: false });

    const metric = metricsInstance.count('invalid.metric', Number.POSITIVE_INFINITY);
    expect(metric).toBeNull();
    expect(metricsInstance.getPendingCount()).toBe(0);
  });

  it('flushes metrics and sends them via transport', () => {
    const transport = vi.fn();
    const metricsInstance = new Metrics({
      autoStart: false,
      transport,
      dateProvider: () => new Date('2025-01-01T00:00:10.000Z'),
    });

    metricsInstance.count('deployment.success');
    metricsInstance.gauge('queue.length', 5);

    const batch = metricsInstance.flush();

    expect(batch).toHaveLength(2);
    expect(metricsInstance.getPendingCount()).toBe(0);
    expect(transport).toHaveBeenCalledTimes(1);
    expect(transport).toHaveBeenCalledWith(batch);
  });

  it('handles transport errors gracefully during flush', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const transport = vi.fn(() => {
      throw new Error('network down');
    });

    const metricsInstance = new Metrics({
      autoStart: false,
      transport,
    });

    metricsInstance.count('deployment.failure');

    const batch = metricsInstance.flush();

    expect(batch).toHaveLength(1);
    expect(consoleSpy).toHaveBeenCalledWith(
      '[Metrics] transport execution failed',
      expect.any(Error),
    );
  });

  it('supports auto flush with configurable interval', async () => {
    const transport = vi.fn<(batch: Metric[]) => void>();
    const metricsInstance = new Metrics({
      autoStart: true,
      transport,
      flushIntervalMs: 5_000,
      dateProvider: () => new Date('2025-01-01T00:00:20.000Z'),
    });

    metricsInstance.count('auto.flush.metric');

    await advanceTimers(5_000);

    expect(transport).toHaveBeenCalledTimes(1);
    const batch = transport.mock.calls[0]?.[0];
    expect(batch).toHaveLength(1);
    expect(metricsInstance.getPendingCount()).toBe(0);

    metricsInstance.dispose();
  });

  it('can stop and restart auto flush', async () => {
    const transport = vi.fn<(batch: Metric[]) => void>();
    const metricsInstance = new Metrics({
      autoStart: false,
      transport,
      flushIntervalMs: 1_000,
    });

    metricsInstance.startAutoFlush();
    metricsInstance.count('first.batch');

    await advanceTimers(1_000);
    expect(transport).toHaveBeenCalledTimes(1);

    metricsInstance.stopAutoFlush();
    metricsInstance.count('second.batch');

    await advanceTimers(2_000);
    expect(transport).toHaveBeenCalledTimes(1);

    metricsInstance.startAutoFlush();
    await advanceTimers(1_000);
    expect(transport).toHaveBeenCalledTimes(2);

    metricsInstance.dispose();
  });

  it('dispose clears pending metrics and intervals', async () => {
    const metricsInstance = new Metrics({
      autoStart: true,
      flushIntervalMs: 10_000,
    });

    metricsInstance.count('pending.metric');
    metricsInstance.dispose();

    await advanceTimers(10_000);

    expect(metricsInstance.getPendingCount()).toBe(0);
  });
});

describe('default metrics singleton', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-02-02T02:02:02.000Z'));
  });

  afterEach(() => {
    metrics.dispose();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('records metrics via singleton instance', () => {
    const stop = metrics.timer('singleton.timer');
    vi.advanceTimersByTime(50);
    const duration = stop();

    expect(duration).toBeGreaterThanOrEqual(50);
    const snapshot = metrics.getSnapshot();
    expect(snapshot).toHaveLength(1);
    expect(snapshot[0].name).toBe('singleton.timer');
  });
});
