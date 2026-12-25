"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaArrowRight, FaMapMarkerAlt } from "react-icons/fa";
import { RatePanel, type RateOption } from "@/components/name-change/RatePanel";
import { cityDisplayName } from "@/lib/city-images";
import { slugifyCity } from "@/lib/data";

function cityLabel(city: string) {
  if (city === "Bangalore") return "Bengaluru";
  return cityDisplayName(city);
}

export function HomeRatePanel({
  packagesByCity,
}: {
  packagesByCity: Record<string, RateOption[]>;
}) {
  const router = useRouter();
  const cities = Object.keys(packagesByCity);
  const initialCity = cities.includes("Delhi") ? "Delhi" : (cities[0] ?? "");
  const [city, setCity] = useState(initialCity);
  const [selected, setSelected] = useState(
    packagesByCity[initialCity]?.[0]?.id ?? "",
  );
  const options = packagesByCity[city] ?? [];

  function changeCity(nextCity: string) {
    setCity(nextCity);
    setSelected(packagesByCity[nextCity]?.[0]?.id ?? "");
  }

  function proceed(optionId: string) {
    const option = options.find((item) => item.id === optionId);
    if (!option) return;
    const query = new URLSearchParams({ papers: option.slugs.join(",") });
    router.push(`/change-name/${slugifyCity(city)}/compose?${query.toString()}`);
  }

  if (cities.length === 0) return null;

  return (
    <div>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="inline-flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-charcoal">
          <FaMapMarkerAlt className="h-3.5 w-3.5 text-maroon" aria-hidden />
          Select your city
          <select
            value={city}
            onChange={(event) => changeCity(event.target.value)}
            className="h-10 rounded-xl border border-line bg-white px-3 text-sm font-semibold normal-case tracking-normal text-ink outline-none transition focus:border-maroon/50 focus:ring-2 focus:ring-maroon/15"
          >
            {cities.map((item) => (
              <option key={item} value={item}>
                {cityLabel(item)}
              </option>
            ))}
          </select>
        </label>

        <Link
          href={`/change-name/${slugifyCity(city)}`}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-maroon hover:underline"
        >
          View all {cityLabel(city)} packages{" "}
          <FaArrowRight className="h-3 w-3" aria-hidden />
        </Link>
      </div>

      <RatePanel
        options={options}
        selectedId={selected}
        onSelect={setSelected}
        onProceed={proceed}
      />
    </div>
  );
}
