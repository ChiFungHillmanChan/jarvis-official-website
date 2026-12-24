import { within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const request = vi.hoisted(() => ({ locale: "en" }));

// content/getCopy.ts is server-only, so the component reads the same copy here.
vi.mock("@/content/getCopy", async () => {
  const { copy: en } = await import("@/content/copy.en");
  const { copy: zhHk } = await import("@/content/copy.zh-hk");
  return { getCopy: async () => (request.locale === "zh-HK" ? zhHk : en) };
});

import { HomeAudience } from "./HomeAudience";

async function renderList(locale: string): Promise<HTMLElement> {
  request.locale = locale;
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(await HomeAudience());
  return container;
}

// In the app, Notion, GitHub and Obsidian are Pro integrations; Gmail and
// Google Calendar are in the free plan (src-tauri/src/plan.rs in the desktop repo).
describe("connections list", () => {
  it.each([
    { locale: "en", marker: "Needs Pro.", footnote: "Notion, GitHub and Obsidian need Pro." },
    { locale: "zh-HK", marker: "須升級 Pro。", footnote: "Notion、GitHub 及 Obsidian 須升級 Pro。" },
  ])("marks Notion, GitHub and Obsidian, and nothing else, as needing Pro ($locale)", async ({ locale, marker, footnote }) => {
    const list = await renderList(locale);
    const items = within(list).getAllByRole("listitem");
    expect(items.map((item) => within(item).getByRole("heading").textContent)).toEqual([
      "Gmail",
      "Google Calendar",
      "Notion",
      "GitHub",
      "Obsidian",
    ]);
    const marked = items
      .filter((item) => item.textContent?.includes(marker))
      .map((item) => within(item).getByRole("heading").textContent);
    expect(marked).toEqual(["Notion", "GitHub", "Obsidian"]);
    expect(list.querySelector(".section-footnote")).toHaveTextContent(footnote);
  });
});
