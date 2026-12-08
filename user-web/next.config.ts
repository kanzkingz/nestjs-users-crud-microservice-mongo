import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // keep the dev "N" button away from the sidebar's Sign out link
  devIndicators: { position: "bottom-right" },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // monorepo root: pnpm keeps the real packages in ../node_modules/.pnpm
    root: path.join(__dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
