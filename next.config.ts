import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pre-render every page to static HTML in ./out (served by Cloudflare, see wrangler.jsonc).
  output: "export",
  // Keep the existing URL shape (/villas/ocean-front-villa-6/) so links and SEO carry over.
  trailingSlash: true,
  // Static export has no image-optimization server; images are pre-sized at build time instead.
  images: { unoptimized: true },
};

export default nextConfig;
