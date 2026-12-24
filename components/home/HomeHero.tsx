import { CitySearchHero } from "@/components/CitySearchHero";
import { getCities } from "@/lib/data";

export function HomeHero() {
  return <CitySearchHero cities={getCities()} basePath="/newspaper-classified" id="home-cities" />;
}
