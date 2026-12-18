import Image from "next/image";
import { FaCheckCircle, FaRegNewspaper, FaWhatsapp } from "react-icons/fa";
import {
  HeroAdLauncher,
  type HeroLauncherCity,
} from "@/components/home/HeroAdLauncher";
import {
  getNameChangeCities,
  getNameChangePackages,
  getNewspapersByCity,
  slugifyCity,
} from "@/lib/data";
import { SITE } from "@/lib/site";

function buildLauncherCities(): HeroLauncherCity[] {
  return getNameChangeCities()
    .map((city) => {
      const packages = getNameChangePackages(city);
      const options = packages.length
        ? packages.map((pkg) => ({
            id: pkg.id,
            label: `${pkg.label}${pkg.rate ? ` · ₹${pkg.rate.toLocaleString("en-IN")}` : ""}`,
            slugs: pkg.slugs,
            rate: pkg.rate,
          }))
        : getNewspapersByCity(city)
            .slice(0, 10)
            .map((paper) => ({
              id: paper.slug,
              label: `${paper.name} (${paper.language})`,
              slugs: [paper.slug],
            }));
      return { name: city, slug: slugifyCity(city), options };
    })
    .filter((city) => city.options.length > 0);
}

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-line bg-white">
      {/* Newspaper collage backdrop — visible behind the hero, with a stronger
          white wash on the left so the copy stays readable without a card. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <Image
          src="/ads/newspapers-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-65"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.42)_45%,rgba(255,255,255,0.78)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.82)_0%,rgba(255,255,255,0.45)_48%,rgba(255,255,255,0.28)_100%)]" />
      </div>

      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(200,16,46,0.08),transparent_44%),radial-gradient(circle_at_8%_92%,rgba(200,16,46,0.04),transparent_38%)]"
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-16">
        <div className="max-w-2xl py-2">
          <p className="inline-flex items-center gap-2 rounded-full bg-maroon/[0.07] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-maroon sm:text-xs">
            <FaRegNewspaper className="h-3.5 w-3.5" aria-hidden />
            Newspaper advertising across India
          </p>

          <h1 className="mt-6 font-display text-[clamp(2.05rem,10vw,2.55rem)] leading-[1.02] tracking-[-0.05em] text-ink sm:text-[3.15rem] lg:text-[3.35rem] xl:text-[3.6rem]">
            Your Ad, Just a
            <br />
            <span className="relative inline-block text-maroon">
              Few Clicks
              <svg
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                aria-hidden
                className="absolute inset-x-0 -bottom-1.5 h-2.5 w-full sm:-bottom-2 sm:h-3"
              >
                <path
                  d="M2 8C70 3 160 6 298 4"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </span>{" "}
            Away.
          </h1>

          <p className="mt-5 max-w-xl font-display text-lg font-medium leading-snug text-slate-deep sm:text-xl">
            Book Newspaper Advertisements Online Across India
          </p>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-charcoal sm:text-base">
            Publish your Name Change, Lost &amp; Found, Public Notice, Recruitment,
            Matrimonial and Remembrance/Obituary advertisements in leading newspapers
            across India.
          </p>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 text-sm">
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

          <div className="mt-7 hidden flex-wrap items-center gap-3 sm:flex">
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 rounded-xl border border-maroon/30 bg-white/80 px-4 py-2.5 text-sm font-semibold text-maroon backdrop-blur-sm transition hover:bg-maroon hover:text-white"
            >
              Call {SITE.phone}
            </a>
            <a
              href={`https://wa.me/${SITE.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#0b6b37]/25 bg-white/80 px-4 py-2.5 text-sm font-semibold text-[#0b6b37] backdrop-blur-sm transition hover:border-[#0b6b37]/50"
            >
              <FaWhatsapp className="h-4 w-4" aria-hidden /> WhatsApp the desk
            </a>
          </div>

          <p className="mt-3 text-xs text-slate">Desk open 10 AM – 7 PM, all days.</p>
        </div>

        <div>
          <HeroAdLauncher cities={buildLauncherCities()} />
        </div>
      </div>
    </section>
  );
}
