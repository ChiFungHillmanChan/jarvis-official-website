import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { copy as en } from "./copy.en";
import { copy as zhHk } from "./copy.zh-hk";
import { getRouteMetadata } from "./metadata";
import { getSetupCopy } from "./setup";
import type { LegalPageCopy } from "./legal";
import { PRIVACY_VERSION, TERMS_VERSION } from "@/lib/legal/policy";
import manifest from "@/app/manifest";

type PolicyCopy = {
  privacy: { sections: readonly { title: string; body: string }[] };
};

function privacyText(c: PolicyCopy): string {
  return c.privacy.sections.map((s) => `${s.title} ${s.body}`).join("\n");
}

function sectionBody(page: LegalPageCopy, id: string): string {
  const section = page.sections.find((section) => section.id === id);
  if (!section) throw new Error(`Missing legal section: ${id}`);
  return section.body;
}

describe("privacy policy: actual processors and consent", () => {
  const locales = [
    {
      locale: "en", copy: en,
      defaultProvider: /Requests then go only to that provider unless you add others/i,
      earlierDefault: /Earlier beta versions use Google Gemini by default/i,
      cloudConsent: /acknowledge the cloud transfer[^.]*email text[^.]*instructions[^.]*memories[^.]*sent to that provider/i,
      localAnalysis: /local Ollama analysis[^.]*supported/i,
      noAutomaticFallback: /email analysis does not automatically switch/i,
      noZeroRetention: /does not guarantee zero provider retention/i,
      conditionalEmail: /where application email notifications were enabled while the form was open, Resend processed/i,
      decemberEmail: /Resend also delivered the emails we sent to applicants in December 2026 to tell them that they could download JARVIS/,
      availabilityEmail: /If we email past applicants to tell them that JARVIS is available, Resend processes/,
      noStoredIp: /application records do not include[^.]*IP address[^.]*user-agent/i,
      formClosed: /application form closed on 24 December 2026, and the website no longer accepts applications/,
      consentRecord: /time and versions[^.]*privacy acknowledgement[^.]*terms acceptance/i,
      noMarketing: /past application does not subscribe you to general marketing/i,
      noCharge: /Downloading JARVIS or creating an account does not purchase a subscription or authorise a charge/,
      limitedRetention: /only while needed[^.]*request[^.]*legal obligation/i,
      retentionNow: /For a past application, managing your request or participation now means telling you that JARVIS is available and answering you/,
      backupCaveat: /provider logs and backups may remain/i,
      explicitDeletion: /explicitly deleting[^.]*local emails[^.]*without deleting Gmail originals/i,
      deleteAll: /Delete all JARVIS data on this Mac revokes JARVIS’s Google access, deletes its local database[^.]*Keychain entries, and then restarts JARVIS as a fresh install; Ollama and its models are not touched/,
      sortingOnlyChosen: /each message are sent only to your chosen AI provider, which classifies it/,
      gmailOnlyTo: /sends Gmail content only to AI services whose terms exclude training on it by default: JARVIS AI, OpenAI, Anthropic Claude, Amazon Bedrock, a local Ollama model on your Mac, or Google Gemini after you confirm that your key has billing enabled/,
      calendarRule: /Calendar event titles and locations follow the same rule: other AI services are told only how many meetings/,
    },
    {
      locale: "zh-HK", copy: zhHk,
      defaultProvider: /除非你在進階設定加入其他供應商，請求只會傳送至該供應商/,
      earlierDefault: /較早的測試版本中，一般助理預設使用 Google Gemini/,
      cloudConsent: /確認雲端傳送後.*群組郵件、個人指示.*記憶.*傳送至該供應商/,
      localAnalysis: /使用支援的本機 Ollama 分析/,
      noAutomaticFallback: /電郵分析失敗時不會自動轉用另一供應商/,
      noZeroRetention: /不保證供應商完全不保留資料/,
      conditionalEmail: /表格開放期間，如已啟用申請電郵通知，Resend 曾處理/,
      decemberEmail: /我們於 2026 年 12 月通知申請人可下載 JARVIS 的電郵，亦經由 Resend 傳送/,
      availabilityEmail: /如我們以電郵通知過往申請人 JARVIS 已可供使用，Resend 會處理/,
      noStoredIp: /申請紀錄不包括.*IP 地址.*user-agent/,
      formClosed: /申請表格已於 2026 年 12 月 24 日關閉，網站不再接受申請/,
      consentRecord: /確認已閱讀私隱政策和接受條款的時間與版本/,
      noMarketing: /過往申請不會自動訂閱一般推廣/,
      noCharge: /下載 JARVIS 或建立帳戶不是訂閱購買，亦不授權扣款/,
      limitedRetention: /只在處理申請.*履行法律責任所需的期間/,
      retentionNow: /就過往申請而言，處理申請或參與安排現指通知你 JARVIS 已可供使用及回覆你/,
      backupCaveat: /供應商紀錄及備份.*可能.*繼續存在/,
      explicitDeletion: /明確刪除帳戶.*本機郵件.*不會刪除 Gmail 原信/,
      deleteAll: /刪除此 Mac 上的所有 JARVIS 資料」會撤銷 JARVIS 的 Google 存取權限，刪除其本機資料庫.*鑰匙圈項目，然後以全新安裝狀態重新啟動 JARVIS；Ollama 及其中的模型不受影響/,
      sortingOnlyChosen: /每封郵件的寄件者、收件者、主旨及最多 6,000 個字元的內容只會傳送至你選擇的 AI 供應商，由其分類/,
      gmailOnlyTo: /只會把 Gmail 內容傳送至條款預設不以此訓練模型的 AI 服務：JARVIS AI、OpenAI、Anthropic Claude、Amazon Bedrock、你 Mac 上的本機 Ollama 模型，或在你確認金鑰已啟用付費後的 Google Gemini/,
      calendarRule: /Google 日曆活動的標題及地點亦按同一規則處理：其他 AI 服務只會得知你當天有多少個會議/,
    },
  ];

  it.each(locales)("discloses the chosen provider, earlier defaults and independent email consent ($locale)", (entry) => {
    const text = sectionBody(entry.copy.privacy, "ai-processing");
    expect(text).toMatch(entry.defaultProvider);
    expect(text).toMatch(entry.earlierDefault);
    // Desktop 1.0.0 removed TypeSafe: sorting goes only to the AI the user chose.
    expect(text).toMatch(entry.sortingOnlyChosen);
    for (const provider of ["OpenAI", "Anthropic", "Amazon Bedrock", "MiniMax", "Moonshot AI", "Qwen", "Ollama"]) {
      expect(text).toContain(provider);
    }
    expect(text).toMatch(entry.cloudConsent);
    expect(text).toMatch(entry.localAnalysis);
    expect(text).toMatch(entry.noAutomaticFallback);
    expect(text).toMatch(entry.noZeroRetention);
  });

  it.each(locales)("names website processors and keeps the closed form's emails in the past ($locale)", (entry) => {
    const text = sectionBody(entry.copy.privacy, "website-services");
    for (const provider of ["Vercel", "Amazon DynamoDB", "AWS", "Resend"]) {
      expect(text).toContain(provider);
    }
    expect(text).toMatch(/Singapore|新加坡/);
    expect(text).toMatch(entry.conditionalEmail);
    expect(text).toMatch(entry.decemberEmail);
    expect(text).toMatch(entry.noStoredIp);
    // Resend stays named: past applicants may still be told that JARVIS is available.
    expect(text).toMatch(entry.availabilityEmail);
  });

  it.each(locales)("shows the current versions and keeps past applications free of marketing or payment consent ($locale)", (entry) => {
    expect(entry.copy.privacy.lastUpdated).toContain(PRIVACY_VERSION);
    expect(entry.copy.terms.lastUpdated).toContain(TERMS_VERSION);
    const application = sectionBody(entry.copy.privacy, "website-data");
    expect(application).toMatch(entry.formClosed);
    expect(application).toMatch(entry.consentRecord);
    expect(application).toMatch(entry.noMarketing);
    expect(sectionBody(entry.copy.terms, "third-parties-fees")).toMatch(entry.noCharge);
  });

  it.each(locales)("explains purpose-based retention and separate local deletion ($locale)", (entry) => {
    const text = sectionBody(entry.copy.privacy, "retention");
    // The commitment for stored applications is unchanged; only what it means now is spelled out.
    expect(text).toMatch(entry.limitedRetention);
    expect(text).toMatch(entry.retentionNow);
    expect(text).toMatch(entry.backupCaveat);
    expect(text).toMatch(entry.explicitDeletion);
    expect(text).toMatch(entry.deleteAll);
    expect(sectionBody(entry.copy.security, "deletion")).toMatch(entry.deleteAll);
  });

  it.each(locales)("links Google's Limited Use policy without claiming verification ($locale)", (entry) => {
    const section = entry.copy.privacy.sections.find((section) => section.id === "google-limited-use");
    expect(section?.body).toContain("Limited Use");
    expect(section?.body).toMatch(/not a claim of Google verification|不代表已取得 Google 驗證/);
    // The "only to" list must stay complete now that no sorting-only service receives Gmail content.
    expect(section?.body).toMatch(entry.gmailOnlyTo);
    expect(section?.body).toMatch(entry.calendarRule);
    expect(section?.links).toEqual(expect.arrayContaining([
      expect.objectContaining({ href: "https://developers.google.com/terms/api-services-user-data-policy" }),
    ]));
  });

  it.each(locales)("no longer names TypeSafe after desktop 1.0.0 removed it ($locale)", (entry) => {
    const text = JSON.stringify([entry.copy.privacy, entry.copy.security, getSetupCopy(entry.locale)]);
    expect(text).not.toMatch(/TypeSafe|typesafe\.ai|\bJev\b/i);
    expect(sectionBody(entry.copy.security, "processing")).toMatch(/sends message details only to the AI you chose|只會將郵件資料傳送至你選擇的 AI/);
  });

  it("does not claim customer-managed-key encryption at rest, which is not implemented", () => {
    expect(privacyText(en)).not.toMatch(/customer-managed key/i);
    expect(privacyText(zhHk)).not.toContain("客戶管理金鑰");
  });
});

