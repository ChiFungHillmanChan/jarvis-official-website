# 法律頁資料核對紀錄

核對日期：2026-09-24。政策及條款版本：`2026-09-24`。

本紀錄說明政策文案的程式依據、外部來源及未完成的營運核實，不構成法律意見或法規認證。法律頁以 `content/legal.ts` 為共同來源，由 `components/legal/LegalDocument.tsx` 顯示繁體中文及英文。網站已存在的註冊公司資料繼續由 `content/company.ts` 提供；本輪沒有創造新公司名稱或自行更改登記資料。

## 已核對的資料流程

| 項目 | 程式或配置依據 | 法律頁表達 |
| --- | --- | --- |
| 公司身份 | `content/company.ts`、`content/company.test.ts` | JARVIS AI LIMITED、現有公司編號、商業登記號碼、註冊地址及聯絡電郵 |
| 申請資料 | `lib/validation/waitlistSchema.ts`、`lib/waitlist/store.ts`、`app/api/waitlist/route.ts`；詳見 `docs/BETA_DATABASE.md` | 電郵、選填職務及工作困難、語言、時間、狀態、政策與條款版本及確認時間；沒有 IP 或 user-agent 的申請欄位 |
| 資料庫 | 本輪 Beta 資料庫實作及部署配置 | Amazon DynamoDB、新加坡區域、資料庫備份；正式部署狀態以主工作任務驗收為準 |
| 電郵 | `lib/resend/` 及 `WAITLIST_EMAILS_ENABLED` | 只有啟用通知時才使用 Resend；提交成功不依賴確認信 |
| 防濫用 | `lib/ratelimit/waitlistLimiter.ts` | 暫時處理 IP 與電郵地址；不把記憶體限流描述為完善的跨執行個體保護 |
| 網站分析 | `app/[locale]/layout.tsx` 的 Vercel Analytics | 訪問流量資料；未發現自訂事件傳送申請內容 |
| 語言 Cookie | `i18n/routing.ts` 的 `localeCookie: false` | 不聲稱使用語言 Cookie |
| 本機紀錄 | 產品 `src-tauri/src/db.rs`、`mail/store.rs`、`security/keychain.rs` | SQLite 與 Keychain 分開；SQLite 沒有額外應用程式層加密 |
| 電郵權限 | 產品 `src-tauri/src/mail/sync.rs` | `gmail.readonly`；與一般 Google 連接分開 |
| 一般 Google 連接 | 產品 `src-tauri/src/commands/google_auth.rs` | `gmail.modify`、`calendar`、`userinfo.profile` |
| 雲端電郵分析 | 產品 `src/pages/EmailPage.tsx`、`mail/openai.rs`、`mail/analysis.rs` | 指示、群組郵件及有效記憶會傳送；需要設定中的確認；無自動跨供應商後備 |
| OpenAI 儲存選項 | 產品 `src-tauri/src/mail/openai.rs` | `store: false` 不等同供應商零保留 |
| 一般聊天 | 產品 `src-tauri/src/ai/mod.rs` 及產品指引 | 預設 Gemini；設定及後備供應商可能收到相關內容 |
| 郵件草稿及外部操作 | 產品 `src-tauri/src/ai/tools.rs` | 一般助理建立 Gmail 草稿；不能把所有工具概括為唯讀，日曆工具能改動資料 |
| 語音輸入 | 產品 `src-tauri/src/voice/mod.rs`、`voice/transcribe.rs` | 有 Gemini key 時語音指令可送 Google；Whisper 為本機後備 |
| 語音輸出 | 產品 `src-tauri/src/voice/tts_router.rs`、`voice/minimax.rs` | MiniMax 收到朗讀文字；macOS 及本機 CosyVoice 是本機選項 |
| 本機診斷紀錄 | 產品 `src-tauri/src/voice/transcribe.rs` | 本機 log 可含轉錄文字，因此沒有聲稱完全不記錄內容 |
| 刪除與斷線 | 產品 `src-tauri/src/mail/sync.rs`、`mail/store.rs` | 斷線保留副本；刪除帳戶移除其郵件及來源記憶；Google 原信保留 |

