"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import {
  FaArrowRight,
  FaCheck,
  FaMapMarkerAlt,
  FaSearch,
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

const HERO_HIGHLIGHTS = [
  "100% Accepted by Passport & Govt Offices",
  "Book in Top National & Regional Newspapers",
  "3 Easy Steps • Same-Day Print",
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
    <section id={id} className="relative scroll-mt-24 overflow-hidden border-b border-line bg-white">
      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-8">
        <div className="relative mx-auto max-w-7xl">
          <div className="relative z-10 mx-auto max-w-5xl text-center">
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

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-semibold text-ink sm:text-xs">
              {HERO_HIGHLIGHTS.map((highlight, index) => (
                <span key={highlight} className="inline-flex items-center gap-2">
                  {index > 0 ? (
                    <span aria-hidden className="hidden h-4 w-px bg-line sm:inline-block" />
                  ) : null}
                  <span className="inline-flex items-start gap-1.5 text-left">
                    <FaCheck className="mt-0.5 h-2.5 w-2.5 shrink-0 text-maroon" aria-hidden />
                    <span className="max-w-[13rem] leading-snug sm:max-w-none sm:whitespace-nowrap">
                      {highlight}
                    </span>
                  </span>
                </span>
              ))}
            </div>

            <form
              onSubmit={handleSearch}
              role="search"
              className="relative z-10 mx-auto mt-4 max-w-xl rounded-2xl border border-line bg-white p-1.5 shadow-[0_14px_36px_rgba(200,16,46,0.12)] sm:rounded-full sm:p-2"
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <FaSearch
                  className="ml-2 h-4 w-4 shrink-0 text-maroon sm:ml-3 sm:h-4 sm:w-4"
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
                    placeholder="Search your city or newspaper..."
                    autoComplete="off"
                    className="h-9 w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate sm:h-8 sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 shrink-0 rounded-full bg-maroon px-6 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(200,16,46,0.28)] transition hover:bg-maroon-deep sm:h-10 sm:px-8"
                >
                  Search
                </button>
              </div>
            </form>

            <p className="mt-3 text-[11px] font-medium text-charcoal sm:text-xs">
              Popular:{" "}
              {TRENDING_CITIES.map((item, index) => (
                <span key={item.city}>
                  {index > 0 ? <span className="mx-1 text-charcoal/40">•</span> : null}
                  <Link
                    href={`${basePath}/${slugifyCity(item.city)}`}
                    className="font-semibold text-maroon transition hover:underline"
                  >
                    {item.label}
                  </Link>
                </span>
              ))}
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
