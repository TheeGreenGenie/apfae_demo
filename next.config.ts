import type { NextConfig } from "next";

// GitHub Pages serves project sites from /<repo-name>/. The Pages workflow sets
// PAGES_BASE_PATH from the repository name; local dev leaves it empty.
const basePath = process.env.PAGES_BASE_PATH ?? "";

// Fix the build time once in the parent process. Build workers inherit it, so server-rendered
// HTML and client bundles agree (a per-worker timestamp causes hydration mismatches).
process.env.AFROPLUS_BUILD_TIME ??= new Date().toISOString();

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_BUILD_TIME: process.env.AFROPLUS_BUILD_TIME,
    // Public URL of the deployed demo (for QR codes); empty for local builds.
    NEXT_PUBLIC_SITE_URL: process.env.SITE_URL ?? "",
  },
};

export default nextConfig;
