import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Shows the tracker link locally, and online once the database is set up
  env: {
    NEXT_PUBLIC_TRACKER:
      !process.env.VERCEL || (process.env.VERCEL_ENV === "production" && (process.env.DATABASE_URL || process.env.THINKCAPITAL_DATABASE_URL) && process.env.TRACKER_KEY) ? "1" : "",
  },
};

export default nextConfig;
