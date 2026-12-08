import type { SupabaseClient } from '@supabase/supabase-js';
import { vi } from 'vitest';

/** The `{ data, error, status }` envelope every supabase-js query resolves to. */
export interface FakeResult {
  readonly data: unknown;
  readonly error: { readonly message: string } | null;
  readonly status: number;
}

/** One `from(table)` chain: the table and every builder call made on it, in order. */
export interface RecordedQuery {
  readonly table: string;
  readonly calls: (readonly [method: string, ...args: unknown[]])[];
}

export const ok = (data: unknown, status = 200): FakeResult => ({ data, error: null, status });
export const failed = (message: string, status = 500): FakeResult => ({ data: null, error: { message }, status });

const BUILDER_METHODS = ['select', 'insert', 'upsert', 'update', 'delete', 'eq', 'order', 'limit', 'maybeSingle'];

/** A chainable, awaitable PostgREST builder that records its calls and resolves to `result`. */
class FakeQuery implements PromiseLike<FakeResult> {
  constructor(
    readonly recorded: RecordedQuery,
    private readonly result: FakeResult,
  ) {
    for (const method of BUILDER_METHODS) {
      Object.defineProperty(this, method, {
        value: (...args: unknown[]) => {
          this.recorded.calls.push([method, ...args]);
          return this;
        },
      });
    }
  }

  then<A = FakeResult, B = never>(
    onFulfilled?: ((value: FakeResult) => A | PromiseLike<A>) | null,
    onRejected?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return Promise.resolve(this.result).then(onFulfilled, onRejected);
  }
}

/**
 * A network-free stand-in for the subset of `SupabaseClient` the adapters use. Queue results
 * per table with `respond`; each `from(table)` consumes the next one (default: no row, no error).
 */
export function fakeSupabase() {
  const queued = new Map<string, FakeResult[]>();
  const queries: RecordedQuery[] = [];
  const createUser = vi.fn<(attributes: unknown) => Promise<{ data: unknown; error: { message: string } | null }>>();

  const from = (table: string) => {
    const recorded: RecordedQuery = { table, calls: [] };
    queries.push(recorded);
    return new FakeQuery(recorded, queued.get(table)?.shift() ?? ok(null));
  };

  return {
    client: { from, auth: { admin: { createUser } } } as unknown as SupabaseClient,
    createUser,
    queries,
    respond(table: string, ...results: FakeResult[]) {
      queued.set(table, [...(queued.get(table) ?? []), ...results]);
    },
    /** Every recorded call of `method` on `table`, as its argument lists. */
    callsTo(table: string, method: string): unknown[][] {
      return queries
        .filter((query) => query.table === table)
        .flatMap((query) => query.calls.filter(([name]) => name === method).map(([, ...args]) => args));
    },
  };
}
