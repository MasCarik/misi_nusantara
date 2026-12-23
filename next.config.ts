import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Turbopack runs webpack loaders (below: @tailwindcss/turbopack) in a child
    // process pool that connects over a loopback TCP socket. On Windows those
    // sockets can be refused with `EACCES`, which fails `next build` at
    // ./src/app/globals.css. Worker threads avoid the socket entirely.
    // See node_modules/next/dist/docs/app/api-reference/config/next-config-js/turbopackPluginRuntimeStrategy.md
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
