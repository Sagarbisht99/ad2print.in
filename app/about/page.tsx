import type { Metadata } from "next";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { JsonLd } from "@/components/JsonLd";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  pageMeta,
  SITE_URL,
  webPageJsonLd,
} from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "About Our Newspaper Ad Booking Desk",
  description:
    "AD2PRINT is an online newspaper ad booking desk in Indirapuram, Ghaziabad. Book classified and display ads in 50+ Indian papers. Proof after print.",
  path: "/about",
  keywords: [
    "about AD2PRINT",
    "newspaper ad booking desk",
    "newspaper advertising agency Ghaziabad",
    "classified ads India",
    "book newspaper ad online",
  ],
});

const STATS = [
  { value: "50+", label: "Newspapers" },
  { value: "15", label: "Languages" },
  { value: "1.5L+", label: "Ads booked" },
  { value: "Next-day", label: "Publication*" },
];

const SAMPLE_CUTTINGS = [
  {
    kicker: "Matrimonial",
    title: "Groom / Bride Wanted",
    text: "Alliance invited for graduate professional, NCR based. Well-settled family. Contact desk.",
  },
  {
    kicker: "Remembrance",
    title: "In Loving Memory",
    text: "Fondly remembered by family members. Prayer meeting details & tribute box.",
  },
  {
    kicker: "Public Notice",
    title: "Legal / Objection Notice",
    text: "Notice regarding misplaced document plot papers. Objections within 15 days.",
  },
  {
    kicker: "Name Change",
    title: "2-Newspaper Format",
    text: "Change of name declared vide affidavit for Passport & official records.",
  },
];

const CATEGORY_CARDS = [
  {
    title: "Matrimonial",
    text: "Clean drafting for classified text, highlight ticks, and Sunday or daily alliances.",
    href: "/categories/matrimonial",
  },
  {
    title: "Remembrance / Obituary",
    text: "Condolence notices, prayer gatherings, and annual memorial boxes.",
    href: "/obituary",
  },
  {
    title: "Public Notice / Legal",
    text: "Objection invites, auctions, and statutory notices for advocates, societies, and builders.",
    href: "/categories/statutory",
  },
  {
    title: "Name Change (Passport & Records)",
    text: "Notices for passport reissue, spelling updates, and official record alignment.",
    href: "/change-name",
  },
  {
    title: "Recruitment",
    text: "Situation Vacant and Wanted listings for schools, clinics, factories, and offices.",
    href: "/categories/recruitment",
  },
  {
    title: "Property & Business",
    text: "Flats, plots, commercial rentals, dealer alerts, and corporate announcements.",
    href: "/property",
  },
];

const PASSPORT_CHECKS = [
  {
    title: "1. Exact Spelling Alignment",
    text: "Former names, new names, parent or spouse names, and initials are matched against your affidavit or application.",
  },
  {
    title: "2. Address & Reference Check",
    text: "Residential addresses, postal codes, and date references are kept consistent across both editions.",
  },
  {
    title: "3. Pre-Print Proof Approval",
    text: "We request your sign-off before press release so there are no surprises after publication.",
  },
];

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

