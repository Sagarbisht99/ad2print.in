import Image from "next/image";
import Link from "next/link";
import {
  FaArrowRight,
  FaCheckCircle,
  FaClock,
  FaPhoneAlt,
  FaRegNewspaper,
} from "react-icons/fa";
import { EnquiryButton } from "@/components/EnquiryButton";
import { SITE } from "@/lib/site";

const TRUST_POINTS = [
  "Free drafting & translation",
  "Proof before print",
  "e-paper proof after publication",
];

const STATS = [
  { value: "50+", label: "Newspapers" },
  { value: "15+", label: "Languages" },
  { value: "1.5L+", label: "Ads booked" },
];

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-line bg-white lg:bg-[#fbf4ee]">
      <Image
        src="/ads/hero-banner.jpg"
        alt="Woman reading The Times of India newspaper at home — book your newspaper ad online with AD2PRINT"
        fill
        priority
        sizes="100vw"
        className="hidden object-cover object-[center_38%] lg:block"
      />

      {/* Light fade on the left so the hero copy stays readable while the photo shows through */}
      <div
        aria-hidden
        className="absolute inset-0 hidden bg-[linear-gradient(100deg,rgba(251,244,238,0.92)_0%,rgba(251,244,238,0.82)_38%,rgba(251,244,238,0.48)_62%,rgba(251,244,238,0.12)_84%,rgba(251,244,238,0)_100%)] lg:block"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pb-14 sm:pt-16 lg:pb-16 lg:pt-24">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-maroon/15 bg-white/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-maroon shadow-sm backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-maroon" aria-hidden />
            Newspaper Advertising Desk • Pan-India
          </p>

          <h1 className="mt-5 font-display text-[clamp(2.35rem,6vw,4.4rem)] font-bold leading-[0.98] tracking-[-0.035em] text-ink">
            Book Newspaper Ads
            <span className="mt-1 block text-maroon">Across India, Online.</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-charcoal sm:text-base lg:text-lg">
            Name change, public notices, matrimonial, property, obituary, lost &amp; found and
            display ads — in 50+ English, Hindi &amp; regional newspapers. Transparent rates, free
            drafting and e-paper proof, handled end to end by our desk.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/change-name"
              className="inline-flex items-center gap-2 rounded-xl bg-maroon px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_30px_rgba(200,16,46,0.34)] transition hover:-translate-y-0.5 hover:bg-maroon-deep"
            >
              Book Change of Name Ad <FaArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <EnquiryButton
              className="inline-flex items-center gap-2 rounded-xl border border-ink/15 bg-white/85 px-5 py-3.5 text-sm font-bold text-ink backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-maroon/40 hover:text-maroon"
              label="Get a free newspaper ad quote"
            >
              Get a Free Quote
            </EnquiryButton>
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 rounded-xl px-2 py-3 text-sm font-semibold text-ink/80 transition hover:text-maroon"
            >
              <FaPhoneAlt className="h-3.5 w-3.5" aria-hidden />
              {SITE.phone}
            </a>
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-charcoal sm:text-[13px]">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-2">
                <FaCheckCircle className="h-3.5 w-3.5 shrink-0 text-maroon" aria-hidden />
                {point}
              </li>
            ))}
          </ul>

          <dl className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-4 border-t border-ink/10 pt-6 sm:gap-x-12">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate sm:text-[11px]">
                  {stat.label}
                </dt>
                <dd className="font-display text-2xl font-bold leading-none text-ink sm:text-3xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-5 right-5 hidden items-center gap-2 rounded-full border border-line bg-white/85 px-4 py-2 text-xs font-semibold text-ink shadow-[0_10px_30px_rgba(26,26,26,0.12)] backdrop-blur-md lg:flex">
        <FaClock className="h-3.5 w-3.5 text-maroon" aria-hidden />
        Book by 5 PM — next-day print where available
      </div>

      <div className="pointer-events-none absolute right-6 top-6 hidden items-center gap-2 rounded-full border border-line bg-white/80 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur-md xl:flex">
        <FaRegNewspaper className="h-3.5 w-3.5 text-maroon" aria-hidden />
        50+ newspapers · 15+ languages
      </div>
    </section>
  );
}
