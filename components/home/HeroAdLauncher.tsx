"use client";

import Link from "next/link";
import { useState } from "react";
import {
  FaArrowRight,
  FaChevronDown,
  FaMapMarkerAlt,
  FaRegNewspaper,
} from "react-icons/fa";

export type HeroLauncherCity = {
  name: string;
  slug: string;
};

const fieldClass =
  "h-11 w-full appearance-none rounded-xl border border-line bg-white pl-9 pr-8 text-sm font-medium text-ink outline-none transition focus:border-maroon/50 focus:ring-2 focus:ring-maroon/15";

export function HeroAdLauncher({ cities }: { cities: HeroLauncherCity[] }) {
  const [citySlug, setCitySlug] = useState(cities[0]?.slug ?? "");

  const city = cities.find((item) => item.slug === citySlug) ?? cities[0];

  if (!city) return null;

  return (
    <div className="rounded-3xl border border-line bg-white p-5 shadow-[0_24px_60px_rgba(26,26,26,0.16)] sm:p-7">
      <div className="flex items-center gap-2 text-maroon">
        <FaRegNewspaper className="h-4 w-4" aria-hidden />
        <p className="text-[10px] font-bold uppercase tracking-[0.16em]">Start your ad</p>
      </div>
      <h2 className="mt-2 font-display text-xl text-ink sm:text-2xl">Select your city</h2>
      <p className="mt-1 text-xs leading-relaxed text-charcoal sm:text-sm">
        Pick your city and browse every newspaper edition available there.
      </p>

      <label className="mt-5 block">
        <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-slate">
          City
        </span>
        <span className="relative block">
          <FaMapMarkerAlt
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-maroon/70"
            aria-hidden
          />
          <select
            value={city.slug}
            onChange={(event) => setCitySlug(event.target.value)}
            className={fieldClass}
          >
            {cities.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
          <FaChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 text-slate"
            aria-hidden
          />
        </span>
      </label>

      <Link
        href={`/name-change/${city.slug}`}
        className="mt-5 flex w-full items-center justify-between gap-2 rounded-xl bg-maroon px-4 py-3 text-[11px] font-bold uppercase tracking-[0.08em] text-white transition hover:bg-maroon-deep"
      >
        All {city.name} newspapers <FaArrowRight className="h-3 w-3" aria-hidden />
      </Link>

      <p className="mt-3 text-[10px] leading-relaxed text-slate">
        Drafting and proof included · the desk confirms the final rate before print.
      </p>
    </div>
  );
}
