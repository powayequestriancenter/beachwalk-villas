// One-off / occasional: shrink the original photos in public/images in place.
//   npm run images:optimize
// - JPEGs wider than 2000px are resized to 2000px; all are re-encoded (mozjpeg, q82)
//   with metadata stripped and EXIF rotation applied.
// - PNGs are recompressed losslessly.
// A file is only overwritten when the result is smaller. Commit the results.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("public/images");
const MAX_WIDTH = 2000;

async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else yield p;
  }
}

let before = 0;
let after = 0;
for await (const file of walk(ROOT)) {
  const ext = path.extname(file).toLowerCase();
  if (![".jpg", ".jpeg", ".png"].includes(ext)) continue;
  const input = await fs.readFile(file);
  const img = sharp(input).rotate();
  const { width = 0 } = await img.metadata();
  if (width > MAX_WIDTH) img.resize({ width: MAX_WIDTH });
  const output =
    ext === ".png"
      ? await img.png({ compressionLevel: 9, effort: 10 }).toBuffer()
      : await img.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  before += input.length;
  if (output.length < input.length) {
    await fs.writeFile(file, output);
    after += output.length;
  } else {
    after += input.length;
  }
}
console.log(`public/images: ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB`);
