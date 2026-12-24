import type { Locale } from "@/i18n/routing";

// How-to videos are served from the media CDN (lib/constants/media.ts).
// English pages play the English narration; zh-HK pages play the Cantonese one.
export const howToVideoSlugs = [
  "01-get-started",
  "02-mail-sorting",
  "03-draft-reply",
  "04-follow-ups",
  "05-calendar",
  "06-assistant",
  "07-voice",
  "08-daily-briefing",
  "09-automations",
  "10-connections",
  "11-usage-top-ups",
] as const;

export type HowToVideoSlug = (typeof howToVideoSlugs)[number];

type GetStartedCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  stepsTitle: string;
  steps: readonly { title: string; body: string; note?: string }[];
  google: {
    title: string;
    intro: string;
    steps: readonly { caption: string; image: string; alt: string; width: number; height: number }[];
    // The page puts the support address (help.emailLabel) between the two parts.
    refused: { before: string; after: string };
    after: string;
  };
  videos: {
    title: string;
    intro: string;
    titles: Record<HowToVideoSlug, string>;
    captionsLabel: { en: string; zh: string };
  };
  help: { title: string; body: string; emailLabel: string };
  downloadLabel: string;
};

const googleImages = [
  { image: "/get-started/google/1-unverified-advanced.webp", width: 1200, height: 600 },
  { image: "/get-started/google/2-go-to-jarvis.webp", width: 1200, height: 792 },
  { image: "/get-started/google/3-select-all.webp", width: 1200, height: 906 },
  { image: "/get-started/google/4-continue.webp", width: 1200, height: 973 },
  { image: "/get-started/google/5-connected.webp", width: 1105, height: 684 },
] as const;

const en: GetStartedCopy = {
  eyebrow: "Get started",
  title: "Set up JARVIS in about five minutes.",
  intro:
    "Download JARVIS for your Mac, sign in, and choose JARVIS AI: no API key needed. This page walks you through each step, including the Google screen that still says the app is unverified.",
  stepsTitle: "Five steps",
  steps: [
    {
      title: "Download and install JARVIS",
      body: "JARVIS runs on Macs with Apple silicon (M1 or later). Download the app, open the disk image and drag JARVIS to Applications.",
    },
    {
      title: "Choose JARVIS AI and sign in",
      body: "Open JARVIS. The first setup step is Choose your AI. Choose Sign in to use JARVIS AI and sign in with Google or email in your browser. JARVIS then sends a short test message to check that your account works.",
      note: "Already have an OpenAI, Claude or Gemini API key? You can choose it in the same step and use your own key instead.",
    },
    {
      title: "Start with free JARVIS AI credit",
      body: "A new account currently starts with free JARVIS AI credit, valid for 30 days. If your account shows no credit, choose Request free test credit in the same setup step. We review each request and reply by email. You can also top up at any time in Settings, under Usage.",
    },
    {
      title: "Connect Google",
      body: "Connect Google Calendar in setup, and Gmail from the Mail page. Google shows a warning screen first; the section below shows exactly what to press.",
    },
    {
      title: "Ask your first question",
      body: "Open the Assistant at the top right and try: “What's on my calendar tomorrow?”",
    },
  ],
  google: {
    title: "The “Google hasn’t verified this app” screen",
    intro:
      "We are still completing Google’s verification review for JARVIS, so Google shows a warning before you connect your account. This is expected for now, and we are working to remove it. To continue:",
    steps: [
      { caption: "1. Choose Advanced.", alt: "Google warning screen with the Advanced link highlighted", ...googleImages[0] },
      { caption: "2. Choose Go to JARVIS (unsafe).", alt: "Expanded warning with the Go to JARVIS (unsafe) link highlighted", ...googleImages[1] },
      {
        caption: "3. Tick Select all, or tick each box. If a box is left unticked, JARVIS tells you and lets you try again.",
        alt: "Google consent screen with the Select all box highlighted",
        ...googleImages[2],
      },
      { caption: "4. Choose Continue.", alt: "Google consent screen with all boxes ticked and the Continue button highlighted", ...googleImages[3] },
      { caption: "5. When you see Connected to JARVIS, close the tab. JARVIS comes back to the front.", alt: "Browser tab saying Connected to JARVIS", ...googleImages[4] },
    ],
    refused: {
      before: "If Google refuses the sign-in instead of showing this warning, email us at ",
      after: " and we will help.",
    },
    after:
      "You can remove JARVIS’s access at any time at myaccount.google.com/connections: choose JARVIS, then Delete all.",
  },
  videos: {
    title: "Video guides",
    intro: "Short videos with English narration. Each one shows a single task in the app.",
    titles: {
      "01-get-started": "Get started",
      "02-mail-sorting": "Mail sorting",
      "03-draft-reply": "Draft a reply",
      "04-follow-ups": "Follow-ups and dates",
      "05-calendar": "Calendar",
      "06-assistant": "Ask the assistant",
      "07-voice": "Voice",
      "08-daily-briefing": "Daily briefing",
      "09-automations": "Automations",
      "10-connections": "Connections",
      "11-usage-top-ups": "Usage and top-ups",
    },
    captionsLabel: { en: "English", zh: "中文（繁體）" },
  },
  help: {
    title: "Questions?",
    body: "Email us and we will reply. In the app, you can also choose Report a problem at the bottom of the window.",
    emailLabel: "contact@jarvis-automation.com",
  },
  downloadLabel: "Download JARVIS",
};

