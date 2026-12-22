import type { NextConfig } from "next";

// Static files for GitHub Pages. The address is social.kinsppl.com; if the site is ever shown under
// a folder (kinsppl.github.io/social), the deploy step passes that folder in NEXT_PUBLIC_BASE_PATH.
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
