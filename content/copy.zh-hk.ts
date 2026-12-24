import { zhLegal } from "./legal";
import { zhHome } from "./home";
import type { copy as enCopy } from "./copy.en";
import type { DeepWiden } from "./copy.types";

export const copy: DeepWiden<typeof enCopy> = {
  home: zhHome,
  stats: [
    { value: 0, label: "部公司伺服器儲存產品數據" },
    { value: 5, label: "項核心整合" },
    { value: 7, label: "項自動化工作" },
    { value: 17, label: "MB 簽署安裝檔", suffix: "~" },
    { value: 1, label: "個旗艦 macOS 產品" },
  ],
  companyPage: {
    heading: "關於 JARVIS AI",
    sub: "我們為日常工作打造個人 AI 助理。",
    intro:
      "處理客戶工作，總伴隨着待回覆的電郵、待安排的會議和待跟進的細節。我們開發 JARVIS，希望讓你在同一個桌面工作空間處理這些日常事項，把更多心力留給需要你專注的工作。",
    cards: [
      {
        title: "我們為何開發 JARVIS",
        body: "回覆一封電郵，可能要先找出之前的對話、查看行事曆，再記下下一步。我們希望你能透過對話，更容易處理這些互相關連的工作。",
      },
      {
        title: "JARVIS 可以做甚麼",
        body: "JARVIS 協助你整理電郵、行事曆和待辦事項。你可以跨 Gmail 帳戶分組、加入個人指示，再由你選擇的 AI 產生附來源的分析；一般助理亦可使用獨立連接和設定準備電郵草稿及管理活動。",
      },
      {
        title: "我們為誰而設",
        body: "每天需要處理客戶、電郵及會議的創辦人、顧問和小型團隊。JARVIS 支援 Apple Silicon Mac；介面提供英文及繁體中文，另有廣東話語音支援。",
      },
    ],
    principlesHeading: "我們重視的事",
    principles: [
      "讓日常工作更容易處理：找出所需郵件、準備回覆，以及記下下一步。",
      "清楚說明助理可以做甚麼、連接哪些服務，以及你的資料會傳送到哪裡。",
      "與早期用戶一起開發，根據他們的實際工作情況，決定下一步改善甚麼。",
    ],
    closing:
      "JARVIS 現已開放下載，適用於 Apple Silicon Mac。如果你每天都要處理客戶電郵、會議和跟進事項，我們很想了解哪些工作最花時間，以及我們可以如何幫忙。",
  },
  contactPage: {
    heading: "聯絡 JARVIS AI",
    sub: "商業查詢、支援及公司介紹。",
    intro: "電郵是聯絡公司的最直接方式。",
    directHeading: "直接聯絡",
    directBody: "如屬合作、投資者交流、媒體查詢或產品介紹，請直接聯絡公司。",
    inquiryHeading: "適合聯絡我們的情況",
    inquiryItems: [
      "設定或使用 JARVIS 時需要協助",
      "合作與整合洽談",
      "媒體或訪問邀請",
      "公司介紹及投資者接洽",
    ],
  },
  privacy: zhLegal.privacy,
  security: zhLegal.security,
  terms: zhLegal.terms,
  download: {
    eyebrow: "下載",
    title: "JARVIS for macOS",
    subtitle: "目前版本適用於 Apple Silicon Mac。",
    systemRequirements: "需要 macOS 12 或以上，Apple Silicon（M1 或更新）。",
    primaryCta: "下載 macOS 版本",
    legal: {
      before: "下載或使用 JARVIS，即表示你同意",
      terms: "使用條款",
      between: "，並確認已閱讀",
      privacy: "私隱政策",
      after: "。",
    },
    getStartedLink: "初次使用？查看設定步驟",
    loadingNotes: "正在載入版本記錄...",
    releaseNotesHeading: "更新內容",
    nonMacosTitle: "JARVIS 適用於 Apple Silicon Mac",
    nonMacosBody:
      "請在配備 Apple Silicon 的 Mac 上開啟此頁面下載 JARVIS。你可以將連結以電郵傳送給自己。",
    emailLinkLabel: "以電郵傳送連結給自己",
    emailLinkSubject: "JARVIS 下載連結",
    fetchError: "未能載入版本資訊。下方的下載連結仍然指向最新版本。",
  },
} as const;
