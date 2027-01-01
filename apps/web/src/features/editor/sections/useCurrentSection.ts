import { useEffect, useState } from "react";

/** A section is the current one when its top passes this line of the window. */
const READING_LINE_PX = 200;

/**
 * The id of the section being read, among the ones on the page. Starts with the first.
 *
 * @example const current = useCurrentSection(["contact", "summary"]);
 */
export function useCurrentSection<T extends string>(ids: readonly T[]): T {
  const [current, setCurrent] = useState<T>(ids[0]!);

  useEffect(() => {
    const followScroll = (): void => {
      const passed = ids.filter((id) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top !== undefined && top < READING_LINE_PX;
      });
      setCurrent(passed[passed.length - 1] ?? ids[0]!);
    };
    window.addEventListener("scroll", followScroll, { passive: true });
    return () => window.removeEventListener("scroll", followScroll);
  }, [ids]);

  return current;
}
