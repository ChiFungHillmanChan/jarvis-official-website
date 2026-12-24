import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { company } from "@/content/company";

vi.mock("next-intl/server", () => ({ setRequestLocale: vi.fn() }));

import GetStartedPage from "./page";

async function renderPage(locale: string) {
  const page = document.createElement("div");
  page.innerHTML = renderToStaticMarkup(await GetStartedPage({ params: Promise.resolve({ locale }) }));
  const steps = [...page.querySelectorAll(".setup-steps > li")].map((step) => step.textContent ?? "");
  return { page, steps };
}

describe("get started page", () => {
  // The app signs a new user in to a JARVIS account in the browser, with Google
  // or with email. A new account currently gets free JARVIS AI credit for 30
  // days, but not every account does, so the page says what to do without it,
  // names no amount and promises nothing.
  it.each([
    {
      locale: "en",
      signIn: /sign in with Google or email in your browser/,
      credit: /A new account currently starts with free JARVIS AI credit, valid for 30 days\./,
      noCredit: /If your account shows no credit, choose Request free test credit in the same setup step/,
      topUp: /top up at any time in Settings, under Usage/,
    },
    {
      locale: "zh-HK",
      signIn: /在瀏覽器以 Google 或電郵登入/,
      credit: /新帳戶目前可獲免費 JARVIS AI 起始額度，有效期 30 日。/,
      noCredit: /如帳戶顯示沒有額度，請在同一設定步驟按「申請免費測試額度」/,
      topUp: /隨時在「設定」的「用量」增值/,
    },
  ])("describes sign-in and the starting credit as the app gives them ($locale)", async ({ locale, signIn, credit, noCredit, topUp }) => {
    const { steps } = await renderPage(locale);
    expect(steps[1]).toMatch(signIn);
    expect(steps[2]).toMatch(credit);
    expect(steps[2]).toMatch(noCredit);
    expect(steps[2]).toMatch(topUp);
    expect(steps[2]).not.toMatch(/\$|per day|a day|daily|guarantee|每日|每天|保證|永久/i);
    expect(steps.join("\n")).not.toMatch(/beta/i);
  });

  // Until Google finishes verifying the app, only a limited number of Google
  // accounts can connect: the others are refused without the warning screen.
  it.each([
    { locale: "en", sentence: /^If Google refuses the sign-in instead of showing this warning, email us at \S+ and we will help\.$/ },
    { locale: "zh-HK", sentence: /^如 Google 沒有顯示此警告，而是拒絕登入，請電郵至 \S+，我們會協助你。$/ },
  ])("tells a visitor whom Google refuses to email us, under the warning screenshots ($locale)", async ({ locale, sentence }) => {
    const { page } = await renderPage(locale);
    const paragraph = page.querySelector("#google .google-steps + p");
    expect(paragraph?.textContent).toMatch(sentence);
    // The address the rest of the site gives, as a link that opens the visitor's mail app.
    const link = paragraph?.querySelector("a");
    expect(link?.textContent).toBe(company.contactEmail);
    expect(link?.getAttribute("href")).toBe(`mailto:${company.contactEmail}`);
  });
});
