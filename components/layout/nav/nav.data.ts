import type { UiStrings } from "@/content/ui";
import { localePath } from "@/lib/i18n/localePath";

export type NavLink = { label: string; href: string };

export function buildNavLinks(locale: string, ui: UiStrings): NavLink[] {
  return [
    { label: ui.nav.product, href: localePath(locale, "/product") },
    { label: ui.nav.howItWorks, href: localePath(locale, "/how-it-works") },
    { label: locale === "zh-HK" ? "示範" : "Demo", href: localePath(locale, "/demo") },
    { label: ui.nav.pricing, href: localePath(locale, "/pricing") },
    { label: ui.nav.company, href: localePath(locale, "/company") },
  ];
}
