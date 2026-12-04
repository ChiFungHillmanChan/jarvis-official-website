import type { DeepWiden } from "./copy.types";

export const enHome = {
  hero: {
    label: "Your personal AI assistant",
    title: "Less busywork.\nMore room to think.",
    sub: "Bring your email, plans and everyday tasks into focus. JARVIS helps you find the context, prepare the next step and keep work moving.",
    primaryCta: "Request beta access",
    secondaryCta: "Explore the demo",
    availability: "Currently available as a private beta for macOS.",
  },
  product: {
    title: "An assistant that knows\nwhat matters to you.",
    sub: "Find the right information, prepare a considered reply and follow through on the details. Start with the tools you already use.",
    items: [
      {
        label: "Bring it together",
        title: "Different inboxes.\nThe same project.",
        body: "Sync Gmail to one workspace on your Mac, and add more Gmail accounts with Pro. Search the mail you have synced, then select related messages and group them across inboxes.",
        prompt: "Client launch · 3 emails · 2 inboxes",
        result: "You choose the emails. Gmail stays unchanged.",
        icon: "mail",
      },
      {
        label: "Make it personal",
        title: "Your priorities.\nPart of the brief.",
        body: "Give each group its own instructions. Ask the AI you choose to consider those instructions and your confirmed memories, then follow its references back to the source emails.",
        prompt: "Focus on deadlines. Always include the source.",
        result: "An analysis you can check against the originals.",
        icon: "context",
      },
      {
        label: "Keep the useful details",
        title: "Less repeating.\nMore continuity.",
        body: "Save a fact, preference or commitment with its source. Edit it, mark it done or remove it. Active, relevant memories can inform your next group analysis.",
        prompt: "A Friday update for Alex. Confirmed by you.",
        result: "Your memory. Your decision to keep it.",
        icon: "memory",
      },
    ],
  },
  integrations: {
    title: "Your familiar tools.\nA more connected day.",
    sub: "Beyond the email workspace, the general assistant connects to the tools you already use. Each connection has its own setup.",
    items: [
      { name: "Gmail", description: "Find messages. Draft emails." },
      { name: "Google Calendar", description: "Check and manage events." },
      { name: "Notion", description: "Search and read pages." },
      { name: "GitHub", description: "Catch up on issues and PRs." },
      { name: "Obsidian", description: "Find context in your notes." },
    ],
    note: "Connections are optional. Each service needs its own setup and permissions.",
  },
  setup: {
    title: "A useful start.\nOn your terms.",
    sub: "Start with the emails and context that matter to you. The setup guide walks you through choosing your AI, connecting Gmail and creating your first group.",
    steps: [
      {
        title: "Make it yours",
        body: "Install the beta and choose the AI you already use: a local Ollama model, OpenAI, Gemini, Claude, Kimi, Qwen or another compatible service.",
      },
      {
        title: "Bring your emails together",
        body: "Connect Gmail, sync the messages you need and group related emails across accounts.",
      },
      {
        title: "Take the next step",
        body: "Add your instructions, analyse the group and check the cited source emails.",
      },
    ],
    link: "Read the setup guide",
    requirement: "macOS 12 or later. Apple Silicon (M1 or later).",
  },
  trust: {
    title: "Your workspace.\nClear boundaries.",
    sub: "Privacy starts with knowing where your information goes. Here’s how JARVIS works today.",
    items: [
      {
        title: "Stored on your Mac",
        body: "Your conversations, tasks and synced context are stored in an encrypted local database. Service credentials are kept in macOS Keychain.",
      },
      {
        title: "Your choice of AI",
        body: "Choose one AI and JARVIS uses only that one, with your own key or a local model. Relevant email content, instructions and memories go to the AI you choose, and only if it does not train on email: OpenAI, Claude, AWS Bedrock, a local model, or Gemini with billing enabled. Local storage does not mean offline processing.",
      },
      {
        title: "You stay in control",
        body: "The email workspace reads your Gmail without changing it. You choose the groups and confirm the memories. Group analysis does not send email or change your calendar.",
      },
    ],
    link: "Learn about privacy and security",
  },
  company: {
    title: "Built with early users.\nMade for your working day.",
    body: "We’re building JARVIS for founders, consultants and small teams who manage client work. We’re working with early users to make the everyday details easier to handle.",
    link: "Meet JARVIS AI",
  },
  faq: {
    title: "A few things\nyou might be wondering.",
    contact: "Something else on your mind?",
    contactLink: "Get in touch",
    items: [
      {
        question: "What is JARVIS?",
        answer:
          "JARVIS is a personal AI assistant for everyday work, currently available as a macOS beta. Bring your Gmail into one workspace (several accounts with Pro), group related emails, add your own instructions and ask the AI you choose for analysis with source references. The current version is a private beta.",
      },
      {
        question: "Who is it for?",
        answer:
          "JARVIS is designed for founders, consultants, agency owners and other client-facing professionals who spend much of their day in email and meetings. The interface supports English and Traditional Chinese, with Cantonese voice support.",
      },
      {
        question: "Which Macs are supported?",
        answer:
          "The current beta requires macOS 12 or later and an Apple Silicon Mac, such as an M1, M2, M3 or later model. Intel Macs, Windows and Linux are not supported by the current release.",
      },
      {
        question: "Do I need my own AI API key?",
        answer:
          "No. Sign in to use JARVIS AI, our own hosted AI service, with no API key. Its usage comes out of your JARVIS AI credit: top-ups, the usage included with Pro, or test credit we approve on request. You can instead use your own API key for the AI you choose, such as OpenAI, Gemini, Claude, Kimi, Qwen or another OpenAI-compatible service, or a local Ollama model with no key; that provider’s usage charges are separate from JARVIS. The email workspace can also use your own AWS Bedrock configuration.",
      },
      {
        question: "Does everything stay on my Mac?",
        answer:
          "Synced emails, group instructions and confirmed memories are stored on your Mac in an encrypted database. Analysis sends the relevant context to the AI you choose; a local Ollama model keeps it on your Mac. Group analysis results are shown in the app and are not automatically saved as memories. Voice services and connected apps have separate data flows.",
      },
      {
        question: "Does JARVIS work when my Mac is asleep?",
        answer:
          "No. JARVIS is an app on your Mac, so automations and reminders run only while the Mac is awake and JARVIS is open. After the Mac wakes or JARVIS reopens, mail and calendar catch up once the network is back, and each automation catches up only its latest missed run; a missed daily briefing is shown only if it is still the same day. Once you have finished setting up JARVIS and it is in your Applications folder, it opens automatically when you log in; you can turn this off in Settings > Background.",
      },
      {
        question: "Can JARVIS send emails or change my calendar?",
        answer:
          "The email workspace is read-only: group analysis cannot send emails or change your calendar. The separate general assistant can create Gmail drafts for you to review and send, and can create or change calendar events when requested. It asks you to allow each memory it saves, email it archives, event it deletes and follow-up it changes.",
      },
      {
        question: "How do I join the beta, and what does it cost?",
        answer:
          "Request beta access using our application form. We’ll contact you as onboarding places become available. JARVIS is free to download. Pro is a monthly plan that you upgrade to inside the app; the Pricing page lists what each plan includes. If you use your own API key, that provider’s usage charges are separate.",
      },
    ],
  },
  access: {
    title: "Make room for\na better working day.",
    sub: "Join the private beta, currently available for macOS. Tell us a little about your work, and help shape what JARVIS takes care of next.",
    note: "Already have beta access?",
    download: "Download for Mac",
    contactLinkLabel: "Contact the company",
    privacyNote: "We’ll use your details to respond to your request and send beta updates.",
    privacyLinkLabel: "Privacy policy",
  },
} as const;

