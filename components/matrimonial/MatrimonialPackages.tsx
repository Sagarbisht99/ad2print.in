"use client";

import { useMemo, useState } from "react";
import { FaArrowRight, FaCheck, FaEnvelope, FaMapMarkerAlt, FaSearch, FaStar } from "react-icons/fa";
import { BookEnquiryButton } from "@/components/BookEnquiryButton";
import { NewspaperLogo } from "@/components/NewspaperWall";
import type {
  MatrimonialGroup,
  MatrimonialGroupId,
  MatrimonialPackage,
} from "@/lib/matrimonial";

type GroupFilter = "all" | MatrimonialGroupId;
type SortId = "curated" | "price-asc" | "price-desc";

const GROUP_TABS: { id: GroupFilter; label: string }[] = [
  { id: "all", label: "All packages" },
  { id: "times", label: "Times of India" },
  { id: "hindustan", label: "Hindustan Times" },
];

const SORT_OPTIONS: { id: SortId; label: string }[] = [
  { id: "curated", label: "Recommended first" },
  { id: "price-asc", label: "Price — low to high" },
  { id: "price-desc", label: "Price — high to low" },
];

function inr(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function matchesQuery(pkg: MatrimonialPackage, query: string) {
  if (!query) return true;
  return [
    pkg.name,
    pkg.label,
    pkg.cities,
    pkg.unit,
    ...pkg.papers.map((paper) => `${paper.name} ${paper.language}`),
  ]
    .join(" ")
    .toLowerCase()
    .includes(query);
}

export function MatrimonialPackages({ groups }: { groups: MatrimonialGroup[] }) {
  const [filter, setFilter] = useState<GroupFilter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortId>("curated");

  const total = useMemo(
    () => groups.reduce((sum, group) => sum + group.packages.length, 0),
    [groups],
  );

  const counts = useMemo(() => {
    const map: Record<GroupFilter, number> = {
      all: total,
      times: 0,
      hindustan: 0,
    };
    for (const group of groups) map[group.id] = group.packages.length;
    return map;
  }, [groups, total]);

  const visibleGroups = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return groups
      .filter((group) => filter === "all" || group.id === filter)
      .map((group) => {
        let packages = group.packages.filter((pkg) => matchesQuery(pkg, needle));

        if (sort === "price-asc") {
          packages = [...packages].sort((a, b) => (a.rate ?? 0) - (b.rate ?? 0));
        } else if (sort === "price-desc") {
          packages = [...packages].sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0));
        }

        return { ...group, packages };
      })
      .filter((group) => group.packages.length > 0);
  }, [filter, groups, query, sort]);

  const visibleCount = visibleGroups.reduce((sum, group) => sum + group.packages.length, 0);
  const isFiltered = filter !== "all" || query.trim().length > 0;

  function resetFilters() {
    setFilter("all");
    setQuery("");
    setSort("curated");
  }

  return (
    <div>
      <div className="rounded-2xl border border-line bg-white p-3 shadow-[0_8px_24px_rgba(26,26,26,0.04)] sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter packages by newspaper group"
            className="no-scrollbar flex gap-2 overflow-x-auto"
          >
            {GROUP_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-maroon bg-maroon text-white shadow-[0_6px_16px_rgba(200,16,46,0.24)]"
                      : "border-line bg-paper text-charcoal hover:border-maroon/40 hover:text-maroon"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 text-[10px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-white text-slate"
                    }`}
                  >
                    {counts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="relative block">
              <span className="sr-only">Search packages by paper, package or city</span>
              <FaSearch
                className="pointer-events-none absolute left-3 top-1/2 h-3 w-3 -translate-y-1/2 text-slate"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search paper, package or city"
                className="h-10 w-full rounded-xl border border-line bg-paper pl-8 pr-3 text-xs font-medium text-ink outline-none transition placeholder:text-slate focus:border-maroon/50 focus:bg-white focus:ring-2 focus:ring-maroon/10 sm:w-64"
              />
            </label>

            <label>
              <span className="sr-only">Sort packages</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortId)}
                className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-xs font-medium text-ink outline-none transition focus:border-maroon/50 focus:bg-white focus:ring-2 focus:ring-maroon/10 sm:w-44"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate">
            Showing {visibleCount} of {total} packages
          </p>
          {isFiltered ? (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] font-semibold text-maroon underline decoration-maroon/30 underline-offset-2 transition hover:decoration-maroon"
            >
              Clear filters
            </button>
          ) : (
            <p className="text-[10px] font-medium text-slate">
              Rates per package · up to 5 lines · GST extra
            </p>
          )}
        </div>
      </div>

      {visibleGroups.length > 0 ? (
        <div className="mt-7 space-y-9">
          {visibleGroups.map((group) => (
            <section key={group.id} aria-labelledby={`matrimonial-group-${group.id}`}>
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
                <div>
                  <h3
                    id={`matrimonial-group-${group.id}`}
                    className="font-display text-xl text-ink sm:text-2xl"
                  >
                    {group.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-charcoal">
                    {group.id === "times"
                      ? "Times of India, Navbharat Times, Economic Times and Ei Samay combinations."
                      : "Hindustan Times and Hindustan (Hindi) combinations for the Hindi belt."}
                  </p>
                </div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate">
                  {group.packages.length} package{group.packages.length === 1 ? "" : "s"}
                </p>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {group.packages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-7 rounded-2xl border border-dashed border-line bg-paper px-6 py-12 text-center">
          <p className="font-display text-lg text-ink">No package matches that search.</p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-charcoal">
            Try a shorter spelling, a paper name such as “Times of India”, or a city such as
            “Delhi”. The desk can also build a custom combination for you.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-maroon px-4 py-2.5 text-xs font-bold text-white transition hover:bg-maroon-deep"
          >
            Show all packages <FaArrowRight className="h-3 w-3" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}

function PackageCard({ pkg }: { pkg: MatrimonialPackage }) {
  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_1px_2px_rgba(26,26,26,0.04)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(26,26,26,0.12)] ${
        pkg.bestSeller
          ? "border-[#d9a441] ring-1 ring-[#d9a441]/45"
          : "border-line hover:border-maroon/30"
      }`}
    >
      {pkg.bestSeller ? (
        <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-[#f7e6c2] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#7a4c0b] shadow-sm">
          <FaStar className="h-2.5 w-2.5" aria-hidden /> Best seller
        </span>
      ) : null}

      <div className="relative bg-[linear-gradient(180deg,#fbf8f3_0%,#ffffff_100%)] px-4 pb-4 pt-5">
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate">
          {pkg.group === "times" ? "Times group" : "Hindustan group"}
        </p>
        <div className="mt-3 flex min-h-10 flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {pkg.papers.map((paper) => (
            <NewspaperLogo
              key={paper.slug}
              paper={paper}
              className="h-9 w-24 object-contain"
            />
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col border-t border-line px-4 pb-4 pt-4">
        <div className="flex items-start justify-between gap-2 pr-1">
          <h4 className="font-display text-lg leading-tight text-ink">{pkg.name}</h4>
          {pkg.tag ? (
            <span className="mt-0.5 shrink-0 rounded-full border border-line bg-paper px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-charcoal">
              {pkg.tag}
            </span>
          ) : null}
        </div>

        <p className="mt-1 text-[12px] font-medium leading-snug text-charcoal">{pkg.label}</p>

        <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug text-slate">
          <FaMapMarkerAlt className="mt-0.5 h-3 w-3 shrink-0 text-maroon/70" aria-hidden />
          <span className="line-clamp-2">{pkg.cities}</span>
        </p>

        <ul className="mt-3 flex flex-wrap gap-1.5">
          {["Up to 5 lines", pkg.unit, "GST extra"].map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-1 rounded-full bg-paper-2/70 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-charcoal"
            >
              <FaCheck className="h-2 w-2 text-maroon/70" aria-hidden />
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-2 rounded-xl border border-line bg-paper px-3 py-2.5">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate">
                Package rate
              </p>
              <p className="mt-0.5 font-display text-2xl leading-none text-maroon">
                {pkg.rate ? inr(pkg.rate) : "On request"}
              </p>
            </div>
            <p className="pb-0.5 text-right text-[9px] font-semibold uppercase leading-tight tracking-[0.06em] text-slate">
              {pkg.unit}
              <br />
              incl.
            </p>
          </div>

          <BookEnquiryButton
            message={`I want to book ${pkg.name} — ${pkg.label}${pkg.rate ? ` (${inr(pkg.rate)})` : ""}. Please share the next steps.`}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-maroon px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-white transition hover:bg-maroon-deep"
            label={`Enquire about ${pkg.name} matrimonial package`}
          >
            Enquiry now <FaEnvelope className="h-3 w-3" aria-hidden />
          </BookEnquiryButton>
        </div>
      </div>
    </article>
  );
}
