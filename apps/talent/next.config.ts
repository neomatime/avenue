import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@avenue/ui"],
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
