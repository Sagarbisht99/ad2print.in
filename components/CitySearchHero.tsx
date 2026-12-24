"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import {
  FaArrowRight,
  FaCheckCircle,
  FaFileAlt,
  FaHeadset,
  FaMapMarkerAlt,
  FaNewspaper,
  FaSearch,
  FaShieldAlt,
  FaWhatsapp,
} from "react-icons/fa";
import { cityDisplayName } from "@/lib/city-images";
import { slugifyCity } from "@/lib/data";
import { SITE } from "@/lib/site";

const POPULAR_CITY_LIMIT = 20;

// Row order for the popular city grid (4 columns on large screens).
const POPULAR_CITY_ROWS = [
  ["Delhi", "Gurugram", "Mumbai", "Kolkata"],
  ["Chennai", "Bangalore", "Hyderabad", "Pune"],
  ["Ahmedabad", "Chandigarh", "Lucknow", "Jaipur"],
  ["Patna", "Agra", "Bareilly", "Bhopal"],
  ["Coimbatore", "Dehradun", "Indore", "Kanpur"],
];

const POPULAR_CITY_ORDER = POPULAR_CITY_ROWS.flat();

const TRENDING_CITIES = [
  { city: "Delhi", label: "Delhi NCR" },
  { city: "Mumbai", label: "Mumbai" },
  { city: "Bangalore", label: "Bengaluru" },
  { city: "Pune", label: "Pune" },
];

const HERO_FEATURES = [
  {
    icon: FaShieldAlt,
    title: "100% Legal Acceptance",
    subtitle: "(Gazette, Passport, Bank)",
  },
  {
    icon: FaNewspaper,
    title: "Published in 150+",
    subtitle: "Leading Newspapers",
  },
  {
    icon: FaFileAlt,
    title: "3-Step Simple",
    subtitle: "Online Booking",
  },
  {
    icon: FaCheckCircle,
    title: "Best Price Guarantee",
    subtitle: "with Free E-Receipt",
  },
];

const HERO_STEPS = [
  { icon: FaMapMarkerAlt, label: "Select City & Newspaper" },
  { icon: FaFileAlt, label: "Upload Ad & Affidavit" },
  { icon: FaNewspaper, label: "Publish & Get Copy" },
];

function heroCityName(city: string) {
  if (city === "Bangalore") return "Bengaluru";
  return cityDisplayName(city);
}

