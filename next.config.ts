import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Browser regressions run against an isolated production build beside the dev server.
  distDir: process.env.PORTFOLIO_QA_BUILD === "1" ? ".next-qa" : ".next",
  // Use webpack instead of turbopack to avoid memory issues
  turbopack: undefined,
};

export default nextConfig;
