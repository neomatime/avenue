import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@avenue/ui"],
  reactStrictMode: true,
  poweredByHeader: false,
  // Smaller image files, cached for a month.
  images: { formats: ["image/avif", "image/webp"], minimumCacheTTL: 2_678_400 },
};

export default nextConfig;
