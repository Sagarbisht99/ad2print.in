import type { Metadata } from "next";
import Link from "next/link";
import {
  FaArrowRight,
  FaCheck,
  FaCheckCircle,
  FaPenNib,
  FaPhoneAlt,
  FaQuoteLeft,
  FaRegClock,
  FaRegImage,
  FaRegNewspaper,
  FaStar,
  FaWhatsapp,
} from "react-icons/fa";
import { CategoryDetailSections } from "@/components/category/CategoryDetailSections";
import { JsonLd } from "@/components/JsonLd";
import { MatrimonialPackages } from "@/components/matrimonial/MatrimonialPackages";
import { NewspaperLogo } from "@/components/NewspaperWall";
import { CATEGORY_CONTENT } from "@/lib/category-content";
import { TESTIMONIALS } from "@/lib/content";
import { getCategory } from "@/lib/data";
import { getMatrimonialGroups } from "@/lib/matrimonial";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  faqJsonLd,
  howToJsonLd,
  offerCatalogJsonLd,
  pageMeta,
  serviceJsonLd,
  webPageJsonLd,
} from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Matrimonial Ads in Newspaper — Bride & Groom Wanted",
  description:
    "Book bride or groom wanted matrimonial ads in Times of India, Hindustan Times and Hindustan. Free drafting, Sunday editions and e-paper proof after print.",
  path: "/matrimonial",
  keywords: [
    "matrimonial ad in newspaper",
    "book matrimonial ad online",
    "bride wanted newspaper ad",
    "groom wanted newspaper ad",
    "times of india matrimonial ad",
    "hindustan times matrimonial ad",
    "matrimony advertisement Delhi",
    "matrimonial classified ad India",
    "Sunday matrimonial classified",
    "matrimonial ad cost",
  ],
});

const MATRIMONIAL_FAQS = [
  {
    q: "When do matrimonial ads get published?",
    a: "Most newspapers publish matrimonial classifieds in their Sunday edition. The desk confirms the exact publishing date for your chosen paper before the ad is booked.",
  },
  {
    q: "What should the matrimonial ad contain?",
    a: "Write one or two lines about the bride or groom: age, height, education, occupation, family background and the contact details you want printed. We can also help draft the wording for you.",
  },
  {
    q: "How is the matrimonial ad price calculated on wording?",
    a: "Every package rate covers up to 5 lines of ad matter. Each additional line adds 20% of the package rate. Add-ons such as background colour (20%), screen or border (12%) and tick (12%) are charged on top. The desk confirms the final amount on WhatsApp before publication.",
  },
  {
    q: "What are the 2+2 and 3+3 schemes?",
    a: "2+2 means you pay for 2 ads and get 2 more free (4 ads total). 3+3 means you pay for 3 ads and get 3 more free (6 ads total). The same wording and add-ons are used for every insertion, and the desk confirms the dates for the free ads.",
  },
  {
    q: "Are the package rates inclusive of GST?",
    a: "No. The package rate is shown before taxes. GST is added and the desk confirms the final amount on WhatsApp before publication.",
  },
  {
    q: "Can I book more than one newspaper together?",
    a: "Yes. Packages marked as a pair cover two papers in one booking, which is usually better value than booking each paper separately.",
  },
];

const ALL_FAQS = [...MATRIMONIAL_FAQS, ...CATEGORY_CONTENT.matrimonial.faqs];

const MATRIMONIAL_STEPS = [
  {
    name: "Pick a package",
    text: "Choose a Times of India or Hindustan Times package and check which newspapers and cities it covers.",
  },
  {
    name: "Send the profile details",
    text: "Share age, height, education, occupation, family background and the contact details to print.",
  },
  {
    name: "Approve the proof",
    text: "The desk drafts the profile, confirms the publishing date and sends the proof for your approval.",
  },
  {
    name: "Pay and publish",
    text: "Confirm the wording and date on WhatsApp, then receive the e-paper page after the ad prints.",
  },
];

const FEATURES = [
  {
    icon: FaRegClock,
    title: "Sunday & weekday editions",
    text: "Most matches are still found in the Sunday classifieds. Weekday slots are available too.",
  },
  {
    icon: FaPenNib,
    title: "Free profile drafting",
    text: "Send the basics in any language. We write the profile in English or Hindi for your approval.",
  },
  {
    icon: FaStar,
    title: "2+2 and 3+3 schemes",
    text: "Run the same ad across multiple insertions and pay for fewer of them.",
  },
  {
    icon: FaRegImage,
    title: "E-paper proof after print",
    text: "Get the published page as a PDF or image, plus a GST invoice for your records.",
  },
] as const;

