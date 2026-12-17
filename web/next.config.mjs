/** @type {import('next').NextConfig} */
const config = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  outputFileTracingRoot: new URL("..", import.meta.url).pathname,
  basePath: process.env.NEXT_BASE_PATH || undefined,
};
export default config;
