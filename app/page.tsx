import type { Metadata } from "next";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import { JsonLd } from "@/components/JsonLd";
import { DeskSection } from "@/components/home/DeskSection";
import { CtaBand, FaqSection } from "@/components/home/FaqSection";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeRatePanel } from "@/components/home/HomeRatePanel";
import {
  CategoryGrid,
  CostAndTiming,
  HomeCategoryLinks,
  HowItWorks,
  NameChangeCta,
  RatesCta,
  ServiceHighlights,
  StatutoryNotices,
  WhyChoose,
  WhyFeatures,
} from "@/components/home/HomeSections";
import { NewspaperDirectory } from "@/components/home/NewspaperDirectory";
import { PaperRanking } from "@/components/home/PaperRanking";
import { Testimonials } from "@/components/home/Testimonials";
import {
  getCategoriesOrdered,
  getNameChangeCities,
  getNameChangePackages,
  getNewspapers,
} from "@/lib/data";
import { getCategoryHref } from "@/lib/category-routes";
import { buildRankingCatalog } from "@/lib/paper-ranking";
import { FAQS } from "@/lib/content";
import {
  absoluteUrl,
  faqJsonLd,
  howToJsonLd,
  pageMeta,
  serviceJsonLd,
  webPageJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Book Newspaper Advertisements Online Across India",
  description:
    "Book newspaper advertisements online across India — name change, lost & found, public notice, recruitment, matrimonial, remembrance and obituary ads in leading English, Hindi and regional newspapers.",
  path: "/",
  image: "/og/ad2print-1200x630.png",
  imageAlt:
    "Book newspaper advertisements online with AD2PRINT — choose your category, newspaper and city, then publish with proof.",
  keywords: [
    "book newspaper advertisements online",
    "newspaper advertisement booking India",
    "classified ads online",
    "newspaper ad rates",
    "name change newspaper ad",
    "lost and found newspaper ad",
    "public notice newspaper",
    "recruitment newspaper ad",
    "matrimonial newspaper ad",
    "remembrance newspaper ad",
    "obituary newspaper ad",
    "property classified ad",
    "statutory notice newspaper",
    "regional language newspaper ads",
    "AD2PRINT",
  ],
});

const HOME_HOW_TO_STEPS = [
  {
    name: "Select advertisement category",
    text: "Choose Name Change, Public Notice or another service.",
  },
  {
    name: "Choose your city",
    text: "Select your preferred publication city.",
  },
  {
    name: "Select newspaper",
    text: "Choose your newspaper and edition.",
  },
  {
    name: "Submit details & make payment",
    text: "Enter your advertisement and complete payment.",
  },
  {
    name: "Get publication confirmation",
    text: "Receive confirmation and available publication proof.",
  },
];

const FEATURED_PAPER_SLUGS: string[] = [
  "times-of-india",
  "hindustan-times",
  "the-hindu",
  "dainik-jagran",
  "hindustan",
  "navbharat-times",
  "maharashtra-times",
  "amar-ujala",
];

export default function HomePage() {
  const categories = getCategoriesOrdered();
  const papers = [...getNewspapers()].sort((a, b) => a.name.localeCompare(b.name));
  const featuredPapers = papers
    .filter((paper) => FEATURED_PAPER_SLUGS.includes(paper.slug))
    .sort(
      (a, b) =>
        FEATURED_PAPER_SLUGS.indexOf(a.slug) - FEATURED_PAPER_SLUGS.indexOf(b.slug),
    );
  const rankingCatalog = buildRankingCatalog();
  const homeRatePackages = Object.fromEntries(
    getNameChangeCities()
      .map((city) => [city, getNameChangePackages(city).slice(0, 6)] as const)
      .filter(([, packages]) => packages.length > 0),
  );

  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/",
            name: "Book Newspaper Advertisements Online Across India",
            description:
              "Publish name change, lost & found, public notice, recruitment, matrimonial, remembrance and obituary advertisements in leading Indian newspapers.",
          }),
          faqJsonLd(FAQS),
          serviceJsonLd({
            name: "Newspaper advertisement booking",
            description:
              "Online booking for newspaper advertisements in national and regional Indian newspapers, with drafting, translation and publication proof.",
            path: "/",
          }),
          howToJsonLd({
            name: "How to book a newspaper advertisement online",
            description:
              "Select a category, choose your city and newspaper, submit the advertisement, make payment and receive publication confirmation.",
            url: absoluteUrl("/"),
            steps: HOME_HOW_TO_STEPS,
          }),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Newspaper advertising categories",
            itemListElement: categories.map((category, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: `${category.name} newspaper ads`,
              url: absoluteUrl(getCategoryHref(category.slug)),
            })),
          },
        ]}
      />

      <HomeHero />

      <CategoryGrid />

      {Object.keys(homeRatePackages).length > 0 ? (
        <section id="packages" className="scroll-mt-24 border-b border-line bg-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="section-kicker">Popular packages</p>
                <h2 className="mt-3 font-display text-3xl text-ink sm:text-5xl">
                  Compare Name-Change Packages
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal sm:text-base">
                  Select your city, choose an English + regional newspaper package, and continue
                  to compose your ad and pay online.
                </p>
              </div>
            </div>

            <div className="mt-7">
              <HomeRatePanel packagesByCity={homeRatePackages} />
            </div>
          </div>
        </section>
      ) : null}

      <CostAndTiming />

      <PaperRanking catalog={rankingCatalog} />

      <ServiceHighlights />

      <StatutoryNotices />

      <section id="newspapers" className="scroll-mt-24 border-b border-line bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="section-kicker">English, Hindi &amp; regional newspapers</p>
              <h2 className="mt-3 font-display text-3xl text-ink sm:text-5xl">
                Choose from Leading Newspapers Across India
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal sm:text-base">
                Find the right newspaper for your advertisement. Choose from English, Hindi and
                regional language newspapers across multiple cities.
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {featuredPapers.map((paper) => (
                  <li key={paper.slug}>
                    <Link
                      href={`/newspapers/${paper.slug}`}
                      className="inline-flex rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-charcoal transition hover:border-maroon/40 hover:text-maroon"
                    >
                      {paper.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/newspapers"
                    className="inline-flex rounded-full border border-maroon/30 bg-maroon/[0.04] px-3 py-1.5 text-xs font-semibold text-maroon transition hover:border-maroon/60"
                  >
                    and more
                  </Link>
                </li>
              </ul>
            </div>
            <Link
              href="/newspapers"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-maroon hover:underline"
            >
              All newspapers <FaArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          </div>

          <p className="mt-7 font-display text-lg leading-snug text-maroon sm:text-xl">
            Select Your City. Choose Your Newspaper. Book Your Advertisement.
          </p>

          <div className="mt-6">
            <NewspaperDirectory papers={papers} scrollable maxHeight={620} />
          </div>
        </div>
      </section>

      <WhyFeatures />

      <HowItWorks />

      <WhyChoose />

      <DeskSection />

      <NameChangeCta />

      <RatesCta />

      <Testimonials />

      <FaqSection />

      <CtaBand />

      <HomeCategoryLinks categories={categories} />
    </>
  );
}
