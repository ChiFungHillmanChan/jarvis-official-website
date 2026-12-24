import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const request = vi.hoisted(() => ({ locale: "en" }));

vi.mock("next-intl/server", () => ({ getLocale: async () => request.locale }));
// content/getCopy.ts is server-only, so the sections read the same copy here.
vi.mock("@/content/getCopy", async () => {
  const { copy: en } = await import("@/content/copy.en");
  const { copy: zhHk } = await import("@/content/copy.zh-hk");
  return { getCopy: async () => (request.locale === "zh-HK" ? zhHk : en) };
});

import { HomeAudience } from "./HomeAudience";
import { HomeFaq } from "./HomeFaq";
import { HomeHero } from "./HomeHero";
import { HomeInvitation } from "./HomeInvitation";
import { HomeOverview } from "./HomeOverview";
import { HomeProduct } from "./HomeProduct";
import { HomeTrust } from "./HomeTrust";

// The sections that app/[locale]/page.tsx and app/[locale]/product/page.tsx
// render. The demo page closes with HomeInvitation as well.
const sections = [HomeHero, HomeOverview, HomeTrust, HomeFaq, HomeProduct, HomeAudience, HomeInvitation];

async function renderedText(locale: string): Promise<string> {
  request.locale = locale;
  const container = document.createElement("div");
  for (const Section of sections) {
    container.insertAdjacentHTML("beforeend", renderToStaticMarkup(await Section()));
  }
  return container.textContent ?? "";
}

describe("home and product sections for an openly available product", () => {
  // Anyone can download JARVIS, so these sections may not describe a beta, an
  // application, an invitation or a waiting list. "Application" itself is not
  // matched: the FAQ names the macOS Applications folder.
  const gated = /\bbeta\b|wait(?:ing )?list|request access|\bapply\b|invitation|onboarding place|\btesters?\b|試用資格|參與試用|申請|候補|輪候|邀請|名額|測試者/i;

  it.each([
    { locale: "en", download: "Download for Mac", availability: "Free to download for Apple Silicon Macs." },
    { locale: "zh-HK", download: "下載 Mac 版本", availability: "可免費下載，適用於 Apple Silicon Mac。" },
  ])("offers the download to everyone and describes no gate ($locale)", async ({ locale, download, availability }) => {
    const text = await renderedText(locale);
    expect(text).not.toMatch(gated);
    expect(text).toContain(download);
    expect(text).toContain(availability);
  });
});
