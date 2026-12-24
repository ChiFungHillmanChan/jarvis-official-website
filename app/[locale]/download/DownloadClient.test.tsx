import type { ReactNode } from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { copy as en } from "@/content/copy.en";
import { copy as zhHk } from "@/content/copy.zh-hk";
import { siteUrl } from "@/lib/constants/site";
import { fetchLatestRelease, LATEST_DMG_URL } from "@/lib/download";
import DownloadClient from "./DownloadClient";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

// Never resolves by default, so the component stays in the state the server
// renders it in: platform unknown on the first pass, release manifest not yet
// fetched. The manifest tests below swap in the real fetch.
vi.mock("@/lib/download", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/download")>();
  return { ...actual, fetchLatestRelease: vi.fn(() => new Promise<never>(() => {})) };
});

const MAC_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36";
const WINDOWS_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1";

function setUserAgent(userAgent: string) {
  Object.defineProperty(window.navigator, "userAgent", { value: userAgent, configurable: true });
}

function setMaxTouchPoints(maxTouchPoints: number) {
  Object.defineProperty(window.navigator, "maxTouchPoints", {
    value: maxTouchPoints,
    configurable: true,
  });
}

const locales = [
  {
    locale: "en",
    copy: en.download,
    legalLine:
      "By downloading or using JARVIS, you agree to the Terms and acknowledge the Privacy Policy.",
    terms: "Terms",
    privacy: "Privacy Policy",
  },
  {
    locale: "zh-HK",
    copy: zhHk.download,
    legalLine: "下載或使用 JARVIS，即表示你同意使用條款，並確認已閱讀私隱政策。",
    terms: "使用條款",
    privacy: "私隱政策",
  },
] as const;

