import Link from "next/link";
import { FaCheck } from "react-icons/fa";

export function BookingSteps({
  current,
  citySlug,
  city,
  packageLabel,
}: {
  current: 1 | 2 | 3;
  citySlug?: string;
  city?: string;
  packageLabel?: string;
}) {
  const steps = [
    {
      number: 1,
      kicker: "Step 1",
      title: city ? `City: ${city}` : "Choose city",
      href: "/#home-cities",
    },
    {
      number: 2,
      kicker: "Step 2",
      title: packageLabel || "Choose newspaper",
      href: current === 3 && citySlug ? `/name-change/${citySlug}` : undefined,
    },
    {
      number: 3,
      kicker: "Step 3",
      title: "Compose & Preview",
      href: undefined,
    },
  ] as const;

  return (
    <ol className="mx-auto flex w-full max-w-4xl items-center justify-between">
      {steps.map((step, index) => {
        const active = step.number === current;
        const done = step.number < current;
        const isLast = index === steps.length - 1;
        const inner = (
          <>
            <span
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold sm:h-8 sm:w-8 sm:text-xs ${
                done
                  ? "bg-maroon text-white"
                  : active
                    ? "bg-ink text-white ring-4 ring-maroon/10"
                    : "border border-line bg-paper text-charcoal"
              }`}
            >
              {done ? <FaCheck className="h-3 w-3" aria-hidden /> : step.number}
            </span>
            <span className="min-w-0">
              <span
                className={`block text-[9px] font-bold uppercase leading-none tracking-[0.14em] sm:text-[10px] ${
                  active ? "text-maroon" : "text-charcoal/70"
                }`}
              >
                {step.kicker}
                {active ? <span className="ml-1.5 text-maroon">(Active)</span> : null}
              </span>
              <span
                className={`mt-1 block text-[11px] font-bold leading-tight sm:text-[13px] ${
                  active || done ? "text-ink" : "text-charcoal"
                }`}
              >
                {step.title}
              </span>
            </span>
          </>
        );

        return (
          <li
            key={step.number}
            className={`flex min-w-0 items-center gap-2 sm:gap-3 ${
              isLast ? "shrink-0" : "flex-1"
            }`}
          >
            {step.href ? (
              <Link
                href={step.href}
                className="flex min-w-0 items-center gap-2.5 rounded-lg transition hover:opacity-80 sm:gap-3"
              >
                {inner}
              </Link>
            ) : (
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">{inner}</div>
            )}
            {!isLast ? (
              <span
                aria-hidden
                className={`hidden h-[3px] min-w-4 flex-1 rounded-full sm:block ${
                  done ? "bg-maroon" : "bg-line"
                }`}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
