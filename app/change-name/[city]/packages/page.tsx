import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingSteps } from "@/components/name-change/BookingSteps";
import { NewspaperPicker } from "@/components/name-change/NewspaperPicker";
import {
  getNameChangeCities,
  getNameChangeCityFromSlug,
  getNewspapersByCity,
  slugifyCity,
} from "@/lib/data";
import { cityDisplayName } from "@/lib/city-images";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ city: string }> };

export async function generateStaticParams() {
  return getNameChangeCities().map((city) => ({ city: slugifyCity(city) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: slug } = await params;
  const city = getNameChangeCityFromSlug(slug);
  if (!city) return { title: "Choose newspaper package" };
  return pageMeta({
    title: `Name Change Packages in ${city}`,
    description: `Choose a newspaper package for a change of name notice in ${city}, then compose your ad and pay online.`,
    path: `/change-name/${slug}/packages`,
    noIndex: true,
  });
}

export default async function NameChangePackagesPage({ params }: Props) {
  const { city: slug } = await params;
  const city = getNameChangeCityFromSlug(slug);
  if (!city) notFound();

  const papers = getNewspapersByCity(city);
  const displayCity = cityDisplayName(city);

  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <BookingSteps current={2} citySlug={slug} city={city} />
          <div className="flex items-center gap-4">
            <Link
              href={`/change-name/${slug}`}
              className="text-xs font-semibold text-maroon hover:underline sm:text-sm"
            >
              About {city} editions
            </Link>
            <p className="text-sm text-charcoal">
              Help{" "}
              <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="font-semibold text-maroon">
                {SITE.phone}
              </a>{" "}
              / WhatsApp
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <nav aria-label="Breadcrumb" className="text-xs text-charcoal sm:text-sm">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-maroon">
                Home
              </Link>
            </li>
            <li aria-hidden className="text-line">
              /
            </li>
            <li>
              <Link href="/change-name" className="hover:text-maroon">
                Name change
              </Link>
            </li>
            <li aria-hidden className="text-line">
              /
            </li>
            <li>
              <Link href={`/change-name/${slug}`} className="hover:text-maroon">
                {displayCity}
              </Link>
            </li>
            <li aria-hidden className="text-line">
              /
            </li>
            <li className="font-medium text-ink">
              <span aria-current="page">Packages</span>
            </li>
          </ol>
        </nav>

        <h1 className="mt-5 font-display text-2xl text-ink sm:text-3xl">
          Name Change Packages in {displayCity}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-charcoal sm:text-base">
          Pick a single paper or an English + regional pair, then continue to compose your ad
          and pay online. The desk confirms the wording, rate and publication date before print.
        </p>

        {papers.length === 0 ? (
          <p className="mt-8 text-sm text-charcoal">
            No newspapers listed for {displayCity} yet.{" "}
            <Link href="/contact" className="font-semibold text-maroon hover:underline">
              Contact the desk
            </Link>{" "}
            and we will book the edition you need.
          </p>
        ) : (
          <div className="mt-6">
            <NewspaperPicker city={city} papers={papers} />
          </div>
        )}
      </div>
    </>
  );
}
