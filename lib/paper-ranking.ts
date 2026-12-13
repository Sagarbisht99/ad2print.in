import { getNameChangeCities, getNameChangePackages, slugifyCity } from "@/lib/data";

export type RankingOffer = {
  id: string;
  name: string;
  detail: string;
  price: number;
  href: string;
  /** Present for categories that book via the enquiry popup, not payment. */
  message?: string;
};

export type RankingCity = {
  name: string;
  slug: string;
};

export type RankingCategory = {
  id: "change-of-name";
  label: string;
  priceLabel: string;
  cities: RankingCity[];
  offers: Record<string, RankingOffer[]>;
  seeAll: Record<string, string>;
};

export type RankingCatalog = RankingCategory[];

const MAX_OFFERS_PER_CITY = 5;

function languagesFor(papers: { language: string }[]) {
  return [...new Set(papers.map((paper) => paper.language))].join(" + ");
}

function buildNameChange(): RankingCategory {
  const cities: RankingCity[] = [];
  const offers: Record<string, RankingOffer[]> = {};
  const seeAll: Record<string, string> = {};

  for (const city of getNameChangeCities()) {
    const slug = slugifyCity(city);
    const packages = getNameChangePackages(city)
      .filter((pkg) => typeof pkg.rate === "number" && pkg.rate > 0)
      .sort((a, b) => (a.rate ?? 0) - (b.rate ?? 0))
      .slice(0, MAX_OFFERS_PER_CITY);

    if (packages.length === 0) continue;

    cities.push({ name: city, slug });
    seeAll[slug] = `/name-change/${slug}`;
    offers[slug] = packages.map((pkg) => ({
      id: pkg.id,
      name: pkg.papers.map((paper) => paper.name).join(" + "),
      detail: `${languagesFor(pkg.papers)} · ${pkg.unit}${pkg.bestSeller ? " · Best seller" : ""}`,
      price: pkg.rate ?? 0,
      href: `/name-change/${slug}/compose?papers=${pkg.slugs.join(",")}`,
    }));
  }

  return {
    id: "change-of-name",
    label: "Change of name",
    priceLabel: "Text ad, from",
    cities,
    offers,
    seeAll,
  };
}

/**
 * Builds the homepage "rank the right papers" card from our own package data.
 * Nothing here is hard-coded to a third-party rate list.
 */
export function buildRankingCatalog(): RankingCatalog {
  return [buildNameChange()].filter((category) => category.cities.length > 0);
}
