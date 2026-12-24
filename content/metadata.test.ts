import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { baseMetadata, buildAlternates, buildOpenGraph, buildPageMetadata, buildSiteVerification, getRouteMetadata } from "./metadata";
import { routes } from "@/lib/constants/routes";
import manifest from "@/app/manifest";

const locales = ["en", "zh-HK"] as const;

describe("download route metadata", () => {
  it("is defined in every locale so the page stops inheriting the homepage entry", () => {
    for (const locale of locales) {
      const rm = getRouteMetadata(locale);
      expect(rm.download).toBeDefined();
      expect(rm.download.canonical).toBe("/download");
      expect(rm.download.title).not.toBe(rm.home.title);
      expect(rm.download.description).not.toBe(rm.home.description);
    }
  });

  it("canonicalises to its own locale-prefixed path, not the homepage", () => {
    expect(buildAlternates("zh-HK", "/download")).toEqual({
      canonical: "/zh-HK/download",
      languages: {
        en: "/en/download",
        "zh-HK": "/zh-HK/download",
        "x-default": "/en/download",
      },
    });
  });

  it("points og:url at the download page in the visitor's locale", () => {
    for (const locale of locales) {
      const rm = getRouteMetadata(locale);
      expect(buildOpenGraph(locale, rm.download).url).toMatch(new RegExp(`/${locale}/download$`));
    }
  });
});

describe("how-it-works route metadata", () => {
  it("uses its own title and localized canonical, social and alternate URLs", () => {
    for (const locale of locales) {
      const rm = getRouteMetadata(locale);
      expect(rm.howItWorks.title).not.toBe(rm.home.title);
      expect(rm.howItWorks.description).not.toBe(rm.home.description);
      expect(rm.howItWorks.canonical).toBe("/how-it-works");
      expect(buildAlternates(locale, rm.howItWorks.canonical)).toEqual({
        canonical: `/${locale}/how-it-works`,
        languages: {
          en: "/en/how-it-works",
          "zh-HK": "/zh-HK/how-it-works",
          "x-default": "/en/how-it-works",
        },
      });
      expect(buildOpenGraph(locale, rm.howItWorks).url).toMatch(
        new RegExp(`/${locale}/how-it-works$`),
      );
    }
  });
});

describe("route metadata locale parity", () => {
  it("zh-HK covers every route key that en covers", () => {
    expect(Object.keys(getRouteMetadata("zh-HK")).sort()).toEqual(
      Object.keys(getRouteMetadata("en")).sort(),
    );
  });

  it("falls back consistently for an unsupported locale, including its canonical URL", () => {
    const route = getRouteMetadata("fr").home;
    expect(buildAlternates("fr", route.canonical).canonical).toBe("/en");
    expect(buildOpenGraph("fr", route).url).toMatch(/\/en$/);
  });

  it("keeps every public page distinct and exposes both language alternatives", () => {
    for (const locale of locales) {
      const routes = Object.values(getRouteMetadata(locale));
      expect(new Set(routes.map((route) => route.title)).size).toBe(routes.length);
      expect(new Set(routes.map((route) => route.description)).size).toBe(routes.length);
      for (const route of routes) {
        const alternates = buildAlternates(locale, route.canonical);
        expect(alternates.languages).toHaveProperty("en");
        expect(alternates.languages).toHaveProperty("zh-HK");
        expect(alternates.languages["x-default"]).toBe(alternates.languages.en);
      }
    }
  });

  it("gives each discovery page and the download page a localized canonical and social identity", () => {
    for (const locale of locales) {
      for (const key of ["product", "demo", "download"] as const) {
        const metadata = buildPageMetadata(locale, key);
        const route = getRouteMetadata(locale)[key];
        expect(metadata.title).toEqual({ absolute: route.title });
        expect(metadata.description).toBe(route.description);
        expect(metadata.alternates).toEqual(buildAlternates(locale, routes[key]));
        expect(metadata.openGraph).toMatchObject({
          title: route.title,
          description: route.description,
          url: expect.stringMatching(new RegExp(`/${locale}${routes[key]}$`)),
          locale: locale === "zh-HK" ? "zh_HK" : "en_US",
          images: expect.arrayContaining([expect.objectContaining({ width: 1200, height: 630 })]),
        });
        expect(metadata.twitter).toMatchObject({ card: "summary_large_image", title: route.title });
      }
    }
  });

  it("does not treat inherited object keys as supported Open Graph locales", () => {
    expect(getRouteMetadata("constructor")).toBe(getRouteMetadata("en"));
    expect(buildOpenGraph("constructor", getRouteMetadata("en").home)).toMatchObject({
      locale: "en_US",
      url: expect.stringMatching(/\/en$/),
    });
  });

  it("permits large image previews for indexed marketing pages", () => {
    expect(baseMetadata).toMatchObject({
      robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" } },
    });
  });
});

describe("search and share text for an openly available product", () => {
  // Anyone can download JARVIS. Search results, share cards and the manifest
  // are cached long after a page changes, so none of them may describe a beta,
  // an application, an invitation or a waiting list.
  const gated = /\bbeta\b|wait(?:ing )?list|request access|\bapply\b|\bapplications?\b|invitation|onboarding place|\btesters?\b|試用資格|參與試用|申請|候補|輪候|邀請|名額|測試者/i;

  it("has no entry for the retired beta page", () => {
    for (const locale of locales) {
      expect(getRouteMetadata(locale)).not.toHaveProperty("beta");
    }
  });

  it("describes no route, share image or manifest as gated", () => {
    for (const locale of locales) {
      for (const route of Object.values(getRouteMetadata(locale))) {
        expect(`${route.title}\n${route.description}`).not.toMatch(gated);
      }
    }
    for (const image of baseMetadata.openGraph.images) expect(image.alt).not.toMatch(gated);
    expect(manifest().description).not.toMatch(gated);
  });

  it("speaks of website submissions only as past records, now that the site has no form", () => {
    expect(getRouteMetadata("en").privacy.description).toContain("past website submissions");
    expect(getRouteMetadata("zh-HK").privacy.description).toContain("過往的網站提交資料");
  });

  it("names the supported Macs on the share image, in its alt text and in the manifest", () => {
    // The image is drawn in a route handler, which cannot export its text.
    const drawn = readFileSync(join(process.cwd(), "app/social-image.png/route.tsx"), "utf8");
    expect(drawn).toContain("For Apple Silicon Macs");
    expect(drawn).not.toMatch(gated);
    expect(baseMetadata.openGraph.images[0]?.alt).toContain("For Apple Silicon Macs");
    expect(manifest().description).toContain("Apple Silicon Macs");
  });
});

describe("Search Console verification", () => {
  it("includes the configured token without whitespace", () => {
    expect(buildSiteVerification("  test-google-verification_token  ")).toEqual({
      google: "test-google-verification_token",
    });
  });

  it("does not publish an empty verification tag when no token is configured", () => {
    expect(buildSiteVerification("")).toBeUndefined();
    expect(buildSiteVerification("  ")).toBeUndefined();
  });
});
