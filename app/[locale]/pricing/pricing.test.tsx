import { describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { getLegalCopy } from "@/content/legal";
import { enHome, zhHome } from "@/content/home";

vi.mock("next-intl/server", () => ({ setRequestLocale: vi.fn() }));

import PricingPage, { generateMetadata } from "./page";

// Plans decided on 2026-12-04 for desktop 1.0.1. If one of these changes, the
// plan changed: update the app, the backend and this page together.
const locales = [
  {
    locale: "en",
    pro: /HK\$148<\/span><span[^>]*>per month/,
    included: "HK$50 of JARVIS AI usage included every month",
    noRollover: "does not roll over",
    billing: "Billed monthly in HKD. No free trial. Cancel any time in the app.",
    integrations: "Notion, GitHub and Obsidian integrations",
    automations: "Automations",
    mailboxes: "Additional Google mailboxes",
    freeGoogle: "Gmail and Google Calendar on one Google account",
    // The credit a new account starts with: no amount, and "currently", because it is not promised.
    startingCredit: "JARVIS AI, currently with free starting credit for a new account (valid for 30 days), then top-ups; or your own AI API keys",
    topUps: "HK$50, HK$100 or HK$200",
    validity: "valid for 12 months from purchase",
    version: "JARVIS 1.0.1 or later",
  },
  {
    locale: "zh-HK",
    pro: /HK\$148<\/span><span[^>]*>每月/,
    included: "每月包含 HK$50 的 JARVIS AI 用量",
    noRollover: "不會撥入下月",
    billing: "以港幣按月收費，不設免費試用，可隨時在 App 內取消。",
    integrations: "Notion、GitHub 及 Obsidian 整合",
    automations: "自動排程",
    mailboxes: "加入其他 Google 郵箱",
    freeGoogle: "一個 Google 帳戶的 Gmail 及 Google 日曆",
    startingCredit: "JARVIS AI：新帳戶目前可獲免費起始額度（有效期 30 日），其後可增值；亦可使用自己的 AI API 密鑰",
    topUps: "HK$50、HK$100 或 HK$200",
    validity: "由購買日起計 12 個月內有效",
    version: "JARVIS 1.0.1 或以上版本",
  },
] as const;

async function render(locale: string) {
  return renderToStaticMarkup(await PricingPage({ params: Promise.resolve({ locale }) }));
}

describe("pricing page", () => {
  it.each(locales)("states the Free and Pro plans as decided ($locale)", async (entry) => {
    const markup = await render(entry.locale);
    expect(markup).toMatch(entry.pro);
    for (const claim of [entry.included, entry.noRollover, entry.billing, entry.integrations, entry.automations, entry.mailboxes, entry.freeGoogle, entry.startingCredit, entry.topUps, entry.validity, entry.version]) {
      expect(markup).toContain(claim);
    }
    expect(markup).toContain("HK$0");
  });

  it.each(locales)("does not advertise Team, a trial or any price that was not decided ($locale)", async ({ locale }) => {
    const markup = await render(locale);
    expect(markup).not.toMatch(/\bTeams?\b|團隊|企業版/);
    expect(markup).not.toMatch(/\d+[- ]day (free )?trial|免費試用 ?\d|試用期/);
    const prices = new Set(markup.match(/HK\$\d+/g));
    expect([...prices].sort()).toEqual(["HK$0", "HK$100", "HK$148", "HK$200", "HK$50"]);
    expect(markup).not.toMatch(/US\$|per year|annual|每年/i);
  });

  it.each(locales)("sends visitors to the download page, not to a web checkout ($locale)", async ({ locale }) => {
    const markup = await render(locale);
    expect(markup).toContain(`href="/${locale}/download"`);
    expect(markup).toContain(`href="/${locale}/terms#subscription"`);
    expect(markup).not.toMatch(/stripe\.com|\/payment\/|checkout\?/i);
  });

  it.each(locales)("is an indexable page with its own canonical URL ($locale)", async ({ locale }) => {
    const metadata = await generateMetadata({ params: Promise.resolve({ locale }) });
    expect(metadata.alternates?.canonical).toBe(`/${locale}/pricing`);
    expect(metadata.robots).toBeUndefined();
    // Metadata stays currency-free, like every non-legal route (content/company.test.ts).
    expect(metadata.description).toContain("Pro");
    expect(metadata.openGraph).toMatchObject({ url: expect.stringMatching(new RegExp(`/${locale}/pricing$`)) });
  });
});

describe("price claims elsewhere on the site", () => {
  it.each([
    ["en", enHome, /Pro is a monthly plan that you upgrade to inside the app/],
    ["zh-HK", zhHome, /Pro 為按月收費的方案，可在 App 內升級/],
  ] as const)("the FAQ points to Pro instead of saying no paid plan is announced (%s)", (_locale, home, price) => {
    const text = home.faq.items.map((item) => item.answer).join("\n");
    expect(text).toMatch(price);
    expect(text).not.toMatch(/paid plans have not been announced|付費計劃尚未公布/);
  });

  it("every Pro price in page, component and content sources is HK$148", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) files.push(path);
      }
    };
    for (const dir of ["app", "components", "content", "lib"]) walk(join(process.cwd(), dir));
    let found = 0;
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      // "Pro costs HK$…", "Pro is HK$…", "Pro HK$…", "Pro 每月 HK$…"
      for (const match of text.matchAll(/\bPro(?: costs| is)? (?:每月 )?HK\$(\d+)/g)) {
        found += 1;
        expect(`${file}: HK$${match[1]}`).toBe(`${file}: HK$148`);
      }
    }
    expect(found).toBeGreaterThanOrEqual(1);
  });
});

describe("terms: Pro subscription", () => {
  it.each([
    {
      locale: "en",
      facts: [
        /monthly subscription, billed in Hong Kong dollars/,
        /renews automatically each month/,
        /cancel at any time in the app/,
        /stays active until the end of the billing period you have already paid for/,
        /do not refund partial billing periods, unless the law requires/,
        /change the price of Pro\. We will tell you before a new price applies/,
      ],
    },
    {
      locale: "zh-HK",
      facts: [/按月訂閱，以港幣/, /每月自動續期/, /隨時在 App 內取消/, /維持至已付費的計費期完結/, /除法律另有規定外，我們不會就未用完的部分計費期退款/, /調整 Pro 的價格。新價格生效前，我們會通知你/],
    },
  ])("covers renewal, cancellation, refunds and price changes ($locale)", ({ locale, facts }) => {
    const section = getLegalCopy(locale).terms.sections.find((s) => s.id === "subscription");
    expect(section).toBeDefined();
    for (const fact of facts) expect(section?.body).toMatch(fact);
  });

  it("keeps the section numbers in order after inserting the subscription section", () => {
    for (const locale of ["en", "zh-HK"]) {
      const numbers = getLegalCopy(locale).terms.sections.map((s) => Number.parseInt(s.title, 10));
      expect(numbers).toEqual(numbers.map((_, index) => index + 1));
    }
  });
});
