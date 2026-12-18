/** Site contact & branding — edit here, not in JSON */
export const SITE = {
  name: "AD2PRINT",
  phone: "+91 79829 36243",
  whatsapp: "917982936243",
  email: "info@ad2print.in",
  gstin: "09GKOPP2232M1ZI",
  address: "SRA -93C, SHIPRA RIVIERA GYAN KHAND 3 INDIRAPURAM GHAZIABAD, U.P.-201014",
  hours: "Desk support: 10:00 AM – 7:00 PM IST, all days",
  cutoff: "Most editions close around 5:00–6:00 PM for next-day print",
  tagline:
    "Book newspaper advertisements online across India — your advertisement, your newspaper, your choice.",
} as const;

export const AD_TYPES = [
  {
    slug: "text-classified",
    name: "Text classified",
    badge: "Most economical",
    short: "Plain text in the classified columns",
    description:
      "A few lines of plain text. What most name-change, property, and notice ads use.",
    image: "/ads/text-classified.gif",
    bestFor: ["Change of Name", "Lost & Found", "Property notices"],
  },
  {
    slug: "classified-display",
    name: "Classified display",
    badge: "Value for money",
    short: "Words with a logo or photo",
    description:
      "A boxed ad with your logo, photograph, or custom font — stands out in the classified columns.",
    image: "/ads/classified-display.gif",
    bestFor: ["Property", "Vehicles", "Business", "Education"],
  }
] as const;

export type AdType = (typeof AD_TYPES)[number];

export function getAdType(slug: string) {
  return AD_TYPES.find((t) => t.slug === slug);
}