const TRUST_CARDS = [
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

const cardClass = "rounded-xl border border-line bg-white p-6 sm:p-8";
const kickerClass =
  "text-[11px] font-bold uppercase tracking-[0.16em] text-maroon";
const headingClass = "mt-2 font-display text-2xl text-ink sm:text-3xl";
const bodyText =
  "mt-4 max-w-3xl text-sm leading-relaxed text-charcoal sm:text-base";

export default function AboutPage() {
  return (
    <div className="bg-paper">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "About", path: "/about" },
            ]),
            webPageJsonLd({
              path: "/about",
              name: "About AD2PRINT newspaper ad booking desk",
              description:
                "AD2PRINT books classified and display ads in 50+ Indian newspapers from its Indirapuram, Ghaziabad desk.",
            }),
            {
              "@context": "https://schema.org",
              "@type": "AboutPage",
              "@id": `${absoluteUrl("/about")}#about`,
              url: absoluteUrl("/about"),
              name: "About AD2PRINT",
              description:
                "Newspaper classified and display ad booking desk serving advertisers across India.",
              mainEntity: { "@id": `${SITE_URL}/#business` },
            },
          ]}
        />

        {/* Hero */}
        <section className={cardClass}>
          <p className={kickerClass}>About ad2print.in • Print Media Advertising Desk</p>
          <h1 className="mt-2 font-display text-3xl leading-[1.08] text-ink sm:text-5xl">
            A Dependable Desk for Newspaper Ad Booking and Drafting
          </h1>
          <p className={bodyText}>
            <strong className="font-semibold text-ink">ad2print (ad2print.in)</strong> is a
            dedicated print-media advertising desk helping individuals, families, advocates,
            housing societies, and businesses publish advertisements across regional and
            national newspapers in India. Our work goes beyond reserving space—we focus on
            draft formatting, spelling verification, edition selection, and proof checks
            before publication.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-semibold text-white transition hover:bg-maroon-deep"
            >
              Request Quote / Callback
            </Link>
            <a
              href="#process"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-5 py-3 text-sm font-semibold text-ink transition hover:border-maroon/40 hover:text-maroon"
            >
              See 4-Step Desk Process
            </a>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="font-display text-3xl text-maroon">{s.value}</p>
                <p className="mt-1 text-sm text-charcoal">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Our story */}
        <section className={cardClass}>
          <p className={kickerClass}>Our Story</p>
          <h2 className={headingClass}>Why We Built ad2print</h2>
          <p className={bodyText}>
            Publishing a newspaper advertisement for the first time—whether for a{" "}
            <strong className="font-semibold text-ink">Passport Name Change</strong>, a{" "}
            <strong className="font-semibold text-ink">Matrimonial</strong> listing, a{" "}
            <strong className="font-semibold text-ink">Remembrance</strong> tribute, or a{" "}
            <strong className="font-semibold text-ink">Public Notice</strong>—often brings
            confusion around formats, city editions, and cutoff schedules.
          </p>
          <p className={bodyText}>
            Every publication enforces its own word or line rules, evening and Sunday editions
            close on different schedules, and a single spelling error after printing can cause
            avoidable delays.{" "}
            <strong className="font-semibold text-ink">ad2print.in</strong> was created to
            bridge that gap with plain-English guidance, clean drafts, and accurate edition
            coordination.
          </p>
        </section>

        {/* Categories */}
        <section className={cardClass}>
          <p className={kickerClass}>What We Handle</p>
          <h2 className={headingClass}>Advertisement Categories We Manage</h2>
          <p className="mt-2 max-w-3xl text-sm text-charcoal sm:text-base">
            Each category follows distinct layout and drafting conventions. Below are four
            copyright-free sample cuttings.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SAMPLE_CUTTINGS.map((cutting) => (
              <figure
                key={cutting.kicker}
                className="relative overflow-hidden rounded-lg border border-line bg-[#fffdf8] p-4"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-2 top-8 rotate-[-18deg] text-xs font-semibold lowercase tracking-wide text-maroon/25"
                >
                  ad2print sample
                </span>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-maroon">
                  {cutting.kicker}
                </p>
                <h3 className="mt-2 font-display text-base font-semibold text-ink">
                  {cutting.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-charcoal">{cutting.text}</p>
              </figure>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_CARDS.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group rounded-lg border border-line bg-paper p-5 transition hover:border-maroon/40"
              >
                <h3 className="font-display text-lg text-ink group-hover:text-maroon">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal">{card.text}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Passport name change desk */}
        <section className={cardClass}>
          <p className={kickerClass}>Passport Name Change Desk</p>
          <h2 className={headingClass}>
            Two-Newspaper Format Guidance &amp; Proof Verification
          </h2>
          <p className={bodyText}>
            For passport name-change and documentation workflows, applicants commonly prefer a{" "}
            <strong className="font-semibold text-ink">two-newspaper format</strong>—typically{" "}
            <strong className="font-semibold text-ink">
              one regional or local edition
            </strong>{" "}
            in the language of the applicant&apos;s city or district, and{" "}
            <strong className="font-semibold text-ink">one national English edition</strong>.
            Pairing both supports local circulation and English-language verification in one
            coordinated request.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {PASSPORT_CHECKS.map((check) => (
              <div key={check.title} className="rounded-lg border border-line bg-paper p-5">
                <h3 className="text-sm font-bold text-ink">{check.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal">{check.text}</p>
              </div>
            ))}
          </div>
          <Link
            href="/change-name"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-maroon hover:underline"
          >
            Start a name-change notice →
          </Link>
        </section>

        {/* Process */}
        <section id="process" className={`${cardClass} scroll-mt-24`}>
          <p className={kickerClass}>How Our Desk Works</p>
          <h2 className={headingClass}>4-Step Verification &amp; Booking Process</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <li key={step.step} className="rounded-lg border border-line bg-paper p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-maroon">
                  {step.step}
                </p>
                <h3 className="mt-2 text-sm font-bold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Standards */}
        <section className={cardClass}>
          <p className={kickerClass}>Standards</p>
          <h2 className={headingClass}>Quality, Accuracy &amp; Copyright Standards</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-relaxed text-charcoal sm:text-base">
            <li>
              <strong className="font-semibold text-ink">Original Templates:</strong> Every
              sample cutting shown on our site is built with original CSS layouts and{" "}
              <em>ad2print sample</em> watermarks.
            </li>
            <li>
              <strong className="font-semibold text-ink">No Unauthorized Clipping Reuse:</strong>{" "}
              We do not reuse third-party newspaper scans or other people&apos;s personal or
              legal clippings without permission.
            </li>
            <li>
              <strong className="font-semibold text-ink">
                Spelling &amp; Reference Cross-Check:
              </strong>{" "}
              Names, dates, plot or certificate numbers, and phone numbers are double-checked
              prior to release.
            </li>
          </ul>
        </section>

        {/* Trust */}
        <section className={cardClass}>
          <p className={kickerClass}>Desk Commitments</p>
          <h2 className={headingClass}>Trust &amp; Communication Standards</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {TRUST_CARDS.map((card) => (
              <div key={card.title} className="rounded-lg border border-line bg-paper p-5">
                <h3 className="text-sm font-bold text-ink">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal">{card.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Real desk contact strip (replaces placeholder footer in the mockup) */}
        <section className="rounded-xl border border-line bg-ink p-6 text-white sm:p-8">
          <h2 className="font-display text-2xl">ad2print (ad2print.in)</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75">
            Email:{" "}
            <a href={`mailto:${SITE.email}`} className="font-semibold text-white underline">
              {SITE.email}
            </a>{" "}
            • Phone: {SITE.phone} • {SITE.hours} • {SITE.cutoff}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-white/75">{SITE.address}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${SITE.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-paper"
            >
              <FaWhatsapp className="h-4 w-4 text-[#0b6b37]" aria-hidden /> WhatsApp the desk
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-maroon px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-maroon-deep"
            >
              Request Quote / Callback
            </Link>
          </div>
          <p className="mt-5 text-xs text-white/50">
            *Publication timelines depend on the newspaper&apos;s edition cutoff. © 2026
            ad2print.in — All rights reserved.
          </p>
        </section>
      </div>
    </div>
  );
}
