import type { Metadata } from "next";
import { CitySearchHero } from "@/components/CitySearchHero";
import { JsonLd } from "@/components/JsonLd";
import { CtaBand, FaqSection } from "@/components/home/FaqSection";
import { HomeRatePanel } from "@/components/home/HomeRatePanel";
import { getNameChangeCities, getNameChangePackages } from "@/lib/data";
import { breadcrumbJsonLd, pageMeta, serviceJsonLd, webPageJsonLd } from "@/lib/seo";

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

      {/* City search + popular cities — page starts directly here */}
      <CitySearchHero cities={cities} basePath="/name-change" id="cities" linkSuffix="/packages" />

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
