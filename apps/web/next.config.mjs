const isProd = process.env.NODE_ENV === "production";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  basePath: isProd ? "/nerv-ui" : "",
  assetPrefix: isProd ? "/nerv-ui/" : "",
  images: {
    unoptimized: true,
  },
  transpilePackages: ["@mdrbx/nerv-ui"],
};

export default nextConfig;
