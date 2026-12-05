// Answers to "How did you hear about JARVIS?". The stored value is always one
// of these; anything else from a client is rejected, not coerced. Kept free of
// zod so the form can import it without pulling the validator into the page.
export const HEARD_FROM_VALUES = [
  "search",
  "github",
  "ai_directory",
  "social",
  "friend",
  "other",
] as const;
export type HeardFrom = (typeof HEARD_FROM_VALUES)[number];
export const MAX_HEARD_FROM_OTHER_LENGTH = 100;
