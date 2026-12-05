import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  /**
   * Proxy /api/* → API_URL/* (server-side, no CORS).
   * Dev:    API_URL=http://localhost:8080 (.env.nest-dev)
   * Docker: API_URL   (docker-compose environment)
   */
  async rewrites() {
    const api = (process.env.API_URL || "http://localhost:8080").replace(/\/+$/, "");
    return ["auth", "admin", "categories", "posts", "users", "images", "comments"].map((r) => ({
      source: `/api/${r}/:path*`,
      destination: `${api}/${r}/:path*`,
    }));
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }, { hostname: "res.cloudinary.com" }],
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  output: "standalone",
};

export default nextConfig;
