import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { SITE } from "@/lib/site";

const STEPS = [
  {
    step: "Step 1",
    title: "Draft & Category Check",
    text: "Your details and category are reviewed to prepare a clean, compliant advertisement draft.",
  },
  {
    step: "Step 2",
    title: "Edition Selection",
    text: "Local and national editions are finalized based on city, language, and cutoff timing.",
  },
  {
    step: "Step 3",
    title: "Proof Approval",
    text: "Spelling, spacing, and contact lines are verified before you approve the final proof.",
  },
  {
    step: "Step 4",
    title: "Publication & Clipping",
    text: "After printing, e-paper or clipping confirmation is shared for your records.",
  },
];

const TRUST_POINTS = [
  {
    title: "Clear Communication",
    text: "No opaque jargon—drafts, editions, and cutoff windows are explained upfront.",
  },
  {
    title: "Deadline Awareness",
    text: "Timely reminders and cutoff guidance for next-day or weekend editions.",
  },
  {
    title: "Callback & WhatsApp Support",
    text: "Reach the desk directly via WhatsApp, email, or the callback request modal.",
  },
];

export function DeskSection() {
  return (
    <section id="desk" className="scroll-mt-24 border-b border-line bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="rounded-2xl border border-line bg-white p-6 sm:p-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-maroon">
            About ad2print.in • Print Media Advertising Desk
          </p>
          <div className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <div>
              <h2 className="font-display text-3xl leading-[1.08] text-ink sm:text-4xl">
                A Dependable Desk for Newspaper Ad Booking and Drafting
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-charcoal sm:text-base">
                <strong className="font-semibold text-ink">ad2print (ad2print.in)</strong>{" "}
                is a dedicated print-media advertising desk helping individuals, families,
                advocates, housing societies, and businesses publish advertisements across
                regional and national newspapers in India. Our work goes beyond reserving
                space—we focus on draft formatting, spelling verification, edition selection,
                and proof checks before publication.
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal sm:text-base">
                Every publication enforces its own word or line rules, and evening and Sunday
                editions close on different schedules. We bridge that gap with plain-English
                guidance, clean drafts, and accurate edition coordination.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-semibold text-white transition hover:bg-maroon-deep"
                >
                  Request Quote / Callback
                </Link>
                <a
                  href={`https://wa.me/${SITE.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0b6b37]/25 bg-white px-4 py-2.5 text-sm font-semibold text-[#0b6b37] transition hover:border-[#0b6b37]/50"
                >
                  <FaWhatsapp className="h-4 w-4" aria-hidden /> WhatsApp the desk
                </a>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-5 py-3 text-sm font-semibold text-ink transition hover:border-maroon/40 hover:text-maroon"
                >
                  More about the desk
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {TRUST_POINTS.map((point) => (
                <div
                  key={point.title}
                  className="rounded-lg border border-line bg-paper p-4 last:sm:col-span-2"
                >
                  <h3 className="text-sm font-bold text-ink">{point.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal">{point.text}</p>
                </div>
              ))}
            </div>
          </div>

          <ol className="mt-8 grid gap-3 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <li key={step.step} className="rounded-lg border border-line bg-paper p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-maroon">
                  {step.step}
                </p>
                <h3 className="mt-2 text-sm font-bold text-ink">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
