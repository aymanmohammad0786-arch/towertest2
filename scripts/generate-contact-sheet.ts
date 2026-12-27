import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp, { type OverlayOptions } from 'sharp';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'public', 'frames', 'desktop');
const OUT_FILE = path.join(ROOT, 'contact-sheet-processed.jpg');

async function generateContactSheet(): Promise<void> {
  const files = (await readdir(SRC_DIR))
    .filter((f) => f.endsWith('.webp'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const step = Math.max(1, Math.floor(files.length / 20));
  const picks = files.filter((_, i) => i % step === 0 || i === files.length - 1).slice(0, 20);

  const cols = 4;
  const rows = Math.ceil(picks.length / cols);
  const tw = 320;
  const th = 180;
  const pad = 8;

  const composites: OverlayOptions[] = [];
  for (let i = 0; i < picks.length; i++) {
    const file = picks[i]!;
    const buf = await sharp(path.join(SRC_DIR, file)).resize(tw, th).toBuffer();
    const col = i % cols;
    const row = Math.floor(i / cols);
    composites.push({
      input: buf,
      left: pad + col * (tw + pad),
      top: pad + row * (th + pad),
    });
  }

  await sharp({
    create: {
      width: cols * (tw + pad) + pad,
      height: rows * (th + pad) + pad,
      channels: 3,
      background: { r: 10, g: 10, b: 10 },
    },
  })
    .composite(composites)
    .jpeg({ quality: 88 })
    .toFile(OUT_FILE);

  console.log(`Generated ${OUT_FILE} with ${picks.length} thumbnails.`);
}

generateContactSheet().catch((err) => {
  console.error(err);
  process.exit(1);
});
