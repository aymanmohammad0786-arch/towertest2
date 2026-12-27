import type { Point2D } from '../types/tower';

export interface CoverTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  renderedWidth: number;
  renderedHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  imageWidth: number;
  imageHeight: number;
  dpr: number;
}

/**
 * Shared object-fit: cover coordinate transform used by both Canvas and SVG overlays.
 * Accounts for source dimensions, viewport dimensions, scaling, object-position, and DPR.
 */
export function computeCoverTransform(
  imageWidth: number,
  imageHeight: number,
  viewportWidth: number,
  viewportHeight: number,
  positionX = 0.42,
  positionY = 0.5,
  dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
): CoverTransform {
  const safeImgW = Math.max(1, imageWidth);
  const safeImgH = Math.max(1, imageHeight);
  const safeVw = Math.max(1, viewportWidth);
  const safeVh = Math.max(1, viewportHeight);

  const scale = Math.max(safeVw / safeImgW, safeVh / safeImgH);
  const renderedWidth = safeImgW * scale;
  const renderedHeight = safeImgH * scale;
  const offsetX = (safeVw - renderedWidth) * positionX;
  const offsetY = (safeVh - renderedHeight) * positionY;

  return {
    scale,
    offsetX,
    offsetY,
    renderedWidth,
    renderedHeight,
    viewportWidth: safeVw,
    viewportHeight: safeVh,
    imageWidth: safeImgW,
    imageHeight: safeImgH,
    dpr,
  };
}

export function imageToViewport(point: Point2D, transform: CoverTransform): Point2D {
  return [
    transform.offsetX + point[0] * transform.scale,
    transform.offsetY + point[1] * transform.scale,
  ];
}

export function viewportToImage(point: Point2D, transform: CoverTransform): Point2D {
  return [
    (point[0] - transform.offsetX) / transform.scale,
    (point[1] - transform.offsetY) / transform.scale,
  ];
}