export const zhHome: DeepWiden<typeof enHome> = {
  hero: {
    label: "你的個人 AI 助理",
    title: "少一點瑣事，\n多一點專注。",
    sub: "讓電郵、計劃和日常待辦更有條理。JARVIS 幫你掌握背景、準備下一步，讓工作繼續向前。",
    primaryCta: "申請 Beta 試用",
    secondaryCta: "觀看完整示範",
    availability: "目前提供 macOS 私人 Beta 版本。",
  },
  product: {
    title: "一位了解你重點的\n個人助理。",
    sub: "從熟悉的工具開始，找出所需資料、準備合適回覆，並跟進工作中的細節。",
    items: [
      {
        label: "集中所需內容",
        title: "不同信箱，\n同一個項目。",
        body: "在 Mac 的同一個工作區同步 Gmail，升級 Pro 可加入更多 Gmail 帳戶。搜尋已同步的郵件，再跨信箱選取相關內容，加入同一個群組。",
        prompt: "客戶發佈項目 · 3 封郵件 · 2 個信箱",
        result: "郵件由你選擇，Gmail 內容不會改動。",
        icon: "mail",
      },
      {
        label: "按你的方式處理",
        title: "你的重點，\n也是分析的重點。",
        body: "為每個群組寫下專屬指示，讓你選擇的 AI 參考指示及你已確認的記憶進行分析，再跟隨引用核對來源原信。",
        prompt: "留意截止日期，每次附上來源。",
        result: "每份分析，都可以返回原信核對。",
        icon: "context",
      },
      {
        label: "保留有用細節",
        title: "少一點重複，\n多一點連貫。",
        body: "儲存附有來源的事實、偏好或承諾。你可以修改、標記完成或刪除，讓有效而相關的記憶協助下次群組分析。",
        prompt: "星期五向 Alex 更新進度，已由你確認。",
        result: "你的記憶，由你決定是否保留。",
        icon: "memory",
      },
    ],
  },
  integrations: {
    title: "熟悉的工具，\n更連貫的工作。",
    sub: "電郵工作區以外，一般助理亦可連接你常用的工具，每項連接均有獨立設定。",
    items: [
      { name: "Gmail", description: "搜尋郵件，草擬電郵。" },
      { name: "Google Calendar", description: "查看及管理活動。" },
      { name: "Notion", description: "搜尋及閱讀頁面。" },
      { name: "GitHub", description: "掌握 Issue 和 PR。" },
      { name: "Obsidian", description: "從筆記中找出所需資料。" },
    ],
    note: "所有連結均屬自選，每項服務需獨立設定及授權。",
  },
  setup: {
    title: "由你決定，\n如何開始。",
    sub: "從你關心的郵件和背景開始。設定指南會帶你選擇 AI、連接 Gmail，並建立第一個群組。",
    steps: [
      {
        title: "設定你的工作空間",
        body: "安裝 Beta，選擇你已在使用的 AI：本機 Ollama 模型、OpenAI、Gemini、Claude、Kimi、Qwen 或其他兼容服務。",
      },
      {
        title: "集中你的郵件",
        body: "連接 Gmail、同步需要的郵件，再跨信箱選信分組。",
      },
      { title: "完成下一步", body: "加入個人指示、分析群組，再核對引用的來源原信。" },
    ],
    link: "閱讀設定指南",
    requirement: "需要 macOS 12 或以上，以及 Apple Silicon（M1 或更新）晶片。",
  },
  trust: {
    title: "你的工作空間，\n清晰的資料界線。",
    sub: "了解資料會傳送到哪裡，是保障私隱的第一步。以下是 JARVIS 目前的運作方式。",
    items: [
      {
        title: "資料儲存在 Mac",
        body: "對話、待辦事項及同步內容儲存在已加密的本機資料庫。服務憑證則存放於 macOS 鑰匙圈。",
      },
      {
        title: "AI 供應商，由你選擇",
        body: "選擇一個 AI，JARVIS 就只使用這個 AI，以你自己的金鑰或本機模型運作。相關郵件、指示及記憶會傳送至你選擇的 AI，但只限不會以電郵訓練模型的 AI：OpenAI、Claude、AWS Bedrock、本機模型，或已啟用付費的 Gemini。本機儲存不等於離線處理。",
      },
      {
        title: "決定權始終在你手上",
        body: "電郵工作區只讀取 Gmail，不會改動內容。群組由你選擇，記憶由你確認。群組分析不會寄信或更改行事曆。",
      },
    ],
    link: "了解私隱及安全措施",
  },
  company: {
    title: "與早期用戶一起打造，\n為每天的工作而設。",
    body: "我們為處理客戶工作的創辦人、顧問及小型團隊開發 JARVIS，並與早期用戶一起，讓日常細節更容易處理。",
    link: "認識 JARVIS AI",
  },
  faq: {
    title: "你可能想知道的事。",
    contact: "還有其他問題？",
    contactLink: "聯絡我們",
    items: [
      {
        question: "JARVIS 是甚麼？",
        answer:
          "JARVIS 是協助日常工作的個人 AI 助理，目前提供 macOS Beta 版本，可集中 Gmail（Pro 可連接多個帳戶）、將相關郵件分組、加入個人指示，再讓你選擇的 AI 產生附來源引用的分析。目前版本正進行私人 Beta 測試。",
      },
      {
        question: "JARVIS 適合誰使用？",
        answer:
          "JARVIS 為創辦人、顧問、代理公司負責人及其他客戶服務專業人士而設，尤其適合經常處理電郵和會議的工作。介面支援英文及繁體中文，並提供廣東話語音支援。",
      },
      {
        question: "支援哪些 Mac？",
        answer:
          "目前的 Beta 版本需要 macOS 12 或以上，以及配備 Apple Silicon 晶片的 Mac，例如 M1、M2、M3 或更新的型號。目前版本不支援 Intel Mac、Windows 或 Linux。",
      },
      {
        question: "我需要自己的 AI API 金鑰嗎？",
        answer:
          "不需要。你可以登入後使用我們自家的代管 AI 服務 JARVIS AI，無須 API 金鑰；用量從你的 JARVIS AI 額度扣除，額度來自增值、Pro 每月包含的用量，或經申請並由我們批核的測試額度。你亦可以使用自己的 API 金鑰連接所選的 AI，例如 OpenAI、Gemini、Claude、Kimi、Qwen 或其他兼容 OpenAI 格式的服務，或使用無須金鑰的本機 Ollama 模型；該供應商的用量費用與 JARVIS 分開計算。電郵工作區亦支援你自己的 AWS Bedrock 設定。",
      },
      {
        question: "所有資料都會留在我的 Mac 嗎？",
        answer:
          "已同步郵件、群組指示及已確認記憶以加密資料庫儲存在 Mac。分析會將相關背景傳送至你選擇的 AI；使用本機 Ollama 模型時則留在 Mac。群組分析結果在 App 顯示，不會自動儲存為記憶。語音服務及連接的應用程式另有資料流程。",
      },
      {
        question: "Mac 睡眠期間，JARVIS 仍會運作嗎？",
        answer:
          "不會。JARVIS 是你 Mac 上的 App，因此自動排程及提醒只會在 JARVIS 開啟而且 Mac 未進入睡眠時執行。Mac 喚醒或 JARVIS 重新開啟後，郵件及日曆會在網絡恢復時重新同步，每項自動排程只會補跑最近錯過的一次；錯過的每日簡報只會在同日內顯示。完成設定導引，並將 JARVIS 放在「應用程式」資料夾後，JARVIS 會在你登入 Mac 時自動開啟；你可在「設定」>「背景運作」關閉此功能。",
      },
      {
        question: "JARVIS 可以傳送電郵或更改行事曆嗎？",
        answer:
          "電郵工作區屬唯讀：群組分析不能寄信或更改行事曆。獨立的一般助理可以建立 Gmail 草稿，由你檢閱及傳送，亦可按要求新增或更改行事曆活動。一般助理每次儲存記憶、封存郵件、刪除活動或更改跟進事項前，都會先請你批准。",
      },
      {
        question: "如何加入 Beta？費用是多少？",
        answer:
          "請使用 Beta 申請表登記試用。我們會在有名額時聯絡你安排入門。JARVIS 可免費下載。Pro 為按月收費的方案，可在 App 內升級；各方案包括的功能列於價格頁。如使用自己的 API 密鑰，該供應商的用量費用另計。",
      },
    ],
  },
  access: {
    title: "為更好的工作日，\n留一點空間。",
    sub: "申請私人 Beta 試用，目前版本適用於 macOS。告訴我們你的工作情況，一起決定 JARVIS 下一步可以幫忙處理甚麼。",
    note: "已取得 Beta 試用資格？",
    download: "下載 Mac 版本",
    contactLinkLabel: "聯絡公司",
    privacyNote: "我們會使用你提供的資料回覆申請及發送 Beta 更新。",
    privacyLinkLabel: "私隱政策",
  },
};