describe("legal pages after the website's application form closed", () => {
  // The form and /api/waitlist were removed on 24 December 2026. Applications
  // received before then stay stored under the existing retention commitment,
  // so the legal pages may describe them only as past records. With no form
  // left to accept the terms in, they are accepted by downloading JARVIS,
  // creating an account or using the service.
  function legalText(c: Record<"privacy" | "terms" | "security", LegalPageCopy>): string {
    return [c.privacy, c.terms, c.security]
      .flatMap((page) => [page.summary, ...page.sections.map((s) => `${s.title} ${s.body}`)])
      .join("\n");
  }

  it.each([
    {
      locale: "en", copy: en,
      formStillOpen: /When you apply|Applying (?:does|for)|Submitting an application|The form uses|notifications are enabled|applying to the beta|beta applications?|invitations?/i,
      acceptance: /By downloading JARVIS, creating an account or using the service after being presented with these terms, you agree to them\./,
    },
    {
      locale: "zh-HK", copy: zhHk,
      formStillOpen: /提交申請時，我們收集|表格暫時使用|如啟用申請電郵通知|申請 Beta|Beta 申請|邀請|獲邀/,
      acceptance: /你在獲呈示本條款後下載 JARVIS、建立帳戶或使用服務，即表示同意本條款。/,
    },
  ])("describes applications only as past records and takes acceptance at download ($locale)", ({ copy, formStillOpen, acceptance }) => {
    expect(legalText(copy)).not.toMatch(formStillOpen);
    expect(sectionBody(copy.terms, "agreement")).toMatch(acceptance);
  });
});

