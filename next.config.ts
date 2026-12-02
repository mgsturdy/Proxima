import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // The private /reports page serves the monthly analytics PDFs straight from
  // docs/client, so they have to be bundled with those routes.
  outputFileTracingIncludes: {
    "/reports": ["./docs/client/*-monthly-analytics.pdf"],
    "/reports/[slug]": ["./docs/client/*-monthly-analytics.pdf"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  // The toxin assessment moved from /waitlist to /quiz. Permanently redirect the
  // old path so existing links, bookmarks, and indexed URLs keep working.
  async redirects() {
    return [
      {
        source: "/waitlist",
        destination: "/quiz",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
