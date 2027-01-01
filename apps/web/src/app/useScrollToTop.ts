import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

/**
 * Opens each page at its top. Going back is left to the browser, which returns to the same place.
 *
 * @example useScrollToTop();
 */
export function useScrollToTop(): void {
  const { pathname } = useLocation();
  const navigation = useNavigationType();

  useEffect(() => {
    if (navigation === "POP") return;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, navigation]);
}
