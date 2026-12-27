export type DecodedFrame = ImageBitmap | HTMLImageElement;

interface CacheEntry {
  bitmap: DecodedFrame;
  lastUsed: number;
}

/**
 * Memory-conscious LRU frame cache keeping at most `maxEntries` decoded frames in RAM.
 * Evicts the least-recently-used entries and calls `ImageBitmap.close()` to release GPU/CPU memory.
 */
export class FrameCache {
  private readonly maxEntries: number;
  private readonly entries = new Map<number, CacheEntry>();
  private readonly inflight = new Map<number, Promise<DecodedFrame | null>>();
  private readonly urls: string[];
  private tick = 0;
  private disposed = false;

  constructor(urls: string[], maxEntries = 30) {
    this.urls = urls;
    this.maxEntries = Math.max(4, maxEntries);
  }

  getSync(index: number): DecodedFrame | null {
    const hit = this.entries.get(index);
    if (!hit) return null;
    this.tick += 1;
    hit.lastUsed = this.tick;
    return hit.bitmap;
  }

  /**
   * Returns the nearest already-decoded frame so scrubbing never flashes blank.
   */
  getNearestSync(targetIndex: number): { index: number; bitmap: DecodedFrame } | null {
    let bestIdx = -1;
    let bestDist = Infinity;
    let bestBitmap: DecodedFrame | null = null;

    for (const [idx, entry] of this.entries.entries()) {
      const dist = Math.abs(idx - targetIndex);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
        bestBitmap = entry.bitmap;
      }
    }

    return bestBitmap ? { index: bestIdx, bitmap: bestBitmap } : null;
  }

  async load(index: number): Promise<DecodedFrame | null> {
    if (this.disposed) return null;
    if (index < 0 || index >= this.urls.length) return null;

    const cached = this.getSync(index);
    if (cached) return cached;

    const pending = this.inflight.get(index);
    if (pending) return pending;

    const url = this.urls[index]!;
    const promise = this.decodeUrl(url)
      .then((bitmap) => {
        this.inflight.delete(index);
        if (this.disposed || !bitmap) {
          if (bitmap && 'close' in bitmap && typeof bitmap.close === 'function') {
            bitmap.close();
          }
          return null;
        }
        this.tick += 1;
        this.entries.set(index, { bitmap, lastUsed: this.tick });
        this.evictIfNeeded(index);
        return bitmap;
      })
      .catch(() => {
        this.inflight.delete(index);
        return null;
      });

    this.inflight.set(index, promise);
    return promise;
  }

  /**
   * Prioritizes frames closest to `centerIndex` within `radius` (bounded by cache capacity).
   */
  prefetchAround(centerIndex: number, radius = 6): void {
    if (this.disposed) return;
    const offsets: number[] = [0];
    for (let r = 1; r <= radius; r++) {
      offsets.push(r, -r);
    }
    for (const offset of offsets) {
      const idx = centerIndex + offset;
      if (idx >= 0 && idx < this.urls.length && !this.entries.has(idx) && !this.inflight.has(idx)) {
        void this.load(idx);
      }
    }
  }

  private evictIfNeeded(protectedIndex: number): void {
    while (this.entries.size > this.maxEntries) {
      let oldestKey = -1;
      let oldestTick = Infinity;
      for (const [key, entry] of this.entries.entries()) {
        if (key === protectedIndex) continue;
        if (entry.lastUsed < oldestTick) {
          oldestTick = entry.lastUsed;
          oldestKey = key;
        }
      }
      if (oldestKey === -1) break;
      const victim = this.entries.get(oldestKey);
      this.entries.delete(oldestKey);
      if (victim && 'close' in victim.bitmap && typeof victim.bitmap.close === 'function') {
        victim.bitmap.close();
      }
    }
  }

  private async decodeUrl(url: string): Promise<DecodedFrame | null> {
    if (typeof createImageBitmap === 'function') {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const blob = await res.blob();
          return await createImageBitmap(blob);
        }
      } catch {
        // Fall through to HTMLImageElement decoding
      }
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  dispose(): void {
    this.disposed = true;
    for (const entry of this.entries.values()) {
      if ('close' in entry.bitmap && typeof entry.bitmap.close === 'function') {
        entry.bitmap.close();
      }
    }
    this.entries.clear();
    this.inflight.clear();
  }
}
