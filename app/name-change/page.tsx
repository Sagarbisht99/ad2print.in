import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FaCheckCircle, FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { CitySearchHero } from "@/components/CitySearchHero";
import { JsonLd } from "@/components/JsonLd";
import { CtaBand, FaqSection } from "@/components/home/FaqSection";
import { HomeRatePanel } from "@/components/home/HomeRatePanel";
import { getNameChangeCities, getNameChangePackages } from "@/lib/data";
import { breadcrumbJsonLd, pageMeta, serviceJsonLd, webPageJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Name Change Newspaper Ad — Book Online",
  description:
    "Book a change of name newspaper advertisement online. Choose your city, pick an English, Hindi or regional newspaper package, compose your notice and pay online.",
  path: "/name-change",
  image: "/ads/hero-bg.jpg",
  imageAlt: "Book a name change newspaper advertisement online with AD2PRINT",
  keywords: [
    "name change newspaper ad",
    "change of name advertisement",
    "naam parivartan vigyapan",
    "name change classified ad online",
    "passport name change newspaper ad",
  ],
});

export default function NameChangePage() {
  const cities = getNameChangeCities();
  const packagesByCity = Object.fromEntries(
    cities
      .map((city) => [city, getNameChangePackages(city).slice(0, 6)] as const)
      .filter(([, packages]) => packages.length > 0),
  );

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Name change newspaper ad", path: "/name-change" },
          ]),
          webPageJsonLd({
            path: "/name-change",
            name: "Name Change Newspaper Ad",
            description:
              "Book a change of name classified notice in Indian newspapers for passport, PAN, Aadhaar, bank and Gazette records.",
            image: "/ads/hero-bg.jpg",
          }),
          serviceJsonLd({
            name: "Change of Name newspaper advertisement",
            description:
              "Book a name-change classified notice in one or two Indian newspapers, with standard drafting and publication proof.",
            path: "/name-change",
            category: "Change of Name",
            serviceType: "Name change newspaper classified advertising",
          }),
        ]}
      />

      {/* Normal hero — same pattern as the city pages, on top */}
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
          <nav aria-label="Breadcrumb" className="text-xs text-charcoal sm:text-sm">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-maroon">
                  Home
                </Link>
              </li>
              <li aria-hidden className="text-line">
                /
              </li>
              <li className="font-medium text-ink">
                <span aria-current="page">Name change</span>
              </li>
            </ol>
          </nav>

          <div className="mt-7 grid gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-12">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-maroon">
                Name change notice
              </p>
              <h1 className="mt-4 max-w-2xl font-display text-3xl leading-[1.05] text-ink sm:text-5xl">
                Change of Name Newspaper Advertisement
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-charcoal sm:text-base">
                Publish your name change notice in leading English, Hindi and regional
                newspapers across India — for passport, PAN, Aadhaar, bank and Gazette
                records. Choose your city below, pick a newspaper package, and the desk
                confirms the wording, rate and publication date before print.
              </p>

              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-charcoal">
                {[
                  "English + regional packages",
                  "Free drafting & proof",
                  "e-paper proof after publication",
                  "Pay online, confirm on WhatsApp",
                ].map((item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <FaCheckCircle className="h-4 w-4 shrink-0 text-maroon" aria-hidden />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#cities"
                  className="inline-flex items-center gap-2 rounded-xl bg-maroon px-5 py-3 text-sm font-semibold text-white transition hover:bg-maroon-deep"
                >
                  Choose your city
                </a>
                <a
                  href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-maroon/30 bg-white px-4 py-2.5 text-sm font-semibold text-maroon transition hover:bg-maroon hover:text-white"
                >
                  <FaPhoneAlt className="h-3.5 w-3.5" aria-hidden /> Call {SITE.phone}
                </a>
                <a
                  href={`https://wa.me/${SITE.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0b6b37]/25 bg-white px-4 py-2.5 text-sm font-semibold text-[#0b6b37] transition hover:border-[#0b6b37]/50"
                >
                  <FaWhatsapp className="h-4 w-4" aria-hidden /> WhatsApp the desk
                </a>
              </div>
              <p className="mt-3 text-xs text-slate">Desk open 10 AM – 7 PM, all days.</p>
            </div>

            <figure className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-ink">
              <Image
                src="/ads/hero-bg.jpg"
                alt="Newspapers across India for name change advertisements"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
                priority
              />
              <span
                className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(20,21,24,0.8)_100%)]"
                aria-hidden
              />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                <span className="font-display text-xl font-semibold text-white sm:text-2xl">
                  {cities.length}+ city editions
                </span>
                <span className="rounded-full border border-white/25 bg-black/25 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/90">
                  All India
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* City search + popular cities (same hero block as home, below the main hero) */}
      <CitySearchHero cities={cities} basePath="/name-change" id="cities" headingLevel={2} linkSuffix="#packages" />

      {Object.keys(packagesByCity).length > 0 ? (
        <section id="packages" className="scroll-mt-24 border-b border-line bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
            <p className="section-kicker">Popular packages</p>
            <h2 className="mt-3 font-display text-2xl text-ink sm:text-4xl">
              Compare Name-Change Packages
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal sm:text-base">
              Select your city, choose an English + regional newspaper package, and continue
              to compose your ad and pay online.
            </p>
            <div className="mt-7">
              <HomeRatePanel packagesByCity={packagesByCity} />
            </div>
          </div>
        </section>
      ) : null}

      <FaqSection />
      <CtaBand />
    </>
  );
}
