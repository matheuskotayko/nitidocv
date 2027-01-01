import { useEffect, useState } from "react";
import { readSetting, writeSetting } from "@/lib/browserSettings";

const CLIENT_KEY = "gerador_ats_client_id";
const COUNTED_KEY = "gerador_ats_user_registered";

/** A random ID, only to count each browser once. It is not linked to the resume. */
function readClientId(): string {
  const id = readSetting(CLIENT_KEY) ?? crypto.randomUUID();
  writeSetting(CLIENT_KEY, id);
  return id;
}

async function countVisit(): Promise<void> {
  if (readSetting(COUNTED_KEY)) return;
  const response = await fetch("/api/metrics-user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientId: readClientId() }),
  });
  if (response.ok) writeSetting(COUNTED_KEY, "1");
}

async function readPdfCount(): Promise<number> {
  const response = await fetch("/api/metrics", { cache: "no-store" });
  const body: unknown = response.ok ? await response.json() : undefined;
  const { pdfsTotal } = Object(body) as { pdfsTotal?: unknown };
  return typeof pdfsTotal === "number" ? pdfsTotal : 0;
}

/**
 * Counts the visit and returns how many PDFs were made. Stays 0 when the counters are off, which
 * is normal in development.
 *
 * @example const pdfCount = usePdfCount();
 */
export function usePdfCount(): number {
  const [pdfCount, setPdfCount] = useState(0);

  useEffect(() => {
    countVisit().catch(() => {});
    readPdfCount()
      .then(setPdfCount)
      .catch(() => {});
  }, []);

  return pdfCount;
}
