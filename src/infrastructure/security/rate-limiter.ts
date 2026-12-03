export interface RateLimitDecision {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

interface Bucket {
  tokens: number;
  updatedAt: number;
}

/**
 * Token-bucket limiter: `capacity` requests per `windowMs`, refilled continuously.
 * Memory is bounded by `maxClients` (least-recently-seen clients are evicted first).
 * For multi-instance deployments, back this with a shared store such as Redis.
 */
export class TokenBucketRateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly refillPerMs: number;

  constructor(
    private readonly capacity: number,
    windowMs: number,
    private readonly maxClients = 5000,
  ) {
    this.refillPerMs = capacity / windowMs;
  }

  private takeBucket(clientId: string, now: number): Bucket {
    const existing = this.buckets.get(clientId);
    if (existing) {
      this.buckets.delete(clientId);
      existing.tokens = Math.min(this.capacity, existing.tokens + (now - existing.updatedAt) * this.refillPerMs);
      existing.updatedAt = now;
      return existing;
    }
    if (this.buckets.size >= this.maxClients) {
      const oldest = this.buckets.keys().next().value;
      if (oldest !== undefined) {
        this.buckets.delete(oldest);
      }
    }
    return { tokens: this.capacity, updatedAt: now };
  }

  check(clientId: string, now: number = Date.now()): RateLimitDecision {
    const bucket = this.takeBucket(clientId, now);
    this.buckets.set(clientId, bucket);
    if (bucket.tokens < 1) {
      const retryAfterSeconds = Math.max(1, Math.ceil((1 - bucket.tokens) / this.refillPerMs / 1000));
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }
    bucket.tokens -= 1;
    return { allowed: true, remaining: Math.floor(bucket.tokens), retryAfterSeconds: 0 };
  }

  get trackedClients(): number {
    return this.buckets.size;
  }
}
