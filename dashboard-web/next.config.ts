import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // keep the dev "N" button away from the sidebar's Sign out link
  devIndicators: { position: "bottom-right" },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // keep Next from treating a lockfile in the home folder as the project root
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
