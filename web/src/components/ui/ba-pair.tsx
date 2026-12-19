import type { BeforeAfterCase } from "@/config/before-after";
import { withBase } from "@/lib/base-path";

const PILL = "absolute left-3 top-3 rounded-full pl-2.5 pr-2 py-[6px] font-inter text-[11.5px] font-medium uppercase leading-none tracking-[.14em] backdrop-blur-[8px]";
/* small tags on a designed image: before on top, after below, kept clear of the faces */
const TAG = "absolute left-2 z-[2] rounded-full px-2 py-[4px] font-inter text-[9.5px] font-medium uppercase leading-none tracking-[.12em] backdrop-blur-[6px]";

/**
 * A case as one still image, the same square as the compare cards; nothing to drag. `c.img` is one square image designed
 * with before on top and after below: it shows whole with two small tags. A thread lift case without one shows its two
 * photos side by side with a thin line between them.
 */
export function BaPair({ c, className = "", srcSet, sizes }: { c: BeforeAfterCase; className?: string; /** Smaller copies of the designed image, when the server has them. */ srcSet?: string; sizes?: string }) {
  const what = (c.treat || "Aptos thread lift").toLowerCase();
  return (
    <div role="img" aria-label={`Before and after ${what}, model ${c.n}`} className={`relative isolate grid aspect-square w-full grid-cols-2 overflow-hidden rounded-[22px] bg-white/5 ring-1 ring-white/10 ${className}`}>
      {/* eslint-disable @next/next/no-img-element -- case photos, shown as they are */}
      {c.img ? (
        <>
          <img src={withBase(c.img)} srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          <span aria-hidden="true" className={`${TAG} top-2 bg-ndm-ink/55 text-white`}>
            Before
          </span>
          <span aria-hidden="true" className={`${TAG} top-[calc(50%+8px)] bg-white/85 text-ndm-ink`}>
            After
          </span>
        </>
      ) : (
        <>
          {(
            [
              [c.before, "Before", "bg-ndm-ink/55 text-white"],
              [c.after, "After", "bg-white/85 text-ndm-ink"],
            ] as const
          ).map(([src, t, cls]) => (
            <span key={t} className="relative block overflow-hidden">
              <img src={withBase(src ?? "")} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: `${c.fx ?? 50}% ${c.fy ?? 55}%` }} />
              <span aria-hidden="true" className={`${PILL} ${cls}`}>
                {t}
              </span>
            </span>
          ))}
          <span aria-hidden="true" className="absolute inset-y-0 left-1/2 z-[2] w-[2px] -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(11,15,19,.3)]" />
        </>
      )}
      {/* eslint-enable @next/next/no-img-element */}
    </div>
  );
}
