'use client';

import { useSyncExternalStore, useCallback } from 'react';

const memoryCache = new Map<string, { raw: string | null; value: unknown }>();

function getSnapshot<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    const cached = memoryCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.value as T;
    }
    if (raw === null) return fallback;
    const value = JSON.parse(raw) as T;
    memoryCache.set(key, { raw, value });
    return value;
  } catch {
    return fallback;
  }
}

export function useLocalDraft<T>(key: string, fallback: T) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === 'undefined') return () => {};
      const handler = (e: StorageEvent) => {
        if (e.key === null || e.key === key) {
          onStoreChange();
        }
      };
      window.addEventListener('storage', handler);
      return () => window.removeEventListener('storage', handler);
    },
    [key]
  );

  const getClientSnapshot = useCallback(() => getSnapshot(key, fallback), [key, fallback]);
  const getServerSnapshot = useCallback(() => fallback, [fallback]);

  const value = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  const set = useCallback(
    (next: T) => {
      if (typeof window === 'undefined') return;
      try {
        const raw = JSON.stringify(next);
        localStorage.setItem(key, raw);
        memoryCache.set(key, { raw, value: next });
        window.dispatchEvent(new StorageEvent('storage', { key }));
      } catch {
        // Safe fallback for private browsing / quota exceeded
      }
    },
    [key]
  );

  return [value, set] as const;
}