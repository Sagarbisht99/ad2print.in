import { CitySearchHero } from "@/components/CitySearchHero";
import { getNameChangeCities } from "@/lib/data";

export function HomeHero() {
  return <CitySearchHero cities={getNameChangeCities()} basePath="/name-change" id="home-cities" linkSuffix="/packages" />;
}