describe("download fallback copy", () => {
  it("carries no hard-coded version number in either locale", () => {
    expect(en.download.fetchError).not.toMatch(/\d/);
    expect(zhHk.download.fetchError).not.toMatch(/\d/);
  });
});

describe("published descriptions: storage claim, not an inference claim", () => {
  it("keeps 'local-first' out of the route descriptions in both locales", () => {
    for (const locale of ["en", "zh-HK"] as const) {
      for (const route of Object.values(getRouteMetadata(locale))) {
        expect(route.description).not.toMatch(/local-first/i);
        expect(route.description).not.toContain("本地優先");
      }
    }
  });

  it("keeps 'local-first' out of the app manifest", () => {
    const description = manifest().description;
    expect(description).toBeTypeOf("string");
    expect(description).not.toMatch(/local-first/i);
  });
});

describe("marketing body copy carries no unsupported claims", () => {
  // The 2026-08 audit found the hero and body copy still said "local-first"
  // after the metadata was cleaned: the guard only looked at metadata.ts and
  // the manifest. Walk every string in both copy trees so a claim cannot hide
  // in a section the tests never read.
  function allStrings(node: unknown, out: string[] = []): string[] {
    if (typeof node === "string") out.push(node);
    else if (Array.isArray(node)) node.forEach((v) => allStrings(v, out));
    else if (node && typeof node === "object")
      Object.values(node).forEach((v) => allStrings(v, out));
    return out;
  }

  const banned: { pattern: RegExp; reason: string }[] = [
    { pattern: /local-first/i, reason: "inference is cloud by default" },
    { pattern: /本地優先/, reason: "inference is cloud by default" },
    { pattern: /32 (AI )?tools/i, reason: "tool count claim removed 2026-07" },
    { pattern: /on-device by default/i, reason: "inference is cloud by default" },
    { pattern: /on-device using local models/i, reason: "routine inference is not guaranteed to be local" },
    { pattern: /cloud inference are opt-in/i, reason: "general chat has a default cloud route" },
    { pattern: /日常工作負載以本機模型運行/, reason: "routine inference is not guaranteed to be local" },
    { pattern: /雲端推理屬選用/, reason: "general chat has a default cloud route" },
    { pattern: /CloudWatch alarms notify/i, reason: "unverified ops claim removed 2026-08" },
    { pattern: /multi-factor authentication required/i, reason: "unverified ops claim removed 2026-08" },
    { pattern: /\bGPT\b/, reason: "mail analysis uses the AI the user chose (desktop 0.5.0)" },
    // Reply-draft bans removed 2026-12-04: since desktop v0.5.16 (PR #73) a reply
    // draft is addressed to the original sender and stays in the same Gmail thread.
    { pattern: /24\/7|around the clock|round[- ]the[- ]clock|\balways[- ]on\b|while you sleep|24 hours a day|never sleeps|while you(?:'|’)re asleep|even when your Mac is (?:asleep|closed|off)/i, reason: "JARVIS runs only while the Mac is awake and JARVIS is open (desktop 0.5.12). A true negation matches too; reword it, or change this pattern on purpose together with the sleep FAQ" },
    // From desktop 1.0.1, Free connects one Google account; more mailboxes are Pro.
    { pattern: /multiple Gmail|多個 Gmail/i, reason: "additional Google mailboxes are a Pro feature (desktop 1.0.1); say so where more accounts are mentioned" },
    // JARVIS AI, the hosted AI service, shipped in desktop 0.5.17.
    { pattern: /does not provide hosted AI|不提供代管 AI|Cloud AI uses your own API key|雲端 AI 使用你自己的 API 金鑰/i, reason: "JARVIS AI is a hosted AI service that needs no API key" },
    { pattern: /全天候|全年無休|不分晝夜|24 ?小時(運作|執行|待命)|日以繼夜|通宵|二十四小時(運作|執行|待命)|在你(?:睡覺|休息|入睡)(?:時|期間)/, reason: "JARVIS runs only while the Mac is awake and JARVIS is open (desktop 0.5.12). A true negation matches too; reword it, or change this pattern on purpose together with the sleep FAQ" },
  ];

  it.each(banned)("no copy string matches $pattern ($reason)", ({ pattern }) => {
    for (const tree of [en, zhHk]) {
      for (const s of allStrings(tree)) {
        expect(s).not.toMatch(pattern);
      }
    }
  });

  // The 2026-10 review found "GPT" and "Draft replies" in product-demo.ts,
  // workspace-preview.ts, home.ts and inline page copy, none of which the
  // tree walk reads. Scan the source of every page, component and content
  // module as well.
  function sourceFiles(dir: string, out: string[] = []): string[] {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) sourceFiles(path, out);
      else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) out.push(path);
    }
    return out;
  }
  const sources = ["app", "components", "content", "lib"]
    .flatMap((dir) => sourceFiles(join(process.cwd(), dir)))
    .map((path) => ({ path: relative(process.cwd(), path), text: readFileSync(path, "utf8") }));

  it("scans the pages and modules that carry product claims", () => {
    expect(sources.map((s) => s.path)).toEqual(expect.arrayContaining([
      "app/[locale]/product/page.tsx",
      "components/sections/home/HomeOverview.tsx",
      "content/home.ts",
      "content/metadata.ts",
      "content/product-demo.ts",
      "content/setup.ts",
      "content/workspace-preview.ts",
    ]));
  });

  it.each(banned)("no page, component or content source matches $pattern ($reason)", ({ pattern }) => {
    expect(sources.filter((s) => pattern.test(s.text)).map((s) => s.path)).toEqual([]);
  });

  it("ties every mention of more Gmail accounts to Pro, in both languages", () => {
    // A clause that offers more or several Gmail accounts must name Pro in the same clause.
    const offers = /[^.。；;]*(?:more Gmail accounts|several accounts|more accounts|多個帳戶|更多 Gmail 帳戶)[^.。；;]*/g;
    const found = sources.flatMap((s) => [...s.text.matchAll(offers)].map((m) => ({ path: s.path, clause: m[0] })));
    expect(found.length).toBeGreaterThanOrEqual(10);
    expect(found.filter(({ clause }) => !/\bPro\b/.test(clause))).toEqual([]);
  });

  it.each([
    { home: en.home, question: /own AI API key/, facts: [/^No\./, /JARVIS AI, our own hosted AI service, with no API key/, /A new account currently starts with free JARVIS AI credit/, /usage charges are separate from JARVIS/] },
    { home: zhHk.home, question: /API 金鑰/, facts: [/^不需要。/, /自家的代管 AI 服務 JARVIS AI，無須 API 金鑰/, /新帳戶目前可獲免費 JARVIS AI 起始額度/, /用量費用與 JARVIS 分開計算/] },
  ])("the API-key FAQ offers JARVIS AI and keeps own-key charges separate ($question)", ({ home, question, facts }) => {
    const item = home.faq.items.find((item) => question.test(item.question));
    expect(item).toBeDefined();
    for (const fact of facts) expect(item?.answer).toMatch(fact);
    // "Currently" is deliberate: the starting credit can change, so the answer
    // states neither its amount nor the daily limit on new accounts.
    expect(item?.answer).not.toMatch(/\$\s?\d|per day|daily|每日|每天/);
  });

  // Desktop 1.0.0: the default Notion connection (official sign-in, Notion MCP)
  // only searches and reads pages; notion.rs create_page_connected refuses to
  // create on it. The card used to say "Search and create pages." The tree walk
  // reads the card's name and description as separate strings, so check the
  // card itself, and scan the sources for Notion next to a write verb.
  it.each([
    ["en", en.home, /search/i],
    ["zh-HK", zhHk.home, /搜尋/],
  ] as const)("the Notion card claims only search and read (%s)", (_locale, home, search) => {
    const card = home.integrations.items.find((item) => item.name === "Notion");
    expect(card).toBeDefined();
    expect(card?.description).toMatch(search);
    expect(card?.description).not.toMatch(/creat|writ|edit|updat|建立|新增|寫入|編輯|修改|更新/i);
  });

  it("no page, component or content source says JARVIS creates or edits Notion pages", () => {
    const writesNotion = [
      /Notion[^.\n]{0,40}\b(?:creat|writ|edit|updat)\w*|\b(?:creat|writ|edit|updat)\w*[^.\n]{0,30}\bNotion/i,
      /Notion[^。，\n]{0,30}(?:建立|新增|寫入|編輯|修改)|(?:建立|新增|寫入|編輯|修改)[^。，\n]{0,20}Notion/,
    ];
    for (const pattern of writesNotion) {
      expect(sources.filter((s) => pattern.test(s.text)).map((s) => s.path)).toEqual([]);
    }
  });
});

