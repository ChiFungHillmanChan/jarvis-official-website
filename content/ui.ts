import type { Locale } from "@/i18n/routing";

type UiStrings = {
  nav: {
    product: string;
    howItWorks: string;
    pricing: string;
    primaryLabel: string;
    company: string;
    contact: string;
    download: string;
    downloadCta: string;
    openMenu: string;
    closeMenu: string;
    languageToggle: string;
  };
  contact: {
    eyebrow: string;
    emailLabel: string;
  };
  legal: {
    eyebrow: string;
  };
  notFound: {
    eyebrow: string;
    title: string;
    sub: string;
    back: string;
  };
  footer: {
    rightsReserved: string;
    productHeading: string;
    companyHeading: string;
    legalLabel: string;
    privacy: string;
    terms: string;
    security: string;
  };
};

const ui: Record<Locale, UiStrings> = {
  en: {
    nav: {
      product: "Product",
      howItWorks: "How it works",
      pricing: "Pricing",
      primaryLabel: "Main navigation",
      company: "Company",
      contact: "Contact",
      download: "Download",
      downloadCta: "Download for Mac",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      languageToggle: "Switch to {language}",
    },
    contact: {
      eyebrow: "Contact",
      emailLabel: "Email",
    },
    legal: { eyebrow: "Legal" },
    notFound: {
      eyebrow: "404",
      title: "Page not found",
      sub: "The page you were looking for does not exist on this site.",
      back: "Back to home",
    },
    footer: {
      rightsReserved: "All rights reserved.",
      productHeading: "Product",
      companyHeading: "Company",
      legalLabel: "Legal information",
      privacy: "Privacy",
      terms: "Terms",
      security: "Security",
    },
  },
  "zh-HK": {
    nav: {
      product: "產品",
      howItWorks: "使用方式",
      pricing: "價格",
      primaryLabel: "主要導覽",
      company: "公司",
      contact: "聯絡",
      download: "下載",
      downloadCta: "下載 Mac 版本",
      openMenu: "開啟選單",
      closeMenu: "關閉選單",
      languageToggle: "切換至 {language}",
    },
    contact: {
      eyebrow: "聯絡",
      emailLabel: "電郵",
    },
    legal: { eyebrow: "法律" },
    notFound: {
      eyebrow: "404",
      title: "找不到此頁",
      sub: "你正在尋找的頁面並不存在於本網站。",
      back: "返回首頁",
    },
    footer: {
      rightsReserved: "版權所有。",
      productHeading: "產品",
      companyHeading: "公司",
      legalLabel: "法律資訊",
      privacy: "私隱",
      terms: "條款",
      security: "安全",
    },
  },
};

export function getUiFor(locale: string): UiStrings {
  return ui[locale as Locale] ?? ui.en;
}

export type { UiStrings };
