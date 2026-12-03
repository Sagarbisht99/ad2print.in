import type { Metadata } from "next";
import Link from "next/link";
import {
  FaArrowRight,
  FaCheckCircle,
  FaClock,
  FaEnvelope,
  FaHome,
  FaNewspaper,
  FaPhoneAlt,
  FaWhatsapp,
} from "react-icons/fa";
import { JsonLd } from "@/components/JsonLd";
import { formatInr } from "@/lib/pricing";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Thank you — name-change ad booking confirmed",
  description:
    "Your name-change ad booking and payment are confirmed. View your reference, booking details and what happens next.",
  path: "/name-change/thank-you",
  noIndex: true,
});

type Props = {
  searchParams: Promise<{
    ref?: string;
    city?: string;
    papers?: string;
    date?: string;
    amount?: string;
    mail?: string;
  }>;
};

function clean(value: string | undefined, max = 120) {
  return value?.trim().slice(0, max) ?? "";
}

function displayDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

const NEXT_STEPS = [
  {
    icon: FaCheckCircle,
    title: "Booking received",
    text: "Your payment is verified and your draft is saved with our desk.",
  },
  {
    icon: FaWhatsapp,
    title: "Wording confirmed on WhatsApp",
    text: "We will message you to confirm the final notice, newspaper and publication date.",
  },
  {
    icon: FaNewspaper,
    title: "Ad published",
    text: "Your name-change notice appears in the chosen edition on the selected date.",
  },
  {
    icon: FaEnvelope,
    title: "Proof shared",
    text: "We send the e-paper page or clipping after publication for your records.",
  },
];

export default async function NameChangeThankYouPage({ searchParams }: Props) {
  const query = await searchParams;
  const reference = clean(query.ref, 80);
  const city = clean(query.city, 80);
  const papers = clean(query.papers, 160);
  const releaseDate = displayDate(clean(query.date, 20));
  const mailSent = clean(query.mail, 1) === "1";
  const mailFailed = clean(query.mail, 1) === "0";
  const paise = Number(clean(query.amount, 20));
  const amount = Number.isFinite(paise) && paise > 0 ? formatInr(paise) : "";

  const summary = [
    { label: "Reference / payment ID", value: reference },
    { label: "Newspapers", value: papers },
    { label: "Edition", value: city },
    { label: "Release date", value: releaseDate },
    { label: "Amount paid", value: amount },
  ].filter((row) => row.value);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Name change newspaper ad", path: "/change-my-name" },
          { name: "Thank you", path: "/name-change/thank-you" },
        ])}
      />

      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
              <FaCheckCircle className="h-9 w-9" aria-hidden />
            </span>
            <p className="section-kicker mt-6">Booking confirmed</p>
            <h1 className="mt-3 font-display text-3xl text-ink sm:text-5xl">
              Thank you. Your payment is received.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-charcoal sm:text-lg">
              Payment received! Your name-change ad request is now with our desk. We will confirm
              the ad wording and publication date with you on WhatsApp shortly.
            </p>
            {reference ? (
              <p className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm text-charcoal">
                <span>Reference ID</span>
                <span className="font-semibold text-ink">{reference}</span>
              </p>
            ) : null}
            {mailSent ? (
              <p className="mt-4 flex items-center justify-center gap-2 text-sm text-charcoal">
                <FaEnvelope className="h-3.5 w-3.5 shrink-0 text-maroon" aria-hidden />
                A payment confirmation has been sent to your email address.
              </p>
            ) : mailFailed ? (
              <p className="mt-4 text-sm leading-relaxed text-charcoal">
                We could not email a receipt. Contact the desk with your reference ID if you need
                one.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
          <h2 className="font-display text-2xl text-ink sm:text-3xl">Your booking details</h2>
          {summary.length ? (
            <dl className="mt-5 divide-y divide-line rounded-xl border border-line bg-white px-5 sm:px-6">
              {summary.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <dt className="text-sm text-charcoal">{row.label}</dt>
                  <dd className="break-words text-sm font-semibold text-ink sm:max-w-[65%] sm:text-right">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-4 rounded-lg border border-line bg-paper-2/50 px-5 py-4 text-sm leading-relaxed text-charcoal">
              Your payment has been confirmed. Our desk will share the booking details with you
              shortly.
            </p>
          )}
          <p className="mt-3 text-xs leading-relaxed text-charcoal">
            Keep the reference ID handy if you need to ask about this booking.
          </p>
        </div>
      </section>

      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
          <p className="section-kicker">What happens next</p>
          <h2 className="mt-3 font-display text-2xl text-ink sm:text-3xl">
            From payment to published notice
          </h2>
          <ol className="mt-7 grid gap-4 sm:grid-cols-2">
            {NEXT_STEPS.map((step, index) => (
              <li key={step.title} className="rounded-xl border border-line bg-white p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-maroon">
                    <step.icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wide text-charcoal">
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg text-ink">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal">{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-charcoal">
            <FaClock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-maroon" aria-hidden />
            <span>{SITE.cutoff}</span>
          </p>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="flex flex-col gap-4 rounded-xl border border-line bg-paper-2/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="font-display text-xl text-ink">Need help with this booking?</h2>
              <p className="mt-1.5 text-sm text-charcoal">{SITE.hours}.</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <a
                  href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-maroon hover:underline"
                >
                  <FaPhoneAlt className="h-3.5 w-3.5" aria-hidden />
                  {SITE.phone}
                </a>
                <a
                  href={`https://wa.me/${SITE.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-maroon hover:underline"
                >
                  <FaWhatsapp className="h-3.5 w-3.5" aria-hidden />
                  WhatsApp us
                </a>
                <a
                  href={`mailto:${SITE.email}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-maroon hover:underline"
                >
                  <FaEnvelope className="h-3.5 w-3.5" aria-hidden />
                  {SITE.email}
                </a>
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/change-my-name" className="btn-primary inline-flex items-center gap-2">
              Book another name change <FaArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:border-maroon/40 hover:text-maroon"
            >
              <FaHome className="h-3.5 w-3.5" aria-hidden /> Back to home
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
