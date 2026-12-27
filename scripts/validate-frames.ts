import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

interface ManifestFrame {
  index: number;
  originalFilename: string;
  desktopFilename: string;
  mobileFilename: string;
  desktopWidth: number;
  desktopHeight: number;
  mobileWidth: number;
  mobileHeight: number;
  status: 'ok' | 'error';
}

interface Manifest {
  frameCount: number;
  frames: ManifestFrame[];
}

const ROOT = process.cwd();
const FRAMES_DIR = path.join(ROOT, 'public', 'frames');

async function validate(): Promise<void> {
  const raw = await readFile(path.join(FRAMES_DIR, 'manifest.json'), 'utf8');
  const manifest = JSON.parse(raw) as Manifest;

  let failures = 0;

  for (const f of manifest.frames) {
    if (f.status !== 'ok') {
      console.error(`Frame ${f.index} marked error in manifest (${f.originalFilename})`);
      failures++;
      continue;
    }

    for (const variant of ['desktop', 'mobile'] as const) {
      const filename = variant === 'desktop' ? f.desktopFilename : f.mobileFilename;
      const expectedW = variant === 'desktop' ? f.desktopWidth : f.mobileWidth;
      const expectedH = variant === 'desktop' ? f.desktopHeight : f.mobileHeight;
      const filePath = path.join(FRAMES_DIR, variant, filename);

      try {
        const st = await stat(filePath);
        if (st.size === 0) {
          console.error(`Empty file: ${filePath}`);
          failures++;
          continue;
        }
        const meta = await sharp(filePath).metadata();
        if (meta.width !== expectedW || meta.height !== expectedH) {
          console.error(
            `Dimension mismatch ${filePath}: got ${meta.width}x${meta.height}, expected ${expectedW}x${expectedH}`
          );
          failures++;
        }
      } catch (err) {
        console.error(`Failed reading ${filePath}:`, err);
        failures++;
      }
    }
  }

  console.log(
    `Validated ${manifest.frames.length} frame pairs (${manifest.frames.length * 2} files). Failures: ${failures}`
  );
  if (failures > 0) process.exit(1);
}

validate().catch((err) => {
  console.error(err);
  process.exit(1);
});
