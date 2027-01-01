import { Redis } from "@upstash/redis";

export interface PdfCounter {
  increment(): Promise<void>;
}

/**
 * The counter shown on the home page. Without both variables there is nothing to count, and
 * creating the client anyway makes every call retry for about 4 s.
 *
 * @example const counter = createPdfCounter(process.env); // undefined without Redis
 */
export function createPdfCounter(
  env: NodeJS.ProcessEnv,
): PdfCounter | undefined {
  const { KV_REST_API_URL: url, KV_REST_API_TOKEN: token } = env;
  if (!url || !token) return undefined;

  const redis = new Redis({ url, token });
  return {
    async increment() {
      await redis.incr("metrics:pdfs_total");
    },
  };
}
