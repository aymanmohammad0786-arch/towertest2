import { useEffect, useMemo, useRef, useState } from 'react';
import { computeCoverTransform } from '../../lib/coordinates';
import { FrameCache, type DecodedFrame } from '../../lib/frameCache';
import type { FrameManifest } from '../../types/tower';

interface TourCanvasProps {
  manifest: FrameManifest;
  selectedLevel: number;
  reducedMotion: boolean;
}

function resolveFrameUrl(filename: string, variant: 'desktop' | 'mobile'): string {
  if (filename.includes('/')) {
    return `/frames/${filename}`;
  }
  return `/frames/${variant}/${filename}`;
}

function getCaptionForFrame(
  globalFrameOneBased: number,
  sequenceTwoStart: number,
  totalFrames: number
): string {
  if (globalFrameOneBased < sequenceTwoStart) {
    return 'Sample Residence — Entering the living space and bedroom suite.';
  }
  if (globalFrameOneBased < totalFrames - 28) {
    return 'Sample Residence — Transitioning through the suite toward the waterfront bath.';
  }
  return 'Sample Residence — Marble bathroom overlooking the marina at dusk.';
}

function drawBitmapContainOrCover(
  ctx: CanvasRenderingContext2D,
  bitmap: DecodedFrame,
  canvasWidth: number,
  canvasHeight: number
): void {
  const bw = 'width' in bitmap ? bitmap.width : 1280;
  const bh = 'height' in bitmap ? bitmap.height : 720;

  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const aspectRatio = canvasWidth / Math.max(1, canvasHeight);
  if (aspectRatio >= 1.4 && aspectRatio <= 2.1) {
    const transform = computeCoverTransform(bw, bh, canvasWidth, canvasHeight, 0.5, 0.5, 1);
    ctx.drawImage(
      bitmap as CanvasImageSource,
      transform.offsetX,
      transform.offsetY,
      transform.renderedWidth,
      transform.renderedHeight
    );
    return;
  }

  const scale = Math.min(canvasWidth / bw, canvasHeight / bh);
  const drawW = bw * scale;
  const drawH = bh * scale;
  ctx.drawImage(
    bitmap as CanvasImageSource,
    (canvasWidth - drawW) * 0.5,
    (canvasHeight - drawH) * 0.5,
    drawW,
    drawH
  );
}

