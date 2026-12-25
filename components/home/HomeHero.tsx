import Image from "next/image";
import Link from "next/link";
import { FaArrowRight, FaCheck, FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { SITE } from "@/lib/site";

const HIGHLIGHTS = [
  {
    title: "Pan-India Direct Rates:",
    text: "Transparent publication rates across 50+ Indian newspapers, in English, Hindi and regional languages.",
  },
  {
    title: "Full Statutory & Commercial Coverage:",
    text: "Name change, public notices, matrimonial, property, obituary, lost & found and brand display.",
  },
  {
    title: "End-to-End Desk Support:",
    text: "Same-day copywriting, translation, layout design, and proof-of-publication e-papers.",
  },
];

const BOOKING_STEPS = [
  "Prepare the ad matter (old name, new name & purpose)",
  "Choose the newspaper package",
  "Submit details & approve the proof",
  "Pay online, get publication proof",
];

const DOCUMENTS = [
  "Affidavit for name change (on stamp paper)",
  "Identity proof (Aadhaar / PAN / Passport)",
  "Address proof (utility bill, Aadhaar, etc.)",
  "Passport-size photograph (recent)",
];

const STATS = [
  { value: "50+", label: "NEWSPAPERS" },
  { value: "15+", label: "LANGUAGES" },
  { value: "1.5L+", label: "ADS BOOKED" },
];

export function HomeHero() {
  return (
    <section className="border-b border-line bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:py-16">
        {/* Left: headline, highlights, CTAs */}
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="inline-flex items-center gap-2 rounded-md bg-[#fdecec] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-maroon">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-maroon" />
              Newspaper Advertising • 2026
            </p>
            <p className="text-xs font-medium text-slate sm:text-sm">
              By AD2PRINT Desk Team · Indirapuram, Ghaziabad
            </p>
          </div>

          <h1 className="mt-5 font-display text-[clamp(2rem,6vw,3.4rem)] font-bold leading-[1.05] tracking-[-0.03em] text-ink">
            Newspaper Advertising, Done Right:{" "}
            <span className="text-maroon">Rates, Drafting &amp; Booking</span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-charcoal sm:text-lg">
            If you need to publish a name change, public notice, matrimonial or classified
            advertisement in a newspaper, one of the most common questions is: “How should
            I book it — and what will it cost?” We handle the whole desk work for you.
          </p>

          <div className="mt-6 rounded-r-2xl border border-line border-l-4 border-l-maroon bg-[#fbfcff] p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-maroon">
              Executive Briefing • Key Highlights
            </p>
            <ul className="mt-3 space-y-2.5">
              {HIGHLIGHTS.map((item) => (
                <li key={item.title} className="flex gap-2.5 text-sm leading-relaxed text-charcoal">
                  <FaCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-600" aria-hidden />
                  <span>
                    <strong className="font-semibold text-ink">{item.title}</strong> {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/name-change"
              className="inline-flex items-center gap-2 rounded-xl bg-maroon px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(200,16,46,0.28)] transition hover:-translate-y-0.5 hover:bg-maroon-deep"
            >
              Explore Packages <FaArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:border-maroon/40 hover:text-maroon"
            >
              <FaPhoneAlt className="h-3.5 w-3.5" aria-hidden /> Call {SITE.phone}
            </a>
            <a
              href={`https://wa.me/${SITE.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#0b6b37]/25 bg-white px-4 py-3 text-sm font-semibold text-[#0b6b37] transition hover:border-[#0b6b37]/50"
            >
              <FaWhatsapp className="h-4 w-4" aria-hidden /> WhatsApp for Rates
            </a>
          </div>
        </div>

        {/* Right: sample ad + how to book + documents card */}
        <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_60px_rgba(26,26,26,0.14)] lg:block">
          <div className="relative h-36 sm:h-44">
            <Image
              src="/ads/newspapers-bg.jpg"
              alt="Newspaper advertising across India"
              fill
              sizes="(max-width: 1024px) 100vw, 46vw"
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(26,27,30,0.15),rgba(26,27,30,0.55))]" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
              <p className="font-display text-xl font-bold leading-tight text-white sm:text-2xl">
                Change of Name Ad: Sample &amp; Booking Guide
              </p>
              <p className="text-xs font-medium text-white/85">
                Advertising experts · drafting, proof &amp; publication handled by the desk
              </p>
            </div>
          </div>

          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
            <div className="rounded-lg border border-line bg-[#fffdf8] p-4">
              <p className="text-center text-[10px] font-bold uppercase tracking-[0.14em] text-maroon">
                Sample Ad Matter (Format)
              </p>
              <div className="relative mt-3 border border-dashed border-line bg-white p-3">
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-1 top-6 rotate-[-14deg] text-[10px] font-semibold lowercase text-maroon/25"
                >
                  ad2print sample
                </span>
                <p className="text-center text-xs font-bold uppercase tracking-wide text-ink">
                  Change of Name
                </p>
                <p className="mt-1.5 text-center text-[11px] leading-relaxed text-charcoal">
                  I, <span className="bg-yellow-200 px-0.5 font-semibold text-ink">Rajesh Kumar</span>,
                  S/o Mahesh Kumar, have changed my name to{" "}
                  <span className="bg-yellow-200 px-0.5 font-semibold text-ink">Rajesh Sharma</span>{" "}
                  for all future purposes.
                </p>
              </div>
              <ol className="mt-4 space-y-2">
                {BOOKING_STEPS.map((step, index) => (
                  <li key={step} className="flex items-start gap-2 text-xs leading-relaxed text-charcoal">
                    <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-maroon text-[10px] font-bold text-white">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-lg border border-line bg-[#f4fbf6] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0b6b37]">
                Documents Required
              </p>
              <ul className="mt-3 space-y-2.5">
                {DOCUMENTS.map((doc) => (
                  <li key={doc} className="flex items-start gap-2 text-xs leading-relaxed text-charcoal">
                    <FaCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0b6b37]" aria-hidden />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
              <a
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#128c4a] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0b6b37]"
              >
                <FaWhatsapp className="h-4 w-4" aria-hidden /> {SITE.phone} — Call / WhatsApp for Rates
              </a>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/15 bg-ink text-center text-white">
            {STATS.map((stat) => (
              <div key={stat.label} className="px-2 py-4">
                <p className="font-display text-xl font-bold sm:text-2xl">{stat.value}</p>
                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white/70 sm:text-[10px]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
