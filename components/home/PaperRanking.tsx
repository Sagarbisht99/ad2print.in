"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { useCategoryEnquiry } from "@/components/CategoryEnquiry";
import type { RankingCatalog, RankingCategory, RankingOffer } from "@/lib/paper-ranking";

function inr(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function OfferCard({
  offer,
  index,
  onEnquire,
}: {
  offer: RankingOffer;
  index: number;
  onEnquire: (message: string) => void;
}) {
  const message = offer.message;
  const ctaClass =
    "mt-3 flex w-full items-center justify-between gap-2 border border-maroon/25 bg-maroon/[0.04] px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-maroon transition hover:bg-maroon hover:text-white";

  return (
    <article className="flex h-full flex-col border border-ink/15 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-[11px] tabular-nums text-ink/30">
          {String(index + 1).padStart(2, "0")}
        </span>
        {index === 0 ? (
          <span className="bg-maroon px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-white">
            Lowest rate
          </span>
        ) : (
          <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-ink/30">
            Desk package
          </span>
        )}
      </div>

      <h3 className="mt-3 font-display text-base leading-snug tracking-[-0.02em] text-ink sm:text-lg">
        {offer.name}
      </h3>
      <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/45">
        {offer.detail}
      </p>

      <div className="mt-auto pt-4">
        <div className="flex items-end justify-between gap-2 border-t border-dotted border-ink/25 pt-3">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-ink/40">
              Desk rate
            </p>
            <p className="mt-0.5 font-display text-2xl leading-none tabular-nums text-ink">
              {inr(offer.price)}
            </p>
          </div>
          <span className="pb-0.5 text-[9px] text-ink/40">+ GST</span>
        </div>

        {message ? (
          <button
            type="button"
            onClick={() => onEnquire(message)}
            aria-haspopup="dialog"
            className={ctaClass}
          >
            Book this ad <FaArrowRight className="h-3 w-3" aria-hidden />
          </button>
        ) : (
          <Link href={offer.href} className={ctaClass}>
            Book this ad <FaArrowRight className="h-3 w-3" aria-hidden />
          </Link>
        )}
      </div>
    </article>
  );
}

export function PaperRanking({ catalog }: { catalog: RankingCatalog }) {
  const [categoryId, setCategoryId] = useState(catalog[0]?.id ?? "change-of-name");
  const [citySlug, setCitySlug] = useState(catalog[0]?.cities[0]?.slug ?? "");
  const [edges, setEdges] = useState({ start: true, end: true });
  const trackRef = useRef<HTMLUListElement>(null);
  const { openEnquiryWith } = useCategoryEnquiry();

  const category = catalog.find((item) => item.id === categoryId) ?? catalog[0];
  const city = category?.cities.find((item) => item.slug === citySlug) ?? category?.cities[0];
  const offers = city ? (category?.offers[city.slug] ?? []) : [];
  const seeAll = city ? category?.seeAll[city.slug] : undefined;

  const syncEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const start = track.scrollLeft <= 2;
    const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  // A new edition is a new board: rewind the slider and re-check the arrows.
  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
    syncEdges();
    window.addEventListener("resize", syncEdges);
    return () => window.removeEventListener("resize", syncEdges);
  }, [citySlug, categoryId, syncEdges]);

  if (!category || !city) return null;

  function changeCategory(nextId: RankingCategory["id"]) {
    setCategoryId(nextId);
    setCitySlug(catalog.find((item) => item.id === nextId)?.cities[0]?.slug ?? "");
  }

  function slide(direction: 1 | -1) {
    const track = trackRef.current;
    const card = track?.firstElementChild as HTMLElement | null | undefined;
    if (!track || !card) return;
    track.scrollBy({ left: direction * (card.offsetWidth + 12), behavior: "smooth" });
  }

  return (
    <section
      id="rate-desk"
      className="scroll-mt-24 border-y border-ink/15 bg-[#f6f1e6] text-ink"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-kicker">The rate board</p>
            <h2 className="mt-2 font-display text-2xl tracking-[-0.04em] text-ink sm:text-3xl">
              Every Paper. <span className="text-maroon">One Honest Rate.</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-charcoal">
              Select your edition and slide through the packages. GST extra; the desk confirms
              the final rate before the ad goes to print.
            </p>
          </div>
          {seeAll ? (
            <Link
              href={seeAll}
              className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-ink transition hover:text-maroon"
            >
              See every paper in {city.name}
              <span className="flex h-8 w-8 items-center justify-center border border-ink/25 transition group-hover:border-maroon group-hover:bg-maroon group-hover:text-white">
                <FaArrowRight className="h-3 w-3" aria-hidden />
              </span>
            </Link>
          ) : null}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          {catalog.length > 1 ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-ink/40">
                Section
              </span>
              {catalog.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => changeCategory(item.id)}
                  aria-pressed={item.id === category.id}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    item.id === category.id
                      ? "border-maroon bg-maroon text-white"
                      : "border-ink/15 bg-white text-ink/60 hover:border-ink/30 hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}

          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="shrink-0 text-[9px] font-bold uppercase tracking-[0.18em] text-ink/40">
              Edition
            </span>
            <div className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto pb-0.5">
              {category.cities.map((item) => {
                const active = item.slug === city.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setCitySlug(item.slug)}
                    aria-pressed={active}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-maroon bg-maroon text-white"
                        : "border-ink/15 bg-white text-ink/60 hover:border-ink/30 hover:text-ink"
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-7 flex items-center justify-between gap-3">
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-ink/40">
            Packages · {offers.length}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => slide(-1)}
              disabled={edges.start}
              aria-label="Previous package"
              className="flex h-9 w-9 items-center justify-center border border-ink/25 text-ink transition hover:border-ink hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-30"
            >
              <FaArrowLeft className="h-3 w-3" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => slide(1)}
              disabled={edges.end}
              aria-label="Next package"
              className="flex h-9 w-9 items-center justify-center border border-ink/25 text-ink transition hover:border-ink hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-30"
            >
              <FaArrowRight className="h-3 w-3" aria-hidden />
            </button>
          </div>
        </div>

        {offers.length === 0 ? (
          <div className="mt-3 border border-dashed border-ink/30 bg-white/60 px-5 py-8 text-center">
            <p className="font-display text-base text-ink">
              No rate posted for {city.name} yet.
            </p>
            <Link
              href="/contact"
              className="mt-3 inline-flex items-center gap-2 bg-ink px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-maroon"
            >
              Ask the desk <FaArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          </div>
        ) : (
          <ul
            ref={trackRef}
            onScroll={syncEdges}
            className="no-scrollbar mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
          >
            {offers.map((offer, index) => (
              <li
                key={offer.id}
                className="w-[82%] shrink-0 snap-start sm:w-[48%] lg:w-[32%]"
              >
                <OfferCard offer={offer} index={index} onEnquire={openEnquiryWith} />
              </li>
            ))}
          </ul>
        )}

        <p className="mt-4 text-[10px] leading-relaxed text-ink/40 sm:text-[11px]">
          Desk rates for text classifieds · GST extra · final size and publication date
          confirmed before print.
        </p>
      </div>
    </section>
  );
}
