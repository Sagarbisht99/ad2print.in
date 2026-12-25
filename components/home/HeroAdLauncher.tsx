"use client";

import Link from "next/link";
import { useState } from "react";
import {
  FaArrowRight,
  FaCheckCircle,
  FaChevronDown,
  FaMapMarkerAlt,
} from "react-icons/fa";

export type HeroLauncherCity = {
  name: string;
  slug: string;
};

const fieldClass =
  "h-11 w-full cursor-pointer appearance-none rounded-lg border border-white/20 bg-white pl-10 pr-8 text-sm font-medium text-ink outline-none transition focus:border-maroon/50 focus:ring-2 focus:ring-maroon/30";

export function HeroAdLauncher({ cities }: { cities: HeroLauncherCity[] }) {
  const [citySlug, setCitySlug] = useState("");

  const city = cities.find((item) => item.slug === citySlug);

  if (cities.length === 0) return null;

  return (
    <div className="relative z-10 rounded-2xl border border-white/10 bg-[linear-gradient(135deg,#1a1a1a_0%,#2b2e33_100%)] p-4 shadow-[0_24px_60px_rgba(26,26,26,0.28)] sm:p-5">
      <div className="flex items-center gap-2.5">
        <FaMapMarkerAlt className="h-4 w-4 text-maroon-soft sm:h-5 sm:w-5" aria-hidden />
        <h2 className="font-display text-lg text-white sm:text-xl">
          Book Your Name Change Advertisement
        </h2>
      </div>
      <p className="mt-1 text-xs text-white/80 sm:text-sm">
        Select your city to explore newspaper packages.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <div className="relative">
            <FaMapMarkerAlt
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-maroon/70"
              aria-hidden
            />
            <select
              value={citySlug}
              onChange={(event) => setCitySlug(event.target.value)}
              className={fieldClass}
            >
              <option value="" disabled>
                Select Your City
              </option>
              {cities.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
            <FaChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate"
              aria-hidden
            />
          </div>
        </div>

        <Link
          href={city ? `/name-change/${city.slug}/packages` : "/name-change"}
          className="flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-maroon px-6 text-sm font-bold text-white shadow-[0_8px_20px_rgba(200,16,46,0.35)] transition hover:bg-maroon-deep sm:w-auto"
        >
          Explore Packages <FaArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-3 text-[10px] font-medium text-white/90 sm:text-xs">
        {[
          "Simple Booking",
          "Transparent Pricing",
          "Pan India Newspaper Coverage",
        ].map((item, idx, arr) => (
          <div key={item} className="flex items-center gap-1.5">
            <FaCheckCircle className="h-3.5 w-3.5 text-[#4ade80]" aria-hidden />
            <span>{item}</span>
            {idx < arr.length - 1 && <span className="ml-2 hidden text-white/30 sm:inline">|</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
