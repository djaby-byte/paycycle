import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: "export",
    basePath: "/paycyle",
    trailingSlash: true,
    images: {
        unoptimized: true
    }
};

export default nextConfig;