describe("DownloadClient shell without the release manifest", () => {
  it("renders the heading, subtitle and system requirements", () => {
    setUserAgent(MAC_UA);
    render(<DownloadClient copy={en.download} locale="en" />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(en.download.title);
    expect(screen.getByText(en.download.subtitle)).toBeInTheDocument();
    expect(screen.getByText(en.download.systemRequirements)).toBeInTheDocument();
  });

  it("offers the stable DMG alias so a visitor without the manifest can still download", () => {
    setUserAgent(MAC_UA);
    render(<DownloadClient copy={en.download} locale="en" />);

    expect(screen.getByRole("link", { name: en.download.primaryCta })).toHaveAttribute(
      "href",
      LATEST_DMG_URL,
    );
  });

  it("does not show the fetch warning before the fetch has had a chance to fail", () => {
    setUserAgent(MAC_UA);
    render(<DownloadClient copy={en.download} locale="en" />);

    expect(screen.queryByText(en.download.fetchError)).toBeNull();
  });

  // The form on the old /beta page was the only place a visitor accepted the
  // Terms; now the sentence under the download button carries it.
  it.each(locales)(
    "puts the Terms and Privacy Policy line and the setup steps link under the download button ($locale)",
    ({ locale, copy, legalLine, terms, privacy }) => {
      setUserAgent(MAC_UA);
      render(<DownloadClient copy={copy} locale={locale} />);

      expect(
        screen.getByText(
          (_, element) => element?.tagName === "P" && element.textContent === legalLine,
        ),
      ).toBeInTheDocument();
      expect(screen.getByRole("link", { name: terms })).toHaveAttribute("href", `/${locale}/terms`);
      expect(screen.getByRole("link", { name: privacy })).toHaveAttribute(
        "href",
        `/${locale}/privacy`,
      );
      expect(screen.getByRole("link", { name: copy.getStartedLink })).toHaveAttribute(
        "href",
        `/${locale}/get-started`,
      );
      expect(document.querySelector('a[href*="/beta"]')).toBeNull();
      expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
    },
  );

  // The server cannot know the device, so its HTML is this page for every
  // visitor: the line and the installer link are there before any script runs.
  it.each(locales)(
    "carries the same line and links in the server HTML ($locale)",
    ({ locale, copy, legalLine }) => {
      setUserAgent(WINDOWS_UA);
      const page = document.createElement("div");
      page.innerHTML = renderToStaticMarkup(<DownloadClient copy={copy} locale={locale} />);

      expect([...page.querySelectorAll("p")].map((paragraph) => paragraph.textContent)).toContain(
        legalLine,
      );
      for (const href of [
        `/${locale}/terms`,
        `/${locale}/privacy`,
        `/${locale}/get-started`,
        LATEST_DMG_URL,
      ]) {
        expect(page.querySelector(`a[href="${href}"]`)).not.toBeNull();
      }
    },
  );
});

describe("DownloadClient non-macOS branch", () => {
  afterEach(() => {
    setMaxTouchPoints(0);
  });

  it.each(locales)(
    "offers to email the page address instead of a form or the installer ($locale)",
    ({ locale, copy }) => {
      setUserAgent(WINDOWS_UA);
      render(<DownloadClient copy={copy} locale={locale} />);

      const pageUrl = `${siteUrl}/${locale}/download`;
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(copy.nonMacosTitle);
      expect(screen.getByText(copy.nonMacosBody)).toBeInTheDocument();
      // No recipient: the visitor's own mail app opens with the address in the body.
      expect(screen.getByRole("link", { name: copy.emailLinkLabel })).toHaveAttribute(
        "href",
        `mailto:?subject=${encodeURIComponent(copy.emailLinkSubject)}&body=${encodeURIComponent(pageUrl)}`,
      );
      expect(screen.getByText(pageUrl)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: copy.getStartedLink })).toHaveAttribute(
        "href",
        `/${locale}/get-started`,
      );
      expect(document.querySelector('a[href*="/beta"]')).toBeNull();
      expect(document.querySelector('a[href$=".dmg"]')).toBeNull();
      expect(document.querySelector("form, input")).toBeNull();
    },
  );

  it("does not offer the installer to an iPhone, whose user agent contains Mac OS X", () => {
    setUserAgent(IPHONE_UA);
    setMaxTouchPoints(5);
    render(<DownloadClient copy={en.download} locale="en" />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(en.download.nonMacosTitle);
    expect(document.querySelector('a[href$=".dmg"]')).toBeNull();
  });

  it("does not offer the installer to an iPad in desktop mode, which sends the Mac user agent", () => {
    setUserAgent(MAC_UA);
    setMaxTouchPoints(5);
    render(<DownloadClient copy={en.download} locale="en" />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(en.download.nonMacosTitle);
    expect(document.querySelector('a[href$=".dmg"]')).toBeNull();
  });
});

// The shape scripts/release.sh publishes to public/latest.json: dmg_url is for
// people, platforms.<arch>.url is the updater tarball.
const manifest = {
  version: "0.5.6",
  notes: "更新內容",
  notes_en: "What changed",
  pub_date: "2026-10-25T13:23:40Z",
  dmg_url: "https://jarvis-releases.s3.ap-east-1.amazonaws.com/JARVIS_0.5.6_aarch64.dmg",
  platforms: {
    "darwin-aarch64": {
      signature: "sig",
      url: "https://jarvis-releases.s3.ap-east-1.amazonaws.com/JARVIS_0.5.6_aarch64.app.tar.gz",
    },
  },
};

describe("DownloadClient with the release manifest", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  async function renderWithManifest(response: () => Promise<Response>) {
    const actual = await vi.importActual<typeof import("@/lib/download")>("@/lib/download");
    vi.mocked(fetchLatestRelease).mockImplementationOnce(actual.fetchLatestRelease);
    vi.stubGlobal("fetch", vi.fn(response));
    setUserAgent(MAC_UA);
    render(<DownloadClient copy={en.download} locale="en" />);
  }

  it("links the DMG named in the manifest, never the updater tarball", async () => {
    await renderWithManifest(async () => Response.json(manifest));

    const link = await screen.findByRole("link", { name: `${en.download.primaryCta} (v0.5.6)` });
    expect(link).toHaveAttribute("href", manifest.dmg_url);
    expect(document.querySelector('a[href$=".tar.gz"]')).toBeNull();
    expect(screen.getByText("What changed")).toBeInTheDocument();
    expect(screen.queryByText(en.download.fetchError)).toBeNull();
  });

  it.each([
    ["the request fails", () => Promise.reject(new TypeError("Failed to fetch"))],
    ["the server answers with an error", async () => new Response(null, { status: 503 })],
  ])("warns and keeps the stable DMG alias when %s", async (_, response) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await renderWithManifest(response);

    expect(await screen.findByText(en.download.fetchError)).toBeInTheDocument();
    const link = screen.getByRole("link", {
      name: (name) => name.startsWith(en.download.primaryCta),
    });
    expect(link).toHaveAttribute("href", LATEST_DMG_URL);
    warn.mockRestore();
  });
});
