/** Static export: everything in out/ can be served by Cloudflare Pages as plain files. */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false
};

export default nextConfig;
