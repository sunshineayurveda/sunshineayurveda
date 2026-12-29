const CACHE_PREFIX = 'sunshine_pub_cache_v1_';
const DEFAULT_TTL_MS = 3 * 60 * 1000; // 3 minutes

interface CacheEntry<T> {
  ts: number;
  data: T;
}

const inFlight = new Map<string, Promise<unknown>>();

export function readPublicCache<T>(key: string, maxAgeMs = DEFAULT_TTL_MS): T | null {
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed || typeof parsed.ts !== 'number') return null;
    if (Date.now() - parsed.ts > maxAgeMs) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

export function readPublicCacheStale<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    return parsed && typeof parsed.ts === 'number' ? parsed.data : null;
  } catch {
    return null;
  }
}

export function writePublicCache<T>(key: string, data: T): void {
  try {
    const entry: CacheEntry<T> = { ts: Date.now(), data };
    window.localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function invalidatePublicCache(key?: string): void {
  try {
    if (key) {
      window.localStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return;
    }
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) toRemove.push(k);
    }
    toRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore
  }
}

/**
 * Deduplicates simultaneous identical reads (e.g., React StrictMode double mounts)
 * and reuses fresh localStorage entries to minimize Firestore reads and speed up page loads.
 */
export function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  options?: { ttlMs?: number; force?: boolean }
): Promise<T> {
  const ttlMs = options?.ttlMs ?? DEFAULT_TTL_MS;
  if (!options?.force) {
    const fresh = readPublicCache<T>(key, ttlMs);
    if (fresh !== null) return Promise.resolve(fresh);
  }

  const existing = inFlight.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const promise = fetcher()
    .then((result) => {
      writePublicCache(key, result);
      return result;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
  return promise;
}
