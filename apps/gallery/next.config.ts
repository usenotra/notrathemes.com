import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  {
    key: "Content-Security-Policy",
    value:
      "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.usenotra.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://ingest.usenotra.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const config: NextConfig = {
  reactCompiler: true,
  // Without "search", the ?v= on the screenshots is allowed.
  images: { localPatterns: [{ pathname: "/shots/**" }] },
  transpilePackages: ["@notra-themes/core"],
  // next build can't run TypeScript 7. `bun run check-types` runs tsc instead.
  typescript: { ignoreBuildErrors: true },
  rewrites() {
    // The themes' live demos, a static project of their own. See scripts/build-demos.ts.
    return Promise.resolve([
      {
        source: "/demo/:path*",
        destination: "https://notra-themes-demos.vercel.app/demo/:path*",
      },
    ]);
  },
  redirects() {
    // Themes that left the gallery. Sites that installed them keep their copy.
    return Promise.resolve(
      ["console", "ledger"].flatMap((id) => [
        { source: `/themes/${id}`, destination: "/", permanent: false },
        { source: `/demo/${id}/:path*`, destination: "/", permanent: false },
      ])
    );
  },
  headers() {
    // Dev needs eval for Fast Refresh, so the headers only apply to builds.
    if (process.env.NODE_ENV !== "production") {
      return Promise.resolve([]);
    }
    return Promise.resolve([
      { source: "/:path*", headers: SECURITY_HEADERS },
      {
        source: "/r/:path*",
        headers: [
          ...SECURITY_HEADERS,
          { key: "Access-Control-Allow-Origin", value: "*" },
          {
            key: "Cache-Control",
            value: "public, max-age=300, must-revalidate",
          },
        ],
      },
    ]);
  },
};

export default config;
