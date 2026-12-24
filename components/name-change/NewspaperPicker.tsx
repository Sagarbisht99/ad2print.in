"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FaCheckCircle, FaTrophy } from "react-icons/fa";
import { NewspaperLogo } from "@/components/NewspaperWall";
import type { Newspaper } from "@/lib/data";
import { getNameChangePackages, slugifyCity } from "@/lib/data";
import { SITE } from "@/lib/site";

type Option = {
  id: string;
  slugs: string[];
  label: string;
  papers: Newspaper[];
  unit: string;
  tag?: string;
  rate?: number;
  mrp?: number;
};

function inr(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function buildFallbackOptions(papers: Newspaper[]): Option[] {
  const english = papers.filter((p) => p.language === "English");
  const regional = papers.filter((p) => p.language !== "English");
  const combos: Option[] = [];
  const firsts = english.length ? english : papers;

  for (let i = 0; i < Math.min(firsts.length, 4); i += 1) {
    const first = firsts[i];
    const second = regional.length
      ? (regional[i] ?? regional[0])
      : papers[i + 1];
    if (!first || !second || second.slug === first.slug) continue;
    const pair = [first, second];
    combos.push({
      id: `combo-${pair.map((p) => p.slug).join("-")}`,
      slugs: pair.map((p) => p.slug),
      label: pair.map((p) => `${p.name} (${p.language})`).join(" + "),
      papers: pair,
      unit: "Both ads",
    });
  }

  const singles: Option[] = papers.map((paper) => ({
    id: paper.slug,
    slugs: [paper.slug],
    label: `${paper.name} (${paper.language})`,
    papers: [paper],
    unit: "Per ad",
    tag: paper.language,
  }));

  const seen = new Set<string>();
  return [...combos, ...singles].filter((option) => {
    if (seen.has(option.id)) return false;
    seen.add(option.id);
    return true;
  });
}

function buildOptions(city: string, papers: Newspaper[]): Option[] {
  const packages = getNameChangePackages(city);
  if (packages.length > 0) return packages;
  return buildFallbackOptions(papers);
}

const PAIR_HINTS: Record<string, string> = {
  Delhi:
    "For passport, Gazette, Aadhaar and PAN, an English + Hindi pair is usually required.",
  Mumbai:
    "For passport, Gazette, Aadhaar and PAN, an English + Marathi or Hindi pair is usually required.",
  Bangalore:
    "For passport, Gazette, Aadhaar and PAN, an English + Kannada pair is usually required.",
  Kolkata:
    "For passport, Gazette, Aadhaar and PAN, an English + Bengali pair is usually required.",
  Chennai:
    "For passport, Gazette, Aadhaar and PAN, an English + Tamil pair is usually required.",
  Chandigarh:
    "For passport, Gazette, Aadhaar and PAN, an English + Hindi or Punjabi pair is usually required.",
  Ahmedabad:
    "All newspapers below are commonly accepted for passport, Gazette, Aadhaar and PAN. For passport, two newspapers are usually required.",
  Nagpur:
    "For passport, Gazette, Aadhaar and PAN, an English + Marathi pair is usually required.",
  Lucknow:
    "For passport, Gazette, Aadhaar and PAN, an English + Hindi pair is usually required.",
  Kochi:
    "For passport, Gazette, Aadhaar and PAN, an English + Malayalam pair is usually required.",
  Hyderabad:
    "For passport, Gazette, Aadhaar and PAN, an English + Telugu pair is usually required.",
  Jaipur:
    "For passport, Gazette, Aadhaar and PAN, an English + Hindi pair is usually required.",
  Gurugram:
    "For passport, Gazette, Aadhaar and PAN, an English + Hindi pair is usually required.",
  Patna:
    "For passport, Gazette, Aadhaar and PAN, an English + Hindi pair is usually required.",
  Agra:
    "For passport, Gazette, Aadhaar and PAN, an English + Hindi pair is usually required.",
  Bareilly:
    "For passport, Gazette, Aadhaar and PAN, an English + Hindi pair is usually required.",
  Dehradun:
    "For passport, Gazette, Aadhaar and PAN, an English + Hindi pair is usually required.",
  Meerut:
    "For passport, Gazette, Aadhaar and PAN, an English + Hindi pair is usually required.",
};

const DEFAULT_PAIR_HINT =
  "All newspapers below are commonly accepted for passport, Gazette, Aadhaar and PAN. For passport, two newspapers (English + regional) are usually required.";

export function NewspaperPicker({
  city,
  papers,
}: {
  city: string;
  papers: Newspaper[];
}) {
  const router = useRouter();
  const options = useMemo(() => buildOptions(city, papers), [city, papers]);
  const [selected, setSelected] = useState<string>(options[0]?.id ?? "");
  const [error, setError] = useState("");
  const [kind, setKind] = useState<"all" | "duo" | "single">("all");
  const pairHint = PAIR_HINTS[city] ?? DEFAULT_PAIR_HINT;
  const topDealId = options[0]?.id;
  const bestValue = options
    .filter((option) => typeof option.rate === "number" && option.rate > 0)
    .sort((a, b) => (a.rate ?? 0) - (b.rate ?? 0))[0];
  const visibleOptions = options.filter((option) =>
    kind === "all" ? true : kind === "duo" ? option.slugs.length > 1 : option.slugs.length === 1,
  );
  const hasSingles = options.some((option) => option.slugs.length === 1);
  const hasDuos = options.some((option) => option.slugs.length > 1);

  function toggle(id: string) {
    setError("");
    setSelected(id);
  }

  function chooseKind(next: "all" | "duo" | "single") {
    setKind(next);
    const matching = options.filter((option) =>
      next === "all"
        ? true
        : next === "duo"
          ? option.slugs.length > 1
          : option.slugs.length === 1,
    );
    if (matching.length > 0 && !matching.some((option) => option.id === selected)) {
      setSelected(matching[0].id);
    }
  }

  function proceed() {
    const option = options.find((item) => item.id === selected);
    if (!option) {
      setError("Select a newspaper to continue.");
      return;
    }
    const citySlug = slugifyCity(city);
    const query = new URLSearchParams({ papers: option.slugs.join(",") });
    router.push(`/name-change/${citySlug}/compose?${query.toString()}`);
  }

  return (
    <div>
      <div className="border border-maroon/25 bg-maroon/8 px-4 py-3 text-sm text-ink">
        {pairHint}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-2xl text-ink sm:text-3xl">
          Choose newspaper(s): {city}
        </h2>
        <p className="text-xs text-charcoal">
          5 lines included · extra lines charged at the package rate · GST & charge at checkout
        </p>
      </div>

      <div className="mt-6 flex justify-center">
        <button type="button" onClick={proceed} className="btn-primary w-full sm:w-auto">
          Proceed to compose ad →
        </button>
      </div>
      {error ? <p className="mt-2 text-center text-sm text-maroon">{error}</p> : null}

      <div className="mt-6 rounded-2xl border border-line bg-paper/70 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-ink px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
              Compare Packages
            </span>
            <div
              role="group"
              aria-label="Filter packages by newspaper count"
              className="inline-flex items-center gap-0.5 rounded-full border border-line bg-white p-0.5"
            >
              {[
                ...(hasDuos || !hasSingles ? [{ id: "all" as const, label: "All" }] : []),
                ...(hasDuos ? [{ id: "duo" as const, label: "Duo" }] : []),
                ...(hasSingles ? [{ id: "single" as const, label: "Single" }] : []),
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={kind === item.id}
                  onClick={() => chooseKind(item.id)}
                  className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] transition ${
                    kind === item.id
                      ? "bg-maroon text-white"
                      : "text-charcoal hover:text-maroon"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {bestValue?.rate ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e7c77a] bg-[#fdf3dd] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#8a5a12]">
              <FaTrophy className="h-3 w-3 text-[#c4881a]" aria-hidden />
              Best Value
              <span className="text-maroon">From {inr(bestValue.rate)}</span>
            </span>
          ) : null}
        </div>

        <div className="mt-5 space-y-4">
          {visibleOptions.length > 0 ? (
            visibleOptions.map((option) => {
              const active = selected === option.id;
              const isTopDeal = topDealId === option.id;

              return (
                <div key={option.id} className="relative">
                  {isTopDeal ? (
                    <span className="absolute -top-2.5 left-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-maroon px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white shadow-[0_6px_14px_rgba(200,16,46,0.25)]">
                      Top Deal
                      <span className="text-white/50">|</span>
                      <span className="normal-case tracking-normal">Popular package</span>
                    </span>
                  ) : null}

                  <div
                    role="radio"
                    aria-checked={active}
                    aria-label={`Select ${option.label}`}
                    tabIndex={0}
                    onClick={() => toggle(option.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        toggle(option.id);
                      }
                    }}
                    className={`${isTopDeal ? "mt-2.5" : "mt-1"} flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-white transition sm:flex-row ${
                      active
                        ? "border-maroon/70 shadow-[0_14px_34px_rgba(200,16,46,0.12)]"
                        : "border-line hover:border-maroon/35 hover:shadow-[0_10px_24px_rgba(26,27,30,0.07)]"
                    }`}
                  >
                    <div className="min-w-0 flex-1 px-4 py-4 sm:px-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-base font-bold leading-snug text-ink sm:text-lg">
                          {option.label}
                        </p>
                        {option.tag ? (
                          <span className="rounded-full border border-maroon/30 bg-maroon/[0.06] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-maroon">
                            {option.tag}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-charcoal">{option.unit}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {option.papers.map((paper, index) => (
                          <span key={paper.slug} className="contents">
                            {index > 0 ? (
                              <span className="text-sm font-bold text-charcoal/70" aria-hidden>
                                +
                              </span>
                            ) : null}
                            <span className="inline-flex h-11 max-w-[9.5rem] items-center justify-center rounded-lg border border-line bg-white px-2.5 shadow-sm sm:h-12 sm:min-w-[8.5rem]">
                              <NewspaperLogo
                                paper={paper}
                                className="h-8 max-w-full object-contain object-center sm:h-9"
                              />
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div
                      className={`flex shrink-0 items-center justify-between gap-4 border-t px-4 py-3.5 sm:w-44 sm:flex-col sm:justify-center sm:border-l sm:border-t-0 sm:px-5 sm:py-5 ${
                        active
                          ? "border-maroon/40 bg-[linear-gradient(150deg,#8a0a1f_0%,#c8102e_100%)] text-white"
                          : "border-line bg-[#f3f5f7] text-ink"
                      }`}
                    >
                      <div className="text-left sm:text-center">
                        {option.rate ? (
                          <p
                            className={`font-display text-2xl font-bold leading-none sm:text-3xl ${
                              active ? "text-white" : "text-maroon"
                            }`}
                          >
                            {inr(option.rate)}
                          </p>
                        ) : (
                          <p
                            className={`text-xs font-semibold ${
                              active ? "text-white" : "text-charcoal"
                            }`}
                          >
                            Rate on request
                          </p>
                        )}
                        {option.mrp && option.mrp > (option.rate ?? 0) ? (
                          <p
                            className={`mt-1 text-[10px] font-semibold line-through ${
                              active ? "text-white/65" : "text-slate"
                            }`}
                          >
                            {inr(option.mrp)}
                          </p>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          if (active) {
                            proceed();
                          } else {
                            toggle(option.id);
                          }
                        }}
                        className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-[11px] font-bold transition sm:w-full ${
                          active
                            ? "bg-white text-maroon shadow-[0_6px_16px_rgba(26,26,26,0.18)] hover:bg-paper"
                            : "bg-maroon text-white shadow-[0_6px_16px_rgba(200,16,46,0.24)] hover:bg-maroon-deep"
                        }`}
                      >
                        {active ? "Choose Package" : "Select"}
                        {active ? (
                          <FaCheckCircle className="h-3.5 w-3.5" aria-hidden />
                        ) : null}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="rounded-xl border border-dashed border-line bg-white px-4 py-8 text-center text-sm text-charcoal">
              No packages match this filter.
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <button type="button" onClick={proceed} className="btn-primary w-full sm:w-auto">
          Proceed to compose ad →
        </button>
      </div>
      <p className="mt-4 text-center text-sm text-charcoal">
        Urgent booking? Call{" "}
        <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="font-semibold text-maroon">
          {SITE.phone}
        </a>
      </p>

      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="border border-line bg-white px-4 py-4 rounded-xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-maroon">Passport & Gazette</p>
          <p className="mt-2 text-sm leading-relaxed text-charcoal">
            Most offices ask for one English paper and one Hindi paper. Pick the pair that
            matches the language requirement of your office in {city}.
          </p>
        </div>
        <div className="border border-line bg-white px-4 py-4 rounded-xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-maroon">Amount</p>
          <p className="mt-2 text-sm leading-relaxed text-charcoal">
            Rates shown are the package rate for the first 5 lines. Every extra line — even a
            single word — is charged at that package&apos;s extra-line rate. GST and a convenience
            charge are added at checkout. The desk confirms the final wording and publication
            date on WhatsApp before publishing.
          </p>
        </div>
        <div className="border border-line bg-white px-4 py-4 sm:col-span-2 lg:col-span-1 rounded-xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-maroon">Next step</p>
          <p className="mt-2 text-sm leading-relaxed text-charcoal">
            Select a paper, then compose the notice: old name, new name, address and release date.
            We draft the classified in English or Hindi.
          </p>
        </div>
      </div>
    </div>
  );
}
