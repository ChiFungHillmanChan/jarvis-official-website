import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import {
  contentSecurityPolicy,
  PROXY_SKIPPED_PATHS,
  securityHeaders,
} from "./lib/security/headers";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Pages get a per-request nonce policy from proxy.ts instead.
      {
        source: PROXY_SKIPPED_PATHS,
        headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy() }],
      },
    ];
  },
  // The /beta page and its access form are gone; old links land on the download page.
  // Redirects run before proxy.ts, which first sends a bare /beta to /en/beta.
  async redirects() {
    return [
      { source: "/en/beta", destination: "/en/download", permanent: true },
      { source: "/zh-HK/beta", destination: "/zh-HK/download", permanent: true },
      // The September 2026 user guide PDF described the closed beta and was removed.
      {
        source: "/JARVIS-User-Guide-zh-HK.pdf",
        destination: "/zh-HK/get-started",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
