"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaArrowRight, FaCheckCircle, FaRegNewspaper, FaWhatsapp } from "react-icons/fa";
import { getCategoryHref } from "@/lib/category-routes";
import { slugifyCity } from "@/lib/data";
import { SITE } from "@/lib/site";

type Option = { slug: string; name: string };

export function HomeHero({
  categories,
  cities,
}: {
  categories: Option[];
  cities: string[];
}) {
  const router = useRouter();
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!category) {
      document.getElementById("category-select")?.focus();
      return;
    }
    const params = new URLSearchParams();
    if (city) params.set("city", slugifyCity(city));
    const query = params.toString();
    const href = getCategoryHref(category);
    if (category === "change-of-name" && city) {
      router.push(`/name-change/${slugifyCity(city)}`);
      return;
    }
    const separator = href.includes("?") ? "&" : "?";
    router.push(`${href}${query ? `${separator}${query}` : ""}`);
  }

  return (
    <section className="relative isolate overflow-hidden border-b border-line bg-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(200,16,46,0.1),transparent_44%),radial-gradient(circle_at_8%_92%,rgba(200,16,46,0.05),transparent_38%)]"
        aria-hidden
      />

      <div className="relative mx-auto max-w-5xl px-4 pb-14 pt-12 text-center sm:px-6 sm:pb-18 sm:pt-16 lg:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full bg-maroon/[0.07] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-maroon sm:text-xs">
          <FaRegNewspaper className="h-3.5 w-3.5" aria-hidden />
          Newspaper advertising across India
        </p>

        <h1 className="mx-auto mt-6 max-w-5xl font-display text-[2.45rem] leading-[1.02] tracking-[-0.045em] text-ink sm:text-[3.4rem] lg:text-[3.9rem]">
          Your Advertisement.
          <br className="hidden sm:block" /> Your Newspaper.{" "}
          <span className="text-maroon">Your Choice.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-3xl font-display text-lg font-medium leading-snug text-slate-deep sm:text-2xl">
          Book Newspaper Advertisements Online Across India
        </p>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-charcoal sm:text-lg">
          Publish your Name Change, Lost &amp; Found, Public Notice, Recruitment,
          Matrimonial and Remembrance/Obituary advertisements in leading newspapers
          across India.
        </p>

        <form
          onSubmit={submit}
          className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-stretch"
          aria-label="Start a newspaper ad booking"
        >
          <label className="sr-only" htmlFor="category-select">
            Select ad category
          </label>
          <select
            id="category-select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-[54px] w-full appearance-none rounded-xl border border-line bg-white px-4 text-sm font-medium text-ink shadow-sm outline-none transition focus:border-maroon/50 focus:ring-2 focus:ring-maroon/15"
          >
            <option value="">Select category</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="city-select">
            Select city
          </label>
          <select
            id="city-select"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="h-[54px] w-full appearance-none rounded-xl border border-line bg-white px-4 text-sm font-medium text-ink shadow-sm outline-none transition focus:border-maroon/50 focus:ring-2 focus:ring-maroon/15"
          >
            <option value="">Select city</option>
            {cities.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="inline-flex h-[54px] items-center justify-center gap-2 rounded-xl bg-maroon px-7 text-sm font-bold text-white shadow-[0_10px_24px_rgba(200,16,46,0.28)] transition hover:-translate-y-0.5 hover:bg-maroon-deep"
          >
            GO <FaArrowRight className="h-3.5 w-3.5" aria-hidden />
          </button>
        </form>

        <p className="mt-3 text-xs text-slate">
          Select your category and city to begin. No payment until you approve the proof.
        </p>

        <ul className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
          {[
            "Easy Online Booking",
            "Multiple Newspaper Options",
            "Customer Assistance",
          ].map((item) => (
            <li key={item} className="inline-flex items-center gap-2 text-charcoal">
              <FaCheckCircle className="h-4 w-4 shrink-0 text-maroon" aria-hidden />
              <span className="font-medium">{item}</span>
            </li>
          ))}
        </ul>

        <div className="mx-auto mt-7 flex max-w-3xl flex-wrap items-center justify-center gap-3">
          <a
            href={`tel:${SITE.phone.replace(/\s/g, "")}`}
            className="inline-flex items-center gap-2 rounded-xl border border-maroon/30 px-4 py-2.5 text-sm font-semibold text-maroon transition hover:bg-maroon hover:text-white"
          >
            Call {SITE.phone}
          </a>
          <a
            href={`https://wa.me/${SITE.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#0b6b37]/25 px-4 py-2.5 text-sm font-semibold text-[#0b6b37] transition hover:border-[#0b6b37]/50"
          >
            <FaWhatsapp className="h-4 w-4" aria-hidden /> WhatsApp the desk
          </a>
        </div>

        <p className="mt-4 text-xs text-slate">Desk open 9 AM – 9 PM, all days.</p>
      </div>
    </section>
  );
}