describe("privacy policy: kept voice recordings (desktop 0.5.9)", () => {
  // 0.5.9 keeps the audio of each voice request, on by default. Before it,
  // only the transcribed text was stored.
  it.each([
    {
      locale: "en", page: en.privacy,
      kept: /From version 0\.5\.9[^.]*keeps a recording of each voice request/,
      onByDefault: /on by default, including after an upgrade/,
      off: /turn it off in Settings > Speech[^.]*deletes the recordings already kept/,
      stays: /not uploaded to us[^.]*not included in what is sent to an AI provider/,
      wakeWord: /wake word is triggered by mistake/,
    },
    {
      locale: "zh-HK", page: zhHk.privacy,
      kept: /由 0\.5\.9 版起[^。]*語音請求的錄音保存/,
      onByDefault: /預設開啟，升級後亦然/,
      off: /「設定 > 語音」關閉[^。]*已保存的錄音會一併刪除/,
      stays: /不會上傳給我們[^。]*不會包括在傳送至 AI 供應商的內容/,
      wakeWord: /喚醒詞被誤觸發/,
    },
  ])("says what is kept, that it is on by default and how to stop it ($locale)", ({ page, kept, onByDefault, off, stays, wakeWord }) => {
    const body = sectionBody(page, "desktop-storage");
    for (const claim of [kept, onByDefault, off, stays, wakeWord]) expect(body).toMatch(claim);
  });
});

