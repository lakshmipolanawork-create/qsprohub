import type { NextConfig } from "next";

const isDemo = process.env.DEMO_MODE !== "false";

const nextConfig: NextConfig = {
  // AGENTS.md is a hand-written project document; stop `next dev` editing it.
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  // The development badge would cover the dashboard's bottom bar.
  devIndicators: false,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          ...(isDemo ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
        ],
      },
    ];
  },
};

export default nextConfig;