## 政策設計

- Beta 表格只要求處理申請的確認及條款接受，不把申請等同一般推廣同意。
- 不聲稱已完成 Google OAuth 驗證、CASA、GDPR 或其他認證。
- 不保證所有資料只在本機、不保證端到端加密、不保證零供應商保留。
- 保留期間按目的、未完事項及法定責任說明，沒有虛構未落地的自動刪除日數。
- 撤回及刪除要求使用現有聯絡電郵；清楚區分公司伺服器紀錄、本機副本及使用者自己的供應商帳戶。
- 香港法律及公司身份沿用現有網站依據；條款保留不可排除的法定權利，沒有新增賠償上限、強制仲裁或與 Beta 申請綑綁的收費。
- 移除舊安全頁未核實的 AWS 未來架構敘述及 48 小時回覆承諾。
- 條款、政策及供應商來源有可點擊連結；長文設有目錄及各段錨點。

## 官方來源

以下來源於 2026-09-24 查閱；條款可能更改，之後新增供應商或變更資料用途時應重新核對。

1. [PCPD 常見問題](https://www.pcpd.org.hk/english/faqs/faqs.html)：收集目的、查閱與更正程序，以及一般 40 日期限。
2. [PCPD《直接促銷指引》](https://www.pcpd.org.hk/english/resources_centre/publications/files/GN_DM_e.pdf)：直接促銷的告知、同意及停止使用要求。申請相關服務訊息與另行推廣分開。
3. [PCPD 個人資料保留說明](https://www.pcpd.org.hk/english/news_events/media_enquiry/enquiry_20190808.html)：保留不應超過目的所需期間，目的完成後應在切實可行範圍內盡快刪除。
4. [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy)：透明披露及 Limited Use。
5. [Google Workspace user data policy](https://developers.google.com/workspace/workspace-api-user-data-developer-policy)：面向使用者的用途、轉移、人工查閱及通用模型訓練限制；政策頁不能代替產品內的清晰提示及同意。
6. [Gemini API 條款](https://ai.google.dev/gemini-api/terms)：免費及付費服務的資料使用安排不同；免費服務限制提交私人、敏感或機密內容。
7. [OpenAI API 資料控制](https://developers.openai.com/api/docs/guides/your-data)：回應儲存與濫用監測保留並非同一控制。
8. [Amazon Bedrock 資料保護](https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html)及[保留安排](https://docs.aws.amazon.com/bedrock/latest/userguide/data-retention.html)：模型、區域及帳戶設定可能影響保留；沒有採用籠統的「AWS 永不儲存」表述。
9. [Vercel Web Analytics 私隱說明](https://vercel.com/docs/analytics/privacy-policy)：收集欄位、彙總分析及不使用第三方 Cookie 的安排。
10. [Resend 私隱政策](https://resend.com/legal/privacy-policy)：電郵服務相關處理。
11. [Google 第三方連接管理](https://support.google.com/accounts/answer/13533235)：撤銷連接的操作說明。

## 尚待營運或產品核實的事實

這些是實際營運責任及產品限制，不是新增批准步驟，也不表示只改政策文字即可解決。

1. **Google 資料與供應商設定。** 一般助理可將 Google 內容送往已配置的 Gemini 及後備供應商，未見強制確認付費 Gemini 項目或適當資料使用設定的程式。免費 Gemini 可能允許人工審閱及模型改善，與 Google Workspace 的 Limited Use 限制存在衝突風險。政策寫明限制及設定差異，但產品仍需對私隱提示、同意及所有啟用路徑作配置與實測核對，不能宣稱已通過完整合規審查。
2. **資料保留執行。** 申請資料庫目前沒有自動 TTL。營運者需按政策執行目的審查、撤回／刪除處理及備份中的刪除限制；還原備份時應重新套用已完成的刪除要求。現有資料庫管理流程見 `docs/BETA_DATABASE.md`。
3. **備份及供應商紀錄。** 本輪沒有自行保證 Vercel、公司信箱或 Resend 的統一保留日數。需要以實際帳戶合約、log 設定及備份設定回覆個別要求。
4. **公司資料來源。** 名稱、編號及地址沿用既有已建立的公司資料和測試，本輪沒有另行取得公司註冊處證明或核實聯絡信箱收件。
5. **產品與網站版本。** 文字依現有產品程式及交接說明撰寫；網站部署與手機／桌面頁面視覺驗收由主工作任務整合執行。這份筆記不代表桌面產品已重新發行。

## 本輪檢查

- 指定法律檔案 ESLint 通過。
- `git diff --check` 通過。
- 使用 Codex 內置 ARM Node 執行現有 `content/company.test.ts`，9 項通過。
- 首次全站 `npm run typecheck` 被並行修改中的 `components/sections/demo/ProductDemo.tsx` 阻擋（`scene` 可能未定義），法律檔案未報錯；已回報主工作任務，由其整合後重跑。
- 系統預設 Node 是 x64，直接以 `npx vitest` 執行會缺少 `@rolldown/binding-darwin-x64`。改用 `/Users/hillmanchan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node` 後，既有測試正常執行；沒有為此刪除或重裝專案依賴。

## 2026-09-26 更新（私隱政策版本 2026-09-26）

私隱政策及安全說明加入自動電郵整理、背景同步及助理可讀取的本機紀錄。條款版本維持 `2026-09-24`。此更新取代 PR #11 對舊 `content/copy.*.ts` 的修改；改版後這些段落已移至 `content/legal.ts`。

| 項目 | 程式或配置依據 | 法律頁表達 |
| --- | --- | --- |
| 自動電郵整理 | 產品 `src-tauri/src/mail/triage.rs`（`JEV_TEXT_CHARS` 1,500、`LUNA_TEXT_CHARS` 6,000、`mailbox_owner.addresses`）；`mail_settings.auto_triage` 預設為 0 | 預設關閉；TypeSafe 收到寄件者、收件者、主旨、內文首 1,500 個字元及用戶自己的信箱地址；需要摘要或附日期跟進事項時，OpenAI 收到最多 6,000 個字元；兩者均使用用戶提供的 key |
| 背景同步 | 產品 `migrations/V2__email_calendar_cron.sql`、`V3__notion_github.sql`、`src-tauri/src/scheduler/mod.rs` | 一般助理的 Google 連接每約 5 分鐘同步郵件及日曆；Notion 等連接會在背景更新。電郵工作區目前由用戶啟動同步，背景同步仍在開發，因此政策以「可能」表述 |
| 整理頻率、費用及工具 | 產品 `mail/triage.rs` 在每次同步後處理未整理郵件；沒有工具或對外路徑；使用用戶自己的 key | 開啟後每次同步（包括自動同步）後進行整理；用量由用戶的供應商帳戶支付；自動整理沒有任何工具 |
| 助理本機紀錄 | 產品 `src-tauri/src/ai/tools.rs`（`list_follow_ups`、`list_inbox_triage`、`list_tasks`） | 一般助理請求可包含所需的本機跟進事項及任務清單 |

未處理：第 7 節的 Limited Use 聲明，與一般聊天預設使用 Gemini（免費服務條款可能容許用於改善模型）之間存在張力。此項須在 Google OAuth 驗證準備時決定，本次沒有修改。

## 2026-12-24 更新（私隱政策及條款版本 2026-12-24）

JARVIS 已開放下載使用，網站的申請表格及其伺服器流程於本次移除。法律頁只作令每句在移除後仍然屬實的最小改動，中英文逐句對應。本次沒有新增任何資料收集、用途、接收者、資料轉移或保留期，亦沒有削弱或刪除任何承諾或使用者權利；JARVIS AI、Google 資料、付款及桌面本機資料各節沒有改動。安全頁只載日期，同步改為 2026 年 12 月 24 日。

版本常數由 `lib/waitlist/policy.ts` 移至 `lib/legal/policy.ts`，由 `content/copy.claims.test.ts` 核對法律頁所示版本。本次移除的檔案包括 `app/[locale]/beta/`、`app/api/waitlist/`、`components/sections/waitlist-cta/`、`lib/validation/`、`lib/ratelimit/`、`lib/resend/`、`lib/waitlist/`、`scripts/verify-waitlist.mjs` 及 `docs/BETA_DATABASE.md`；上文各節對這些檔案的引用只屬歷史紀錄，內容可在 git 歷史（`7e4dec3` 或之前）查閱。

### 已核對的資料流程

| 項目 | 程式或配置依據 | 法律頁表達 |
| --- | --- | --- |
| 表格已關閉 | `app/api/` 已不存在；`next.config.ts` 把 `/beta` 永久轉址至下載頁 | 私隱政策第 2 節：表格已於 2026 年 12 月 24 日關閉，網站不再接受申請 |
| 過往申請紀錄 | `infra/waitlist.yaml`（本次沒有改動）：DynamoDB 表位於新加坡 `ap-southeast-1`，啟用時間點還原及刪除保護，沒有自動到期刪除。欄位以移除前的 `lib/waitlist/store.ts` 為準：電郵、選填職務及工作困難、得知途徑、語言、提交時間、狀態、政策與條款版本及確認時間、來源及資料格式版本 | 第 2、3 節改以過往紀錄描述，欄位清單不變；仍註明紀錄不包括 IP 地址或 user-agent，並儲存於新加坡的 Amazon DynamoDB 及設有備份 |
| 防濫用 | `lib/ratelimit/waitlistLimiter.ts` 已移除，網站不再為表格處理 IP 地址或電郵地址 | 第 3 節該句改為過去式；Vercel 託管網站時處理網絡資料一句不變 |
| 電郵 | 網站已沒有發送電郵的程式。通知過往申請人 JARVIS 已可供使用屬人手操作，使用 Resend | 第 3 節保留 Resend：確認電郵及內部申請通知改為過去式，另加通知過往申請人一句 |
| 桌面後端 | 產品 `infra/bin/jarvis.ts`：沒有任何環境傳入 `waitlistTableName`，AI 代理及 `/me` 不讀取此表 | 第 2 節：過往申請紀錄現時用於通知及回覆申請人 |
| 網站分析 | `app/[locale]/layout.tsx` 的 `<Analytics />`，沒有自訂事件；`i18n/routing.ts` 的 `localeCookie: false` | 第 3 節流量分析一段不變 |
| 接受條款的方式 | `app/[locale]/download/DownloadClient.tsx`：下載按鈕下方列明下載或使用 JARVIS 即同意使用條款，並確認已閱讀私隱政策，兩者均設連結 | 條款第 1 節：獲呈示條款後下載 JARVIS、建立帳戶或使用服務，即表示同意 |

### 改動的句子

日期及版本：私隱政策由 `2026-12-05` 改為 `2026-12-24`，條款由 `2026-12-04` 改為 `2026-12-24`，安全頁由 2026 年 12 月 4 日改為 2026 年 12 月 24 日。

| 段落 | 原文（節錄） | 新文（節錄） | 原因 |
| --- | --- | --- | --- |
| 私隱政策摘要 | 「網站申請」／"website applications" | 「過往的網站申請」／"past website applications" | 表格已關閉，只餘已儲存的申請 |
| 私隱政策第 1 節，適用範圍 | 「Beta 申請」／"beta applications" | 「過往的網站申請」／"past website applications" | 同上 |
| 私隱政策第 1 節，資料使用者 | 「為營運網站及 Beta 計劃而收集的個人資料」／"to operate the website and beta programme" | 「為營運網站及 JARVIS 而收集的個人資料，以及過往申請資料」／"to operate the website and JARVIS, and for past applications" | 已沒有 Beta 計劃。第 7 節所述的帳戶、用量及付款紀錄同樣由我們收集，責任範圍沒有縮小 |
| 私隱政策第 2 節，標題 | 「Beta 申請及聯絡資料」／"Beta applications and contact requests" | 「過往申請及聯絡資料」／"Past applications and contact requests" | 表格已關閉，只餘已儲存的申請 |
| 私隱政策第 2 節，收集內容 | 「提交申請時，我們收集你的…」／"When you apply, we collect your…" | 「網站的申請表格已於 2026 年 12 月 24 日關閉，網站不再接受申請。表格關閉前收到的每項申請，均記錄申請人的…」／"The website’s application form closed on 24 December 2026, and the website no longer accepts applications. Each application we received before the form closed records the applicant’s…" | 不再有人可以提交申請；欄位清單不變 |
| 私隱政策第 2 節，用途 | 「審核申請、安排邀請、避免重複申請及聯絡你參與測試」／"review applications, manage invitations, prevent duplicate applications and contact you about participation" | 「現時用這些紀錄通知申請人 JARVIS 已可供使用及回覆申請人，並只按第 10 節所述保留」／"We now use these records to tell applicants that JARVIS is available and to answer them, and keep them only as section 10 describes" | 審核、邀請及防止重複申請已不再進行。通知申請人屬原有申請目的，並非新用途 |
| 私隱政策第 2 節，必填資料 | 「是處理網上申請所需的資料」／"are necessary to process an online application" | 「是當時提交申請所需的資料」／"were necessary to apply" | 改為過去式 |
| 私隱政策第 2 節，推廣 | 「申請不會自動訂閱一般推廣」／"Applying does not subscribe you to general marketing" | 「過往申請不會自動訂閱一般推廣」／"A past application does not subscribe you to general marketing" | 承諾不變，只改為針對已儲存的申請 |
| 私隱政策第 2 節，訊息範圍 | 「只會就你申請的計劃發送申請、邀請及必要的 Beta 服務訊息」／"Application, invitation and necessary beta service messages are limited to the programme you requested" | 「就申請發出的訊息，只限於通知你 JARVIS 已可供使用及回覆你」／"Messages about an application are limited to telling you that JARVIS is available and answering you" | 已沒有邀請或 Beta 服務訊息，範圍只收窄，沒有擴大。撤回申請、停止訊息及另行選擇推廣三句不變 |
| 私隱政策第 3 節，防濫用 | 「表格暫時使用 IP 地址和電郵地址限制濫用；Beta 申請紀錄不包括你的 IP 地址…」／"The form uses your IP address and email address temporarily…; the beta application record does not include your IP address…" | 「申請表格在開放期間曾暫時使用申請人的 IP 地址和電郵地址限制濫用；過往申請紀錄不包括 IP 地址…」／"While it was open, the application form used applicants’ IP addresses and email addresses temporarily…; past application records do not include an IP address…" | 網站不再為表格處理這些資料；紀錄不含 IP 地址或 user-agent 的說明保留 |
| 私隱政策第 3 節，儲存位置 | 「申請紀錄…會儲存在…」／"Beta application records… are stored…" | 「這些紀錄…儲存在…」／"These records… are stored…" | 位置及備份不變 |
| 私隱政策第 3 節，確認及通知電郵 | 「如啟用申請電郵通知，Resend 會處理…；通知亦會送達公司信箱」／"Where application email notifications are enabled, Resend processes…; those notifications also reach our company mailbox" | 「表格開放期間，如已啟用申請電郵通知，Resend 曾處理…；通知亦曾送達公司信箱」／"Where application email notifications were enabled while the form was open, Resend processed…; those notifications also reached our company mailbox" | 網站不再發送這些電郵；保留過去式，讓過往申請人知道其資料曾由誰處理 |
| 私隱政策第 3 節，資料庫 | 「成功提交的申請仍會儲存在資料庫」／"A successful application is saved in the database…" | 「成功提交的申請仍已儲存在資料庫」／"A successful application was saved in the database…" | 改為過去式 |
| 私隱政策第 3 節，新增一句 | 沒有 | 「如我們以電郵通知過往申請人 JARVIS 已可供使用，Resend 會處理其電郵地址及訊息內容，以發送該電郵。」／"If we email past applicants to tell them that JARVIS is available, Resend processes their email addresses and the message content to deliver that email." | Resend 仍是聯絡過往申請人的電郵服務；屬原有目的及原有接收者 |
| 私隱政策第 3 節，新增一句 | 沒有 | 「我們於 2026 年 12 月通知申請人可下載 JARVIS 的電郵，亦經由 Resend 傳送。」／"Resend also delivered the emails we sent to applicants in December 2026 to tell them that they could download JARVIS." | 2026 年 12 月 4 日通知 26 名申請人可下載的電郵確實經 Resend 發出，舊版只提及確認電郵及內部通知；屬事實補充，接收者不變 |
| 私隱政策第 9 節 | 「負責申請或支援」／"managing applications or support" | 「負責過往申請或支援」／"managing past applications or support" | 表格已關閉，只餘已儲存的申請；接收者不變 |
| 私隱政策第 10 節，保留條件 | 「保留網站申請及相關往來資料」／"We retain website applications and related correspondence…" | 「保留過往的網站申請及相關往來資料」／"We retain past website applications and related correspondence…" | 只加上「過往」，保留條件一字不改 |
| 私隱政策第 10 節，新增一句 | 沒有 | 「就過往申請而言，處理申請或參與安排現指通知你 JARVIS 已可供使用及回覆你。」／"For a past application, managing your request or participation now means telling you that JARVIS is available and answering you." | 說明原有保留條件在表格關閉後的實際含義。保留期沒有縮短或延長；「解決未完事項或履行法律責任」及其後各句不變 |
| 私隱政策第 11 節 | 「撤回 Beta 申請及相關通訊」／"withdraw your beta application and related communications" | 「撤回過往申請及相關通訊」／"withdraw a past application and related communications" | 權利不變 |
| 條款摘要 | 「瀏覽網站、申請 Beta 及使用…」／"using the website, applying to the beta and using JARVIS…" | 「瀏覽網站及使用…」／"using the website and using JARVIS…" | 已不能申請 |
| 條款第 1 節，適用範圍 | 「JARVIS 網站、Beta 計劃及應用程式」／"the JARVIS website, beta programme and JARVIS application" | 「JARVIS 網站及應用程式」／"the JARVIS website and JARVIS application" | 已沒有須申請及審批的 Beta 計劃 |
| 條款第 1 節，接受方式 | 「你在申請使用時接受本條款，或在獲呈示本條款後使用服務」／"By accepting these terms when applying for access or using the service after being presented with them" | 「你在獲呈示本條款後下載 JARVIS、建立帳戶或使用服務」／"By downloading JARVIS, creating an account or using the service after being presented with these terms" | 表格是以往唯一接受條款的位置；現改為在下載頁呈示 |
| 條款第 2 節，標題 | 「Beta 使用資格及供應情況」／"Beta access and availability" | 「供應情況及 Beta 功能」／"Availability and beta features" | 已沒有使用資格審批 |
| 條款第 2 節，刪除兩句 | 「提交申請不保證獲邀、特定發行日期或任何指定功能。我們按計劃容量及要求審核申請和安排使用。」／"Submitting an application does not guarantee an invitation, a release date or access to a particular feature. We review requests and make access available according to the programme’s capacity and requirements." | 刪除 | 已沒有申請、邀請或審批。同節有關 Beta 功能及路線圖的免責聲明不變 |
| 條款第 6 節 | 「Beta 申請不是訂閱購買，亦不授權扣款」／"Applying for beta access does not purchase a subscription or authorise a charge" | 「下載 JARVIS 或建立帳戶不是訂閱購買，亦不授權扣款」／"Downloading JARVIS or creating an account does not purchase a subscription or authorise a charge" | 保證不變，對象改為現時的開始使用方式 |
| 條款第 10 節 | 「撤回 Beta 申請」／"withdraw a beta application" | 「撤回過往申請」／"withdraw a past application" | 權利不變 |
| 安全頁第 1 節 | 「網站 Beta 申請是獨立的伺服器端紀錄。申請使用不會把 Mac 上的信箱或對話上傳至該申請紀錄。」／"Website beta applications are separate server-side records. Applying for access does not upload your Mac’s mailbox or conversations to that application record." | 「過往的網站申請是獨立的伺服器端紀錄。這些紀錄不包括 Mac 上的信箱或對話。」／"Past website applications are separate server-side records. They do not contain your Mac’s mailbox or conversations." | 改為描述已儲存紀錄的內容 |
| 安全頁第 4 節 | 「如要刪除網站申請」／"For website application deletion" | 「如要刪除過往的網站申請」／"For deletion of a past website application" | 用詞與第 1 節一致；聯絡方式不變 |

### 保留 Beta 字眼的句子

法律頁只在限制責任或說明軟件仍屬早期階段的句子保留 Beta 字眼，本次沒有改動這些句子：

- 條款第 2 節「Beta 功能可能尚未完整、有所修改或停止提供」、第 10 節「結束 Beta 計劃」、第 11 節「網站及 Beta 軟件按可供使用的狀態提供」。
- 安全頁第 5 節「JARVIS 仍在 Beta 階段」。
- 私隱政策第 6 節兩處「較早的測試版本」（英文為 "Earlier beta versions"）描述舊版本的實際行為，與申請表格無關。

### 尚待營運跟進

1. **資料保留執行。** 申請資料表沒有自動到期刪除。按私隱政策第 10 節，通知及回覆申請人完成，而且沒有未完事項或法律責任需要保留後，須刪除或去識別化紀錄，並把時間點還原備份納入刪除處理；還原備份時應重新套用已完成的刪除要求。資料表設有刪除保護，`infra/waitlist.yaml` 的 Vercel role 只有 `dynamodb:PutItem` 權限，刪除須由管理者以其他身份執行。
2. **通知過往申請人。** 以 Resend 發出，內容只限於告知 JARVIS 已可供使用及回覆查詢，不可用作一般推廣。
3. **關閉日期。** 法律頁寫明表格於 2026 年 12 月 24 日關閉。如實際上線日期不同，須同步更改該日期、「最後更新」日期及版本。
4. **接受條款的紀錄。** 表格以往會儲存申請人接受的條款及政策版本。現時下載或建立帳戶不會產生逐人的接受紀錄。桌面 App 內沒有顯示或連結網站的使用條款及私隱政策；App 的「已同意的資料條款」只記錄 AI 供應商的資料條款。如日後需要可證明的接受紀錄，須在產品內處理。

### 本輪檢查

- `npx vitest run content/copy.claims.test.ts content/copy.test.ts`：2 個測試檔、76 項測試全部通過。測試改為核對上表的新句子，並新增一項測試，確保法律頁不再把申請表格描述為仍然開放，以及條款第 1 節的接受方式。
- 整合後的完整檢查（先清除移除表格前產生的 `.next/`，再重新建置）：`npm run typecheck` 及 `npm run lint` 沒有錯誤；`npm test` 28 個測試檔、239 項測試全部通過；`npm run build` 成功；`npm run test:smoke` 38 條路由全部通過，包括 `/beta` 的轉址及 sitemap 的 24 個網址。
