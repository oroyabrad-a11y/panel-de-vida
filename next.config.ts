import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // App "Mi Plan · Comida y Gym" (archivos estáticos en public/mi-plan)
  async rewrites() {
    return [{ source: "/mi-plan", destination: "/mi-plan/index.html" }];
  },
  async headers() {
    return [
      {
        source: "/mi-plan/sw.js",
        headers: [
          { key: "Service-Worker-Allowed", value: "/mi-plan" },
          { key: "Cache-Control", value: "no-cache" },
        ],
      },
      {
        source: "/mi-plan/:file((?!vendor/|icon).*\\.(?:js|css|html|json))",
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      },
    ];
  },
};

export default nextConfig;
