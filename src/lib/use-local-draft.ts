'use client';
import { useSyncExternalStore } from 'react';

const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  const raw = localStorage.getItem(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  const value = raw === null ? fallback : (JSON.parse(raw) as T);
  cache.set(key, { raw, value });
  return value;
}

export function useLocalDraft<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    (cb) => {
      if (typeof window === 'undefined') return () => {};
      const h = (e: StorageEvent) => {
        if (e.key === null || e.key === key) cb();
      };
      window.addEventListener('storage', h);
      return () => window.removeEventListener('storage', h);
    },
    () => read(key, fallback),
    () => fallback
  );

  const set = (next: T) => {
    if (typeof window === 'undefined') return;
    const raw = JSON.stringify(next);
    localStorage.setItem(key, raw);
    cache.set(key, { raw, value: next });
    window.dispatchEvent(new StorageEvent('storage', { key }));
  };

  return [value, set] as const;
}
