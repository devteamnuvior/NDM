import { BF_SALE } from "@/config/black-friday";

/**
 * "2027 Begin With You": the quiet second line under The January Edit's title (user, 2027-01-01) on the home header, the
 * sale page, the Promotion header and the Pricing page's banner. The year in gold, a short hairline, then the words.
 * `light`: on a pale ground. Its size follows the text around it (`className`).
 */
export function BeginWithYou({ light = false, className = "" }: { light?: boolean; className?: string }) {
  const [year, words] = BF_SALE.line;
  return (
    <span className={`bwy ${light ? "is-light" : ""} ${className}`}>
      <b>{year}</b> <i aria-hidden="true" /> <span className="font-aeonik">{words}</span>
    </span>
  );
}
