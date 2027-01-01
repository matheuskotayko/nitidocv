import { Link } from "react-router";
import { useI18n } from "@/i18n/I18n";
import { BUTTON } from "@/ui/buttonStyles";
import { AUTHOR, PAGE_EDGE, REPOSITORY_URL } from "./site";

/**
 * The end of every page that is not the editor. `note` goes on the last line.
 *
 * @example <SiteFooter note="1,234 PDFs already made here." />
 */
export default function SiteFooter({ note }: { note?: string }) {
  const { home, footer } = useI18n().messages;
  return (
    <footer className={`${PAGE_EDGE} mt-18 bg-soft text-muted sm:mt-26`}>
      <div className="grid gap-x-12 gap-y-9 py-10 sm:py-12 md:grid-cols-3">
        <div>
          <p className="font-medium text-ink">NítidoCV</p>
          <p className="mt-1.5 max-w-[22em] text-pretty">{footer.about}</p>
        </div>
        <div>
          <p className="font-medium text-ink">{footer.privacyTitle}</p>
          <p className="mt-1.5 max-w-[26em] text-pretty">
            {footer.privacyText}
          </p>
          <Link to="/privacy" className={`${BUTTON.text} underline`}>
            {footer.privacyLink}
          </Link>
        </div>
        <ul className="-mt-2.5">
          <li>
            <Link to="/editor" className={BUTTON.add}>
              {home.start}
            </Link>
          </li>
          <li>
            <Link to="/editor?example" className={BUTTON.text}>
              {home.seeExample}
            </Link>
          </li>
          <li>
            <a href={REPOSITORY_URL} className={BUTTON.text}>
              {footer.sourceCode}
            </a>
          </li>
        </ul>
      </div>
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-line py-5">
        <p>
          © 2026 {AUTHOR}. {footer.license}
        </p>
        {note && <p>{note}</p>}
      </div>
    </footer>
  );
}