const WRITING_TIPS = [
  {
    title: "Lead with the essentials",
    text: "Age, height, education, occupation and city give families the facts they look for first.",
  },
  {
    title: "Say what you are looking for",
    text: "Mention the education, profession or family background you would prefer. Keep it respectful and open.",
  },
  {
    title: "Choose the reader, not just the rate",
    text: "English nationals add reach and prestige. Hindi and regional papers often bring a stronger local response.",
  },
  {
    title: "Consider a photo box",
    text: "A photograph and a short profile stand out in the matrimonial columns. Sizes and rates vary by paper.",
  },
] as const;

const SCHEMES = [
  {
    badge: "2+2",
    title: "Pay for 2, get 2 free",
    total: "4 insertions in total",
    points: ["Same wording in every insertion", "Pick Sunday or weekday dates", "Free ads confirmed in writing"],
  },
  {
    badge: "3+3",
    title: "Pay for 3, get 3 free",
    total: "6 insertions in total",
    points: ["Same wording in every insertion", "Spread across editions or cities", "Free ads confirmed in writing"],
  },
] as const;

const PAPER_ORDER = [
  "times-of-india",
  "hindustan-times",
  "navbharat-times",
  "hindustan",
  "economic-times",
  "ei-samay",
];

export default function MatrimonialPage() {
  const groups = getMatrimonialGroups();
  const category = getCategory("matrimonial");
  const content = CATEGORY_CONTENT.matrimonial;
  const packageCount = groups.reduce((total, group) => total + group.packages.length, 0);

  const featuredPapers = groups
    .flatMap((group) => group.packages.flatMap((pkg) => pkg.papers))
    .filter((paper, index, all) => all.findIndex((item) => item.slug === paper.slug) === index)
    .sort((a, b) => {
      const aIndex = PAPER_ORDER.indexOf(a.slug);
      const bIndex = PAPER_ORDER.indexOf(b.slug);
      return (aIndex === -1 ? 99 : aIndex) - (bIndex === -1 ? 99 : bIndex);
    })
    .slice(0, 7);

  const testimonials = TESTIMONIALS.filter((item) => item.category === "Matrimonial");

  const offers = groups
    .flatMap((group) => group.packages)
    .filter((pkg) => typeof pkg.rate === "number" && pkg.rate > 0)
    .slice(0, 60)
    .map((pkg) => ({
      name: `${pkg.name} — ${pkg.papers.map((paper) => paper.name).join(" + ")}`,
      price: pkg.rate ?? 0,
      path: "/matrimonial",
      description: `${pkg.label} · ${pkg.cities} · up to 5 lines`,
    }));

  if (!category) return null;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Matrimonial newspaper ads", path: "/matrimonial" },
          ]),
          webPageJsonLd({
            path: "/matrimonial",
            name: "Book Matrimonial Ad in Newspaper Online",
            description:
              "Pick a matrimonial package from leading Indian newspapers — the desk confirms wording and publication date. Bride wanted and groom wanted classifieds.",
          }),
          serviceJsonLd({
            name: "Matrimonial newspaper advertisement",
            description:
              "Book bride wanted or groom wanted classified ads in leading Indian newspapers, with drafting help and publication proof.",
            path: "/matrimonial",
            category: "Matrimonial",
            serviceType: "Matrimonial newspaper classified advertising",
          }),
          faqJsonLd(ALL_FAQS),
          offerCatalogJsonLd({
            name: "Matrimonial newspaper ad packages",
            offers,
          }),
          howToJsonLd({
            name: "How to book a matrimonial newspaper ad",
            description:
              "Choose a package, send the bride or groom profile, approve the proof and the desk publishes the matrimonial ad.",
            url: absoluteUrl("/matrimonial"),
            steps: MATRIMONIAL_STEPS,
          }),
        ]}
      />

      <section className="relative isolate overflow-hidden bg-[#1b1012] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(200,16,46,0.42),transparent_46%),radial-gradient(circle_at_84%_78%,rgba(227,166,74,0.18),transparent_40%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-28 top-1/2 hidden h-[34rem] w-[34rem] -translate-y-1/2 rounded-full border border-white/10 lg:block"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-14 top-1/2 hidden h-[24rem] w-[24rem] -translate-y-1/2 rounded-full border border-white/10 lg:block"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-10 top-1/2 hidden h-[14rem] w-[14rem] -translate-y-1/2 rounded-full border border-[#e3a64a]/25 lg:block"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-14 pt-7 sm:px-6 sm:pb-20 sm:pt-9 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10 lg:pb-24">
          <div className="max-w-2xl">
            <nav aria-label="Breadcrumb" className="text-xs text-white/55">
              <Link href="/" className="transition hover:text-white">
                Home
              </Link>
              <span className="mx-2 text-white/30">/</span>
              <span className="font-medium text-white/85">Matrimonial newspaper ads</span>
            </nav>

            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#f0c98f] sm:text-[11px]">
              <FaRegNewspaper className="h-3 w-3" aria-hidden />
              Bride wanted · Groom wanted · Sunday classifieds
            </p>

            <h1 className="mt-5 font-display text-[2.45rem] leading-[1.02] tracking-[-0.045em] text-white sm:text-[3.4rem] lg:text-[3.7rem]">
              Bride wanted.
              <span className="mt-1 block">Groom wanted.</span>
              <span className="mt-1 block text-[#f0c98f]">In the Sunday paper.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
              Place a matrimonial ad in Times of India, Hindustan Times, Navbharat Times and
              Hindustan. We draft the profile with you, confirm the edition and send the published
              page as proof — with no charge for writing or translation.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="#packages"
                className="inline-flex items-center gap-2 rounded-xl bg-[#f7ead7] px-5 py-3 text-sm font-bold text-[#3a2415] shadow-[0_10px_24px_rgba(0,0,0,0.28)] transition hover:-translate-y-0.5 hover:bg-white"
              >
                Browse packages <FaArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("I want to book a matrimonial newspaper ad. Please share the packages and next steps.")}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-bold text-white transition hover:border-white/60 hover:bg-white/5"
              >
                <FaWhatsapp className="h-4 w-4" aria-hidden /> WhatsApp the desk
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2.5 text-xs sm:text-[13px]">
              {[
                "Free drafting in English & Hindi",
                "2+2 / 3+3 schemes",
                "E-paper proof after print",
              ].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5 text-white/70">
                  <FaCheckCircle className="h-3.5 w-3.5 shrink-0 text-[#e3a64a]" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>

            <p className="mt-6 text-xs text-white/50">
              Prefer to talk?{" "}
              <a
                href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                className="font-semibold text-white/85 underline decoration-white/25 underline-offset-4 transition hover:text-white hover:decoration-white/60"
              >
                {SITE.phone}
              </a>{" "}
              · desk open 10 AM – 7 PM, all days.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[440px] lg:max-w-none" aria-hidden>
            <div className="relative mx-auto max-w-[360px] pt-6">
              <div className="absolute -right-3 -top-2 hidden w-64 rotate-[6deg] rounded-sm bg-[#f4ecdf] p-4 text-ink shadow-[0_22px_48px_rgba(0,0,0,0.35)] sm:block">
                <p className="flex items-center justify-between border-b border-ink/20 pb-1.5 text-[7px] font-bold uppercase tracking-[0.18em] text-ink/50">
                  <span>Matrimonial</span>
                  <span>Sunday</span>
                </p>
                <p className="mt-2 font-display text-base leading-tight">Groom wanted</p>
                <p className="mt-1.5 text-[8px] leading-relaxed text-ink/65">
                  Alliance invited for a 31-year-old engineer from a Lucknow family. Educated,
                  well-settled match preferred.
                </p>
                <div className="mt-2 flex gap-1">
                  <span className="h-1 w-10 rounded-full bg-ink/15" />
                  <span className="h-1 w-16 rounded-full bg-ink/15" />
                  <span className="h-1 w-8 rounded-full bg-ink/15" />
                </div>
              </div>

              <div className="relative -rotate-[1.5deg] rounded-sm bg-[#fdfaf3] p-5 text-ink shadow-[0_34px_80px_rgba(0,0,0,0.5)]">
                <div className="flex items-center justify-between border-b-2 border-ink/80 pb-2 text-[8px] font-bold uppercase tracking-[0.18em]">
                  <span>Sunday classifieds</span>
                  <span className="text-maroon">Matrimonial</span>
                </div>

                <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-maroon">
                  Bride wanted
                </p>
                <p className="mt-1 font-display text-[1.55rem] leading-tight">
                  Alliance invited for our daughter
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-ink/75">
                  27 years · 5′4″ · M.Com. · working professional. Delhi-based family with
                  progressive values. Educated, well-settled match preferred. Caste no bar.
                </p>

                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-ink/15 pt-2.5 text-[8.5px]">
                  {[
                    ["Age / height", "27 · 5′4″"],
                    ["Education", "M.Com."],
                    ["Profession", "Finance"],
                    ["Location", "Delhi NCR"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="font-bold uppercase tracking-[0.12em] text-ink/45">
                        {label}
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink/80">{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-3 flex items-center justify-between border-t border-dashed border-ink/25 pt-2 text-[8px] text-ink/60">
                  <span>Contact: 98xxx xxxxx</span>
                  <span>Times of India · Delhi</span>
                </div>
              </div>

              <span className="absolute -bottom-4 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#f7e6c2] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#5c3a08] shadow-lg">
                <FaPenNib className="h-2.5 w-2.5" aria-hidden /> Sample · drafted free
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
          <p className="shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-slate">
            Published in
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 sm:gap-x-7 sm:gap-y-3">
            {featuredPapers.map((paper, index) => (
              <NewspaperLogo
                key={paper.slug}
                paper={paper}
                className={`h-6 w-20 object-contain sm:h-7 sm:w-24 ${index >= 5 ? "hidden sm:block" : ""}`}
              />
            ))}
          </div>
          <p className="text-[11px] leading-relaxed text-charcoal sm:ml-auto sm:text-right">
            and 280+ more papers
            <span className="mt-0.5 block text-slate">English, Hindi and regional languages</span>
          </p>
        </div>
      </div>

      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-px overflow-hidden bg-line sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="flex gap-3 bg-paper px-5 py-5">
              <feature.icon className="mt-0.5 h-4 w-4 shrink-0 text-maroon" aria-hidden />
              <div>
                <p className="text-[13px] font-bold text-ink">{feature.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-charcoal">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="packages" className="scroll-mt-24 border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="section-kicker">Packages &amp; rates</p>
              <h2 className="mt-3 font-display text-2xl text-ink sm:text-4xl">
                Pick the papers. See the rate.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal">
                Every package includes up to 5 lines of ad matter, drafting and the e-paper proof.
                Choose a single paper or a combination — the desk confirms the Sunday date and the
                final amount including GST on WhatsApp before anything prints.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[`${packageCount} curated packages`, "5 lines included", "GST extra"].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full border border-line bg-paper px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-charcoal"
                  >
                    {item}
                  </span>
                ),
              )}
            </div>
          </div>

          <div className="mt-7">
            <MatrimonialPackages groups={groups} />
          </div>

          <p className="mx-auto mt-7 max-w-3xl text-center text-xs leading-relaxed text-slate">
            Rates cover up to 5 lines and are shown before GST. Extra lines are billed at 20% of the
            package rate per line. Add-ons such as background colour, screen or border and tick are
            quoted before booking.
          </p>
        </div>
      </section>

      <section id="schemes" className="relative isolate scroll-mt-24 overflow-hidden bg-ink text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_18%,rgba(227,166,74,0.16),transparent_42%),radial-gradient(circle_at_4%_90%,rgba(200,16,46,0.22),transparent_38%)]"
        />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-18 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#e8b97a]">
              Multi-insertion schemes
            </p>
            <h2 className="mt-3 font-display text-2xl text-white sm:text-4xl">
              Run it more than once.
              <span className="mt-1 block text-[#f0c98f]">Pay for fewer insertions.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65">
              A matrimonial ad works best when families see it again. Repeat the same wording across
              Sundays or editions, and the desk confirms every free-ad date in writing before the
              first insertion.
            </p>
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("I want to know which matrimonial packages qualify for the 2+2 / 3+3 scheme.")}`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-xs font-bold text-white transition hover:border-white/60 hover:bg-white/5"
            >
              <FaWhatsapp className="h-4 w-4" aria-hidden /> Ask which packages qualify
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {SCHEMES.map((scheme) => (
              <div
                key={scheme.badge}
                className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm"
              >
                <p className="font-display text-5xl leading-none text-[#f0c98f]">{scheme.badge}</p>
                <p className="mt-3 text-sm font-bold text-white">{scheme.title}</p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/45">
                  {scheme.total}
                </p>
                <ul className="mt-4 space-y-2 text-[11px] leading-relaxed text-white/70">
                  {scheme.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <FaCheck className="mt-0.5 h-2.5 w-2.5 shrink-0 text-[#e8b97a]" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="writing" className="scroll-mt-24 border-b border-line bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
            <div>
              <p className="section-kicker">Wording help</p>
              <h2 className="mt-3 font-display text-2xl text-ink sm:text-4xl">
                A clear profile gets serious replies.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-charcoal">
                Send us the basics in any language. We draft a respectful profile in English or
                Hindi, keep it within the 5-line package, and you approve every word before it
                prints. Drafting and translation are included.
              </p>

              <ol className="mt-7 space-y-3">
                {WRITING_TIPS.map((tip, index) => (
                  <li
                    key={tip.title}
                    className="flex gap-4 rounded-xl border border-line bg-white p-4"
                  >
                    <span className="font-display text-lg leading-none text-maroon/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-ink">{tip.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-charcoal">{tip.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_60px_rgba(26,26,26,0.1)]">
                <div className="flex items-center justify-between border-b border-line bg-paper px-5 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate">
                    Sample draft · bride wanted
                  </p>
                  <span className="rounded-full bg-maroon/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-maroon">
                    Free
                  </span>
                </div>

                <div className="px-5 py-6">
                  <p className="font-display text-lg leading-relaxed text-ink">
                    Alliance invited for a 27-year-old, 5′4″, M.Com., working professional from a
                    Delhi-based family. Educated, well-settled match preferred. Caste no bar.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {["Age & height", "Education", "Profession", "Family", "Contact"].map(
                      (chip) => (
                        <span
                          key={chip}
                          className="rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] font-medium text-charcoal"
                        >
                          {chip}
                        </span>
                      ),
                    )}
                  </div>
                </div>

                <div className="border-t border-line bg-paper px-5 py-4">
                  <p className="text-xs font-bold text-ink">What we need from you</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-charcoal">
                    The details above, the city or edition you want, and the contact line to print.
                    Send it on WhatsApp and the desk replies with the draft and rate.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Please draft a matrimonial ad for me. Here are the details:")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-maroon px-4 py-2.5 text-xs font-bold text-white transition hover:bg-maroon-deep"
                >
                  <FaWhatsapp className="h-4 w-4" aria-hidden /> Send profile details
                </a>
                <a
                  href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:border-maroon/40 hover:text-maroon"
                >
                  <FaPhoneAlt className="h-3.5 w-3.5" aria-hidden /> {SITE.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {testimonials.length > 0 ? (
        <section className="border-b border-line bg-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="section-kicker">From our advertisers</p>
                <h2 className="mt-3 font-display text-2xl text-ink sm:text-4xl">
                  Families who placed a matrimonial ad
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-charcoal">
                Real feedback from advertisers who booked a matrimonial package with the desk.
              </p>
            </div>

            <div className="mt-7 grid gap-4 md:grid-cols-2">
              {testimonials.map((item) => (
                <figure
                  key={item.name}
                  className="relative overflow-hidden rounded-2xl border border-line bg-paper p-6"
                >
                  <FaQuoteLeft className="h-6 w-6 text-maroon/20" aria-hidden />
                  <blockquote className="mt-3 text-sm leading-relaxed text-charcoal">
                    {item.text}
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-maroon/10 font-display text-sm text-maroon">
                      {item.name
                        .split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{item.name}</p>
                      <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-slate">
                        {item.city} · {item.highlight}
                      </p>
                    </div>
                    <span
                      className="ml-auto flex shrink-0 gap-0.5 text-[#d9a441]"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {Array.from({ length: item.rating }).map((_, index) => (
                        <FaStar key={index} className="h-3 w-3" aria-hidden />
                      ))}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CategoryDetailSections
        category={category}
        content={content}
        faqs={ALL_FAQS}
        ctaHref="/contact"
        ctaLabel="Book a matrimonial ad"
        ctaTitle="Ready to place your matrimonial ad?"
        ctaText="Send the profile details and the city. We will confirm the paper, Sunday date, package and final amount including GST before publication."
      />
    </>
  );
}