export function TourCanvas({
  manifest,
  selectedLevel,
  reducedMotion,
}: TourCanvasProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const captionTextRef = useRef<HTMLParagraphElement>(null);
  const frameCounterRef = useRef<HTMLSpanElement>(null);

  // Used ONLY in reduced-motion still-frame mode (never updated during native scroll)
  const [stillIndex, setStillIndex] = useState(0);
  const stillIndexRef = useRef(0);
  stillIndexRef.current = stillIndex;

  // Start directly at the first actual interior frame so the exterior tower never replays
  const startOffset = useMemo(
    () => Math.max(0, Math.min(manifest.frames.length - 1, manifest.firstInteriorFrameIndex - 1)),
    [manifest.frames.length, manifest.firstInteriorFrameIndex]
  );

  const frameUrls = useMemo(() => {
    const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches;
    const variant = isMobile ? 'mobile' : 'desktop';
    return manifest.frames.slice(startOffset).map((f) => {
      const filename = variant === 'mobile' ? f.mobileFilename : f.desktopFilename;
      return resolveFrameUrl(filename, variant);
    });
  }, [manifest, startOffset]);

  const sequenceTwoStart = manifest.sequenceTwoStartIndex ?? Math.round(manifest.frames.length * 0.6);

  useEffect(() => {
    const cache = new FrameCache(frameUrls, 36);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return () => cache.dispose();
    }

    let lastDrawnIndex = -1;
    let rafId = 0;

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const targetW = Math.round(vw * dpr);
      const targetH = Math.round(vh * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      return { vw, vh };
    };

    const getTargetIndexFromScroll = (): number => {
      if (reducedMotion) return stillIndexRef.current;
      const section = sectionRef.current;
      if (!section) return 0;
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / maxScroll));
      return Math.round(progress * (frameUrls.length - 1));
    };

    const updateHudDom = (localIndexZeroBased: number) => {
      const globalOneBased = startOffset + localIndexZeroBased + 1;
      const total = frameUrls.length;
      if (frameCounterRef.current) {
        frameCounterRef.current.textContent = `${String(localIndexZeroBased + 1).padStart(3, '0')} / ${total}`;
      }
      const caption = getCaptionForFrame(
        globalOneBased,
        sequenceTwoStart,
        manifest.frames.length
      );
      if (captionRef.current && captionTextRef.current) {
        captionTextRef.current.textContent = caption;
        captionRef.current.dataset.visible = 'true';
      }
    };

    const renderFrame = (targetIndex: number, force = false) => {
      if (!force && targetIndex === lastDrawnIndex) return;
      const { vw, vh } = syncCanvasSize();
      updateHudDom(targetIndex);

      const exact = cache.getSync(targetIndex);
      if (exact) {
        drawBitmapContainOrCover(ctx, exact, vw, vh);
        lastDrawnIndex = targetIndex;
        canvas.dataset.frameIndex = String(startOffset + targetIndex + 1);
        canvas.dataset.totalFrames = String(manifest.frames.length);
        cache.prefetchAround(targetIndex, 10);
        return;
      }

      const nearest = cache.getNearestSync(targetIndex);
      if (nearest) {
        drawBitmapContainOrCover(ctx, nearest.bitmap, vw, vh);
      }

      cache.prefetchAround(targetIndex, 10);
      void cache.load(targetIndex).then((loaded) => {
        if (!loaded) return;
        const currentTarget = getTargetIndexFromScroll();
        const shouldDraw =
          reducedMotion ||
          lastDrawnIndex === -1 ||
          Math.abs(targetIndex - currentTarget) <= Math.abs(lastDrawnIndex - currentTarget);
        if (shouldDraw) {
          const size = syncCanvasSize();
          drawBitmapContainOrCover(ctx, loaded, size.vw, size.vh);
          lastDrawnIndex = targetIndex;
          canvas.dataset.frameIndex = String(startOffset + targetIndex + 1);
          canvas.dataset.totalFrames = String(manifest.frames.length);
        }
      });
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        renderFrame(getTargetIndexFromScroll());
      });
    };

    const onResize = () => {
      lastDrawnIndex = -1;
      onScrollOrResize();
    };

    const onStillStep = (e: Event) => {
      const custom = e as CustomEvent<number>;
      renderFrame(custom.detail, true);
    };

    renderFrame(reducedMotion ? stillIndexRef.current : getTargetIndexFromScroll(), true);

    if (!reducedMotion) {
      window.addEventListener('scroll', onScrollOrResize, { passive: true });
    } else {
      window.addEventListener('marina:still-step', onStillStep);
    }
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('marina:still-step', onStillStep);
      cache.dispose();
    };
  }, [frameUrls, manifest.frames.length, sequenceTwoStart, startOffset, reducedMotion]);

  const totalFrames = frameUrls.length;
  const stepSize = Math.max(1, Math.round(totalFrames / 16));

  return (
    <section
      ref={sectionRef}
      id="tour"
      className={`tour-section tour-section--extended${reducedMotion ? ' tour-section--reduced' : ''}`}
      aria-label="Marina Tower architectural scroll tour"
    >
      <div className="tour-sticky">
        <canvas ref={canvasRef} className="tour-canvas" />
        <div className="tour-vignette" aria-hidden="true" />

        <div className="tour-topbar tour-topbar--end">
          <div className="tour-badge-group">
            <span className="tour-level-pill">Level {String(selectedLevel).padStart(2, '0')}</span>
            <span className="tour-sample-pill">Sample residence</span>
          </div>
        </div>

        <div ref={captionRef} className="tour-caption" data-visible="true" aria-live="polite">
          <p ref={captionTextRef} className="tour-caption-text" />
        </div>

        {reducedMotion && (
          <div className="tour-hud-bottom">
            <div className="tour-reduced-controls">
              <button
                type="button"
                className="tour-step-btn"
                disabled={stillIndex === 0}
                onClick={() =>
                  setStillIndex((i) => {
                    const next = Math.max(0, i - stepSize);
                    window.dispatchEvent(new CustomEvent('marina:still-step', { detail: next }));
                    return next;
                  })
                }
              >
                Previous
              </button>
              <span ref={frameCounterRef} className="tour-counter">
                001 / {totalFrames}
              </span>
              <button
                type="button"
                className="tour-step-btn"
                disabled={stillIndex >= totalFrames - 1}
                onClick={() =>
                  setStillIndex((i) => {
                    const next = Math.min(totalFrames - 1, i + stepSize);
                    window.dispatchEvent(new CustomEvent('marina:still-step', { detail: next }));
                    return next;
                  })
                }
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
