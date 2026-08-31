/**
 * High-Performance In-Memory Data Cache Engine for RAWdeoDRIVE
 * Caches frequently queried database objects (products, CMS content, blogs)
 * to drop server-side response times from ~2000ms to < 10ms.
 */

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

class MemoryDataCache {
  private cache = new Map<string, CacheEntry<any>>();

  /**
   * Retrieve cached item or fetch fresh from database if missing/expired.
   */
  async getOrFetch<T>(
    key: string,
    fetchFn: () => Promise<T>,
    ttlMs: number = 60 * 1000 // 60 seconds default TTL
  ): Promise<T> {
    const existing = this.cache.get(key);
    const now = Date.now();

    if (existing && existing.expiresAt > now) {
      return existing.data as T;
    }

    // Fetch fresh data
    const freshData = await fetchFn();
    this.set(key, freshData, ttlMs);
    return freshData;
  }

  get<T>(key: string): T | null {
    const existing = this.cache.get(key);
    if (!existing) return null;
    if (Date.now() > existing.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return existing.data as T;
  }

  set<T>(key: string, data: T, ttlMs: number = 60 * 1000): void {
    this.cache.set(key, {
      data,
      expiresAt: Date.now() + ttlMs,
    });
  }

  /**
   * Invalidate specific key or all keys matching a prefix (e.g. 'products', 'blogs', 'cms')
   */
  invalidate(keyOrPrefix: string): void {
    for (const key of this.cache.keys()) {
      if (key === keyOrPrefix || key.startsWith(keyOrPrefix)) {
        this.cache.delete(key);
      }
    }
  }

  invalidateAll(): void {
    this.cache.clear();
  }
}

// Global persistent instance on globalThis for Next.js hot-reload safety
const globalForCache = globalThis as unknown as {
  dataCache: MemoryDataCache | undefined;
};

export const dataCache = globalForCache.dataCache ?? new MemoryDataCache();
globalForCache.dataCache = dataCache;

export default dataCache;
