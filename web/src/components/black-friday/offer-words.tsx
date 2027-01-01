import { BF_SALE } from "@/config/black-friday";

/**
 * The sale's offer on the handle at the foot of every page (user, 2027-01-01): "Buy 1 get 1 free" large, the gift in
 * gold beside it (under it on a phone), and what both come with in small print. The site's tab and the sale page's
 * own bar share it, so they always say the same.
 */
export function OfferWords() {
  const { deal, free, gift, small } = BF_SALE.handle;
  return (
    <span className="ofw">
      <span className="ofw-row">
        <span className="ofw-deal">
          {deal} <em>{free}</em>
        </span>{" "}
        <span className="ofw-gift">{gift}</span>
      </span>{" "}
      <small className="ofw-small">{small}</small>
    </span>
  );
}
