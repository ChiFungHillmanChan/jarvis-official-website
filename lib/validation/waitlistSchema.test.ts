import { describe, it, expect } from "vitest";
import { waitlistSchema } from "./waitlistSchema";

const consent = {
  privacyAccepted: true,
  termsAccepted: true,
  privacyVersion: "2026-12-05",
  termsVersion: "2026-12-04",
};

describe("waitlistSchema", () => {
  it("accepts a valid email and lowercases it", () => {
    const parsed = waitlistSchema.parse({ ...consent, email: "Hello@Example.COM" });
    expect(parsed.email).toBe("hello@example.com");
  });

  it("trims whitespace", () => {
    const parsed = waitlistSchema.parse({ ...consent, email: "  a@b.com  " });
    expect(parsed.email).toBe("a@b.com");
  });

  it("rejects missing @", () => {
    const result = waitlistSchema.safeParse({ ...consent, email: "hello.example.com" });
    expect(result.success).toBe(false);
  });

  it("rejects overly long email", () => {
    const result = waitlistSchema.safeParse({ ...consent, email: "a".repeat(250) + "@b.com" });
    expect(result.success).toBe(false);
  });
});

it.each([
  {},
  { privacyAccepted: false },
  { termsAccepted: false },
  { privacyVersion: "2026-01-01" },
  { termsVersion: "future" },
])("rejects absent, refused or stale consent: %j", (override) => {
  const input = Object.keys(override).length ? { ...consent, ...override } : {};
  expect(waitlistSchema.safeParse({ email: "a@example.com", ...input }).success).toBe(false);
});

describe("heardFrom", () => {
  const base = { email: "a@example.com", ...consent };

  it("accepts a signup that leaves the question blank or omits it", () => {
    for (const blank of [{}, { heardFrom: "", heardFromOther: "" }]) {
      const parsed = waitlistSchema.parse({ ...base, ...blank });
      expect(parsed.heardFrom).toBeUndefined();
      expect(parsed.heardFromOther).toBeUndefined();
    }
  });

  it.each(["search", "github", "ai_directory", "social", "friend", "other"])(
    "accepts the fixed answer %s",
    (value) => {
      expect(waitlistSchema.parse({ ...base, heardFrom: value }).heardFrom).toBe(value);
    },
  );

  it.each(["Search", "twitter", "search ", 1, null, ["search"]])(
    "rejects an answer outside the fixed list: %j",
    (value) => {
      const result = waitlistSchema.safeParse({ ...base, heardFrom: value });
      expect(result.success).toBe(false);
      if (!result.success) expect(result.error.issues[0]!.path[0]).toBe("heardFrom");
    },
  );

  it("trims the Other text and caps it at 100 characters", () => {
    expect(
      waitlistSchema.parse({ ...base, heardFrom: "other", heardFromOther: "  A podcast  " })
        .heardFromOther,
    ).toBe("A podcast");
    const capped = waitlistSchema.parse({
      ...base,
      heardFrom: "other",
      heardFromOther: `  ${"x".repeat(150)}  `,
    }).heardFromOther;
    expect(capped).toBe("x".repeat(100));
  });

  it("cuts the Other text by character, not by UTF-16 unit", () => {
    const text = "播客".repeat(40) + "😀".repeat(30);
    const capped = waitlistSchema.parse({ ...base, heardFrom: "other", heardFromOther: text })
      .heardFromOther!;
    expect(Array.from(capped)).toHaveLength(100);
    expect(capped.endsWith("😀")).toBe(true);
  });

  it("flattens line breaks and control characters in the Other text", () => {
    expect(
      waitlistSchema.parse({
        ...base,
        heardFrom: "other",
        heardFromOther: "Line one\r\nBcc: x@y.z\u0000​\ttab",
      }).heardFromOther,
    ).toBe("Line one Bcc: x@y.z tab");
  });

  it("drops Other text that is blank or does not go with Other", () => {
    expect(
      waitlistSchema.parse({ ...base, heardFrom: "other", heardFromOther: "   " }).heardFromOther,
    ).toBeUndefined();
    const parsed = waitlistSchema.parse({ ...base, heardFrom: "github", heardFromOther: "stale" });
    expect(parsed.heardFrom).toBe("github");
    expect(parsed.heardFromOther).toBeUndefined();
    expect(
      waitlistSchema.parse({ ...base, heardFromOther: "no answer chosen" }).heardFromOther,
    ).toBeUndefined();
  });
});

it("only accepts the supported locale values", () => {
  expect(
    waitlistSchema.safeParse({ email: "a@example.com", ...consent, locale: "zh-HK" }).success,
  ).toBe(true);
  expect(
    waitlistSchema.safeParse({ email: "a@example.com", ...consent, locale: "xx" }).success,
  ).toBe(false);
});
