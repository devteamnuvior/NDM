import { Fragment } from "react";
import { HERO_SALE } from "@/config/home";

/**
 * The sale's two crossed ribbons under the home hero, where the Black Friday ones were, in metallic blue and gold (user,
 * 2027-01-01), running in opposite directions. Only a banner, not a link. The words are the home header's sale
 * (`HERO_SALE.ribbons`): when that is null the ribbons go away with it.
 */
export function HomeTape() {
  if (!HERO_SALE) return null;
  const { blue, gold } = HERO_SALE.ribbons;
  const strip = (tone: "blue" | "gold", words: string[], rev?: boolean) => {
    const row = (
      <span>
        {words.map((w) => (
          <Fragment key={w}>
            {w}
            <i />
          </Fragment>
        ))}
      </span>
    );
    return (
      <div className={`htp htp-${tone}`}>
        <div className={`htp-in ${rev ? "is-rev" : ""}`}>
          {row}
          {row}
          {row}
          {row}
        </div>
      </div>
    );
  };
  return (
    <div className="home-tape">
      <p className="sr-only">{[...blue, ...gold].join(". ")}.</p>
      <div aria-hidden="true" className="htp-two">
        {strip("blue", blue)}
        {strip("gold", gold, true)}
      </div>
    </div>
  );
}
