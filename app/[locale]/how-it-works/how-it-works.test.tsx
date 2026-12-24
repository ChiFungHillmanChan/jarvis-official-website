import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next-intl/server", () => ({ setRequestLocale: vi.fn() }));

import HowItWorksPage from "./page";

async function renderPage(locale: string) {
  const page = document.createElement("div");
  page.innerHTML = renderToStaticMarkup(await HowItWorksPage({ params: Promise.resolve({ locale }) }));
  page.querySelectorAll("script").forEach((script) => script.remove());
  const steps = [...page.querySelectorAll(".setup-steps > li")].map((step) => step.textContent ?? "");
  return { text: page.textContent ?? "", steps };
}

// What a new user meets in the app (src/pages/QuickSetup.tsx in the desktop
// repo): choose the AI, with JARVIS AI first; connect Google Calendar; ask
// about the day. Mail is set up afterwards, from the Mail page. With JARVIS AI,
// content goes through our server to AWS Bedrock, and the page has to say so
// wherever it says where content goes.
describe("how it works page", () => {
  it.each([
    {
      locale: "en",
      chooseAi: /^Choose your AI.*JARVIS AI comes first and needs no API key[^.]*sign in with Google or email in your browser\. Or use your own AI/,
      emailReceivers: /Email content goes only to JARVIS AI, OpenAI, Claude, AWS Bedrock, a local Ollama model, or Gemini after you confirm billing is enabled/,
      calendar: /^Connect Google Calendar and ask about your day.*The second setup step connects Google Calendar/,
      mail: /^Connect Gmail.*Gmail is connected after those three setup steps, from the Mail page/,
      route: /With JARVIS AI, they go through our server to AI models on AWS Bedrock/,
      available: /It is available now for Apple Silicon Macs\./,
    },
    {
      locale: "zh-HK",
      chooseAi: /^選擇你的 AI.*JARVIS AI 排在最前，無須 API 密鑰[^。]*在瀏覽器以 Google 或電郵登入。你亦可使用自己的 AI/,
      emailReceivers: /電郵內容只會傳送至 JARVIS AI、OpenAI、Claude、AWS Bedrock、本機 Ollama 模型，或確認已啟用付費的 Gemini/,
      calendar: /^連接 Google 日曆，查詢你的日程.*設定的第二步是連接 Google 日曆/,
      mail: /^連接 Gmail.*完成以上三個設定步驟後，再到電郵工作區連接 Gmail/,
      route: /使用 JARVIS AI 時，內容會經我們的伺服器傳送至 AWS Bedrock 上的 AI 模型/,
      available: /現已開放下載，適用於 Apple Silicon Mac。/,
    },
  ])(
    "follows the app's first run and names JARVIS AI wherever content goes ($locale)",
    async ({ locale, chooseAi, emailReceivers, calendar, mail, route, available }) => {
      const { text, steps } = await renderPage(locale);
      expect(steps[1]).toMatch(chooseAi);
      expect(steps[1]).toMatch(emailReceivers);
      expect(steps[2]).toMatch(calendar);
      expect(steps[3]).toMatch(mail);
      expect(text).toMatch(route);
      expect(text).toMatch(available);
      expect(text).not.toMatch(/beta|waitlist|waiting list|request access|tester|候補|使用資格|測試者/i);
    },
  );
});
