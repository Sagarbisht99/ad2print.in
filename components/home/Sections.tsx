const STEPS = [
  {
    step: 1,
    title: "Pick category & paper",
    text: "Choose what you are booking, then the newspaper and city. The desk confirms the edition before print.",
  },
  {
    step: 2,
    title: "Compose your matter",
    text: "Type the ad, upload wording from your lawyer, or send a brief. We draft and translate when you need help.",
  },
  {
    step: 3,
    title: "Approve, pay, print",
    text: "Check the proof, pick dates, pay securely. It runs after editorial approval — you get confirmation and page proof.",
  },
];

const GUIDE = [
  {
    step: 1,
    title: "Choose your ad type",
    text: "Text classified is a few lines of plain text in the classified pages — typical for notices. Classified display and display ads can carry a logo, photo, border, or colour.",
  },
  {
    step: 2,
    title: "Pick newspaper, city & date",
    text: "Choose the paper your readers buy, then the edition that covers your town. Reach differs by edition — this choice drives both visibility and response.",
  },
  {
    step: 3,
    title: "Write or upload matter",
    text: "For property, education, and business ads we can draft free. Legal notices are published exactly as supplied from your affidavit or counsel.",
  },
  {
    step: 4,
    title: "Pay and confirm",
    text: "The desk confirms the booking including GST before paying. Book before cutoff for next-day print. Invoice is emailed; afterwards you can view the printed page as proof.",
  },
];

const DEADLINES = [
  {
    title: "Weekday editions",
    text: "Book and approve by ~5 PM for most next-morning papers. Exact cutoff varies by title and city.",
  },
  {
    title: "Sunday peaks",
    text: "Sunday editions are usually the thickest of the week — reserve a day earlier for weekend publications.",
  },
  {
    title: "Urgent bookings",
    text: "Call the desk. If the edition is closed we will say so upfront and offer the next available date.",
  },
];

const SERVICES = [
  "Main-page display ads",
  "Multi-paper package orders",
  "Free ad drafting & translation",
  "Statutory & legal notice publishing",
  "GST invoice on every booking",
  "Publication proof / e-paper page",
];

const AUDIENCES = [
  {
    title: "Individuals",
    text: "Name change, obituary, lost documents, and personal announcements — booked without chasing local agents.",
  },
  {
    title: "Property & vehicles",
    text: "Sale, rent, and vehicle classifieds in city editions where buyers actually read the paper.",
  },
  {
    title: "Businesses & HR",
    text: "Retail offers, launches, education and display campaigns with a confirmed booking before you commit.",
  },
  {
    title: "Legal & company secretarial",
    text: "Statutory notices for company, shares, property, and recovery — published in the format authorities expect.",
  },
];

const FEATURES = [
  {
    id: "desk",
    title: "Confirmed before you pay",
    text: "Share the paper and city. The desk confirms the edition and GST invoice, then you book. No surprise add-ons after you send the matter.",
  },
  {
    id: "multi",
    title: "Many papers, one order",
    text: "Add a national title and a regional language daily together, pay once, and track every booking from one desk.",
  },
  {
    id: "proof",
    title: "Proof it ran",
    text: "Approve a proof before print. After publication, get the page or e-paper reference for your records and applications.",
  },
  {
    id: "languages",
    title: "Every language that sells",
    text: "English nationals matter for prestige; regional dailies often convert better for property, business, and local notices.",
  },
  {
    id: "support",
    title: "Human desk, not just a form",
    text: "Call or WhatsApp when the deadline is tight. We tell you honestly if tomorrow’s edition is still open.",
  },
];

export function WhoBooks() {
  return (
    <section className="border-b border-line bg-paper-2/80">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="section-kicker">Who books here</p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl text-ink sm:text-5xl">
          Built for one-time notices and repeat campaigns
        </h2>
        <p className="mt-4 max-w-2xl text-charcoal">
          Whether you are placing a single legal notice or a multi-city announcement, the
          booking path stays the same: category, paper, matter, proof, print.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((a) => (
            <div key={a.title} className="border-t-2 border-maroon pt-5">
              <h3 className="font-display text-xl text-ink">{a.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal">{a.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="border-y border-line bg-white/80">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="section-kicker">How it works</p>
        <h2 className="mt-3 font-display text-3xl text-ink sm:text-5xl">
          Three steps, mostly done for you
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.step}>
              <span className="font-display text-5xl text-maroon/20">
                {String(step.step).padStart(2, "0")}
              </span>
              <h3 className="mt-2 font-display text-xl text-ink">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function GuideSection() {
  return (
    <section className="bg-paper-2/80">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="section-kicker">Guide</p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl text-ink sm:text-5xl">
          How to give an advertisement in a newspaper
        </h2>
        <p className="mt-3 max-w-2xl text-charcoal">
          The same four decisions whether you are placing a few classified lines or a full-page
          display ad.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {GUIDE.map((g) => (
            <div key={g.step} className="border-l-2 border-maroon bg-white p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-maroon">Step {g.step}</p>
              <h3 className="mt-2 font-display text-xl text-ink">{g.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal">{g.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DeadlinesServices() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="section-kicker">Deadlines</p>
          <h2 className="mt-3 font-display text-3xl text-ink sm:text-4xl">When will it print?</h2>
          <div className="mt-8 space-y-6">
            {DEADLINES.map((d) => (
              <div key={d.title} className="border-l-2 border-maroon pl-5">
                <h3 className="font-display text-lg text-ink">{d.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal">{d.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="section-kicker">Services</p>
          <h2 className="mt-3 font-display text-3xl text-ink sm:text-4xl">What AD2PRINT handles</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {SERVICES.map((s) => (
              <li
                key={s}
                className="flex items-start gap-2 border-b border-line pb-3 text-sm text-charcoal"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-maroon" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function WhyFeatures() {
  return (
    <section className="border-y border-line bg-white/80">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="section-kicker">Why book here</p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl text-ink sm:text-5xl">
          You&apos;ve decided to advertise. Here&apos;s why book it with AD2PRINT.
        </h2>
        <div className="mt-12 grid gap-0 border-y border-line sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div key={f.id} className="border-line p-6 sm:border-r sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(3n)]:border-r-0">
              <p className="font-display text-sm text-maroon">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 font-display text-xl text-ink">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export { AUDIENCES, SERVICES };
