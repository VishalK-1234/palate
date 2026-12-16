import type { NextConfig } from "next";

// Plain static + client-rendered app: no caching features needed for the demo.
const nextConfig: NextConfig = {
  cacheComponents: false,
  partialPrefetching: false,
  devIndicators: false, // hide the Next.js badge in the corner during `npm run dev`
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
