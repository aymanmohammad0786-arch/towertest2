import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { computeCoverTransform } from '../../lib/coordinates';
import type { ParsedFloorsData } from '../../lib/floors';
import { FloorOverlay } from '../FloorOverlay/FloorOverlay';
import { FloorSelector } from '../FloorSelector/FloorSelector';

interface TowerOpeningProps {
  floorsData: ParsedFloorsData;
  selectedLevel: number;
  isActive: boolean;
  isTransitioning: boolean;
  cameraRef: RefObject<HTMLDivElement | null>;
  onSelectLevel: (level: number) => void;
  onEnterFloor: (level: number) => void;
}

export function TowerOpening({
  floorsData,
  selectedLevel,
  isActive,
  isTransitioning,
  cameraRef,
  onSelectLevel,
  onEnterFloor,
}: TowerOpeningProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [hoveredLevel, setHoveredLevel] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setViewport({
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(1, Math.round(rect.height)),
      });
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  const isMobile = viewport.width <= 768;
  const positionX = isMobile ? 0.37 : 0.42;
  const positionY = isMobile ? 0.38 : 0.5;

  const transform = useMemo(
    () =>
      computeCoverTransform(
        floorsData.imageWidth,
        floorsData.imageHeight,
        viewport.width,
        viewport.height,
        positionX,
        positionY
      ),
    [floorsData.imageWidth, floorsData.imageHeight, viewport.width, viewport.height, positionX, positionY]
  );

  const levels = useMemo(
    () => floorsData.floors.map((f) => f.level),
    [floorsData.floors]
  );

  useEffect(() => {
    if (!isActive || isTransitioning) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (e.key === 'Enter' && tag === 'INPUT') {
          e.preventDefault();
          onEnterFloor(selectedLevel);
        }
        return;
      }

      const idx = levels.indexOf(selectedLevel);
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = levels[Math.min(levels.length - 1, idx + 1)];
        if (next !== undefined) onSelectLevel(next);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = levels[Math.max(0, idx - 1)];
        if (prev !== undefined) onSelectLevel(prev);
      } else if (e.key === 'Enter' && tag !== 'BUTTON') {
        e.preventDefault();
        onEnterFloor(selectedLevel);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, isTransitioning, levels, selectedLevel, onSelectLevel, onEnterFloor]);

  return (
    <section
      id="tower"
      className="tower-stage"
      aria-label="Marina Tower interactive floor selection"
    >
      <div className="tower-viewport" ref={containerRef}>
        <div className="tower-camera" ref={cameraRef}>
          <img
            src="/images/tower.webp"
            alt="Marina Tower at dusk overlooking the waterfront"
            className="tower-image"
            style={{
              objectPosition: `${positionX * 100}% ${positionY * 100}%`,
            }}
            draggable={false}
          />
          <div className="tower-vignette" aria-hidden="true" />
          <FloorOverlay
            floors={floorsData.floors}
            transform={transform}
            selectedLevel={selectedLevel}
            hoveredLevel={isTransitioning ? null : hoveredLevel}
            onHover={setHoveredLevel}
            onSelect={onSelectLevel}
            onEnter={onEnterFloor}
          />
        </div>
      </div>

      {!isTransitioning && (
        <FloorSelector selectedLevel={selectedLevel} />
      )}
    </section>
  );
}
