import { useState } from 'react';
import { imageToViewport, type CoverTransform } from '../../lib/coordinates';
import type { FloorGeometry } from '../../types/tower';

interface FloorOverlayProps {
  floors: FloorGeometry[];
  transform: CoverTransform;
  selectedLevel: number;
  hoveredLevel: number | null;
  onHover: (level: number | null) => void;
  onSelect: (level: number) => void;
  onEnter: (level: number) => void;
}

export function FloorOverlay({
  floors,
  transform,
  selectedLevel,
  hoveredLevel,
  onHover,
  onSelect,
  onEnter,
}: FloorOverlayProps) {
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);

  return (
    <>
      <svg
        className="floor-overlay-svg"
        viewBox={`0 0 ${transform.viewportWidth} ${transform.viewportHeight}`}
        width={transform.viewportWidth}
        height={transform.viewportHeight}
        role="group"
        aria-label="Interactive residential floors"
      >
        <defs>
          <filter id="warm-window-glow" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="1 0 0 0 0.14  0 0.88 0 0 0.08  0 0 0.5 0 0  0 0 0 0.9 0"
              result="glow"
            />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {floors.map((floor) => {
          const pts = floor.polygon
            .map((pt) => {
              const [sx, sy] = imageToViewport(pt, transform);
              return `${sx.toFixed(1)},${sy.toFixed(1)}`;
            })
            .join(' ');

          const isSelected = floor.level === selectedLevel;
          const isHovered = floor.level === hoveredLevel;
          const className = [
            'floor-polygon',
            isSelected ? 'floor-polygon--selected' : '',
            isHovered ? 'floor-polygon--hovered' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <polygon
              key={floor.level}
              points={pts}
              className={className}
              role="button"
              tabIndex={isSelected ? 0 : -1}
              aria-label={`Level ${floor.level}`}
              aria-pressed={isSelected}
              onPointerEnter={(e) => {
                onHover(floor.level);
                setPointerPos({ x: e.clientX, y: e.clientY });
              }}
              onPointerMove={(e) => {
                setPointerPos({ x: e.clientX, y: e.clientY });
              }}
              onPointerLeave={() => {
                onHover(null);
                setPointerPos(null);
              }}
              onClick={() => {
                onSelect(floor.level);
                onEnter(floor.level);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(floor.level);
                  onEnter(floor.level);
                }
              }}
            />
          );
        })}
      </svg>

      {hoveredLevel !== null && pointerPos && (
        <div
          className="floor-hover-label"
          style={{ left: pointerPos.x, top: pointerPos.y }}
          aria-hidden="true"
        >
          Level {hoveredLevel}
        </div>
      )}
    </>
  );
}
