import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { buildPageMetadata } from "@/content/metadata";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Button } from "@/components/ui/Button";
import { getPricingCopy } from "@/content/pricing";
import { localePath } from "@/lib/i18n/localePath";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "pricing");
}

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const copy = getPricingCopy(locale);

  return (
    <article className="page-shell">
      <PageJsonLd locale={locale} routeKey="pricing" />
      <header className="page-intro">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>

      <section aria-label={copy.plansLabel} className="grid gap-6 md:grid-cols-2">
        {[copy.free, copy.pro].map((plan) => (
          <GlassPanel key={plan.name} className="flex flex-col">
            <h2 className="font-display text-2xl font-semibold tracking-tight">{plan.name}</h2>
            <p className="mt-4">
              <span className="text-4xl font-semibold tracking-tight">{plan.price}</span>
              {plan.period && <span className="ml-2 text-sm text-[color:var(--text-secondary)]">{plan.period}</span>}
            </p>
            <p className="mt-3 text-sm leading-6 text-[color:var(--text-secondary)]">{plan.summary}</p>
            <ul className="mt-6 list-disc space-y-2 pl-5 text-sm leading-6 text-[color:var(--text-secondary)]">
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            {plan.note && <p className="mt-6 text-xs leading-5 text-[color:var(--text-muted)]">{plan.note}</p>}
          </GlassPanel>
        ))}
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Button href={localePath(locale, "/download")}>{copy.downloadLabel}</Button>
      </div>

      <section className="prose-section mt-14" aria-labelledby="top-ups-heading">
        <h2 id="top-ups-heading">{copy.topUps.title}</h2>
        <p>{copy.topUps.body}</p>
      </section>

      <section className="prose-section" aria-labelledby="upgrade-heading">
        <h2 id="upgrade-heading">{copy.upgrade.title}</h2>
        <p>{copy.upgrade.steps}</p>
        <p>{copy.upgrade.cancel}</p>
        <div className="setup-links">
          <Link href={`${localePath(locale, "/terms")}#subscription`}>{copy.upgrade.termsLabel}</Link>
        </div>
      </section>
    </article>
  );
}
