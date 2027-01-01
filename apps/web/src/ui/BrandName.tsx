import { Link } from "react-router";

/**
 * Product name, which takes back to the home page.
 *
 * @example <BrandName />
 */
export default function BrandName() {
  return (
    <Link
      to="/"
      className="inline-flex min-h-11 items-center font-medium whitespace-nowrap"
    >
      NítidoCV
    </Link>
  );
}
