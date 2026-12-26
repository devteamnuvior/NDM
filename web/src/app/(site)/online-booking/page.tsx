import type { Metadata } from "next";
import { BookFrame } from "@/components/booking/book-frame";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TwoTone } from "@/components/ui/two-tone";
import { BOOK_ONLINE_URL } from "@/config/booking";
import { CLINICS, HOURS } from "@/config/site";

export const metadata: Metadata = {
  title: "Online Booking, NewDermaMed Toronto",
  description: "Book your appointment online at NewDermaMed, Toronto. Choose your clinic, Uptown at Yonge & Sheppard or Downtown at Bay & College, then your day and time.",
};

/**
 * Online booking: the clinic's AestheticsPro booking calendar in a frame, as on the earlier site's
 * "online booking" page. The clinic, the service, the day and the time are all chosen inside the frame;
 * the site cannot see what happens there.
 */
export default function OnlineBooking() {
  return (
    <main id="main" data-shell="inner" data-page="online-booking" className="pt-[176px] pb-[clamp(72px,8vw,120px)] xl:pt-[204px]">
      <Breadcrumb items={["Online booking"]} />
      <section aria-labelledby="ob-title" className="px-[var(--gx)] pt-[clamp(28px,3vw,44px)]">
        <Eyebrow>Online booking</Eyebrow>
        <TwoTone
          as="h1"
          id="ob-title"
          className="mt-5"
          size="text-[clamp(40px,4.6vw,64px)]"
          lead={
            <>
              Book your appointment
              <br />
            </>
          }
          strong="online"
        />
        <p className="mt-5 max-w-[60ch] font-inter text-[16px] leading-[1.6] text-ndm-muted">Choose your clinic, your service, then the day and time that suit you in the booking calendar below.</p>
      </section>

      <section aria-label="Booking calendar" className="px-[var(--gx)] pt-[clamp(28px,3vw,44px)]">
        <div className="mx-auto max-w-[1180px]">
          <div data-lenis-prevent="" className="relative h-[820px] overflow-hidden rounded-[20px] bg-white shadow-[inset_0_0_0_1px_rgba(27,36,43,.08),0_30px_60px_-40px_rgba(11,15,19,.35)] sm:h-[900px] sm:rounded-[24px]">
            <p aria-hidden="true" className="absolute inset-x-0 top-[38%] text-center font-inter text-[13.5px] text-ndm-muted">
              Loading the booking calendar
            </p>
            <BookFrame />
          </div>
          <p className="mt-4 text-center font-inter text-[13px] text-ndm-muted">
            Calendar not loading?{" "}
            <a href={BOOK_ONLINE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-ndm-deep hover:underline">
              Open it in a new tab
            </a>
          </p>
        </div>
      </section>

      <section aria-labelledby="ob-call" className="px-[var(--gx)] pt-[clamp(44px,5vw,72px)]">
        <div className="mx-auto max-w-[1180px]">
          <TwoTone
            id="ob-call"
            size="text-[clamp(26px,2.6vw,36px)]"
            lead={
              <>
                Prefer to book
                <br />
              </>
            }
            strong="by phone?"
          />
          <ul role="list" className="mt-6 grid gap-4 md:grid-cols-2">
            {CLINICS.map((c) => (
              <li key={c.id} className="rounded-[20px] bg-white p-6 shadow-[inset_0_0_0_1px_rgba(27,36,43,.08)]">
                <p className="font-aeonik text-[22px] leading-[1.2] tracking-[-0.02em] text-ndm-ink">
                  {c.name}, {c.near}
                </p>
                <p className="mt-2 font-inter text-[14.5px] leading-[1.55] text-ndm-muted">{c.address}</p>
                <a href={`tel:+1${c.phone.replace(/\D/g, "")}`} className="mt-4 inline-block font-inter text-[17px] font-semibold text-ndm-deep hover:underline">
                  {c.phone}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 font-inter text-[13.5px] leading-[1.6] text-ndm-muted">{HOURS.map(([days, hours]) => `${days}, ${hours}`).join(" · ")}</p>
        </div>
      </section>
    </main>
  );
}
