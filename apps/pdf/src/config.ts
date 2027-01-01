export interface ServiceConfig {
  port: number;
  /** Sites that may ask for a PDF from the browser. */
  allowedOrigins: string[];
  exportsPerMinute: number;
  maxConcurrentExports: number;
  /** How many proxies sit in front. With the wrong number, everyone shares one limit. */
  trustedProxyHops: number;
}

function readCount(
  env: NodeJS.ProcessEnv,
  name: string,
  fallback: number,
  minimum = 1,
): number {
  const text = env[name] || String(fallback);
  const count = Number(text);
  if (Number.isInteger(count) && count >= minimum) return count;
  throw new Error(
    `Invalid ${name}: expected a whole number from ${minimum} up, received "${text}"`,
  );
}

/**
 * Reads the settings, with defaults for local use. Throws when one makes no sense.
 *
 * @example readConfig({ ALLOWED_ORIGINS: "https://a.example,https://b.example" })
 */
export function readConfig(env: NodeJS.ProcessEnv): ServiceConfig {
  return {
    port: readCount(env, "PORT", 3000),
    allowedOrigins: (env.ALLOWED_ORIGINS || "http://localhost:5173")
      .split(",")
      .map((origin) => origin.trim().replace(/\/$/, ""))
      .filter(Boolean),
    exportsPerMinute: readCount(env, "EXPORTS_PER_MINUTE", 10),
    maxConcurrentExports: readCount(env, "MAX_CONCURRENT_EXPORTS", 2),
    trustedProxyHops: readCount(env, "TRUST_PROXY_HOPS", 0, 0),
  };
}
