/** @type {import("next").NextConfig} */
const nextConfig = {
  images: {
    // Loader próprio: worker Cloudflare (se NEXT_PUBLIC_WORKER_URL) ou resize do CDN Shopify.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // URLs no formato da Shopify (catálogo da Meta, links antigos) -> página de produto da vitrine.
  // A query (?variant=, utm_*) é mantida pelo Next.
  async redirects() {
    return [{ source: "/products/:handle", destination: "/product/:handle", statusCode: 301 }];
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Ignora erros de TypeScript durante o build
    ignoreBuildErrors: true,
  },
  webpack: (config, { isServer }) => {
    // Fallbacks para variáveis globais do browser
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
      };
    }
    
    return config;
  },
};

export default nextConfig;
