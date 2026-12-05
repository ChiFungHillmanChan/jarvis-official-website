import type { ReactNode } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { getUiFor } from "@/content/ui";
import { WaitlistForm } from "./WaitlistForm";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

const fetchMock = vi.fn();

function renderForm(accept = true, locale?: string) {
  const result = render(
    <WaitlistForm
      locale={locale}
      placeholder="you@company.com"
      submitLabel="Request access"
      submittingLabel="Sending..."
      successMessage="You are on the list."
      errorInvalid="Enter a valid email."
      errorGeneric="Something went wrong."
      emailLabel="Email address"
      roleLabel="What do you do"
      rolePlaceholder="What do you do?"
      painLabel="What should JARVIS take over first"
      painPlaceholder="What should JARVIS take over first?"
    />,
  );
  if (accept) fireEvent.click(screen.getByRole("checkbox"));
  return result;
}

function honeypotFrom(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('input[name="company"]');
  if (!input) throw new Error("honeypot input is missing");
  return input;
}

describe("WaitlistForm honeypot", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requires an explicit policy acknowledgement before sending personal data", async () => {
    const { container } = renderForm(false);
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "human@example.com" } });
    fireEvent.submit(container.querySelector("form")!);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("checkbox")).toHaveFocus();
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });

  it("keeps the decoy field out of the tab order and the accessibility tree", () => {
    const { container } = renderForm();
    const honeypot = honeypotFrom(container);
    expect(honeypot).toHaveAttribute("tabindex", "-1");
    expect(honeypot).toHaveAttribute("aria-hidden", "true");
    expect(honeypot).toHaveAttribute("autocomplete", "off");
    // Email plus the two optional qualification fields are offered to someone
    // filling the form normally; the honeypot stays out of the tree.
    expect(screen.getAllByRole("textbox")).toHaveLength(3);
  });

  it("sends the decoy field under the key the API route reads", async () => {
    const { container } = renderForm();
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "human@example.com" },
    });
    fireEvent.change(honeypotFrom(container), { target: { value: "Acme Corp" } });
    fireEvent.submit(container.querySelector("form")!);

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/waitlist");
    expect(JSON.parse(init.body as string)).toEqual({
      email: "human@example.com",
      company: "Acme Corp",
      role: "",
      painPoint: "",
      heardFrom: "",
      heardFromOther: "",
      privacyAccepted: true,
      termsAccepted: true,
      privacyVersion: "2026-12-05",
      termsVersion: "2026-12-04",
      locale: "en",
    });
  });

  it("sends the qualification answers when the visitor gives them", async () => {
    const { container } = renderForm();
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "human@example.com" },
    });
    fireEvent.change(screen.getByLabelText("What do you do"), {
      target: { value: "Agency owner" },
    });
    fireEvent.change(screen.getByLabelText("What should JARVIS take over first"), {
      target: { value: "Chasing client replies" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string);
    expect(body.role).toBe("Agency owner");
    expect(body.painPoint).toBe("Chasing client replies");
  });

  it.each([
    [
      "en",
      "How did you hear about JARVIS? (optional)",
      [
        "Choose one",
        "Google or another search engine",
        "GitHub",
        "AI tools directory or list",
        "Social media",
        "Friend or colleague",
        "Other",
      ],
    ],
    [
      "zh-HK",
      "你從哪裏得知 JARVIS？（選填）",
      ["請選擇", "搜尋引擎（Google 等）", "GitHub", "AI 工具目錄或列表", "社交媒體", "朋友或同事", "其他"],
    ],
  ])("asks how the visitor heard about JARVIS in %s", (locale, label, options) => {
    renderForm(false, locale);
    const select = screen.getByLabelText(label);
    expect(select.tagName).toBe("SELECT");
    expect(select).not.toBeRequired();
    expect(select).toHaveValue("");
    expect(Array.from((select as HTMLSelectElement).options, (o) => o.textContent)).toEqual(options);
    expect(Array.from((select as HTMLSelectElement).options, (o) => o.value)).toEqual([
      "",
      "search",
      "github",
      "ai_directory",
      "social",
      "friend",
      "other",
    ]);
  });

  it("shows the Other text box only after Other is chosen and sends its answer", async () => {
    const { container } = renderForm();
    const select = screen.getByLabelText("How did you hear about JARVIS? (optional)");
    const otherLabel = "Where did you hear about it? (optional)";
    expect(screen.queryByLabelText(otherLabel)).toBeNull();

    fireEvent.change(select, { target: { value: "other" } });
    const other = screen.getByLabelText(otherLabel);
    expect(other).toHaveAttribute("maxlength", "100");
    fireEvent.change(other, { target: { value: "A podcast" } });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "human@example.com" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string);
    expect(body.heardFrom).toBe("other");
    expect(body.heardFromOther).toBe("A podcast");
  });

  it("does not send Other text once a different answer is chosen", async () => {
    const { container } = renderForm();
    const select = screen.getByLabelText("How did you hear about JARVIS? (optional)");
    fireEvent.change(select, { target: { value: "other" } });
    fireEvent.change(screen.getByLabelText("Where did you hear about it? (optional)"), {
      target: { value: "A podcast" },
    });
    fireEvent.change(select, { target: { value: "github" } });
    expect(screen.queryByLabelText("Where did you hear about it? (optional)")).toBeNull();
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "human@example.com" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string);
    expect(body.heardFrom).toBe("github");
    expect(body.heardFromOther).toBe("");
  });

  it("sends an empty decoy field for a real signup", async () => {
    const { container } = renderForm();
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "human@example.com" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string).company).toBe("");
  });

  it("sends only one request when the form is submitted again before the first request finishes", async () => {
    let completeRequest!: (response: Response) => void;
    fetchMock.mockReturnValue(
      new Promise<Response>((resolve) => {
        completeRequest = resolve;
      }),
    );
    const { container } = renderForm();
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "human@example.com" },
    });

    act(() => {
      fireEvent.submit(container.querySelector("form")!);
      fireEvent.submit(container.querySelector("form")!);
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Sending..." })).toBeDisabled();
    expect(container.querySelector("form")).toHaveAttribute("aria-busy", "true");

    await act(async () => completeRequest(new Response(null, { status: 200 })));
    expect(screen.getByRole("status")).toHaveTextContent("You are on the list.");
  });

  it("focuses an invalid email and associates its explanation without sending a request", async () => {
    const { container } = renderForm();
    fireEvent.submit(container.querySelector("form")!);

    const email = screen.getByLabelText("Email address");
    await vi.waitFor(() => expect(email).toHaveFocus());
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Enter a valid email.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("lets the visitor retry after a server error without marking the email invalid", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    const { container } = renderForm();
    const email = screen.getByLabelText("Email address");
    fireEvent.change(email, { target: { value: "human@example.com" } });
    fireEvent.submit(container.querySelector("form")!);

    const error = await screen.findByText("Something went wrong.");
    await vi.waitFor(() => expect(error).toHaveFocus());
    expect(email).not.toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("button", { name: "Request access" })).toBeEnabled();

    fireEvent.submit(container.querySelector("form")!);
    await screen.findByText("You are on the list.");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("marks the email invalid when the server rejects it, rather than inviting a retry", async () => {
    fetchMock.mockResolvedValue(Response.json({ error: "invalid_email" }, { status: 400 }));
    const { container } = renderForm();
    const email = screen.getByLabelText("Email address");
    fireEvent.change(email, { target: { value: "human@example.com" } });
    fireEvent.submit(container.querySelector("form")!);

    await vi.waitFor(() => expect(email).toHaveFocus());
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Enter a valid email.");
    expect(screen.queryByText("Something went wrong.")).toBeNull();
  });

  it("asks the visitor to reload when the policy versions on the page are out of date", async () => {
    fetchMock.mockResolvedValue(Response.json({ error: "consent_required" }, { status: 400 }));
    const { container } = renderForm();
    const email = screen.getByLabelText("Email address");
    fireEvent.change(email, { target: { value: "human@example.com" } });
    fireEvent.submit(container.querySelector("form")!);

    const error = await screen.findByText(getUiFor("en").waitlist.consentOutdated);
    await vi.waitFor(() => expect(error).toHaveFocus());
    expect(email).not.toHaveAttribute("aria-invalid", "true");
  });

  it("asks for a reload in Traditional Chinese on a zh-HK page", async () => {
    document.documentElement.lang = "zh-HK";
    try {
      fetchMock.mockResolvedValue(Response.json({ error: "consent_required" }, { status: 400 }));
      const { container } = renderForm();
      fireEvent.change(screen.getByLabelText("Email address"), {
        target: { value: "human@example.com" },
      });
      fireEvent.submit(container.querySelector("form")!);
      await screen.findByText(getUiFor("zh-HK").waitlist.consentOutdated);
    } finally {
      document.documentElement.lang = "";
    }
  });

  it("tells a throttled visitor how long to wait instead of asking for a retry now", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ error: "rate_limited" }, { status: 429, headers: { "Retry-After": "90" } }),
    );
    const { container } = renderForm();
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "human@example.com" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await screen.findByText("Too many attempts right now. Please try again in about 2 min.");
    expect(screen.queryByText("Something went wrong.")).toBeNull();
  });

  it("falls back to the generic error on a 429 without a usable Retry-After", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 429 }));
    const { container } = renderForm();
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "human@example.com" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await screen.findByText("Something went wrong.");
  });
});
