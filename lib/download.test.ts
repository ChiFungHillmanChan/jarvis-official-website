import { describe, it, expect } from "vitest";
import { isMacOs, LATEST_DMG_URL, releaseNotesFor, type ReleaseInfo } from "@/lib/download";

const release = (notesEn: string): ReleaseInfo => ({
  version: "0.5.0",
  notes: "更新內容",
  notesEn,
  pubDate: "",
  downloadUrl: LATEST_DMG_URL,
});

describe("releaseNotesFor", () => {
  it("shows the English notes on the English site", () => {
    expect(releaseNotesFor(release("What changed"), "en")).toBe("What changed");
  });

  it("keeps the Chinese notes on the Chinese site", () => {
    expect(releaseNotesFor(release("What changed"), "zh-HK")).toBe("更新內容");
  });

  it("falls back to the Chinese notes when a release has no English notes", () => {
    expect(releaseNotesFor(release(""), "en")).toBe("更新內容");
  });
});

// The download page offers the installer only when this is true. iPhone, iPad
// and iPod user agents contain "Mac OS X", and iPadOS in desktop mode sends the
// same user agent as Safari on a Mac, told apart only by its touch points.
describe("isMacOs", () => {
  const MAC_SAFARI =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15";
  const MAC_CHROME =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  const IPHONE_SAFARI =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1";
  const IPHONE_INSTAGRAM =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21G93 Instagram 345.0.0.24.92 (iPhone15,2; iOS 17_6_1; en_US; en; scale=3.00; 1179x2556; 634332177)";
  const IPAD_SAFARI =
    "Mozilla/5.0 (iPad; CPU OS 17_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1";
  const IPOD_SAFARI =
    "Mozilla/5.0 (iPod touch; CPU iPhone OS 15_8_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1";
  const ANDROID_CHROME =
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
  const WINDOWS_CHROME =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

  it.each([
    ["Safari on a Mac", MAC_SAFARI, 0],
    ["Chrome on a Mac", MAC_CHROME, 0],
  ])("is true for %s", (_, userAgent, maxTouchPoints) => {
    expect(isMacOs(userAgent, maxTouchPoints)).toBe(true);
  });

  it.each([
    ["Safari on an iPhone", IPHONE_SAFARI, 5],
    ["the Instagram in-app browser on an iPhone", IPHONE_INSTAGRAM, 5],
    ["an iPad that sends an iPad user agent", IPAD_SAFARI, 5],
    ["an iPad in desktop mode, which sends the Mac user agent with 5 touch points", MAC_SAFARI, 5],
    ["an iPod touch", IPOD_SAFARI, 5],
    ["Chrome on Android", ANDROID_CHROME, 5],
    ["Chrome on Windows", WINDOWS_CHROME, 0],
  ])("is false for %s", (_, userAgent, maxTouchPoints) => {
    expect(isMacOs(userAgent, maxTouchPoints)).toBe(false);
  });

  it("rules out an iPhone, iPad or iPod by the user agent alone, whatever the touch points", () => {
    for (const userAgent of [IPHONE_SAFARI, IPHONE_INSTAGRAM, IPAD_SAFARI, IPOD_SAFARI]) {
      expect(isMacOs(userAgent, 0)).toBe(false);
    }
  });
});
