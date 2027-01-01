import { useI18n } from "@/i18n/I18n";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import { AUTHOR, PAGE_EDGE, REPOSITORY_URL } from "./site";

/** What the site does with data, as the Brazilian law (LGPD) asks. Does not count the visit. */
export default function PrivacyPage() {
  const { privacy } = useI18n().messages;
  return (
    <>
      <SiteHeader />
      <main
        className={`${PAGE_EDGE} grid gap-x-12 gap-y-10 pt-12 sm:pt-18 md:grid-cols-3`}
      >
        <div>
          <h1 className="text-[2.25rem] leading-[1.1] font-medium tracking-[-0.022em] sm:text-[2.75rem]">
            {privacy.title}
          </h1>
          <p className="mt-4 text-muted">{privacy.updated}</p>
        </div>
        <div className="max-w-[42em] md:col-span-2">
          <p className="text-lg leading-relaxed text-pretty">{privacy.intro}</p>
          {privacy.sections.map(({ title, text }) => (
            <section key={title} className="mt-9">
              <h2 className="text-lg font-medium">{title}</h2>
              <p className="mt-1.5 text-pretty text-muted">{text}</p>
            </section>
          ))}
          <section className="mt-9">
            <h2 className="text-lg font-medium">{privacy.contactTitle}</h2>
            <p className="mt-1.5 text-pretty text-muted">
              {privacy.contactText(AUTHOR)}{" "}
              <a
                href={`${REPOSITORY_URL}/issues`}
                className="text-ink underline"
              >
                {privacy.contactLink}
              </a>
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
