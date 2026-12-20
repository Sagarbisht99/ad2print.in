import Image from "next/image";
import {
  HeroAdLauncher,
  type HeroLauncherCity,
} from "@/components/home/HeroAdLauncher";
import { getNameChangeCities, slugifyCity } from "@/lib/data";

function buildLauncherCities(): HeroLauncherCity[] {
  return getNameChangeCities().map((city) => ({
    name: city,
    slug: slugifyCity(city),
  }));
}

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-line bg-white">
      {/* Hero background image with a stronger white wash on the left so the
          copy stays readable while the newspaper and India Gate remain clear on the right. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <Image
          src="/ads/hero-bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.76)_38%,rgba(255,255,255,0)_62%)]" />
      </div>

      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(200,16,46,0.08),transparent_44%),radial-gradient(circle_at_8%_92%,rgba(200,16,46,0.04),transparent_38%)]"
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-2 lg:items-center lg:gap-12 lg:py-10">
        <div className="flex flex-col gap-5">
          <div className="max-w-2xl">
            <h1 className="font-display text-[clamp(1.85rem,8vw,2.35rem)] leading-[1.04] tracking-[-0.05em] text-ink sm:text-[2.75rem] lg:text-[3rem]">
              Your Trusted Partner for{" "}
              <span className="text-maroon">Newspaper Advertising</span>
            </h1>

            <p className="mt-3 max-w-xl font-display text-base font-medium leading-snug text-slate-deep sm:text-lg">
              Book Newspaper Advertisements Online – Quickly, Easily & Securely.
            </p>

            <p className="mt-2 max-w-xl text-xs leading-relaxed text-charcoal sm:text-sm">
              Publish your Name Change, Public Notice, Matrimonial, Lost &amp; Found
              and Business Advertisements in leading newspapers across India.
            </p>
          </div>

          <div className="relative z-20 w-full max-w-2xl">
            <HeroAdLauncher cities={buildLauncherCities()} />
          </div>
        </div>
      </div>
    </section>
  );
}