describe("privacy policy: JARVIS AI, the hosted AI service", () => {
  // The proxy (infra/lambda/ai-proxy in the desktop repo) passes requests to
  // Bedrock in Tokyo and keeps usage metadata only; its logs carry no content.
  // AWS's own retention for abuse prevention is not ours to deny. Periods match
  // the code: usage rows expire after 400 days (store.ts USAGE_TTL_DAYS), the
  // proxy log group keeps 30 days, and period, credit and payment rows have no TTL.
  it.each([
    {
      locale: "en", page: en.privacy,
      route: /our server, which runs on Amazon Web Services \(AWS\) in Singapore[^.]*\. Our server[^.]*Amazon Bedrock[^.]*in Tokyo, Japan/,
      noContent: /We do not store, log or read the content of JARVIS AI requests or answers, and we do not use it to train AI models/,
      usageOnly: /For each request we keep usage information only/,
      notE2e: /not end-to-end encrypted/,
      awsRetention: /AWS may keep inputs and outputs for a limited period for safety and abuse prevention/,
      stripe: /paid through Stripe[^.]*\. Stripe collects your card/,
      byok: /go directly from your Mac to that provider[^.]*do not pass through our server/,
      gmail: /Gmail content only to AI services[^:]*: JARVIS AI, OpenAI/,
      usageTtl: /usage record of each request is deleted automatically 400 days/,
      proxyLogs: /request logs[^.]*with no content, and are deleted after 30 days/,
      noExpiry: /payment records, your credit balance[^:]*usage totals for each billing period have no automatic expiry/,
      account: /Amazon Cognito, an AWS service, in Singapore: Cognito checks your password, and we never see it/,
      google: /Google gives us your email address, whether it is verified and your first name/,
      accessRequest: /ask in the app for access to JARVIS AI[^.]*email with your account email address and account identifier/,
      stripeShare: /we send Stripe your account email address and account identifier/,
      kept: /Cognito keeps your Google account identifier[^]*once you start a payment, a copy of your account email address, your Stripe customer reference and details of each checkout, such as the plan, price option, trial length, language, any promotion code and the Stripe session reference/,
      topup: /our records hold no card details[^]*For each credit purchase, they include the amount paid, the exchange rate and the credit it bought, the purchase and expiry dates, the credit left, and Stripe’s checkout and payment references\. Refunds and disputes are recorded/,
    },
    {
      locale: "zh-HK", page: zhHk.privacy,
      route: /伺服器在 Amazon Web Services（AWS）新加坡區域運行[^。]*。伺服器[^。]*日本東京的 AWS 服務 Amazon Bedrock/,
      noContent: /我們不會儲存、記錄或查閱 JARVIS AI 請求及回覆的內容，亦不會以其訓練 AI 模型/,
      usageOnly: /每項請求我們只保留用量資料/,
      notE2e: /並非端對端加密/,
      awsRetention: /AWS 可能為安全及防止濫用，在有限期間內保留輸入及輸出內容/,
      stripe: /經 Stripe 付款。Stripe 按其私隱政策收集/,
      byok: /由你的 Mac 直接傳送至該供應商[^。]*不會經過我們的伺服器/,
      gmail: /Gmail 內容傳送至[^：]*：JARVIS AI、OpenAI/,
      usageTtl: /每項請求的用量紀錄會在請求後 400 日（約 13 個月）自動刪除/,
      proxyLogs: /請求紀錄[^。]*不含任何內容，並會在 30 日後刪除/,
      noExpiry: /付款紀錄、你的額度結餘[^：]*用量總計，均沒有自動刪除期限/,
      account: /新加坡的 AWS 服務 Amazon Cognito 處理：密碼由 Cognito 核對，我們不會看到你的密碼/,
      google: /Google 會向我們提供你的電郵地址、該地址是否已驗證，以及你的名字/,
      accessRequest: /申請使用 JARVIS AI[^。]*你的帳戶電郵地址及帳戶識別碼/,
      stripeShare: /把你的帳戶電郵地址及帳戶識別碼傳送至 Stripe/,
      kept: /Cognito 亦會保存你的 Google 帳戶識別碼[^]*你帳戶電郵地址的副本、Stripe 客戶參考編號，以及每次付款的詳情，例如方案、價格選項、試用期長度、語言、任何優惠碼及 Stripe 付款工作階段參考編號/,
      topup: /紀錄中亦不包括任何卡資料[^]*每次購買額度，包括已付金額、所用匯率及所購得的額度、購買及到期日期、剩餘額度，以及 Stripe 的付款工作階段及付款參考編號。退款及爭議會連同/,
    },
  ])("says where requests go, what is kept and what AWS may keep ($locale)", ({ page, route, noContent, usageOnly, notE2e, awsRetention, stripe, byok, gmail, usageTtl, proxyLogs, noExpiry, account, google, accessRequest, stripeShare, kept, topup }) => {
    const body = sectionBody(page, "jarvis-ai");
    for (const claim of [route, noContent, usageOnly, notE2e, awsRetention, stripe, byok, usageTtl, proxyLogs, noExpiry, account, google, accessRequest, stripeShare, kept, topup]) expect(body).toMatch(claim);
    expect(body).not.toMatch(/size of the request|請求大小/);
    expect(sectionBody(page, "google-limited-use")).toMatch(gmail);
  });

  it("keeps prices and credit amounts out of the JARVIS AI section", () => {
    for (const page of [en.privacy, zhHk.privacy]) {
      expect(sectionBody(page, "jarvis-ai")).not.toMatch(/HK\$|US\$|\$\d/);
    }
  });
});

