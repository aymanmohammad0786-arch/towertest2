import { useCallback, useEffect, useRef, useState } from 'react';
import type { FrameManifest } from '../types/tower';

export interface PreloaderState {
  progress: number;
  ready: boolean;
  error: string | null;
  manifest: FrameManifest | null;
  loadedFrames: number;
  totalFrames: number;
  retry: () => void;
}

function resolveFrameUrl(filename: string, variant: 'desktop' | 'mobile'): string {
  // New lossless tour manifest entries already include their folder prefix (e.g. "tour/frame-0001.jpg")
  if (filename.includes('/')) {
    return `/frames/${filename}`;
  }
  return `/frames/${variant}/${filename}`;
}

function loadImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(resolve).catch(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

/**
 * Progressive frame preloader:
 * 1. Loads the critical opening tower image first.
 * 2. Loads the manifest and decodes evenly spaced keyframes across ALL frames (e.g. 480)
 *    plus the opening tour frames so readiness reflects real tour availability.
 * 3. Remaining frames stream progressively in TourCanvas via the bounded LRU cache.
 */
export function useFramePreloader(): PreloaderState {
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manifest, setManifest] = useState<FrameManifest | null>(null);
  const [loadedFrames, setLoadedFrames] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);
  const cancelledRef = useRef(false);

  const retry = useCallback(() => {
    setError(null);
    setProgress(0);
    setReady(false);
    setLoadedFrames(0);
    setAttempt((a) => a + 1);
  }, []);

  useEffect(() => {
    cancelledRef.current = false;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const variant = isMobile ? 'mobile' : 'desktop';

    async function run(): Promise<void> {
      try {
        const res = await fetch('/frames/manifest.json', { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`Could not load frame manifest (${res.status})`);
        }
        const data = (await res.json()) as FrameManifest;
        if (cancelledRef.current) return;

        if (!data.frames || data.frames.length === 0) {
          throw new Error('Frame manifest contains no frames.');
        }

        setManifest(data);
        setTotalFrames(data.frames.length);

        // Step 1: Critical opening tower image
        await loadImage('/images/tower.webp');
        if (cancelledRef.current) return;

        // Step 2: Gate readiness on key frames across the entire sequence + first 4 frames + join + last
        const gateIndices = new Set<number>([0, 1, 2, 3, data.frames.length - 1]);
        if (data.sequenceTwoStartIndex && data.sequenceTwoStartIndex <= data.frames.length) {
          gateIndices.add(data.sequenceTwoStartIndex - 1);
          gateIndices.add(Math.max(0, data.sequenceTwoStartIndex - 2));
        }
        const stride = Math.max(8, Math.floor(data.frames.length / 20));
        for (let i = 0; i < data.frames.length; i += stride) {
          gateIndices.add(i);
        }

        const gateFrames = Array.from(gateIndices)
          .sort((a, b) => a - b)
          .map((idx) => data.frames[idx]!)
          .filter(Boolean);

        const totalGateSteps = gateFrames.length + 1;
        let completedGate = 1;
        setLoadedFrames(1);
        setProgress(Math.round((completedGate / totalGateSteps) * 100));

        await Promise.all(
          gateFrames.map(async (frame) => {
            const name = variant === 'mobile' ? frame.mobileFilename : frame.desktopFilename;
            await loadImage(resolveFrameUrl(name, variant));
            if (cancelledRef.current) return;
            completedGate += 1;
            setLoadedFrames(completedGate);
            setProgress(Math.min(100, Math.round((completedGate / totalGateSteps) * 100)));
          })
        );

        if (cancelledRef.current) return;
        setProgress(100);
        setReady(true);
      } catch (err) {
        if (cancelledRef.current) return;
        setError(
          err instanceof Error ? err.message : 'Unable to load architectural assets.'
        );
      }
    }

    void run();

    return () => {
      cancelledRef.current = true;
    };
  }, [attempt]);

  return { progress, ready, error, manifest, loadedFrames, totalFrames, retry };
}
