"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import {
  FaArrowRight,
  FaBolt,
  FaCheck,
  FaCheckCircle,
  FaLock,
  FaMapMarkerAlt,
  FaNewspaper,
  FaSearch,
  FaShieldAlt,
  FaStar,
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
  { city: "Hyderabad", label: "Hyderabad" },
  { city: "Kolkata", label: "Kolkata" },
];

const HERO_HIGHLIGHTS = [
  {
    icon: FaStar,
    title: "Commonly Used For",
    subtitle: "(Passport, Gazette, Banks)",
  },
  {
    icon: FaNewspaper,
    title: "150+ Leading National",
    subtitle: "& Regional Newspapers",
  },
  {
    icon: FaBolt,
    title: "Quick 3-Step Booking",
    subtitle: "& Instant E-Receipt",
  },
  {
    icon: FaLock,
    title: "Safe & Secure",
    subtitle: "Government Compliant",
  },
];

const HERO_STEPS = ["Select City", "Draft Ad", "Publish"];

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
      className="relative scroll-mt-24 overflow-hidden border-b border-line bg-[linear-gradient(135deg,#fffdf8_0%,#fff9f5_48%,#fffdf6_100%)]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          viewBox="0 0 1440 400"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-0 h-full w-full"
        >
          <g strokeLinecap="round">
            <path
              d="M-20 210 C 100 150 170 260 290 210 C 360 180 390 110 470 90"
              stroke="#f3c3c6"
              strokeWidth="2"
              opacity="0.55"
            />
            <path
              d="M-20 250 C 110 190 180 300 310 240 C 390 205 430 140 520 120"
              stroke="#f7d7d2"
              strokeWidth="6"
              opacity="0.35"
            />
            <path
              d="M1440 250 C 1320 190 1250 300 1120 240 C 1040 205 1000 140 910 120"
              stroke="#f3c3c6"
              strokeWidth="2"
              opacity="0.55"
            />
            <path
              d="M1440 290 C 1310 230 1240 340 1110 280 C 1030 245 990 180 900 160"
              stroke="#f7d7d2"
              strokeWidth="6"
              opacity="0.35"
            />
            <path
              d="M120 340 C 280 290 420 390 640 340"
              stroke="#f6dcc0"
              strokeWidth="1.5"
              opacity="0.6"
            />
            <path
              d="M1320 340 C 1160 290 1020 390 800 340"
              stroke="#f6dcc0"
              strokeWidth="1.5"
              opacity="0.6"
            />
          </g>
        </svg>

        <div
          className="absolute right-[7%] top-4 h-16 w-28 opacity-70"
          style={{
            backgroundImage: "radial-gradient(#e6cd9a 1.2px, transparent 1.2px)",
            backgroundSize: "10px 10px",
          }}
        />
        <div
          className="absolute bottom-3 left-[4%] h-14 w-24 opacity-60"
          style={{
            backgroundImage: "radial-gradient(#e6cd9a 1.2px, transparent 1.2px)",
            backgroundSize: "10px 10px",
          }}
        />
        <div
          className="absolute left-[21%] top-5 h-10 w-16 opacity-40"
          style={{
            backgroundImage: "radial-gradient(#e6cd9a 1.2px, transparent 1.2px)",
            backgroundSize: "9px 9px",
          }}
        />
        <span className="absolute left-[30%] top-8 text-sm text-amber-300">✦</span>
        <span className="absolute bottom-10 right-[28%] text-xs text-amber-300">✦</span>
        <span className="absolute left-[12%] top-1/3 text-[10px] text-amber-200">✦</span>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-8">
        <div className="grid items-center gap-4 xl:grid-cols-[230px_minmax(0,1fr)_215px]">
          {/* Left illustration: process window mockup */}
          <div className="relative hidden justify-center xl:flex">
            <div className="relative w-[230px] pt-4">
              <div className="absolute -left-2 top-0 z-10 flex flex-col items-center">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-white shadow-md ring-4 ring-amber-100">
                  <FaCheck className="h-4 w-4" aria-hidden />
                </span>
                <span className="-mt-1 flex">
                  <span className="h-6 w-3 -rotate-12 rounded-b bg-maroon" />
                  <span className="h-6 w-3 rotate-12 rounded-b bg-maroon" />
                </span>
              </div>

              <div className="rounded-2xl border border-line bg-white p-2.5 shadow-[0_18px_40px_rgba(26,26,26,0.12)]">
                <div className="flex items-center gap-1.5 border-b border-line pb-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-maroon" />
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="ml-1 h-2 flex-1 rounded-full bg-paper-2" />
                  <span className="h-2.5 w-2.5 rounded-full bg-line" />
                </div>

                <div className="mt-2.5 rounded-lg border border-line/70 bg-paper/50 p-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-[7px] font-black text-maroon">
                      AI
                    </span>
                    <div className="flex-1 space-y-1">
                      <span className="block h-1.5 w-3/4 rounded-full bg-ink/15" />
                      <span className="block h-1.5 w-1/2 rounded-full bg-ink/10" />
                    </div>
                    <span className="flex shrink-0 gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-maroon" />
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </span>
                  </div>
                </div>

                <div className="mt-2 rounded-xl border border-line bg-white p-2.5 shadow-sm">
                  <p className="text-[8px] font-bold uppercase tracking-[0.08em] text-ink">
                    3-Step Fast Process
                  </p>
                  <div className="relative mt-2.5 flex items-start justify-between">
                    <span
                      aria-hidden
                      className="absolute left-4 right-4 top-2 h-0.5 bg-maroon/20"
                    />
                    {HERO_STEPS.map((label, index) => (
                      <div
                        key={label}
                        className="relative flex w-1/3 flex-col items-center gap-1"
                      >
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-maroon text-[7px] font-bold text-white">
                          {index + 1}
                        </span>
                        <span className="text-[7px] font-semibold text-charcoal">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-2 flex gap-1.5">
                  <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-line px-1.5 py-1 text-[6.5px] font-semibold text-charcoal">
                    <FaCheckCircle className="h-2 w-2 shrink-0 text-maroon" aria-hidden />
                    ISO Certified Process
                  </span>
                  <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-line px-1.5 py-1 text-[6.5px] font-semibold text-charcoal">
                    <FaShieldAlt className="h-2 w-2 shrink-0 text-maroon" aria-hidden />
                    Official Verification
                  </span>
                </div>
              </div>

              <span className="mx-auto mt-2 flex w-fit items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1 text-[8px] font-semibold text-ink shadow-sm">
                <FaNewspaper className="h-2.5 w-2.5 text-maroon" aria-hidden />
                All Major Newspapers
              </span>
            </div>
          </div>

          {/* Center hero content */}
          <div className="relative z-10 mx-auto min-w-0 max-w-3xl text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#f0d9a8] bg-[#fffbf2] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-maroon shadow-sm sm:text-[11px]">
              <FaShieldAlt className="h-3 w-3 shrink-0" aria-hidden />
              India&apos;s Trusted Name Change Portal
            </p>

            <h1 className="mt-2.5 font-display text-[clamp(1.75rem,4vw,2.75rem)] font-bold leading-tight tracking-[-0.03em] text-ink">
              Book Your{" "}
              <span className="relative inline-block text-maroon">
                Name Change
                <svg
                  aria-hidden
                  viewBox="0 0 200 10"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1.5 left-0 h-2 w-full text-maroon/60"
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
              Choose your city. Select a newspaper. Make payment online.
            </p>

            <div className="mt-4 flex flex-wrap items-start justify-center gap-x-3 gap-y-3 sm:gap-x-4">
              {HERO_HIGHLIGHTS.map((highlight, index) => {
                const Icon = highlight.icon;
                return (
                  <div key={highlight.title} className="flex items-start gap-3 sm:gap-4">
                    {index > 0 ? (
                      <span
                        aria-hidden
                        className="mt-1 hidden h-8 w-px shrink-0 bg-line sm:block"
                      />
                    ) : null}
                    <span className="inline-flex items-start gap-1.5 text-left">
                      <Icon className="mt-0.5 h-3 w-3 shrink-0 text-maroon" aria-hidden />
                      <span>
                        <span className="block text-[10px] font-bold leading-tight text-ink sm:text-[11px]">
                          {highlight.title}
                        </span>
                        <span className="mt-0.5 block text-[9px] leading-tight text-charcoal sm:text-[10px]">
                          {highlight.subtitle}
                        </span>
                      </span>
                    </span>
                  </div>
                );
              })}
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
                    placeholder="Search your city, state, or newspaper..."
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

          {/* Right illustration: trust stats card */}
          <div className="hidden w-full max-w-[215px] justify-self-end xl:block">
            <div className="rounded-2xl border border-line bg-white p-2.5 shadow-[0_18px_40px_rgba(26,26,26,0.1)]">
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-[linear-gradient(120deg,#fff8e3,#fffdf5)] px-3 py-2.5">
                <FaStar className="h-8 w-8 shrink-0 text-amber-400" aria-hidden />
                <div>
                  <p className="font-display text-2xl font-bold leading-none text-ink">4.9/5</p>
                  <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.14em] text-charcoal">
                    Rated
                  </p>
                </div>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-line px-2.5 py-2">
                  <p className="font-display text-base font-bold leading-none text-ink">
                    50,000+
                  </p>
                  <p className="mt-1 text-[8px] font-medium leading-tight text-charcoal">
                    Ad Bookings
                  </p>
                </div>
                <div className="rounded-xl border border-line px-2.5 py-2">
                  <p className="font-display text-base font-bold leading-none text-ink">24/7</p>
                  <p className="mt-1 text-[8px] font-medium leading-tight text-charcoal">
                    Priority Support
                  </p>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-2 rounded-xl border border-line px-2.5 py-2.5">
                <FaNewspaper className="h-3.5 w-3.5 shrink-0 text-maroon" aria-hidden />
                <p className="text-[9px] font-semibold leading-tight text-ink">
                  Direct Newspaper Network
                </p>
              </div>
            </div>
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
