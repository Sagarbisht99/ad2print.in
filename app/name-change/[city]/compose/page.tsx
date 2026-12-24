import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { BookingSteps } from "@/components/name-change/BookingSteps";
import { NoticeBuilder } from "@/components/name-change/NoticeBuilder";
import {
  getNameChangeCities,
  getNameChangeCityFromSlug,
  getNameChangeSelection,
  slugifyCity,
} from "@/lib/data";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";

const PACKAGE_SHORT_NAMES: Record<string, string> = {
  "hindustan-times": "HT",
  hindustan: "Hindustan",
  "times-of-india": "TOI",
  "economic-times": "ET",
  "indian-express": "Indian Express",
  jansatta: "Jansatta",
  savera: "Savera",
};

function shortPackageLabel(papers: Array<{ slug: string; abbr?: string; name: string }>) {
  return papers
    .slice(0, 2)
    .map((paper) => PACKAGE_SHORT_NAMES[paper.slug] ?? paper.abbr ?? paper.name)
    .join(" + ");
}

type Props = {
  params: Promise<{ city: string }>;
  searchParams: Promise<{ papers?: string }>;
};

export async function generateStaticParams() {
  return getNameChangeCities().map((city) => ({ city: slugifyCity(city) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: slug } = await params;
  const city = getNameChangeCityFromSlug(slug);
  if (!city) return { title: "Compose advertisement" };
  return pageMeta({
    title: `Compose Name Change Ad in ${city}`,
    description: `Fill your change of name details for ${city} newspapers. Live English or Hindi preview, then send the draft to AD2PRINT.`,
    path: `/name-change/${slug}/compose`,
    noIndex: true,
  });
}

export default async function NameChangeComposePage({ params, searchParams }: Props) {
  const { city: slug } = await params;
  const city = getNameChangeCityFromSlug(slug);
  if (!city) notFound();

  const query = await searchParams;
  const slugs = (query.papers ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const selection = getNameChangeSelection(slugs, city);

  if (!selection) {
    redirect(`/name-change/${slug}`);
  }

  const cities = getNameChangeCities();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Name change newspaper ad", path: "/#name-change" },
          { name: city, path: `/name-change/${slug}` },
          { name: "Compose advertisement", path: `/name-change/${slug}/compose` },
        ])}
      />

      <div className="border-b border-line bg-white">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 sm:py-5">
          <BookingSteps
            current={3}
            citySlug={slug}
            city={city}
            packageLabel={shortPackageLabel(selection.papers)}
          />
        </div>
      </div>

      <nav aria-label="Breadcrumb" className="bg-paper/60">
        <ol className="mx-auto flex max-w-4xl flex-wrap items-center gap-1.5 px-4 py-3 text-xs text-charcoal sm:px-6 sm:text-sm">
          <li>
            <Link href="/#home-cities" className="hover:text-maroon">
              Name Change
            </Link>
          </li>
          <li aria-hidden className="text-charcoal/40">
            ›
          </li>
          <li>
            <Link href={`/name-change/${slug}`} className="hover:text-maroon">
              {city} Edition
            </Link>
          </li>
          <li aria-hidden className="text-charcoal/40">
            ›
          </li>
          <li className="font-medium text-maroon">
            <span aria-current="page">Compose Ad</span>
          </li>
        </ol>
      </nav>

      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        <NoticeBuilder
          cities={cities}
          booking={{
            city,
            papers: selection.papers,
            label: selection.label,
            unit: selection.unit,
            rate: selection.rate,
            mrp: selection.mrp,
            baseLines: selection.baseLines,
            extraLineRate: selection.extraLineRate,
          }}
        />
      </div>
    </>
  );
}
