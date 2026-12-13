import type { NextConfig } from "next";

// Static export: the app is built to plain files and served from /stays on the existing static site.
// Cache Components and Partial Prefetching are not supported with static exports in this Next.js version, so they are off.
const nextConfig: NextConfig = {
  output: "export",
  basePath: "/stays",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
