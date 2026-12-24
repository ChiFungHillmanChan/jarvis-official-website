import { enLegal } from "./legal";
import { enHome } from "./home";
export const copy = {
  home: enHome,
  stats: [
    { value: 0, label: "company servers storing product data" },
    { value: 5, label: "core integrations" },
    { value: 7, label: "automation jobs" },
    { value: 17, label: "MB signed installer", suffix: "~" },
    { value: 1, label: "flagship macOS product" },
  ],
  companyPage: {
    heading: "About JARVIS AI",
    sub: "We’re building a personal AI assistant for everyday work.",
    intro:
      "Client work comes with emails to answer, meetings to arrange and details to follow up. We’re building JARVIS to help you handle those everyday jobs in one desktop workspace, so more of your attention can go to the work that needs you.",
    cards: [
      {
        title: "Why we’re building JARVIS",
        body: "A reply can mean finding an earlier email, checking your calendar and remembering the next step. We want those connected jobs to be easier to handle through a conversation.",
      },
      {
        title: "What JARVIS does",
        body: "JARVIS brings Gmail accounts into a workspace on your Mac, with cross-inbox groups, personal instructions, analysis by the AI you choose and memories you confirm. Its general assistant also supports email drafts, calendar events and tasks through separate connections and settings.",
      },
      {
        title: "Who we’re building for",
        body: "Founders, consultants and small teams who spend their days working with clients, email and meetings. JARVIS supports Apple Silicon Macs, with an English and Traditional Chinese interface and Cantonese voice support.",
      },
    ],
    principlesHeading: "What matters to us",
    principles: [
      "Make everyday jobs easier: finding the right message, preparing a reply and keeping track of the next step.",
      "Be clear about what the assistant can do, which services it connects to and where your information goes.",
      "Build with early users, using their real working days to decide what to improve next.",
    ],
    closing:
      "JARVIS is available now for Apple Silicon Macs. If your day involves client emails, meetings and follow-ups, we’d like to hear what takes up your time and how we could help.",
  },
  contactPage: {
    heading: "Contact JARVIS AI",
    sub: "Business inquiries, support and company introductions.",
    intro: "Email is the clearest way to reach the company.",
    directHeading: "Direct contact",
    directBody:
      "For partnerships, investor conversations, media requests, or product introductions, contact the company directly.",
    inquiryHeading: "Good reasons to reach out",
    inquiryItems: [
      "Help with setting up or using JARVIS",
      "Partnership and integration conversations",
      "Press or interview requests",
      "Company introductions and investor outreach",
    ],
  },
  privacy: enLegal.privacy,
  security: enLegal.security,
  terms: enLegal.terms,
  download: {
    eyebrow: "Download",
    title: "JARVIS for macOS",
    subtitle: "The current release for Apple Silicon Macs.",
    systemRequirements: "Requires macOS 12 or later, Apple Silicon (M1 or later).",
    primaryCta: "Download for macOS",
    // One sentence; the page links `terms` to /terms and `privacy` to /privacy.
    legal: {
      before: "By downloading or using JARVIS, you agree to the ",
      terms: "Terms",
      between: " and acknowledge the ",
      privacy: "Privacy Policy",
      after: ".",
    },
    getStartedLink: "New to JARVIS? See the setup steps",
    loadingNotes: "Loading release notes...",
    releaseNotesHeading: "What's new",
    nonMacosTitle: "JARVIS runs on Apple Silicon Macs",
    nonMacosBody:
      "Open this page on a Mac with Apple silicon to download JARVIS. You can email the link to yourself.",
    emailLinkLabel: "Email myself the link",
    emailLinkSubject: "JARVIS download link",
    fetchError:
      "Could not load the release details. The download below still points to the most recent build.",
  },
} as const;
