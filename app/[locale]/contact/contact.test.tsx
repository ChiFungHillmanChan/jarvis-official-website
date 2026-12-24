import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { company } from "@/content/company";

const request = vi.hoisted(() => ({ locale: "en" }));

vi.mock("next-intl/server", () => ({ setRequestLocale: vi.fn(), getLocale: async () => request.locale }));
// content/getCopy.ts is server-only, so the page reads the same copy here.
vi.mock("@/content/getCopy", async () => {
  const { copy: en } = await import("@/content/copy.en");
  const { copy: zhHk } = await import("@/content/copy.zh-hk");
  return { getCopy: async () => (request.locale === "zh-HK" ? zhHk : en) };
});

import ContactPage from "./page";

// JARVIS is open to everyone, so this page no longer takes requests for
// access: it gives the company's email address and collects nothing.
describe("contact page", () => {
  it.each([
    { locale: "en", sub: "Business inquiries, support and company introductions." },
    { locale: "zh-HK", sub: "商業查詢、支援及公司介紹。" },
  ])("gives the email address and has no form ($locale)", async ({ locale, sub }) => {
    request.locale = locale;
    const page = document.createElement("div");
    page.innerHTML = renderToStaticMarkup(await ContactPage({ params: Promise.resolve({ locale }) }));
    page.querySelectorAll("script").forEach((script) => script.remove());

    expect(page.querySelectorAll("h1")).toHaveLength(1);
    expect(page.textContent).toContain(sub);
    expect(page.querySelector(`a[href="mailto:${company.contactEmail}"]`)?.textContent).toBe(company.contactEmail);
    expect(page.querySelector("form, input, textarea, select, button")).toBeNull();
    expect(page.querySelector('#request-access, a[href*="/beta"]')).toBeNull();
    expect(page.textContent).not.toMatch(/beta|waitlist|waiting list|request access|申請|候補|試用/i);
  });
});
