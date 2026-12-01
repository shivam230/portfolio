import type { NextConfig } from "next";

/*
 * Media in /public isn't content-hashed, so it can't be cached forever like
 * /_next/static: a week fresh, then served from cache while it revalidates for
 * a month. Repeat visits skip the network for every image and video.
 */
const MEDIA_CACHE = "public, max-age=604800, stale-while-revalidate=2592000";

const SECURITY = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    // The whole stylesheet is 6–9 KB gzipped per page: shipping it inside the HTML
    // saves the render-blocking round trips a first visit would wait on.
    inlineCss: true,
  },
  async redirects() {
    return [
      // The curved-nav site used to live at /crown; it's the home page now.
      // Browsers keep the #section/row part across the redirect.
      { source: "/crown", destination: "/", permanent: true },
      // The site moved to its own domain: the old link keeps working and passes its
      // search standing on. Preview deployments have other hosts and are untouched.
      {
        source: "/:path*",
        has: [{ type: "host", value: "shivam-itankar.vercel.app" }],
        destination: "https://www.visualsbyshivam.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY },
      {
        // Everything in /public; /_next/static keeps Next's own immutable caching.
        source: "/:file((?!_next/).+\\.(?:webp|png|jpg|jpeg|svg|mp4|ico))",
        headers: [{ key: "Cache-Control", value: MEDIA_CACHE }],
      },
    ];
  },
};

export default nextConfig;