const zhHk: GetStartedCopy = {
  eyebrow: "快速入門",
  title: "約五分鐘完成 JARVIS 設定。",
  intro:
    "在 Mac 下載 JARVIS，登入後選擇 JARVIS AI，無須 API 密鑰。本頁逐步說明每個步驟，包括 Google 目前仍會顯示「應用程式未經驗證」的畫面。",
  stepsTitle: "五個步驟",
  steps: [
    {
      title: "下載並安裝 JARVIS",
      body: "JARVIS 適用於搭載 Apple 晶片（M1 或以上）的 Mac。下載應用程式，開啟磁碟映像檔，再將 JARVIS 拖到「應用程式」。",
    },
    {
      title: "選擇 JARVIS AI 並登入",
      body: "開啟 JARVIS，設定的第一步是「選擇你的 AI」。按「登入以使用 JARVIS AI」，再在瀏覽器以 Google 或電郵登入。JARVIS 隨後會傳送一則簡短的測試訊息，確認你的帳戶可以使用。",
      note: "如你已有 OpenAI、Claude 或 Gemini 的 API 密鑰，亦可在同一步驟選擇，改用自己的密鑰。",
    },
    {
      title: "以免費 JARVIS AI 額度開始",
      body: "新帳戶目前可獲免費 JARVIS AI 起始額度，有效期 30 日。如帳戶顯示沒有額度，請在同一設定步驟按「申請免費測試額度」；我們會逐一審核，並以電郵回覆。你亦可隨時在「設定」的「用量」增值。",
    },
    {
      title: "連接 Google",
      body: "在設定導引連接 Google 日曆，並在「電郵工作區」連接 Gmail。Google 會先顯示警告畫面，下方已列明每一步應按的位置。",
    },
    {
      title: "提出第一個問題",
      body: "按右上角的「AI 助理」，試試輸入：「我明天有甚麼安排？」",
    },
  ],
  google: {
    title: "「Google 尚未驗證這個應用程式」畫面",
    intro:
      "JARVIS 仍在進行 Google 的驗證審核，因此連接帳戶前，Google 會先顯示警告。這是現階段的正常情況，我們正努力完成驗證。如要繼續：",
    steps: [
      { caption: "1. 按「Advanced」（進階）。", alt: "Google 警告畫面，Advanced 連結已標示", ...googleImages[0] },
      { caption: "2. 按「Go to JARVIS (unsafe)」（前往 JARVIS）。", alt: "展開後的警告，Go to JARVIS (unsafe) 連結已標示", ...googleImages[1] },
      {
        caption: "3. 勾選「Select all」（全選），或逐一勾選。如有方格未勾選，JARVIS 會提示你並讓你再試。",
        alt: "Google 授權畫面，Select all 方格已標示",
        ...googleImages[2],
      },
      { caption: "4. 按「Continue」（繼續）。", alt: "Google 授權畫面，所有方格已勾選，Continue 按鈕已標示", ...googleImages[3] },
      { caption: "5. 看到「已連接 JARVIS」後，即可關閉分頁，JARVIS 會回到前景。", alt: "瀏覽器分頁顯示已連接 JARVIS", ...googleImages[4] },
    ],
    refused: {
      before: "如 Google 沒有顯示此警告，而是拒絕登入，請電郵至 ",
      after: "，我們會協助你。",
    },
    after:
      "你可隨時在 myaccount.google.com/connections 移除 JARVIS 的存取權：選擇 JARVIS，再按「Delete all」。",
  },
  videos: {
    title: "教學短片",
    intro: "粵語旁白短片，每條示範 JARVIS 的一項功能。",
    titles: {
      "01-get-started": "快速入門",
      "02-mail-sorting": "電郵分類",
      "03-draft-reply": "起草回覆",
      "04-follow-ups": "跟進事項及日期",
      "05-calendar": "日曆",
      "06-assistant": "向 AI 助理提問",
      "07-voice": "語音",
      "08-daily-briefing": "每日簡報",
      "09-automations": "自動排程",
      "10-connections": "連接服務",
      "11-usage-top-ups": "用量及增值",
    },
    captionsLabel: { en: "English", zh: "中文（繁體）" },
  },
  help: {
    title: "有問題？",
    body: "歡迎電郵聯絡我們，我們會盡快回覆。你亦可在 JARVIS 視窗底部按「回報問題」。",
    emailLabel: "contact@jarvis-automation.com",
  },
  downloadLabel: "下載 JARVIS",
};

const copies: Record<Locale, GetStartedCopy> = { en, "zh-HK": zhHk };

export function getGetStartedCopy(locale: string): GetStartedCopy {
  return copies[locale as Locale] ?? en;
}
