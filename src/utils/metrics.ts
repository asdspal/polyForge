export type MetricUnit = 'ms' | 'bytes' | 'count';

export interface Metric {
  name: string;
  value: number;
  unit: MetricUnit;
  tags?: Record<string, string>;
  timestamp: string;
}

export interface MetricsOptions {
  flushIntervalMs?: number;
  autoStart?: boolean;
  transport?: (batch: Metric[]) => void;
  timeProvider?: () => number;
  dateProvider?: () => Date;
}

type GaugeUnit = Exclude<MetricUnit, 'ms'>;
type TimerStopFn = () => number;

interface MetricInput {
  name: string;
  value: number;
  unit: MetricUnit;
  tags?: Record<string, string>;
}

export class Metrics {
  private metrics: Metric[] = [];
  private intervalId: ReturnType<typeof setInterval> | null = null;

  private readonly flushIntervalMs: number;
  private readonly transport?: (batch: Metric[]) => void;
  private readonly timeProvider: () => number;
  private readonly dateProvider: () => Date;

  constructor(options: MetricsOptions = {}) {
    this.flushIntervalMs = options.flushIntervalMs ?? 60_000;
    this.transport = options.transport;
    this.timeProvider =
      options.timeProvider ??
      (() => {
        if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
          return performance.now();
        }
        return Date.now();
      });
    this.dateProvider = options.dateProvider ?? (() => new Date());

    const shouldAutoStart = options.autoStart ?? typeof window !== 'undefined';

    if (shouldAutoStart && this.flushIntervalMs > 0) {
      this.startAutoFlush();
    }
  }

  timer(name: string, tags?: Record<string, string>): TimerStopFn {
    const start = this.timeProvider();

    return () => {
      const current = this.timeProvider();
      const rawDuration = current - start;
      const duration = Number.isFinite(rawDuration) ? Math.max(rawDuration, 0) : 0;

      this.recordMetric({
        name,
        value: duration,
        unit: 'ms',
        tags,
      });

      return duration;
    };
  }

  count(name: string, value = 1, tags?: Record<string, string>): Metric | null {
    return this.recordMetric({
      name,
      value,
      unit: 'count',
      tags,
    });
  }

  gauge(
    name: string,
    value: number,
    options: { unit?: GaugeUnit; tags?: Record<string, string> } = {},
  ): Metric | null {
    const unit = options.unit ?? 'count';

    return this.recordMetric({
      name,
      value,
      unit,
      tags: options.tags,
    });
  }

  startAutoFlush(): void {
    if (this.intervalId || this.flushIntervalMs <= 0) {
      return;
    }

    this.intervalId = setInterval(() => {
      if (this.metrics.length === 0) {
        return;
      }
      this.flush();
    }, this.flushIntervalMs);

    const intervalRef = this.intervalId as unknown as { unref?: () => void };
    intervalRef?.unref?.();
  }

  stopAutoFlush(): void {
    if (!this.intervalId) {
      return;
    }

    clearInterval(this.intervalId);
    this.intervalId = null;
  }

  flush(): Metric[] {
    if (this.metrics.length === 0) {
      return [];
    }

    const batch = [...this.metrics];
    this.metrics = [];

    if (this.transport) {
      try {
        this.transport(batch);
      } catch (error) {
        console.error('[Metrics] transport execution failed', error);
      }
    }

    return batch;
  }

  getPendingCount(): number {
    return this.metrics.length;
  }

  getSnapshot(): Metric[] {
    return [...this.metrics];
  }

  dispose(): void {
    this.stopAutoFlush();
    this.metrics = [];
  }

  private recordMetric(input: MetricInput): Metric | null {
    if (!Number.isFinite(input.value)) {
      return null;
    }

    const metric: Metric = {
      name: input.name,
      value: input.value,
      unit: input.unit,
      tags: input.tags ? { ...input.tags } : undefined,
      timestamp: this.dateProvider().toISOString(),
    };

    this.metrics.push(metric);
    return metric;
  }
}

export const metrics = new Metrics();