describe("voice setup copy matches the on-Mac speech model", () => {
  // Whisper base, used when Gemini is not the chosen AI, has no Cantonese
  // language slot: in 0.5.6 the 廣東話 setting turned Cantonese speech into
  // English nonsense, while Auto-detect gave usable written Chinese.
  it.each([
    ["en", /Auto-detect/],
    ["zh-HK", /「自動偵測」/],
  ] as const)("tells users without Gemini to use Auto-detect for Cantonese (%s)", (locale, autoDetect) => {
    const step = getSetupCopy(locale).steps.find((s) => /Cantonese|廣東話/.test(s.body));
    expect(step).toBeDefined();
    expect(`${step?.body} ${step?.note ?? ""}`).toMatch(autoDetect);
  });
});

describe("FAQ: what runs while the Mac is asleep (desktop 0.5.12)", () => {
  // From 0.5.12 automations run only while the Mac is awake and JARVIS is
  // open; after a wake or relaunch each one catches up only its latest missed
  // run, and JARVIS opens at login once setup is finished and it is in the
  // Applications folder. Nothing runs off the Mac, so the answer must not
  // offer reminders from anywhere else. The checks below are the key facts,
  // not the exact wording, so an honest rewording still passes.
  it.each([
    {
      locale: "en", home: en.home, question: /asleep/,
      facts: [
        /^No\./,
        /only while the Mac is awake and JARVIS is open/,
        /After the Mac wakes or JARVIS reopens/,
        /catch(es)? up|runs once/,
        /same day/,
        /set(ting)? up JARVIS/,
        /Applications folder/,
        /opens automatically when you log in/,
        /Settings > Background/,
      ],
    },
    {
      locale: "zh-HK", home: zhHk.home, question: /睡眠/,
      facts: [
        /^不會。/,
        /JARVIS 開啟/,
        /Mac 未進入睡眠/,
        /補跑/,
        /同日/,
        /設定導引/,
        /「應用程式」資料夾/,
        /登入 Mac 時自動開啟/,
        /「設定」>「背景運作」/,
      ],
    },
  ])("says nothing runs during sleep, how JARVIS catches up and when it opens at login ($locale)", ({ home, question, facts }) => {
    const item = home.faq.items.find((item) => question.test(item.question));
    expect(item).toBeDefined();
    for (const fact of facts) expect(item?.answer).toMatch(fact);
    expect(item?.answer).not.toMatch(/cloud|server|by email|messaging app|雲端|伺服器|電郵提醒|訊息/i);
  });
});
