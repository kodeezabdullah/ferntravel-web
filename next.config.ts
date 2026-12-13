import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 75 is the Next.js default; 90 is used for full-screen scene photos.
    qualities: [75, 90],
  },
};

export default nextConfig;
