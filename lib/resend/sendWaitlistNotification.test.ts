import { beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.fn();
vi.mock("resend", () => ({
  Resend: vi.fn(function Resend() {
    return { emails: { send } };
  }),
}));

import { sendWaitlistNotification } from "./sendWaitlistNotification";

function sentText(): string {
  return (send.mock.calls[0]![0] as { text: string }).text;
}

describe("sendWaitlistNotification", () => {
  beforeEach(() => {
    send.mockReset().mockResolvedValue({ data: { id: "notif-id" }, error: null });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("CONTACT_EMAIL", "owner@example.com");
    vi.stubEnv("WAITLIST_FROM", "JARVIS AI <hello@example.com>");
  });

  it("names the answer to how the visitor heard about JARVIS", async () => {
    await sendWaitlistNotification({ signup: "a@example.com", heardFrom: "ai_directory" });
    expect(sentText()).toContain("Heard about JARVIS from: AI tools directory or list");
  });

  it("includes the Other text after the Other answer", async () => {
    await sendWaitlistNotification({
      signup: "a@example.com",
      heardFrom: "other",
      heardFromOther: "A podcast",
    });
    expect(sentText()).toContain("Heard about JARVIS from: Other: A podcast");
  });

  it("marks the question as not answered when left blank", async () => {
    await sendWaitlistNotification({ signup: "a@example.com" });
    expect(sentText()).toContain("Heard about JARVIS from: (not given)");
  });
});
