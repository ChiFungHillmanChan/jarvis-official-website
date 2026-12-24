// Plans as decided on 2026-12-04, for desktop 1.0.1. Every line here is a
// pricing claim: change it only with the plan itself (infra/config in the
// desktop repo and the app's own billing copy), never on its own.

type Plan = {
  name: string;
  price: string;
  period: string;
  summary: string;
  features: readonly string[];
  note?: string;
};

type PricingCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  plansLabel: string;
  free: Plan;
  pro: Plan;
  topUps: { title: string; body: string };
  upgrade: { title: string; steps: string; cancel: string; termsLabel: string };
  downloadLabel: string;
};

const en: PricingCopy = {
  eyebrow: "Pricing",
  title: "Start free. Upgrade to Pro when you need more.",
  intro:
    "JARVIS is free to download for your Mac. Pro adds integrations, automations and more Google mailboxes for HK$148 a month.",
  plansLabel: "Plans",
  free: {
    name: "Free",
    price: "HK$0",
    period: "",
    summary: "For your email, calendar and daily planning.",
    features: [
      "Gmail and Google Calendar on one Google account",
      "Chat and voice with the assistant",
      "Mail sorting and daily briefings",
      "JARVIS AI, currently with free starting credit for a new account (valid for 30 days), then top-ups; or your own AI API keys",
    ],
  },
  pro: {
    name: "Pro",
    price: "HK$148",
    period: "per month",
    summary: "Billed monthly in HKD. No free trial. Cancel any time in the app.",
    features: [
      "Everything in Free",
      "HK$50 of JARVIS AI usage included every month",
      "Notion, GitHub and Obsidian integrations",
      "Automations: jobs that run on a schedule",
      "Additional Google mailboxes",
    ],
    note: "Included usage that you do not use does not roll over to the next month. When it runs out, JARVIS AI uses your top-up credit, if you have any.",
  },
  topUps: {
    title: "JARVIS AI top-ups",
    body: "JARVIS AI is our own AI service: no API key needed, just sign in. On Free or Pro, you can top up HK$50, HK$100 or HK$200 in the app. Top-up credit is valid for 12 months from purchase.",
  },
  upgrade: {
    title: "How to upgrade",
    steps:
      "Download JARVIS, sign in, then upgrade to Pro from the app. Payment is handled by Stripe. Pro needs JARVIS 1.0.1 or later.",
    cancel:
      "Pro renews every month until you cancel. You can cancel any time in the app, from Settings → Account, and Pro stays on until the end of the billing period you have paid for.",
    termsLabel: "Subscription terms",
  },
  downloadLabel: "Download JARVIS for Mac",
};

const zhHk: PricingCopy = {
  eyebrow: "價格",
  title: "免費開始，需要更多功能時升級 Pro。",
  intro: "JARVIS for Mac 可免費下載。Pro 每月 HK$148，加入更多整合服務、自動排程及更多 Google 郵箱。",
  plansLabel: "方案",
  free: {
    name: "免費版",
    price: "HK$0",
    period: "",
    summary: "處理電郵、日曆及每日規劃。",
    features: [
      "一個 Google 帳戶的 Gmail 及 Google 日曆",
      "以文字或語音與 AI 助理對話",
      "郵件分類及每日簡報",
      "JARVIS AI：新帳戶目前可獲免費起始額度（有效期 30 日），其後可增值；亦可使用自己的 AI API 密鑰",
    ],
  },
  pro: {
    name: "Pro",
    price: "HK$148",
    period: "每月",
    summary: "以港幣按月收費，不設免費試用，可隨時在 App 內取消。",
    features: [
      "包括免費版所有功能",
      "每月包含 HK$50 的 JARVIS AI 用量",
      "Notion、GitHub 及 Obsidian 整合",
      "自動排程：按時間表執行的工作",
      "加入其他 Google 郵箱",
    ],
    note: "每月包含的用量如未用完，不會撥入下月。用完後，JARVIS AI 會使用你的增值額度（如有）。",
  },
  topUps: {
    title: "JARVIS AI 增值",
    body: "JARVIS AI 是我們自家的 AI 服務：無須 API 密鑰，登入即可使用。免費版及 Pro 用戶均可在 App 內增值 HK$50、HK$100 或 HK$200。增值額度由購買日起計 12 個月內有效。",
  },
  upgrade: {
    title: "如何升級",
    steps: "下載 JARVIS 並登入，然後在 App 內升級至 Pro。付款經 Stripe 處理。Pro 須使用 JARVIS 1.0.1 或以上版本。",
    cancel: "Pro 每月自動續期，直至你取消為止。你可隨時在 App 的「設定 → 帳戶」取消，Pro 會維持至已付費的計費期完結為止。",
    termsLabel: "訂閱條款",
  },
  downloadLabel: "下載 JARVIS for Mac",
};

export function getPricingCopy(locale: string): PricingCopy {
  return locale === "zh-HK" ? zhHk : en;
}
