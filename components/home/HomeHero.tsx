import Image from "next/image";
import { FaGlobe, FaWhatsapp } from "react-icons/fa";
import { SITE } from "@/lib/site";

const PHONE_DISPLAY = SITE.whatsapp.slice(-10);

export function HomeHero() {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line bg-[#f6ede7]">
        <Image
          src="/ads/hero-banner.webp"
          alt="Woman reading The Times of India newspaper — book your newspaper ad online with Ad2Print"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_35%] sm:object-[center_30%]"
        />
        <div aria-hidden className="absolute inset-0 bg-[#f9f1eb]/70 sm:bg-transparent" />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(249,241,235,0.96)_0%,rgba(249,241,235,0.9)_28%,rgba(249,241,235,0.5)_52%,rgba(249,241,235,0)_74%)]"
        />

        <div className="relative mx-auto flex min-h-[320px] max-w-7xl items-center px-4 py-8 sm:min-h-[440px] sm:px-6 sm:py-10 lg:min-h-[clamp(480px,41vw,620px)] lg:py-12">
          <div className="max-w-2xl">
            <h1 className="font-display text-[clamp(2rem,5.2vw,4.5rem)] font-bold uppercase leading-[0.98] tracking-[-0.025em]">
              <span className="block text-[#b4141f]">Book Your</span>
              <span className="block text-[#2d2d2d]">Newspaper Ad</span>
              <span className="block text-[#b4141f]">Online</span>
            </h1>

            <div className="mt-5 space-y-2.5 sm:mt-7 sm:space-y-3">
              <a
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Call or WhatsApp ${PHONE_DISPLAY}`}
                className="flex w-fit items-center gap-2.5 transition hover:opacity-85 sm:gap-3"
              >
                <FaWhatsapp
                  className="h-7 w-7 shrink-0 text-[#25d366] sm:h-8 sm:w-8 lg:h-9 lg:w-9"
                  aria-hidden
                />
                <span className="text-[clamp(1.05rem,2.1vw,1.85rem)] font-bold leading-tight text-[#2d2d2d]">
                  Call/WhatsApp : {PHONE_DISPLAY}
                </span>
              </a>

              <a
                href="https://www.ad2print.in"
                className="flex w-fit items-center gap-2.5 transition hover:opacity-85 sm:gap-3"
              >
                <FaGlobe
                  className="h-6 w-6 shrink-0 text-[#2d2d2d] sm:h-7 sm:w-7 lg:h-8 lg:w-8"
                  aria-hidden
                />
                <span className="text-[clamp(1.05rem,2.1vw,1.85rem)] font-bold leading-tight text-[#2d2d2d]">
                  Visit: <span className="text-[#b4141f]">www.ad2print.in</span>
                </span>
              </a>
            </div>

            <div className="mt-6 max-w-xl sm:mt-8">
              <h2 className="font-display text-[clamp(1.15rem,2vw,1.85rem)] leading-tight text-ink">
                Advertise in Newspapers Across India with Ad2Print
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal sm:text-base">
                Ad2Print makes newspaper advertising simple, convenient and accessible. Book your
                advertisements in leading English, Hindi and regional newspapers across India.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
