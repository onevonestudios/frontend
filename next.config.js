const path = require("path");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Monorepo: repo root also has bun.lock; pin Turbopack to this app directory.
  turbopack: {
    root: path.join(__dirname),
  },
  output: "standalone", // Required for optimized Docker builds
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "recharts",
      "date-fns",
      "@radix-ui/react-icons",
    ],
  },
  async redirects() {
    return [
      { source: "/tournament-bracket", destination: "/champions-league/bracket", permanent: true },
    ];
  },
  async rewrites() {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendUrl}/api/v1/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.discordapp.com" },
      { protocol: "https", hostname: "static-cdn.jtvnw.net" },
      { protocol: "https", hostname: "api.dicebear.com" },
    ],
  },
};

module.exports = nextConfig;
