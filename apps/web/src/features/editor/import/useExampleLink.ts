import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router";

/**
 * Shows the example to who comes from a link to `/editor?example`. The address loses the
 * parameter, so that a reload does not replace what the person wrote after that.
 *
 * @example useExampleLink(showExample);
 */
export function useExampleLink(showExample: () => void): void {
  const [search, setSearch] = useSearchParams();
  const opened = useRef(false);

  useEffect(() => {
    // The address changes a little later, and the example only comes once.
    if (opened.current || !search.has("example")) return;
    opened.current = true;
    setSearch({}, { replace: true });
    showExample();
  });
}
