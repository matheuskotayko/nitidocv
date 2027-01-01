/**
 * Reads a small preference. Never throws: the browser may block its storage.
 *
 * @example readSetting("gerador_ats_language") // "pt-BR", or null
 */
export function readSetting(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Keeps a small preference, or does nothing when the browser does not allow it.
 *
 * @example writeSetting("gerador_ats_language", "pt-BR")
 */
export function writeSetting(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The preference is lost on reload, and everything else works.
  }
}
