/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Lets a dev server run next to the local admin server without sharing build files.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  experimental: {
    // Server Actions are stable in 14.x; keep the bodySizeLimit generous for admin uploads.
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;
