import { within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const request = vi.hoisted(() => ({ locale: "en" }));

vi.mock("next-intl/server", () => ({ getLocale: async () => request.locale }));
// content/getCopy.ts is server-only, so the component reads the same copy here.
vi.mock("@/content/getCopy", async () => {
  const { copy: en } = await import("@/content/copy.en");
  const { copy: zhHk } = await import("@/content/copy.zh-hk");
  return { getCopy: async () => (request.locale === "zh-HK" ? zhHk : en) };
});

import { HomeTrust } from "./HomeTrust";

async function cardText(locale: string, title: string): Promise<string> {
  request.locale = locale;
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(await HomeTrust());
  const card = within(container).getByRole("heading", { name: title }).closest("article");
  return card?.textContent ?? "";
}

// JARVIS AI is the first option in the app's setup, and its requests pass
// through our server. The card must say so, and its list of services that may
// receive email content must match the privacy policy's (section 8). The checks
// are the key facts, so an honest rewording of the rest still passes.
describe("data-boundary card: your choice of AI", () => {
  it.each([
    {
      locale: "en",
      title: "Your choice of AI",
      options: /Choose one AI[^.]*JARVIS AI[^.]*your own key[^.]*local model/,
      receivers: /does not train on email: JARVIS AI, OpenAI, Claude, AWS Bedrock, a local model, or Gemini with billing enabled/,
      route: /With JARVIS AI, requests go through our server to AI models on AWS Bedrock/,
    },
    {
      locale: "zh-HK",
      title: "AI 供應商，由你選擇",
      options: /選擇一個 AI[^。]*JARVIS AI[^。]*你自己的金鑰[^。]*本機模型/,
      receivers: /不會以電郵訓練模型的 AI：JARVIS AI、OpenAI、Claude、AWS Bedrock、本機模型，或已啟用付費的 Gemini/,
      route: /使用 JARVIS AI 時，請求會經我們的伺服器傳送至 AWS Bedrock 上的 AI 模型/,
    },
  ])("names JARVIS AI as a choice, as a receiver of email content and by its route ($locale)", async ({ locale, title, options, receivers, route }) => {
    const text = await cardText(locale, title);
    for (const fact of [options, receivers, route]) expect(text).toMatch(fact);
  });
});
