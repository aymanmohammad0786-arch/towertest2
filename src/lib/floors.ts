import type { FloorGeometry, FloorsJson, Point2D } from '../types/tower';

export interface ParsedFloorsData {
  imageWidth: number;
  imageHeight: number;
  firstLevel: number;
  floors: FloorGeometry[];
  isSample: boolean;
}

export function validateFloorsJson(data: unknown): FloorsJson {
  if (!data || typeof data !== 'object') {
    throw new Error('floors.json must be a JSON object.');
  }
  const candidate = data as Partial<FloorsJson>;
  if (
    !Array.isArray(candidate.image) ||
    candidate.image.length !== 2 ||
    typeof candidate.image[0] !== 'number' ||
    typeof candidate.image[1] !== 'number' ||
    candidate.image[0] <= 0 ||
    candidate.image[1] <= 0
  ) {
    throw new Error('floors.json must include valid [width, height] image dimensions.');
  }
  const [imgW, imgH] = candidate.image;

  if (typeof candidate.firstLevel !== 'number' || !Number.isInteger(candidate.firstLevel)) {
    throw new Error('floors.json must include an integer firstLevel.');
  }

  if (!Array.isArray(candidate.lines) || candidate.lines.length < 2) {
    throw new Error('floors.json must include at least two boundary lines.');
  }
  if (candidate.lines.length % 2 !== 0) {
    throw new Error('floors.json must contain an even number of lines (2 per floor).');
  }

  for (let i = 0; i < candidate.lines.length; i++) {
    const line = candidate.lines[i];
    if (!Array.isArray(line) || line.length < 2) {
      throw new Error(`Line ${i + 1} must contain at least 2 points.`);
    }
    for (let j = 0; j < line.length; j++) {
      const pt = line[j];
      if (
        !Array.isArray(pt) ||
        pt.length !== 2 ||
        typeof pt[0] !== 'number' ||
        typeof pt[1] !== 'number'
      ) {
        throw new Error(`Point ${j + 1} on line ${i + 1} must be [x, y] numbers.`);
      }
      if (pt[0] < 0 || pt[0] > imgW || pt[1] < 0 || pt[1] > imgH) {
        throw new Error(
          `Point [${pt[0]}, ${pt[1]}] on line ${i + 1} is outside image bounds (${imgW}x${imgH}).`
        );
      }
    }
  }

  return candidate as FloorsJson;
}

function computePolygonCenter(points: Point2D[]): Point2D {
  let sumX = 0;
  let sumY = 0;
  for (const [x, y] of points) {
    sumX += x;
    sumY += y;
  }
  const count = Math.max(1, points.length);
  return [sumX / count, sumY / count];
}

/**
 * Converts top-to-bottom boundary line pairs into residential floor polygons.
 * The first pair represents the highest floor; the last pair represents `firstLevel`.
 */
export function parseFloorsJson(raw: unknown): ParsedFloorsData {
  const data = validateFloorsJson(raw);
  const floorCount = data.lines.length / 2;
  const floors: FloorGeometry[] = [];

  for (let i = 0; i < floorCount; i++) {
    const topLine = data.lines[i * 2]!;
    const bottomLine = data.lines[i * 2 + 1]!;
    // Preserve click order along top boundary, then walk bottom boundary in reverse
    const polygon: Point2D[] = [...topLine, ...[...bottomLine].reverse()];
    // Top-to-bottom ordering: pair 0 is highest floor, pair (floorCount - 1) is firstLevel
    const level = data.firstLevel + (floorCount - 1 - i);
    floors.push({
      level,
      polygon,
      center: computePolygonCenter(polygon),
    });
  }

  // Sort ascending by level for sliders and keyboard navigation
  floors.sort((a, b) => a.level - b.level);

  return {
    imageWidth: data.image[0],
    imageHeight: data.image[1],
    firstLevel: data.firstLevel,
    floors,
    isSample: data.calibration === 'sample',
  };
}

export async function loadFloorsData(signal?: AbortSignal): Promise<ParsedFloorsData> {
  const res = await fetch('/floors.json', { signal, cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to load /floors.json (${res.status})`);
  }
  const json: unknown = await res.json();
  return parseFloorsJson(json);
}
