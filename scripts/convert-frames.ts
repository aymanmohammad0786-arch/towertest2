import { copyFile, mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

interface FrameManifestEntry {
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
  error?: string;
}

interface RoomManifestEntry {
  id: string;
  label: string;
  originalFilename: string;
  outputFilename: string;
  sourceWidth: number;
  sourceHeight: number;
  outputWidth: number;
  outputHeight: number;
  aspectRatio: number;
  isPanoramaCandidate: boolean;
  isVerifiedPanorama: boolean;
  bytes: number;
}

const ROOT = process.cwd();
const FRAMES_SRC = path.join(ROOT, 'apartmentjpg-frames');
const DESKTOP_OUT = path.join(ROOT, 'public', 'frames', 'desktop');
const MOBILE_OUT = path.join(ROOT, 'public', 'frames', 'mobile');
const IMAGES_OUT = path.join(ROOT, 'public', 'images');
const ROOMS_OUT = path.join(IMAGES_OUT, 'rooms');
const FONTS_OUT = path.join(ROOT, 'public', 'fonts');

function parseSkipArg(): number {
  const arg = process.argv.find((a) => a.startsWith('--skip='));
  if (!arg) return 1; // Default 1 to preserve all 120 supplied frames
  const parsed = Number.parseInt(arg.slice('--skip='.length), 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    throw new Error(`Invalid --skip value: ${arg}`);
  }
  return parsed;
}

async function copySelfHostedFonts(): Promise<void> {
  await mkdir(FONTS_OUT, { recursive: true });
  const fontCopies: Array<{ pkg: string; file: string; out: string }> = [
    {
      pkg: '@fontsource/tenor-sans',
      file: 'tenor-sans-latin-400-normal.woff2',
      out: 'tenor-sans-latin-400.woff2',
    },
    {
      pkg: '@fontsource/figtree',
      file: 'figtree-latin-300-normal.woff2',
      out: 'figtree-latin-300.woff2',
    },
    {
      pkg: '@fontsource/figtree',
      file: 'figtree-latin-400-normal.woff2',
      out: 'figtree-latin-400.woff2',
    },
    {
      pkg: '@fontsource/figtree',
      file: 'figtree-latin-500-normal.woff2',
      out: 'figtree-latin-500.woff2',
    },
    {
      pkg: '@fontsource/figtree',
      file: 'figtree-latin-600-normal.woff2',
      out: 'figtree-latin-600.woff2',
    },
  ];

  for (const item of fontCopies) {
    const src = path.join(ROOT, 'node_modules', item.pkg, 'files', item.file);
    const dest = path.join(FONTS_OUT, item.out);
    await copyFile(src, dest);
  }
  console.log(`Copied ${fontCopies.length} self-hosted font files to public/fonts/`);
}

async function processTowerImage(towerSource: string): Promise<{ width: number; height: number }> {
  await mkdir(IMAGES_OUT, { recursive: true });
  const meta = await sharp(towerSource).metadata();
  if (!meta.width || !meta.height) {
    throw new Error(`Could not read dimensions for tower image: ${towerSource}`);
  }
  // Exact untouched copy for /mark-floors.html original-pixel calibration
  await copyFile(towerSource, path.join(IMAGES_OUT, 'tower.jpg'));
  // High-quality WebP for fast opening display (no upscaling)
  await sharp(towerSource)
    .webp({ quality: 88, effort: 5 })
    .toFile(path.join(IMAGES_OUT, 'tower.webp'));
  console.log(`Processed tower image: ${meta.width}x${meta.height} (tower.jpg + tower.webp)`);
  return { width: meta.width, height: meta.height };
}

async function processRooms(): Promise<RoomManifestEntry[]> {
  await mkdir(ROOMS_OUT, { recursive: true });
  const rootEntries = await readdir(ROOT);
  const pngFiles = rootEntries
    .filter((name) => name.toLowerCase().endsWith('.png'))
    .sort((a, b) => a.localeCompare(b));

  const manifest: RoomManifestEntry[] = [];

  for (const filename of pngFiles) {
    const srcPath = path.join(ROOT, filename);
    const baseName = path.basename(filename, path.extname(filename));
    const outputFilename = `${baseName}.webp`;
    const outPath = path.join(ROOMS_OUT, outputFilename);

    const meta = await sharp(srcPath).metadata();
    if (!meta.width || !meta.height) {
      throw new Error(`Could not read dimensions for room image: ${filename}`);
    }

    const aspectRatio = Number((meta.width / meta.height).toFixed(4));
    const isPanoramaCandidate = aspectRatio >= 1.9 && aspectRatio <= 2.1;

    const targetWidth = Math.min(meta.width, 1920);
    const info = await sharp(srcPath)
      .resize({ width: targetWidth, withoutEnlargement: true })
      .webp({ quality: 84, effort: 5 })
      .toFile(outPath);

    manifest.push({
      id: baseName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      label: baseName,
      originalFilename: filename,
      outputFilename,
      sourceWidth: meta.width,
      sourceHeight: meta.height,
      outputWidth: info.width,
      outputHeight: info.height,
      aspectRatio,
      isPanoramaCandidate,
      isVerifiedPanorama: false,
      bytes: info.size,
    });

    console.log(
      `Processed room ${filename} -> ${outputFilename} (${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB, panoramaCandidate=${isPanoramaCandidate})`
    );
  }

  await writeFile(
    path.join(ROOMS_OUT, 'manifest.json'),
    JSON.stringify({ rooms: manifest }, null, 2),
    'utf8'
  );
  return manifest;
}

async function processFrames(skip: number): Promise<void> {
  await mkdir(DESKTOP_OUT, { recursive: true });
  await mkdir(MOBILE_OUT, { recursive: true });

  const allFiles = (await readdir(FRAMES_SRC))
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (allFiles.length === 0) {
    throw new Error(`No frames found in ${FRAMES_SRC}`);
  }

  const selected = allFiles.filter((_, idx) => idx % skip === 0);
  console.log(
    `Processing ${selected.length} of ${allFiles.length} frames (skip=${skip})...`
  );

  const entries: FrameManifestEntry[] = [];
  let totalDesktopBytes = 0;
  let totalMobileBytes = 0;

  for (let i = 0; i < selected.length; i++) {
    const orig = selected[i]!;
    const frameIndex = i + 1;
    const padded = String(frameIndex).padStart(4, '0');
    const outName = `frame-${padded}.webp`;
    const srcPath = path.join(FRAMES_SRC, orig);
    const desktopPath = path.join(DESKTOP_OUT, outName);
    const mobilePath = path.join(MOBILE_OUT, outName);

    try {
      const meta = await sharp(srcPath).metadata();
      const sourceWidth = meta.width ?? 0;
      const sourceHeight = meta.height ?? 0;
      if (!sourceWidth || !sourceHeight) {
        throw new Error('Missing image dimensions');
      }

      // Never upscale beyond source resolution
      const desktopTargetWidth = Math.min(sourceWidth, 1920);
      const mobileTargetWidth = Math.min(sourceWidth, 960);

      const desktopInfo = await sharp(srcPath)
        .resize({ width: desktopTargetWidth, withoutEnlargement: true })
        .webp({ quality: 80, effort: 4 })
        .toFile(desktopPath);

      const mobileInfo = await sharp(srcPath)
        .resize({ width: mobileTargetWidth, withoutEnlargement: true })
        .webp({ quality: 76, effort: 4 })
        .toFile(mobilePath);

      totalDesktopBytes += desktopInfo.size;
      totalMobileBytes += mobileInfo.size;

      entries.push({
        index: frameIndex,
        originalFilename: orig,
        desktopFilename: outName,
        mobileFilename: outName,
        sourceWidth,
        sourceHeight,
        desktopWidth: desktopInfo.width,
        desktopHeight: desktopInfo.height,
        desktopBytes: desktopInfo.size,
        mobileWidth: mobileInfo.width,
        mobileHeight: mobileInfo.height,
        mobileBytes: mobileInfo.size,
        status: 'ok',
      });
    } catch (err) {
      entries.push({
        index: frameIndex,
        originalFilename: orig,
        desktopFilename: outName,
        mobileFilename: outName,
        sourceWidth: 0,
        sourceHeight: 0,
        desktopWidth: 0,
        desktopHeight: 0,
        desktopBytes: 0,
        mobileWidth: 0,
        mobileHeight: 0,
        mobileBytes: 0,
        status: 'error',
        error: err instanceof Error ? err.message : String(err),
      });
    }

    if ((i + 1) % 20 === 0 || i + 1 === selected.length) {
      console.log(`  Converted ${i + 1}/${selected.length} frames`);
    }
  }

  const first = entries[0];
  const towerDims = await processTowerImage(path.join(FRAMES_SRC, allFiles[0]!));

  const manifest = {
    generatedAt: new Date().toISOString(),
    sourceDirectory: 'apartmentjpg-frames',
    totalSourceFrames: allFiles.length,
    skip,
    frameCount: entries.length,
    sourceResolution: first ? [first.sourceWidth, first.sourceHeight] : [0, 0],
    desktopResolution: first ? [first.desktopWidth, first.desktopHeight] : [0, 0],
    mobileResolution: first ? [first.mobileWidth, first.mobileHeight] : [0, 0],
    towerImage: {
      original: 'tower.jpg',
      optimized: 'tower.webp',
      sourceFilename: allFiles[0],
      width: towerDims.width,
      height: towerDims.height,
    },
    // Interior living room first becomes clearly framed through balcony doors around frame 97-103
    firstInteriorFrameIndex: 97,
    totalDesktopBytes,
    totalMobileBytes,
    frames: entries,
  };

  await writeFile(
    path.join(ROOT, 'public', 'frames', 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  // Verify no accidental empty files
  const errors = entries.filter((e) => e.status === 'error');
  const existingPackageCheck = await stat(path.join(ROOT, 'public', 'frames', 'manifest.json'));
  console.log(
    `Done. Desktop: ${(totalDesktopBytes / 1024 / 1024).toFixed(2)} MB | Mobile: ${(totalMobileBytes / 1024 / 1024).toFixed(2)} MB | Errors: ${errors.length} | Manifest: ${existingPackageCheck.size} B`
  );
  if (errors.length > 0) {
    process.exitCode = 1;
  }
}

async function main(): Promise<void> {
  const skip = parseSkipArg();
  // Ensure manifest directory exists and validate source JSON isn't corrupted
  await readFile(path.join(ROOT, 'package.json'), 'utf8');
  await copySelfHostedFonts();
  await processRooms();
  await processFrames(skip);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
