import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Archive was merged into Writing. permanent: true => 308.
      { source: "/archive", destination: "/writing#archive", permanent: true },
      // Public reviews were retired 2026-11-29 (readers are asked for an
      // Amazon review instead). Admin moderation at /admin/reviews stays.
      { source: "/reviews", destination: "/book", permanent: true },
    ];
  },
};

export default nextConfig;
