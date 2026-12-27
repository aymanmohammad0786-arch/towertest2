export type Point2D = [number, number];

export interface FloorsJson {
  image: [number, number];
  firstLevel: number;
  lines: Point2D[][];
  calibration?: 'sample' | 'verified';
}

export interface FloorGeometry {
  level: number;
  /** Ordered polygon points in original image pixels */
  polygon: Point2D[];
  /** Centroid in original image pixels */
  center: Point2D;
}

export interface FloorDemoInfo {
  homeType: string;
  price: string;
  availability: string;
}

export interface FrameManifestEntry {
  index: number;
  originalFilename: string;
  desktopFilename: string;
  mobileFilename: string;
  sourceWidth: number;
  sourceHeight: number;
  desktopWidth: number;
  desktopHeight: number;
  desktopBytes: number;
  mobileWidth: number;
  mobileHeight: number;
  mobileBytes: number;
  status: 'ok' | 'error';
}

export interface FrameManifest {
  frameCount: number;
  sourceResolution: [number, number];
  desktopResolution: [number, number];
  mobileResolution: [number, number];
  firstInteriorFrameIndex: number;
  sequenceTwoStartIndex?: number;
  sequenceCounts?: Record<string, number>;
  frames: FrameManifestEntry[];
}
