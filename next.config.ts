import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Shows the link to the private tracker everywhere except the public deployment
  env: { NEXT_PUBLIC_TRACKER: process.env.VERCEL ? "" : "1" },
};

export default nextConfig;
