'use client';

import { useSyncExternalStore } from 'react';

const noSubscription = () => () => undefined;

/**
 * Reads a browser-only value without a hydration mismatch: the server render (and the first
 * client render) use `serverValue`, then React switches to `read()` once hydrated.
 */
export function useClientValue<T>(read: () => T, serverValue: T): T {
  return useSyncExternalStore(noSubscription, read, () => serverValue);
}
