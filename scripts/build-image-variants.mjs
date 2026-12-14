// Builds resized WebP copies of every photo in public/images for next/image
// (runs automatically before `npm run dev` and `npm run build`).
//   public/images/a/b.jpg → public/_img/<width>/images/a/b.webp for each width
// Variants are never wider than the original. Up-to-date files are skipped.
// Output is git-ignored; it is regenerated on every build.
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import sharp from "sharp";
import { VARIANT_WIDTHS } from "../src/lib/image-widths.mjs";

const PUBLIC = path.resolve("public");
const SRC_DIR = path.join(PUBLIC, "images");
const OUT_DIR = path.join(PUBLIC, "_img");

async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else if (/\.(jpe?g|png)$/i.test(entry.name)) yield p;
  }
}

const mtime = (p) => fs.stat(p).then((s) => s.mtimeMs, () => 0);

const jobs = [];
for await (const file of walk(SRC_DIR)) jobs.push(file);

let made = 0;
async function processFile(file) {
  const rel = path.relative(PUBLIC, file).replace(/\.[a-z]+$/i, ".webp");
  const srcTime = await mtime(file);
  const targets = [];
  for (const w of VARIANT_WIDTHS) {
    const out = path.join(OUT_DIR, String(w), rel);
    if ((await mtime(out)) < srcTime) targets.push([w, out]);
  }
  if (!targets.length) return;
  const input = await fs.readFile(file);
  const { width = Infinity } = await sharp(input).metadata();
  for (const [w, out] of targets) {
    await fs.mkdir(path.dirname(out), { recursive: true });
    await sharp(input).rotate().resize({ width: Math.min(w, width) }).webp({ quality: 78 }).toFile(out);
    made++;
  }
}

const started = Date.now();
const queue = [...jobs];
await Promise.all(
  Array.from({ length: Math.max(2, os.availableParallelism?.() ?? 4) }, async () => {
    while (queue.length) await processFile(queue.shift());
  }),
);
console.log(`image variants: ${jobs.length} photos, ${made} files written in ${((Date.now() - started) / 1000).toFixed(1)}s`);
