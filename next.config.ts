import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // Keep file tracing inside this project so the parent workspace lockfile is ignored.
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
