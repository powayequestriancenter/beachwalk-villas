import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Page copy is prose; quotes and apostrophes render fine in JSX text.
      "react/no-unescaped-entities": "off",
      // Static export serves images as-is (images.unoptimized); they are pre-sized
      // at build time instead (Phase 4), so next/image adds little over <img>.
      "@next/next/no-img-element": "off",
    },
  },
  { ignores: [".next/**", "out/**", "next-env.d.ts"] },
];

export default config;
