// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  DynamoDBClient,
  ConditionalCheckFailedException,
  DynamoDBServiceException,
  PutItemCommand,
  type PutItemCommandInput,
  type AttributeValue,
} from "@aws-sdk/client-dynamodb";

vi.mock("@/lib/resend/sendWaitlistNotification", () => ({ sendWaitlistNotification: vi.fn() }));
vi.mock("@/lib/resend/sendWaitlistConfirmation", () => ({ sendWaitlistConfirmation: vi.fn() }));
// Outside a real request after() throws, so queue its callbacks and run them
// when a test says the response has gone out.
const afterTasks = vi.hoisted(() => [] as Array<() => unknown>);
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (task: () => unknown) => {
    afterTasks.push(task);
  },
}));

import { POST } from "./route";
import { sendWaitlistNotification } from "@/lib/resend/sendWaitlistNotification";
import { sendWaitlistConfirmation } from "@/lib/resend/sendWaitlistConfirmation";
import {
  HOURLY_LIMIT,
  ADDRESS_DAILY_LIMIT,
  resetWaitlistLimiter,
} from "@/lib/ratelimit/waitlistLimiter";

const notifyMock = vi.mocked(sendWaitlistNotification);
const confirmMock = vi.mocked(sendWaitlistConfirmation);
const sendMock = vi.spyOn(DynamoDBClient.prototype, "send");
const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
const consent = {
  privacyAccepted: true,
  termsAccepted: true,
  privacyVersion: "2026-12-05",
  termsVersion: "2026-12-04",
};
let records: Map<string, Record<string, AttributeValue>>;

function validationError(message: string) {
  return new DynamoDBServiceException({
    name: "ValidationException",
    $fault: "client",
    $metadata: { httpStatusCode: 400 },
    message,
  });
}

/**
 * Evaluates the PutItem condition as DynamoDB does: a #name placeholder only
 * means something through ExpressionAttributeNames, and a missing or unused
 * mapping is a ValidationException rather than a silent pass.
 */
