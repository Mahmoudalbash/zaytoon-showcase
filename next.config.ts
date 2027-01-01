import type { NextConfig } from "next";
import { LARAVEL_API_URL } from "./src/lib/apiConfig";

const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Camera: menu photos. Location: delivery address. Nothing here uses the microphone.
  { key: "Permissions-Policy", value: "camera=(self), geolocation=(self), microphone=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
];

const nextConfig: NextConfig = {
  output: 'standalone',
  compress: true,
  poweredByHeader: false,
  // A menu saved on a phone lives at /menu/name/ (with the slash): yasmin and yasmin-2 stay two apps.
  skipTrailingSlashRedirect: true,
  // The build host reports far more CPUs than it has RAM for, so Next.js's
  // default (one static-generation worker per CPU) spawns enough workers to
  // exhaust memory and get SIGABRT-killed mid-build. Size the pool off
  // available memory instead, and cap it low as a hard ceiling.
  experimental: {
    memoryBasedWorkersCount: true,
    cpus: 2,
  },
  images: {
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60,
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: SECURITY_HEADERS,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.zaytoon.site',
          },
        ],
        destination: 'https://zaytoon.site/:path*',
        permanent: true,
      },
      // The old screens moved. Links and bookmarks keep working.
      { source: '/cashier-portal/:path*', destination: '/cashier', permanent: false },
      { source: '/restaurant-portal', destination: '/dashboard', permanent: false },
      { source: '/restaurant-portal/orders', destination: '/dashboard/orders', permanent: false },
      { source: '/restaurant-portal/external-orders', destination: '/dashboard/orders', permanent: false },
      { source: '/restaurant-portal/menu', destination: '/dashboard/items', permanent: false },
      { source: '/restaurant-portal/categories', destination: '/dashboard/categories', permanent: false },
      { source: '/restaurant-portal/bulk-price', destination: '/dashboard/items?prices=1', permanent: false },
      { source: '/restaurant-portal/cashiers', destination: '/dashboard/cashiers', permanent: false },
      { source: '/restaurant-portal/page-management', destination: '/dashboard/menu', permanent: false },
      { source: '/restaurant-portal/qr-code', destination: '/dashboard/qr', permanent: false },
      { source: '/restaurant-portal/settings', destination: '/dashboard/settings', permanent: false },
      { source: '/restaurant-portal/statistics', destination: '/dashboard/stats', permanent: false },
      { source: '/restaurant-portal/support', destination: '/dashboard/help', permanent: false },
    ];
  },
  async rewrites() {
    return {
      // The new team page answers at /admin; the older company pages stay at /admin/...
      beforeFiles: [
        { source: "/admin", destination: "/team" },
        { source: "/admin/", destination: "/team" },
      ],
      afterFiles: [
        {
          source: "/laravel-api/:path*",
          destination: `${LARAVEL_API_URL}/:path*`,
        },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
