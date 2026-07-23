import type { NextConfig } from "next";

// Allow LAN access in dev mode (e.g. http://10.242.100.249:3000).
// Next.js blocks cross-origin requests to dev resources (HMR, /_next/font/*)
// by default when the browser origin host differs from "localhost".
// The START-* scripts auto-detect the machine's LAN IP and export it as
// ALLOWED_DEV_ORIGINS (comma-separated list of hostnames / host:port).
//
// You can also set it manually, e.g.:
//   ALLOWED_DEV_ORIGINS="10.242.100.249,192.168.1.42" npm run dev
const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Bypass Next.js image proxy — external images (RAWG CDN) load
  // directly in the browser instead of being proxied through the server.
  // This is the correct setting for a self-hosted local app, especially
  // when accessed over WiFi/LAN where the double-hop causes slow loading.
  images: {
    unoptimized: true,
  },
  // Only attach the option when we actually have origins to allow,
  // so production builds are unaffected.
  ...(allowedDevOrigins.length > 0 ? { allowedDevOrigins } : {}),
};

export default nextConfig;
