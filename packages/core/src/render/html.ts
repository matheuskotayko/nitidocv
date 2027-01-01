const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};

/**
 * Makes typed text safe inside HTML and inside an attribute.
 *
 * @example escapeHtml("<b>") // "&lt;b&gt;"
 */
export const escapeHtml = (typed: string): string =>
  typed.replace(/[&<>"]/g, (character) => ENTITIES[character]!);

/**
 * The address to open, or `undefined` when it is not a web page. Without this check, a typed
 * `javascript:` address would run code when clicked.
 */
function toWebAddress(typed: string): string | undefined {
  const address = typed.trim();
  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(address);
  try {
    const url = new URL(hasScheme ? address : `https://${address}`);
    // Chromium accepts quotes and spaces in the host, Node does not. Both must print the same.
    if (!/^[\w.-]+$/.test(url.hostname)) return undefined;
    // "ana" alone is a user name, not a site.
    if (!hasScheme && !url.hostname.includes(".")) return undefined;
    return /^https?:$/.test(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** The only place that writes a link typed by the person. An invalid one is printed as text. */
export function renderLink(typed: string, text = typed): string {
  const address = toWebAddress(typed);
  if (!address) return escapeHtml(text);
  return `<a href="${escapeHtml(address)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)}</a>`;
}
