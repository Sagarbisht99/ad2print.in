"use client";

import { CitySearchHero } from "@/components/CitySearchHero";

export function NameChangeCityPicker({ cities }: { cities: string[] }) {
  return <CitySearchHero cities={cities} basePath="/change-name" linkSuffix="/packages" />;
}
