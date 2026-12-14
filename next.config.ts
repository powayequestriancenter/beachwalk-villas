import type { NextConfig } from "next";
import { DEVICE_SIZES, IMAGE_SIZES } from "./src/lib/image-widths.mjs";

const nextConfig: NextConfig = {
  // Pre-render every page to static HTML in ./out (served by Cloudflare, see wrangler.jsonc).
  output: "export",
  // Keep the existing URL shape (/villas/ocean-front-villa-6/) so links and SEO carry over.
  trailingSlash: true,
  // Static export has no image-optimization server, so photos are resized at build
  // time (scripts/build-image-variants.mjs) and this loader points srcsets at them.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: DEVICE_SIZES,
    imageSizes: IMAGE_SIZES,
  },
};

export default nextConfig;
