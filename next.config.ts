import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/batch-valiente",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