function conditionHolds(input: PutItemCommandInput): boolean {
  const placeholder = /^attribute_not_exists\((#\w+)\)$/.exec(input.ConditionExpression ?? "")?.[1];
  if (!placeholder)
    throw new Error(`fake does not support condition: ${input.ConditionExpression}`);
  const names = input.ExpressionAttributeNames ?? {};
  const attribute = names[placeholder];
  if (!attribute)
    throw validationError(
      `An expression attribute name used in the document path is not defined; attribute name: ${placeholder}`,
    );
  const unused = Object.keys(names).filter((name) => name !== placeholder);
  if (unused.length)
    throw validationError(
      `Value provided in ExpressionAttributeNames unused in expressions: keys: {${unused.join(", ")}}`,
    );
  // The table's partition key is email, so that is the item the condition sees.
  const existing = records.get(input.Item!.email!.S!);
  return existing?.[attribute] === undefined;
}

function makeRequest(body: Record<string, unknown>, ip = "203.0.113.10") {
  return new Request("http://localhost/api/waitlist", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({ ...consent, ...body }),
  });
}

async function runAfterTasks() {
  while (afterTasks.length) await afterTasks.shift()!();
}

// The response, plus whatever it scheduled to run once it was sent.
async function post(req: Request) {
  const res = await POST(req);
  await runAfterTasks();
  return res;
}

describe("POST /api/waitlist", () => {
  beforeEach(() => {
    vi.stubEnv("WAITLIST_TABLE_NAME", "test-waitlist");
    vi.stubEnv("AWS_REGION", "ap-southeast-1");
    vi.stubEnv("AWS_ROLE_ARN", "");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("WAITLIST_EMAILS_ENABLED", "true");
    resetWaitlistLimiter();
    afterTasks.length = 0;
    consoleError.mockClear();
    records = new Map();
    sendMock.mockReset();
    sendMock.mockImplementation(async (command) => {
      const input = (command as PutItemCommand).input;
      if (!conditionHolds(input))
        throw new ConditionalCheckFailedException({ message: "exists", $metadata: {} });
      const item = input.Item!;
      records.set(item.email!.S!, item);
      return { $metadata: { httpStatusCode: 200 } };
    });
    notifyMock.mockReset().mockResolvedValue("notif-id");
    confirmMock.mockReset().mockResolvedValue("conf-id");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("does not report success without database configuration", async () => {
    vi.stubEnv("WAITLIST_TABLE_NAME", "");
    const res = await post(makeRequest({ email: "durable@example.com" }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "storage_unavailable" });
    expect(records.size).toBe(0);
    expect(notifyMock).not.toHaveBeenCalled();
    expect(confirmMock).not.toHaveBeenCalled();
  });

  it("requires an OIDC role for Vercel instead of falling back to local credentials", async () => {
    vi.stubEnv("VERCEL", "1");
    const res = await post(makeRequest({ email: "durable@example.com" }));
    expect(res.status).toBe(503);
    expect(records.size).toBe(0);
  });

  it("stores normalized data and consent before sending either email", async () => {
    notifyMock.mockImplementationOnce(async () => {
      expect(records.has("good@example.com")).toBe(true);
      return "notif-id";
    });
    confirmMock.mockImplementationOnce(async () => {
      expect(records.has("good@example.com")).toBe(true);
      return "conf-id";
    });
    const res = await post(
      makeRequest({
        email: " Good@Example.COM ",
        role: " Founder ",
        painPoint: " Follow-ups ",
        locale: "zh-HK",
        ip: "untrusted",
        userAgent: "untrusted",
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    const record = records.get("good@example.com")!;
    expect(record).toMatchObject({
      email: { S: "good@example.com" },
      role: { S: "Founder" },
      painPoint: { S: "Follow-ups" },
      locale: { S: "zh-HK" },
      status: { S: "pending" },
      privacyVersion: { S: "2026-12-05" },
      termsVersion: { S: "2026-12-04" },
    });
    expect(record.createdAt!.S).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(record.privacyAcceptedAt).toEqual(record.createdAt);
    expect(record.termsAcceptedAt).toEqual(record.createdAt);
    expect(record.ip).toBeUndefined();
    expect(record.userAgent).toBeUndefined();
    expect(notifyMock).toHaveBeenCalledOnce();
    expect(confirmMock).toHaveBeenCalledExactlyOnceWith({ to: "good@example.com", locale: "zh-HK" });
  });

  it("does not send mail or claim capture when the database fails, and permits retry", async () => {
    sendMock.mockRejectedValueOnce(new Error("provider error containing lead@example.com"));
    const first = await post(makeRequest({ email: "lead@example.com" }));
    expect(first.status).toBe(503);
    expect(notifyMock).not.toHaveBeenCalled();
    expect(confirmMock).not.toHaveBeenCalled();
    expect(records.size).toBe(0);
    expect(JSON.stringify(consoleError.mock.calls)).not.toContain("lead@example.com");
    const second = await post(makeRequest({ email: "lead@example.com" }));
    expect(second.status).toBe(200);
    expect(records.has("lead@example.com")).toBe(true);
  });

  it("never treats an in-flight local reservation as a saved application", async () => {
    let failFirst!: (reason: Error) => void;
    sendMock.mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          failFirst = reject;
        }),
    );
    const first = post(makeRequest({ email: "concurrent@example.com" }));
    await vi.waitFor(() => expect(failFirst).toBeDefined());
    sendMock.mockRejectedValueOnce(new Error("database down"));
    const second = await post(makeRequest({ email: "concurrent@example.com" }));
    expect(second.status).toBe(503);
    failFirst(new Error("database down"));
    expect((await first).status).toBe(503);
    expect(records.size).toBe(0);
    expect(notifyMock).not.toHaveBeenCalled();
  });

  it("deduplicates concurrent submissions durably", async () => {
    const responses = await Promise.all([
      post(makeRequest({ email: "race@example.com", role: "First" })),
      post(makeRequest({ email: "RACE@example.com", role: "Second" }, "203.0.113.11")),
    ]);
    expect(responses.map((res) => res.status)).toEqual([200, 200]);
    expect(records.size).toBe(1);
    expect(records.get("race@example.com")!.role!.S).toBe("First");
    expect(notifyMock).toHaveBeenCalledOnce();
    expect(confirmMock).toHaveBeenCalledOnce();
  });

  it("keeps deduplication after process-local state is lost", async () => {
    await post(makeRequest({ email: "repeat@example.com", role: "Original" }));
    resetWaitlistLimiter();
    const second = await post(
      makeRequest({ email: "repeat@example.com", role: "Overwrite attempt" }),
    );
    expect(second.status).toBe(200);
    expect(records.get("repeat@example.com")!.role!.S).toBe("Original");
    expect(notifyMock).toHaveBeenCalledOnce();
  });

  it.each(["notification", "confirmation"])(
    "retains durable capture when %s email fails",
    async (kind) => {
      (kind === "notification" ? notifyMock : confirmMock).mockRejectedValueOnce(
        new Error("email contains private@example.com"),
      );
      const res = await post(makeRequest({ email: "private@example.com" }));
      expect(res.status).toBe(200);
      expect(records.has("private@example.com")).toBe(true);
      expect(JSON.stringify(consoleError.mock.calls)).not.toContain("private@example.com");
      resetWaitlistLimiter();
      await post(makeRequest({ email: "private@example.com" }));
      expect(notifyMock).toHaveBeenCalledOnce();
      expect(confirmMock).toHaveBeenCalledOnce();
    },
  );

  it("can capture applications with both supplementary emails disabled", async () => {
    vi.stubEnv("WAITLIST_EMAILS_ENABLED", "false");
    const res = await post(makeRequest({ email: "smoke@example.com" }));
    expect(res.status).toBe(200);
    expect(records.has("smoke@example.com")).toBe(true);
    expect(notifyMock).not.toHaveBeenCalled();
    expect(confirmMock).not.toHaveBeenCalled();
  });

  it("discards honeypot submissions without storing or mailing", async () => {
    const res = await post(makeRequest({ email: "bot@example.com", company: "Acme" }));
    expect(res.status).toBe(200);
    expect(records.size).toBe(0);
    expect(notifyMock).not.toHaveBeenCalled();
    expect(confirmMock).not.toHaveBeenCalled();
  });

  it("returns 429 with retry timing after the per-IP hourly budget", async () => {
    for (let i = 0; i < HOURLY_LIMIT; i++)
      expect((await post(makeRequest({ email: `user${i}@example.com` }))).status).toBe(200);
    const res = await post(makeRequest({ email: "late@example.com" }));
    expect(res.status).toBe(429);
    const retryAfter = Number(res.headers.get("Retry-After"));
    expect(retryAfter).toBeGreaterThan(0);
    expect(retryAfter).toBeLessThanOrEqual(3600);
    expect((await res.json()).retryAfterSeconds).toBe(retryAfter);
    expect(records.size).toBe(HOURLY_LIMIT);
  });

  it("counts duplicate database attempts towards the IP budget", async () => {
    for (let i = 0; i < HOURLY_LIMIT; i++) {
      expect((await post(makeRequest({ email: "repeat-budget@example.com" }))).status).toBe(200);
    }
    const blocked = await post(makeRequest({ email: "repeat-budget@example.com" }));
    expect(blocked.status).toBe(429);
    expect(sendMock).toHaveBeenCalledTimes(HOURLY_LIMIT);
    expect(records.size).toBe(1);
    expect(notifyMock).toHaveBeenCalledOnce();
  });

  it("recovers when a write committed but its acknowledgement was lost", async () => {
    sendMock.mockImplementationOnce(async (command) => {
      const item = (command as PutItemCommand).input.Item!;
      records.set(item.email!.S!, item);
      throw new Error("socket closed after commit");
    });
    const first = await post(makeRequest({ email: "ambiguous@example.com" }));
    expect(first.status).toBe(503);
    expect(records.size).toBe(1);
    const retry = await post(makeRequest({ email: "ambiguous@example.com" }));
    expect(retry.status).toBe(200);
    expect(records.size).toBe(1);
    expect(notifyMock).not.toHaveBeenCalled();
  });

  it("limits address variants from different IPs before storage or mail", async () => {
    for (let i = 0; i < ADDRESS_DAILY_LIMIT; i++)
      await post(makeRequest({ email: `victim+${i}@gmail.com` }, `203.0.113.${20 + i}`));
    const res = await post(makeRequest({ email: "victim+last@gmail.com" }, "203.0.113.99"));
    expect(res.status).toBe(429);
    expect(records.size).toBe(ADDRESS_DAILY_LIMIT);
  });

  it.each([
    [{ email: "bad" }, "invalid_email"],
    [{ email: "good@example.com", privacyAccepted: false }, "consent_required"],
    [{ email: "good@example.com", termsVersion: "outdated" }, "consent_required"],
    [{ email: "good@example.com", painPoint: "x".repeat(501) }, "invalid_input"],
    [{ email: "good@example.com", heardFrom: "billboard" }, "invalid_input"],
  ])("rejects invalid input before persistence: %j", async (body, error) => {
    const res = await post(makeRequest(body));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error });
    expect(records.size).toBe(0);
  });

  it("stores how the visitor heard about JARVIS and tells only the owner", async () => {
    const res = await post(
      makeRequest({
        email: "heard@example.com",
        heardFrom: "other",
        heardFromOther: `  ${"Podcast ".repeat(20)}`,
      }),
    );
    expect(res.status).toBe(200);
    const record = records.get("heard@example.com")!;
    const expectedOther = "Podcast ".repeat(20).slice(0, 100).trim();
    expect(record.heardFrom).toEqual({ S: "other" });
    expect(record.heardFromOther).toEqual({ S: expectedOther });
    // The question does not replace the existing source tag.
    expect(record.source).toEqual({ S: "website-beta" });
    expect(notifyMock).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ heardFrom: "other", heardFromOther: expectedOther }),
    );
    expect(confirmMock).toHaveBeenCalledExactlyOnceWith({ to: "heard@example.com", locale: undefined });
  });

  it("stores no answer when the question is left blank", async () => {
    const res = await post(
      makeRequest({ email: "blank@example.com", heardFrom: "", heardFromOther: "" }),
    );
    expect(res.status).toBe(200);
    const record = records.get("blank@example.com")!;
    expect(record.heardFrom).toBeUndefined();
    expect(record.heardFromOther).toBeUndefined();
    expect(notifyMock).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ heardFrom: undefined, heardFromOther: undefined }),
    );
  });

  it("keeps Other text only with the Other answer", async () => {
    await post(
      makeRequest({ email: "search@example.com", heardFrom: "search", heardFromOther: "ignored" }),
    );
    const record = records.get("search@example.com")!;
    expect(record.heardFrom).toEqual({ S: "search" });
    expect(record.heardFromOther).toBeUndefined();
  });

  it("answers the signup before either email is sent", async () => {
    const res = await POST(makeRequest({ email: "fast@example.com" }));
    expect(res.status).toBe(200);
    expect(records.has("fast@example.com")).toBe(true);
    expect(notifyMock).not.toHaveBeenCalled();
    expect(confirmMock).not.toHaveBeenCalled();
    await runAfterTasks();
    expect(notifyMock).toHaveBeenCalledOnce();
    expect(confirmMock).toHaveBeenCalledOnce();
  });

  it("sends both emails at once and gives up on a hung send after five seconds", async () => {
    notifyMock.mockReturnValueOnce(new Promise<string>(() => {}));
    const res = await POST(makeRequest({ email: "hung@example.com" }));
    expect(res.status).toBe(200);

    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let settled = false;
    const sending = runAfterTasks().then(() => {
      settled = true;
    });
    // The confirmation does not queue behind the notification that never answers.
    expect(confirmMock).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(4_999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await sending;
    expect(consoleError).toHaveBeenCalledWith("[waitlist] notification_failed");
    expect(consoleError).not.toHaveBeenCalledWith("[waitlist] confirmation_failed");
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await post(
      new Request("http://localhost/api/waitlist", { method: "POST", body: "not json" }),
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid_body" });
    expect(records.size).toBe(0);
  });
});
