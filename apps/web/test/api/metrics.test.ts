import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createReadHandler,
  createVisitHandler,
  openRedis,
  type CounterStore,
  type MetricsResponse,
} from "../../api/_metrics";

const CLIENT_ID = "3f0c8a52-1b7e-4d0a-9c55-0d8f7a6b1e21";

class FakeRedis implements CounterStore {
  readonly counters = new Map<string, number>();
  readonly marks = new Set<string>();

  async get(key: string): Promise<number | null> {
    return this.counters.get(key) ?? null;
  }
  async increment(key: string): Promise<void> {
    this.counters.set(key, (this.counters.get(key) ?? 0) + 1);
  }
  async mark(key: string): Promise<boolean> {
    const isNew = !this.marks.has(key);
    this.marks.add(key);
    return isNew;
  }
}

class FakeResponse implements MetricsResponse {
  code = 0;
  body: unknown;
  readonly headers = new Map<string, string>();
  setHeader(name: string, value: string): void {
    this.headers.set(name, value);
  }
  status(code: number): this {
    this.code = code;
    return this;
  }
  json(body: unknown): this {
    this.body = body;
    return this;
  }
}

async function call(
  handler: ReturnType<typeof createReadHandler>,
  method: string,
  body?: unknown,
): Promise<FakeResponse> {
  const response = new FakeResponse();
  await handler({ method, body }, response);
  return response;
}

let redis: FakeRedis;
beforeEach(() => {
  redis = new FakeRedis();
});

describe("counting a visit", () => {
  const visit = (body: unknown): Promise<FakeResponse> =>
    call(
      createVisitHandler(() => redis),
      "POST",
      body,
    );

  it("counts a browser only once", async () => {
    expect((await visit({ clientId: CLIENT_ID })).body).toEqual({
      ok: true,
      counted: true,
    });
    const upperCase = JSON.stringify({ clientId: CLIENT_ID.toUpperCase() });
    expect((await visit(upperCase)).body).toEqual({ ok: true, counted: false });
    expect(redis.counters.get("metrics:users_total")).toBe(1);
  });

  it.each([
    [undefined],
    [null],
    ["{broken"],
    [{}],
    [{ clientId: 7 }],
    [{ clientId: { a: 1 } }],
    [{ clientId: "x".repeat(5000) }],
    [{ clientId: `${CLIENT_ID}x` }],
  ])("refuses anything that is not a UUID: %j", async (body) => {
    expect((await visit(body)).code).toBe(400);
    expect(redis.marks.size + redis.counters.size).toBe(0);
  });
});

describe("reading the counters", () => {
  it("answers zero before the first visit", async () => {
    const { code, body } = await call(
      createReadHandler(() => redis),
      "GET",
    );
    expect([code, body]).toEqual([200, { usersTotal: 0, pdfsTotal: 0 }]);
  });

  it("lets Vercel repeat a good answer, but never a failure", async () => {
    const good = await call(
      createReadHandler(() => redis),
      "GET",
    );
    expect(good.headers.get("Cache-Control")).toContain("s-maxage=60");
    const off = await call(
      createReadHandler(() => undefined),
      "GET",
    );
    expect(off.headers.size).toBe(0);
  });

  it("answers what was counted", async () => {
    await redis.increment("metrics:pdfs_total");
    const { body } = await call(
      createReadHandler(() => redis),
      "GET",
    );
    expect(body).toEqual({ usersTotal: 0, pdfsTotal: 1 });
  });
});

describe("when it cannot answer", () => {
  it("refuses another method", async () => {
    const response = await call(
      createReadHandler(() => redis),
      "POST",
    );
    expect(response.code).toBe(405);
  });

  it("says that Redis is not configured", async () => {
    vi.stubEnv("KV_REST_API_URL", "");
    expect((await call(createReadHandler(openRedis), "GET")).code).toBe(503);
    vi.unstubAllEnvs();
  });

  it("hides the detail when Redis fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    redis.get = async () => {
      throw new TypeError("https://secret.upstash.io refused");
    };
    const { code, body } = await call(
      createReadHandler(() => redis),
      "GET",
    );
    expect(code).toBe(500);
    expect(JSON.stringify([body, log.mock.calls])).not.toContain("secret");
    log.mockRestore();
  });
});
