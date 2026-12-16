// next/image loader for the static export: points each srcset entry at a WebP
// variant pre-built by scripts/build-image-variants.mjs, e.g.
//   /images/sdbg/villa-6/01.jpg @ 640w → /_img/640/images/sdbg/villa-6/01.webp
// Anything else (SVG, external URLs) is returned unchanged.
import { VARIANT_WIDTHS } from "./image-widths.mjs";

const OPTIMIZABLE = /^\/images\/.+\.(jpe?g|png)$/i;

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  if (!OPTIMIZABLE.test(src)) return src;
  const w = VARIANT_WIDTHS.find((v) => v >= width) ?? VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1];
  return `/_img/${w}${src.replace(/\.[a-z]+$/i, "")}.webp`;
}
