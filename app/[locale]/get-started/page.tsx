import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { buildPageMetadata } from "@/content/metadata";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { getGetStartedCopy, howToVideoSlugs } from "@/content/getStarted";
import { HowToVideo } from "@/components/sections/get-started/HowToVideo";
import { localePath } from "@/lib/i18n/localePath";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "getStarted");
}

export default async function GetStartedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const copy = getGetStartedCopy(locale);
  const [featured, ...clips] = howToVideoSlugs;

  return (
    <article className="page-shell">
      <PageJsonLd locale={locale} routeKey="getStarted" />
      <header className="page-intro">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>

      <HowToVideo
        slug={featured}
        locale={locale}
        title={copy.videos.titles[featured]}
        captionsLabel={copy.videos.captionsLabel}
        featured
      />

      <section className="prose-section" aria-labelledby="steps-heading">
        <h2 id="steps-heading">{copy.stepsTitle}</h2>
        <ol className="setup-steps">
          {copy.steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              {step.note && <p className="setup-note">{step.note}</p>}
            </li>
          ))}
        </ol>
        <div className="setup-links">
          <Link href={localePath(locale, "/download")}>{copy.downloadLabel}</Link>
        </div>
      </section>

      <section className="prose-section" id="google" aria-labelledby="google-heading">
        <h2 id="google-heading">{copy.google.title}</h2>
        <p>{copy.google.intro}</p>
        <ol className="google-steps">
          {copy.google.steps.map((step) => (
            <li key={step.image}>
              <p>{step.caption}</p>
              {/* Pre-sized WebP screenshots; plain <img> avoids image-optimisation usage. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={step.image} alt={step.alt} width={step.width} height={step.height} loading="lazy" decoding="async" />
            </li>
          ))}
        </ol>
        <p>
          {copy.google.refused.before}
          <a href={`mailto:${copy.help.emailLabel}`} className="underline underline-offset-4">{copy.help.emailLabel}</a>
          {copy.google.refused.after}
        </p>
        <p>{copy.google.after}</p>
      </section>

      <section className="prose-section" id="videos" aria-labelledby="videos-heading">
        <h2 id="videos-heading">{copy.videos.title}</h2>
        <p>{copy.videos.intro}</p>
        <div className="howto-grid">
          {clips.map((slug) => (
            <HowToVideo
              key={slug}
              slug={slug}
              locale={locale}
              title={copy.videos.titles[slug]}
              captionsLabel={copy.videos.captionsLabel}
            />
          ))}
        </div>
      </section>

      <section className="prose-section" aria-labelledby="help-heading">
        <h2 id="help-heading">{copy.help.title}</h2>
        <p>{copy.help.body}</p>
        <div className="setup-links">
          <a href={`mailto:${copy.help.emailLabel}`}>{copy.help.emailLabel}</a>
        </div>
      </section>
    </article>
  );
}
