import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Authenticated views use request cookies and live PostgreSQL reads.
  cacheComponents: false,
  partialPrefetching: false,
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
