import { copyFile, mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

interface FrameManifestEntry {
  index: number;
  sourceFolder: string;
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

const ROOT = process.cwd();
const SEQ_FOLDERS = [
  { name: 'Drone-jpg-frames', label: 'tower-to-room' },
  { name: 'Drone1-jpg-frames (1)', label: 'room-to-bathroom' },
] as const;

const TOUR_OUT = path.join(ROOT, 'public', 'frames', 'tour');
const MANIFEST_PATH = path.join(ROOT, 'public', 'frames', 'manifest.json');

function naturalSort(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

async function main(): Promise<void> {
  // Replace only generated tour frames; NEVER touch original source folders
  await rm(TOUR_OUT, { recursive: true, force: true });
  await mkdir(TOUR_OUT, { recursive: true });

  const entries: FrameManifestEntry[] = [];
  let globalIndex = 0;
  let totalBytes = 0;
  const sequenceCounts: Record<string, number> = {};

  for (const seq of SEQ_FOLDERS) {
    const srcDir = path.join(ROOT, seq.name);
    const files = (await readdir(srcDir))
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      .sort(naturalSort);

    sequenceCounts[seq.name] = files.length;
    console.log(`Processing ${seq.name}: ${files.length} frames (direct lossless copy)...`);

    for (let i = 0; i < files.length; i++) {
      const orig = files[i]!;
      const srcPath = path.join(srcDir, orig);
      globalIndex += 1;
      const outName = `frame-${String(globalIndex).padStart(4, '0')}.jpg`;
      const destPath = path.join(TOUR_OUT, outName);

      try {
        // Direct byte-for-byte copy: 100% original pixel fidelity, zero re-encoding loss
        await copyFile(srcPath, destPath);
        const st = await stat(destPath);
        const meta = await sharp(srcPath).metadata();
        const width = meta.width ?? 1280;
        const height = meta.height ?? 720;
        totalBytes += st.size;

        entries.push({
          index: globalIndex,
          sourceFolder: seq.name,
          originalFilename: orig,
          desktopFilename: `tour/${outName}`,
          mobileFilename: `tour/${outName}`,
          sourceWidth: width,
          sourceHeight: height,
          desktopWidth: width,
          desktopHeight: height,
          desktopBytes: st.size,
          mobileWidth: width,
          mobileHeight: height,
          mobileBytes: st.size,
          status: 'ok',
        });
      } catch (err) {
        entries.push({
          index: globalIndex,
          sourceFolder: seq.name,
          originalFilename: orig,
          desktopFilename: `tour/${outName}`,
          mobileFilename: `tour/${outName}`,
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

      if (globalIndex % 80 === 0 || (seq === SEQ_FOLDERS[SEQ_FOLDERS.length - 1] && i === files.length - 1)) {
        console.log(`  Copied ${globalIndex} frames`);
      }
    }
  }

  const first = entries[0];
  const seq1Count = sequenceCounts['Drone-jpg-frames'] ?? 0;

  const manifest = {
    generatedAt: new Date().toISOString(),
    sourceDirectories: SEQ_FOLDERS.map((s) => s.name),
    sequenceCounts,
    processingMethod: 'direct-lossless-jpg-copy',
    skip: 1,
    frameCount: entries.length,
    sourceResolution: first ? [first.sourceWidth, first.sourceHeight] : [1280, 720],
    desktopResolution: first ? [first.desktopWidth, first.desktopHeight] : [1280, 720],
    mobileResolution: first ? [first.mobileWidth, first.mobileHeight] : [1280, 720],
    towerImage: {
      original: 'tower.jpg',
      optimized: 'tower.webp',
      sourceFilename: 'Drone-jpg-frames/ezgif-frame-001.jpg',
      width: first?.sourceWidth ?? 1280,
      height: first?.sourceHeight ?? 720,
    },
    // Interior footage begins in the later part of sequence 1; sequence 2 starts in the bedroom
    firstInteriorFrameIndex: Math.min(entries.length, Math.max(1, seq1Count - 95)),
    sequenceTwoStartIndex: seq1Count + 1,
    totalDesktopBytes: totalBytes,
    totalMobileBytes: totalBytes,
    frames: entries,
  };

  await writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');

  const errors = entries.filter((e) => e.status === 'error');
  console.log(
    `Done. Total frames: ${entries.length} | Size: ${(totalBytes / 1024 / 1024).toFixed(2)} MB | Errors: ${errors.length}`
  );
  if (errors.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
