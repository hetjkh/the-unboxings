import type { NextConfig } from "next";

/** 31 days — Vercel Image Optimization max recommended TTL */
const IMAGE_CACHE_TTL = 60 * 60 * 24 * 31;

const nextConfig: NextConfig = {
  // Parent folder has a stray package-lock.json; pin Turbopack to this app.
  turbopack: {
    root: __dirname,
  },
  serverExternalPackages: ["sharp"],
  images: {
    // Bypass Vercel Image Optimization — Hobby/pro quota 402s break /_next/image.
    // Assets are already WebP (upload pipeline + public/); serve them as static files.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.theunboxing.ae",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "*.blob.vercel-storage.com",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["gsap", "lenis"],
  },
  async headers() {
    return [
      {
        // Static site images — long CDN/browser cache; allow refresh after TTL
        source: "/:path*\\.:extension(jpg|jpeg|png|webp|avif|gif|svg|ico)",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${IMAGE_CACHE_TTL}, stale-while-revalidate=86400`,
          },
        ],
      },
      {
        // Hero + experience videos — long CDN/browser cache
        source: "/:path*\\.:extension(webm|mp4)",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${IMAGE_CACHE_TTL}, stale-while-revalidate=86400`,
          },
        ],
      },
      {
        // Uploaded files use unique names — safe to cache immutably
        source: "/uploads/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${IMAGE_CACHE_TTL}, immutable`,
          },
        ],
      },
      {
        source: "/admin",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/catalogue.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/luxury-catalogue/index.html",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/women", destination: "/products", permanent: true },
      { source: "/handbags", destination: "/products", permanent: true },
      { source: "/gifts/graduation", destination: "/products", permanent: true },
      { source: "/product-catalogue", destination: "/catalogue", permanent: true },
      { source: "/request-a-quote", destination: "/contact-us", permanent: true },
    ];
  },
};

export default nextConfig;
