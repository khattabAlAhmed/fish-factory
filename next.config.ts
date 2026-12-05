import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  experimental: {
    inlineCss: true,
    // One 404 page for both root layouts (src/app/global-not-found.tsx)
    globalNotFound: true,
    optimizePackageImports: ["lucide-react", "gsap"],
  },
};

export default nextConfig;