export function CitySearchHero({
  cities,
  basePath,
  id = "cities",
}: {
  cities: string[];
  basePath: string;
  id?: string;
}) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const q = query.trim().toLowerCase();

  const orderedCities = useMemo(() => {
    const available = new Set(cities);
    const pinned = POPULAR_CITY_ORDER.filter((city) => available.has(city));
    const pinnedSet = new Set(pinned);
    return [...pinned, ...cities.filter((city) => !pinnedSet.has(city))];
  }, [cities]);

  const items = useMemo(() => {
    if (!q) return orderedCities;
    return orderedCities.filter(
      (city) =>
        city.toLowerCase().includes(q) ||
        heroCityName(city).toLowerCase().includes(q),
    );
  }, [orderedCities, q]);

  const visibleCities = q
    ? items
    : showAll
      ? orderedCities
      : orderedCities.slice(0, POPULAR_CITY_LIMIT);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <section
      id={id}
      className="relative scroll-mt-24 overflow-hidden border-b border-line bg-[linear-gradient(135deg,#fff8f8_0%,#fffdfd_45%,#fff3f2_100%)]"
    >
      {/* Soft blush shapes echoing the reference banner */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-28 h-64 w-64 rounded-full border-[26px] border-[#f9d5da]" />
        <div className="absolute -bottom-36 left-[18%] h-72 w-72 rounded-full bg-[radial-gradient(circle,#fde2e5_0%,transparent_70%)]" />
        <div className="absolute -right-24 -top-28 h-72 w-72 rounded-full border-[34px] border-[#f3c9d0]/70" />
        <div className="absolute -bottom-24 right-[16%] h-56 w-56 rounded-full bg-[radial-gradient(circle,#fce4e6_0%,transparent_70%)]" />
        <div
          className="absolute left-[8%] top-5 h-20 w-24 opacity-60"
          style={{
            backgroundImage: "radial-gradient(#e9aab5 1.2px, transparent 1.2px)",
            backgroundSize: "10px 10px",
          }}
        />
        <div
          className="absolute right-[9%] top-8 h-16 w-24 opacity-50"
          style={{
            backgroundImage: "radial-gradient(#e9aab5 1.2px, transparent 1.2px)",
            backgroundSize: "10px 10px",
          }}
        />
        <svg
          aria-hidden
          viewBox="0 0 220 140"
          preserveAspectRatio="none"
          className="absolute -left-2 bottom-0 h-24 w-44"
        >
          <path d="M0 140V20C40 62 100 105 180 140H0Z" fill="#2c3040" />
          <path d="M0 140V76C35 100 80 124 130 140H0Z" fill="#c8102e" />
        </svg>
        <svg
          aria-hidden
          viewBox="0 0 240 170"
          preserveAspectRatio="none"
          className="absolute -right-2 top-0 h-32 w-56"
        >
          <path d="M240 0H60C110 48 175 105 240 170V0Z" fill="#2c3040" />
          <path d="M240 0H118C150 36 195 76 240 120V0Z" fill="#c8102e" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-8">
        <div className="relative mx-auto max-w-7xl">
          {/* Left illustration: newspapers + official document */}
          <div className="pointer-events-none absolute left-0 top-1/2 z-0 hidden w-52 -translate-y-1/2 xl:block">
            <div className="relative h-60">
              <div className="absolute left-1 top-8 w-28 -rotate-6 rounded-lg border border-line bg-white p-2 shadow-[0_12px_24px_rgba(26,26,26,0.12)]">
                <p className="bg-maroon px-1 py-0.5 text-center text-[9px] font-bold tracking-wide text-white">
                  TOI
                </p>
                <div className="mt-1.5 space-y-1">
                  <span className="block h-1 rounded bg-ink/15" />
                  <span className="block h-1 w-4/5 rounded bg-ink/10" />
                  <span className="block h-1 rounded bg-ink/10" />
                </div>
              </div>
              <div className="absolute left-16 top-2 w-28 rotate-3 rounded-lg border border-line bg-white p-2 shadow-[0_12px_24px_rgba(26,26,26,0.12)]">
                <p className="text-center font-serif text-[10px] font-bold text-ink">
                  Hindustan Times
                </p>
                <div className="mt-1.5 space-y-1">
                  <span className="block h-1 rounded bg-ink/15" />
                  <span className="block h-1 w-5/6 rounded bg-ink/10" />
                  <span className="block h-1 w-3/4 rounded bg-ink/10" />
                </div>
              </div>
              <div className="absolute left-7 top-[5.5rem] w-32 -rotate-2 rounded-lg border border-[#e7d8b5] bg-[#fffdf5] p-2.5 shadow-[0_14px_28px_rgba(26,26,26,0.14)]">
                <p className="text-center text-[9px] font-bold uppercase tracking-[0.16em] text-[#8d6b2f]">
                  Official
                </p>
                <div className="mt-2 space-y-1">
                  <span className="block h-1 rounded bg-ink/15" />
                  <span className="block h-1 w-4/5 rounded bg-ink/10" />
                  <span className="block h-1 rounded bg-ink/10" />
                </div>
                <span className="absolute -bottom-2 -right-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-maroon/20 bg-white text-maroon shadow-md">
                  <FaCheckCircle className="h-4 w-4" aria-hidden />
                </span>
                <span className="absolute -bottom-4 -left-6 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-maroon/30 bg-[#f4f1e8] text-maroon shadow-sm">
                  <FaSearch className="h-3.5 w-3.5" aria-hidden />
                </span>
              </div>
              <span className="absolute bottom-0 left-0 inline-flex items-center gap-1.5 rounded-lg border border-maroon/15 bg-white px-2.5 py-1.5 text-[10px] font-bold text-ink shadow-md">
                <FaCheckCircle className="h-3 w-3 text-maroon" aria-hidden /> 100% Verified
              </span>
            </div>
          </div>

          {/* Right illustration: support + trust badge */}
          <div className="pointer-events-none absolute right-0 top-1/2 z-0 hidden w-56 -translate-y-1/2 xl:block">
            <div className="relative h-60">
              <div className="absolute right-0 top-0 rounded-xl border border-line bg-white px-3 py-2 shadow-[0_10px_22px_rgba(26,26,26,0.1)]">
                <p className="text-[10px] font-bold text-ink">
                  <span className="text-amber-500">★</span> 4.9/5 TrustScore
                </p>
                <p className="mt-0.5 text-[9px] text-charcoal">50K+ Ads Booked</p>
              </div>
              <div className="absolute bottom-9 right-6 flex h-36 w-40 items-center justify-center rounded-[2rem] border border-[#f4d7c9] bg-[#fff2e8] shadow-[0_14px_28px_rgba(26,26,26,0.1)]">
                <div className="text-center">
                  <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-maroon text-white shadow-[0_8px_18px_rgba(200,16,46,0.28)]">
                    <FaHeadset className="h-5 w-5" aria-hidden />
                  </span>
                  <p className="mt-2 text-[10px] font-bold text-ink">Support Desk</p>
                  <p className="text-[9px] text-charcoal">We draft it for you</p>
                </div>
                <span className="absolute -bottom-3 -left-3 rounded-lg border border-line bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-maroon shadow-sm">
                  Official Gazette
                </span>
              </div>
              <span className="absolute bottom-0 right-0 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[10px] font-bold text-ink shadow-md">
                24/7 Helpline:{" "}
                <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="text-maroon">
                  {SITE.phone}
                </a>
              </span>
            </div>
          </div>

          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <h1 className="font-display text-[clamp(1.75rem,4vw,2.65rem)] font-bold leading-tight tracking-[-0.03em] text-ink">
              Book Your{" "}
              <span className="relative inline-block text-maroon">
                Name Change
                <svg
                  aria-hidden
                  viewBox="0 0 200 10"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1.5 left-0 h-2 w-full text-maroon/55"
                >
                  <path
                    d="M2 7 C 45 1, 120 1, 198 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{" "}
              Ad Online
            </h1>
            <p className="mt-2 text-xs font-medium text-slate-deep sm:text-sm md:text-base">
              Choose your city. Select a newspaper. Publish with confidence.
            </p>

            <div className="mt-4 hidden grid-cols-2 gap-2 md:grid md:grid-cols-4">
              {HERO_FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="flex items-center gap-2 rounded-xl border border-[#f0dfe2] bg-white/95 px-2.5 py-2 text-left shadow-[0_4px_12px_rgba(200,16,46,0.05)]"
                  >
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-maroon/[0.08] text-maroon">
                      <Icon className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[10px] font-bold leading-tight text-ink">
                        {feature.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[9px] leading-tight text-charcoal">
                        {feature.subtitle}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>

            <ol className="mt-4 hidden items-start justify-center gap-3 sm:flex">
              {HERO_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.label} className="flex items-start gap-3">
                    {index > 0 ? (
                      <span
                        aria-hidden
                        className="mt-4 h-px w-8 border-t border-dashed border-maroon/30 sm:w-12"
                      />
                    ) : null}
                    <div className="flex flex-col items-center gap-1.5 text-center">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-maroon shadow-[0_5px_12px_rgba(26,26,26,0.08)]">
                        <Icon className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      <span className="text-[10px] font-semibold leading-tight text-ink sm:text-[11px]">
                        <span className="font-bold">{index + 1}.</span> {step.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>

            <form
              onSubmit={handleSearch}
              role="search"
              className="relative z-10 mx-auto mt-4 max-w-2xl rounded-2xl border border-line bg-white p-1.5 shadow-[0_14px_36px_rgba(200,16,46,0.12)] sm:rounded-full sm:p-2"
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <FaSearch
                  className="ml-2 h-4 w-4 shrink-0 text-maroon sm:ml-3 sm:h-5 sm:w-5"
                  aria-hidden
                />
                <div className="min-w-0 flex-1 text-left">
                  <label htmlFor="city-search" className="sr-only">
                    Search your city
                  </label>
                  <input
                    id="city-search"
                    type="text"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search your city, newspaper, or state..."
                    autoComplete="off"
                    className="h-9 w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate sm:h-8 sm:text-base"
                  />
                  <p className="hidden text-[10px] font-medium text-charcoal sm:block">
                    Trending:{" "}
                    {TRENDING_CITIES.map((item, index) => (
                      <span key={item.city}>
                        {index > 0 ? " • " : ""}
                        <Link
                          href={`${basePath}/${slugifyCity(item.city)}`}
                          className="font-semibold text-charcoal/80 transition hover:text-maroon hover:underline"
                        >
                          {item.label}
                        </Link>
                      </span>
                    ))}
                  </p>
                </div>
                <button
                  type="submit"
                  className="h-10 shrink-0 rounded-full bg-maroon px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(200,16,46,0.28)] transition hover:bg-maroon-deep sm:h-11 sm:px-7"
                >
                  Search Now
                </button>
              </div>
            </form>

            <p className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-semibold text-amber-950 sm:text-[11px]">
              <span aria-hidden>🔥</span>
              Special Offer: Flat 20% Off on Gazette &amp; Name Change Packages today!
            </p>
          </div>
        </div>

        <div className="relative mt-7 flex items-center justify-center sm:mt-8">
          <span className="absolute inset-x-0 top-1/2 h-px bg-line" aria-hidden />
          <span className="relative rounded-full bg-maroon px-5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-sm sm:px-7 sm:text-xs">
            Popular Cities
          </span>
        </div>

        {visibleCities.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
            {visibleCities.map((city) => {
              const name = heroCityName(city);

              return (
                <Link
                  key={city}
                  href={`${basePath}/${slugifyCity(city)}`}
                  className="group flex items-center gap-3 rounded-lg border border-line bg-white px-4 py-3 shadow-[0_4px_14px_rgba(26,27,30,0.06)] transition hover:-translate-y-0.5 hover:border-maroon/40 hover:shadow-[0_14px_30px_rgba(200,16,46,0.12)] sm:px-5 sm:py-3.5"
                  aria-label={`Explore newspapers in ${name}`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-maroon">
                    <FaMapMarkerAlt className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-base font-bold leading-tight text-ink sm:text-lg">
                      {name}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-charcoal sm:text-xs">
                      Explore newspapers
                      <FaArrowRight
                        className="h-2.5 w-2.5 text-maroon transition group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-line bg-paper px-6 py-12 text-center">
            <p className="text-sm text-charcoal">
              No city matches &ldquo;{query}&rdquo;. Try a nearby metro or call the desk.
            </p>
            <a
              href={`https://wa.me/${SITE.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#0b6b37]/25 bg-white px-4 py-2.5 text-sm font-semibold text-[#0b6b37] hover:border-[#0b6b37]/50"
            >
              <FaWhatsapp className="h-4 w-4" aria-hidden /> Ask the desk on WhatsApp
            </a>
          </div>
        )}

        {!q && orderedCities.length > POPULAR_CITY_LIMIT ? (
          <div className="mt-8 flex items-center justify-center gap-3 sm:mt-10 sm:gap-4">
            <span className="hidden h-px flex-1 bg-line sm:block" aria-hidden />
            <p className="text-xs text-charcoal sm:text-sm">
              More cities coming soon
              <span className="mx-2 text-line">|</span>
              <button
                type="button"
                onClick={() => setShowAll((value) => !value)}
                className="inline-flex items-center gap-1 font-semibold text-maroon hover:underline"
              >
                {showAll ? "Show popular cities" : "View all locations"}
                <FaArrowRight className="h-2.5 w-2.5" aria-hidden />
              </button>
            </p>
            <span className="hidden h-px flex-1 bg-line sm:block" aria-hidden />
          </div>
        ) : null}
      </div>
    </section>
  );
}
