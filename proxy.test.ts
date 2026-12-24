// @vitest-environment node
import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
// How Next.js itself compiles proxy matchers and next.config header sources.
import { tryToParsePath } from "next/dist/lib/try-to-parse-path";
import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import proxy, { config } from "./proxy";
import nextConfig from "./next.config";
import { routing } from "./i18n/routing";
import { PROXY_SKIPPED_PATHS } from "./lib/security/headers";

function nonceOf(policy: string | null): string | undefined {
  return policy?.match(/'nonce-([^']+)'/)?.[1];
}

describe("proxy", () => {
  it("sends a fresh nonce policy on the page and forwards it to the renderer", () => {
    const first = proxy(new NextRequest("http://localhost/en"));
    const second = proxy(new NextRequest("http://localhost/en"));
    const policy = first.headers.get("Content-Security-Policy");

    expect(nonceOf(policy)).toBeTruthy();
    expect(first.headers.get("x-middleware-request-content-security-policy")).toBe(policy);
    expect(nonceOf(second.headers.get("Content-Security-Policy"))).not.toBe(nonceOf(policy));
  });

  it("still redirects unprefixed paths to a locale", () => {
    const response = proxy(new NextRequest("http://localhost/download"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost/en/download");
  });

  it("covers exactly the paths the static policy does not", () => {
    const proxied = new RegExp(tryToParsePath(config.matcher).regexStr ?? "$^");
    const skipped = getPathMatch(PROXY_SKIPPED_PATHS, { strict: true });
    const paths = [
      "/",
      "/en",
      "/zh-HK/download",
      "/en/payment/success",
      "/api/example",
      "/latest.json",
      "/_next/static/chunks/app.js",
      "/_next/image",
      "/_vercel/insights/view",
      "/en/unknown.page",
    ];

    for (const path of paths) {
      expect([path, proxied.test(path) !== (skipped(path) !== false)]).toEqual([path, true]);
    }
  });
});

describe("links to the removed /beta page", () => {
  // The next.config redirect a path meets, matched the way Next.js matches sources.
  async function redirectFor(path: string) {
    const rules = (await nextConfig.redirects?.()) ?? [];
    return rules.find(({ source }) => getPathMatch(source, { strict: true })(path) !== false);
  }

  it("permanently redirects each locale to its own download page", async () => {
    for (const locale of routing.locales) {
      expect([locale, await redirectFor(`/${locale}/beta`)]).toEqual([
        locale,
        { source: `/${locale}/beta`, destination: `/${locale}/download`, permanent: true },
      ]);
    }
  });

  it("sends the removed user guide PDF to the Chinese setup steps", async () => {
    expect(await redirectFor("/JARVIS-User-Guide-zh-HK.pdf")).toEqual({
      source: "/JARVIS-User-Guide-zh-HK.pdf",
      destination: "/zh-HK/get-started",
      permanent: true,
    });
  });

  it("takes /beta without a locale to the download page in two hops", async () => {
    const first = proxy(new NextRequest("http://localhost/beta"));
    const firstHop = new URL(first.headers.get("location") ?? "", "http://localhost");

    expect(first.status).toBe(307);
    expect(firstHop.pathname).toBe("/en/beta");
    expect(await redirectFor(firstHop.pathname)).toMatchObject({
      destination: "/en/download",
      permanent: true,
    });
  });

  it("redirects nothing else", async () => {
    const paths = [
      "/beta",
      "/en",
      "/en/download",
      "/zh-HK/download",
      "/en/beta/apply",
      "/en/betas",
      "/fr/beta",
    ];

    for (const path of paths) {
      expect([path, await redirectFor(path)]).toEqual([path, undefined]);
    }
  });
});
