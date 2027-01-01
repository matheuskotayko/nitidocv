import LanguageSwitch from "@/i18n/LanguageSwitch";
import BrandName from "@/ui/BrandName";
import { BUTTON } from "@/ui/buttonStyles";
import { PAGE_EDGE, REPOSITORY_URL } from "./site";

/** @example <SiteHeader /> */
export default function SiteHeader() {
  return (
    <header
      className={`${PAGE_EDGE} flex min-h-16 items-center gap-6 border-b border-line`}
    >
      <BrandName />
      <a href={REPOSITORY_URL} className={`${BUTTON.text} ml-auto`}>
        GitHub
      </a>
      <LanguageSwitch />
    </header>
  );
}
