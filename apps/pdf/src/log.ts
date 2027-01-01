/** One event of the service. Never put resume content in it. */
export type LogEvent = (
  event: string,
  details?: Record<string, string | number>,
) => void;

/**
 * Writes one JSON object per line, the format log collectors read.
 *
 * @example logJson("pdf_failed", { reason: "timeout" })
 */
export const logJson: LogEvent = (event, details = {}) => {
  console.log(
    JSON.stringify({ time: new Date().toISOString(), event, ...details }),
  );
};
