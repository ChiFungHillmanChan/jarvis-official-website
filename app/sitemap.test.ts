import { describe, expect, it } from "vitest";
import sitemap from "./sitemap";
import robots from "./robots";
import { siteUrl } from "@/lib/constants/site";

describe("crawler entry points", () => {
  it("lists exactly the twenty-six canonical public pages with reciprocal language alternatives", () => {
    const entries = sitemap();
    const paths = ["", "/product", "/demo", "/pricing", "/beta", "/how-it-works", "/get-started", "/company", "/contact", "/download", "/privacy", "/terms", "/security"];
    const expected = ["en", "zh-HK"].flatMap((locale) => paths.map((path) => `${siteUrl}/${locale}${path}`));
    expect(entries.map((entry) => entry.url).sort()).toEqual(expected.sort());
    for (const path of paths) {
      const alternatives = {
        en: `${siteUrl}/en${path}`,
        "zh-HK": `${siteUrl}/zh-HK${path}`,
        "x-default": `${siteUrl}/en${path}`,
      };
      for (const locale of ["en", "zh-HK"]) {
        expect(entries.find((entry) => entry.url === `${siteUrl}/${locale}${path}`)?.alternates?.languages).toEqual(alternatives);
      }
    }
  });

  it("excludes payment returns, APIs, tracking queries and fragments from discovery", () => {
    for (const entry of sitemap()) {
      const url = new URL(entry.url);
      expect(url.pathname).not.toMatch(/\/(payment|api)(\/|$)/);
      expect(url.search).toBe("");
      expect(url.hash).toBe("");
      expect(entry).not.toHaveProperty("lastModified");
    }
  });

  it("permits public pages and points crawlers to the canonical sitemap", () => {
    expect(robots()).toMatchObject({
      rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
      sitemap: `${siteUrl}/sitemap.xml`,
    });
  });
});
