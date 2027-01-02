import { useI18n } from "@/i18n/I18n";
import Hero from "./Hero";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import { PAGE_EDGE } from "./site";
import { usePdfCount } from "./usePdfCount";

/** Below this, the number makes the site look empty. */
const MIN_PDFS_TO_SHOW = 50;

export default function HomePage() {
  const { language, messages } = useI18n();
  const { home } = messages;
  const pdfCount = usePdfCount();

  return (
    <>
      <SiteHeader />

      <main>
        <Hero />

        <section className={`${PAGE_EDGE} pt-14 sm:pt-16`}>
          <h2 className="text-2xl font-medium tracking-[-0.015em]">
            {home.stepsTitle}
          </h2>
          <ol className="mt-7 grid gap-x-12 gap-y-8 md:grid-cols-3">
            {home.steps.map(({ action, text }, index) => (
              <li key={action} className="border-t border-line pt-4">
                <h3 className="text-lg font-medium">
                  <span className="mr-3 text-muted">{index + 1}</span>
                  {action}
                </h3>
                <p className="mt-1.5 max-w-[24em] text-pretty text-muted">
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section
          className={`${PAGE_EDGE} grid gap-x-12 gap-y-7 pt-18 sm:pt-26 md:grid-cols-3 md:items-baseline`}
        >
          <h2 className="text-2xl font-medium tracking-[-0.015em] text-balance">
            {home.factsTitle}
          </h2>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2 md:col-span-2">
            {home.facts.map(({ term, text }) => (
              <div key={term}>
                <dt className="font-medium">{term}</dt>
                <dd className="mt-1.5 max-w-[26em] text-pretty text-muted">
                  {text}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <SiteFooter
        note={
          pdfCount >= MIN_PDFS_TO_SHOW
            ? home.counters(pdfCount.toLocaleString(language))
            : undefined
        }
      />
    </>
  );
}
