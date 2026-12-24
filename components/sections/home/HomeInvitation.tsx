import Link from "next/link";
import { getLocale } from "next-intl/server";
import { Button } from "@/components/ui/Button";
export async function HomeInvitation() {
  const locale = await getLocale(); const zh = locale === "zh-HK";
  return <section className="invitation-section" id="access"><div className="site-container invitation-layout"><div><h2>{zh ? "讓 JARVIS 加入\n你的工作日。" : "Make JARVIS part\nof your working day."}</h2><p>{zh ? "下載 JARVIS，由今天的一項實際工作開始。" : "Download JARVIS and try it on one real task from today."}</p></div><div><Button href={`/${locale}/download`}>{zh ? "下載 Mac 版本" : "Download for Mac"}</Button><p>{zh ? "可免費下載，適用於 Apple Silicon Mac。" : "Free to download for Apple Silicon Macs."}</p><Link href={`/${locale}/get-started`}>{zh ? "查看設定步驟" : "See the setup steps"}</Link></div></div></section>;
}
