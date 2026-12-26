import { TX_WRAP, TxHead } from "@/components/treatment/tx-head";
import { IconArrow } from "@/components/ui/icons";
import { RevealSection } from "@/components/ui/reveal-section";
import type { TreatmentPage } from "@/types/treatment";

/* the feature column stays in place while the table swipes on phones */
const STICK = "sticky left-0 z-[1] md:static";

/** Compare: Aptos against other thread technologies, one table; on phones it scrolls sideways inside its own card. */
export function TxVersus({ versus: t, threads: th, number }: { versus: NonNullable<TreatmentPage["versus"]>; threads: NonNullable<TreatmentPage["threads"]>; number: string }) {
  return (
    <RevealSection id="versus" aria-labelledby="versus-title" className="relative z-10 bg-ndm-paper px-[var(--gx)] pt-[clamp(24px,3vw,40px)] pb-[clamp(64px,7vw,104px)]">
      <TxHead number={number} tag="Compare" headingId="versus-title" lead={t.lead} strong={t.strong} text={th.text} />
      <div className={`${TX_WRAP} rv mt-[clamp(28px,3.4vw,44px)]`}>
        <p aria-hidden="true" className="mb-3 flex items-center justify-end gap-1.5 font-inter text-[13px] text-ndm-muted lg:hidden">
          Swipe to compare all three
          <IconArrow />
        </p>
        <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_24px_50px_-42px_rgba(27,36,43,.4)] ring-1 ring-ndm-ink/[.08]">
          <div className="no-scrollbar overflow-x-auto" role="region" aria-label="Thread technologies compared" tabIndex={0} style={{ cursor: "auto" }}>
            <table className="w-full min-w-[780px] border-collapse text-left md:min-w-[860px]">
              <caption className="sr-only">Aptos threads compared with PDO and PLA cone threads</caption>
              <thead>
                <tr className="bg-ndm-night text-white">
                  <th scope="col" className={`${STICK} w-[128px] min-w-[128px] bg-ndm-night px-4 py-4 font-inter text-[13.5px] font-semibold md:w-[21%] md:px-6 md:py-5 md:text-[14px]`}>
                    {th.head}
                  </th>
                  {th.cols.map((c, i) => (
                    <th key={c} scope="col" className={`px-4 py-4 font-inter text-[14px] leading-[1.35] font-semibold md:px-6 md:py-5 ${i ? "w-[26%] md:w-[24%]" : "w-[34%] bg-ndm-deep md:w-[31%]"}`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {th.rows.map(([k, ...v], r) => (
                  <tr key={k} className={r ? "border-t border-ndm-ink/[.07]" : ""}>
                    <th scope="row" className={`${STICK} bg-white px-4 py-4 font-inter text-[13px] leading-[1.4] font-semibold text-ndm-ink md:px-6 md:py-[18px] md:text-[14px]`}>
                      {k}
                    </th>
                    {v.map((x, i) => (
                      <td key={i} className={`px-4 py-4 font-inter text-[14.5px] leading-[1.45] md:px-6 md:py-[18px] ${i ? "text-ndm-muted" : "bg-[#EAF5FC] font-semibold text-ndm-ink"}`}>
                        {x}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-5 font-inter text-[13px] leading-[1.55] text-ndm-muted italic">{th.note}</p>
      </div>
    </RevealSection>
  );
}
