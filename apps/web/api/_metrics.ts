import { Redis } from "@upstash/redis";

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;
const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i;

/** The part of Redis that the counters use. */
export interface CounterStore {
  get(key: string): Promise<number | null>;
  increment(key: string): Promise<void>;
  /** Marks the key for a year. False when it was already marked. */
  mark(key: string): Promise<boolean>;
}

/** The part of a Vercel request that the counters read. */
export interface MetricsRequest {
  method?: string | undefined;
  body?: unknown;
}

/** The part of a Vercel response that the counters use. */
export interface MetricsResponse {
  setHeader(name: string, value: string): unknown;
  status(code: number): MetricsResponse;
  json(body: unknown): unknown;
}

type OpenStore = () => CounterStore | undefined;
type Handler = (req: MetricsRequest, res: MetricsResponse) => Promise<void>;

/**
 * The real store, or `undefined` when Redis is not configured.
 *
 * @example const store = openRedis();
 */
export const openRedis: OpenStore = () => {
  const { KV_REST_API_URL: url, KV_REST_API_TOKEN: token } = process.env;
  if (!url || !token) return undefined;

  const redis = new Redis({ url, token });
  return {
    get: (key) => redis.get<number>(key),
    async increment(key) {
      await redis.incr(key);
    },
    async mark(key) {
      const options = { nx: true, ex: ONE_YEAR_IN_SECONDS } as const;
      return (await redis.set(key, "1", options)) !== null;
    },
  };
};

/** What both functions share: the method, the store and an answer without details. */
function createHandler(
  method: "GET" | "POST",
  openStore: OpenStore,
  answer: (
    store: CounterStore,
    req: MetricsRequest,
    res: MetricsResponse,
  ) => Promise<void>,
): Handler {
  return async (req, res) => {
    if (req.method !== method) {
      res.status(405).json({ error: `Expected ${method}` });
      return;
    }
    try {
      const store = openStore();
      if (store) return await answer(store, req, res);
      res.status(503).json({ error: "Counters are not configured" });
    } catch (error) {
      // The detail stays in the server log: the answer is public.
      const reason = error instanceof Error ? error.name : typeof error;
      console.error(JSON.stringify({ event: "metrics_failed", reason }));
      res.status(500).json({ error: "Counters are not available" });
    }
  };
}

function readClientId(body: unknown): string | undefined {
  const parsed: unknown = typeof body === "string" ? JSON.parse(body) : body;
  const { clientId } = Object(parsed) as { clientId?: unknown };
  return typeof clientId === "string" && UUID.test(clientId)
    ? clientId.toLowerCase()
    : undefined;
}

/**
 * Answers with both counters.
 *
 * @example export default createReadHandler(openRedis);
 */
export const createReadHandler = (openStore: OpenStore): Handler =>
  createHandler("GET", openStore, async (store, _req, res) => {
    const [usersTotal, pdfsTotal] = await Promise.all([
      store.get("metrics:users_total"),
      store.get("metrics:pdfs_total"),
    ]);
    // Vercel answers repeated visits by itself, so they do not use up the free quota of Redis.
    res.setHeader("Cache-Control", "public, s-maxage=60");
    res
      .status(200)
      .json({ usersTotal: usersTotal ?? 0, pdfsTotal: pdfsTotal ?? 0 });
  });

/**
 * Counts a browser once a year. Takes only the UUID made by the home page, or anyone could
 * create keys of any size.
 *
 * @example export default createVisitHandler(openRedis);
 */
export const createVisitHandler = (openStore: OpenStore): Handler =>
  createHandler("POST", openStore, async (store, req, res) => {
    let clientId: string | undefined;
    try {
      clientId = readClientId(req.body);
    } catch {
      clientId = undefined;
    }
    if (!clientId) {
      res.status(400).json({ error: "Expected a UUID in clientId" });
      return;
    }
    const counted = await store.mark(`metrics:user_seen:${clientId}`);
    if (counted) await store.increment("metrics:users_total");
    res.status(200).json({ ok: true, counted });
  });
