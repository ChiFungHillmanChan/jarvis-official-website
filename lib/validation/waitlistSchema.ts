import { z } from "zod";
import { PRIVACY_VERSION, TERMS_VERSION } from "@/lib/waitlist/policy";
import { EMAIL_PATTERN, MAX_EMAIL_LENGTH } from "@/lib/validation/email";
import { HEARD_FROM_VALUES, MAX_HEARD_FROM_OTHER_LENGTH } from "@/lib/waitlist/heardFrom";

// Control characters and runs of whitespace become one space, then the text is
// cut to the cap by code point so a character outside the BMP is never split.
function cleanHeardFromOther(value: string): string {
  const flat = value.replace(/[\p{Cc}\p{Cf}\s]+/gu, " ").trim();
  return Array.from(flat).slice(0, MAX_HEARD_FROM_OTHER_LENGTH).join("").trim();
}

export const waitlistSchema = z.object({
  privacyAccepted: z.literal(true),
  termsAccepted: z.literal(true),
  privacyVersion: z.literal(PRIVACY_VERSION),
  termsVersion: z.literal(TERMS_VERSION),
  locale: z.enum(["en", "zh-HK"]).optional(),
  email: z.string().trim().toLowerCase().regex(EMAIL_PATTERN).max(MAX_EMAIL_LENGTH),
  // Optional qualification fields. Empty strings normalise to undefined so the
  // notification email only carries answers the visitor actually gave.
  role: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v ? v : undefined)),
  painPoint: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => (v ? v : undefined)),
  // The form sends "" when the question is left unanswered.
  heardFrom: z.preprocess((v) => (v === "" ? undefined : v), z.enum(HEARD_FROM_VALUES).optional()),
  heardFromOther: z
    .string()
    .optional()
    .transform((v) => (v ? cleanHeardFromOther(v) || undefined : undefined)),
}).transform(({ heardFromOther, ...signup }) => ({
  ...signup,
  // Free text is kept only alongside "other", whatever the client sent.
  heardFromOther: signup.heardFrom === "other" ? heardFromOther : undefined,
}));

export type WaitlistInput = z.infer<typeof waitlistSchema>;
