import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dxj0gqv1e/image/upload/**",
      },
      {
        hostname: " https://res.cloudinary.com",
        protocol: "https",
        pathname: "/**",
      },

    ],
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
