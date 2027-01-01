import { useMemo } from "react";
import { Link } from "react-router";
import { parseResume } from "@ats-resume/core";
import { useI18n } from "@/i18n/I18n";
import { EXAMPLE_RESUME } from "@/resume/exampleResume";
import { resumeHtml } from "@/resume/resumeHtml";
import { BUTTON } from "@/ui/buttonStyles";
import PaperFrame from "@/ui/PaperFrame";
import { PAGE_EDGE } from "./site";

/**
 * What the site does, next to what comes out of it. Has the same two sides as the editor.
 *
 * @example <Hero />
 */
export default function Hero() {
  const { language, messages } = useI18n();
  const { home, editor } = messages;
  const exampleHtml = useMemo(
    () => resumeHtml(parseResume(EXAMPLE_RESUME[language]).resume),
    [language],
  );

  return (
    // Shorter than the window, so that the next section shows that the page goes on.
    <section className="grid lg:h-[clamp(34rem,calc(100dvh-10rem),54rem)] lg:grid-cols-2">
      <div
        className={`${PAGE_EDGE} flex flex-col items-start justify-center py-14 sm:py-20 lg:py-10 lg:pr-12`}
      >
        <h1 className="max-w-[13em] text-[2.25rem] leading-[1.1] font-medium tracking-[-0.022em] text-balance sm:text-[2.75rem] xl:text-[3.25rem]">
          {home.title}
        </h1>
        <p className="mt-5 max-w-[32em] text-lg leading-relaxed text-pretty text-muted">
          {home.subtitle}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link to="/editor" className={BUTTON.filled}>
            {home.start}
          </Link>
          <Link to="/editor?example" className={BUTTON.text}>
            {home.seeExample}
          </Link>
        </div>
      </div>
      {/* The paper is cut at the bottom: the top of a resume is enough to recognize one. */}
      <div className="max-h-[34rem] overflow-hidden bg-soft px-5 pt-8 sm:px-8 sm:pt-10 lg:max-h-none lg:px-16 lg:pt-14">
        <div className="mx-auto max-w-[794px]">
          <PaperFrame html={exampleHtml} title={editor.preview} />
        </div>
      </div>
    </section>
  );
}
