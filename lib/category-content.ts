/**
 * Long-form content for every newspaper ad category.
 *
 * The JSON in data/categories.json holds the shared card data. This file adds
 * the unique page copy that each category page needs for search: its own
 * headline, description, formats, FAQs and internal links.
 */

export type CategoryFaq = { q: string; a: string };

export type CategoryContent = {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  eyebrow: string;
  intro: string[];
  priceNote: string;
  highlights: string[];
  formats: { name: string; text: string }[];
  faqs: CategoryFaq[];
  keywords: string[];
  related: string[];
};

export const CATEGORY_CONTENT: Record<string, CategoryContent> = {
  "change-of-name": {
    metaTitle: "Change of Name Newspaper Ad Online",
    metaDescription:
      "Book a change of name newspaper ad online for passport, PAN, Aadhaar, bank or Gazette records. Free drafting in English and Hindi, proof after publication. 50+ Indian newspapers.",
    h1: "Change of Name Newspaper Ad",
    eyebrow: "Personal & legal notices",
    intro: [
      "A change of name notice is a short classified advertisement that publicly records your old name and your new name. Passport offices, banks, Aadhaar centres, schools and Gazette authorities often ask for the printed cutting as part of the name-change file.",
      "AD2PRINT drafts the notice in the format newspapers accept, helps you choose one English and one regional-language paper where required, and sends the published page as proof after it prints.",
    ],
    priceNote:
      "Name change ads are usually charged per line or per word. A typical two-paper notice costs less than a display ad, and the exact rate depends on the paper, city edition and line count.",
    highlights: [
      "Passport, PAN, Aadhaar, bank and Gazette-ready wording",
      "English + Hindi and other regional language drafts",
      "Choose one paper or a two-paper combination",
      "e-paper proof with date and page after publication",
    ],
    formats: [
      { name: "Text classified", text: "The standard few-line notice used by most passport and bank applications." },
      { name: "Classified display", text: "A boxed notice with a border or photograph when an office asks for a more formal record." },
      { name: "Affidavit-supported notice", text: "Wording that refers to your affidavit date, drafted from the details you provide." },
    ],
    faqs: [
      {
        q: "Which newspapers are accepted for a name change?",
        a: "Many offices ask for one English daily and one regional-language daily from the state where you live. Tell the desk which office is asking and we will suggest a commonly accepted combination.",
      },
      {
        q: "How many lines should a name change ad have?",
        a: "Most notices run between 4 and 8 lines. The exact minimum varies by newspaper. Send us the old name, new name, parent name, address and affidavit date, and we will fit the wording to the paper's format.",
      },
      {
        q: "Do I need an affidavit before booking?",
        a: "The notice usually refers to an affidavit date, so it is best to have the affidavit ready first. If it is not ready, tell the desk and we will explain the order in which most people complete the process.",
      },
      {
        q: "Can the notice be published in Hindi?",
        a: "Yes. Drafting and translation are included. We can prepare English, Hindi, Marathi, Gujarati, Tamil, Telugu, Kannada, Malayalam, Bengali and other language versions of the same notice.",
      },
      {
        q: "Will the cutting be accepted as proof?",
        a: "We send the e-paper page with the publication date. A hard copy can be arranged on request. Acceptance is always decided by the office receiving your application, so confirm its requirement before booking.",
      },
    ],
    keywords: [
      "change of name newspaper ad",
      "name change ad online",
      "name change notice for passport",
      "name change ad for PAN card",
      "name change ad for Aadhaar",
      "gazette name change newspaper ad",
      "naam parivartan newspaper ad",
    ],
    related: ["statutory", "lost-and-found", "matrimonial"],
  },

  matrimonial: {
    metaTitle: "Matrimonial Newspaper Ads Online",
    metaDescription:
      "Book matrimonial ads in English and regional Indian newspapers. Free profile drafting, photo boxed options, Sunday editions and proof after publication.",
    h1: "Matrimonial Newspaper Ads",
    eyebrow: "Personal classifieds",
    intro: [
      "Matrimonial classifieds remain one of the most trusted ways to reach families who still read the newspaper cover to cover. A clear, respectful profile in the right Sunday edition can bring more serious responses than a scattered online listing.",
      "We help you write the profile, choose between English and regional-language papers, and decide whether a plain text line or a photo boxed ad suits your budget.",
    ],
    priceNote:
      "Matrimonial ads are priced per line, per word or per box depending on the paper. Sunday and premium editions cost more than weekday runs, and a photo box adds to the base rate.",
    highlights: [
      "Bride and groom profiles drafted with you",
      "English, Hindi and regional language publication",
      "Sunday and weekday edition options",
      "Photo boxed ads for more visibility",
    ],
    formats: [
      { name: "Text classified", text: "A concise profile in the matrimonial columns — the most economical option." },
      { name: "Classified display", text: "A bordered box with larger type, ideal for families who want more detail." },
      { name: "Photo boxed ad", text: "Adds a photograph and a short profile, usually booked in Sunday editions." },
    ],
    faqs: [
      {
        q: "Which day is best for a matrimonial ad?",
        a: "Sunday editions get the most readers for matrimonial classifieds in most papers. If your deadline is tight, a weekday edition can still work, but book a day earlier for the weekend.",
      },
      {
        q: "Should I choose English or a regional paper?",
        a: "It depends on the family you want to reach. English nationals carry prestige and metro reach; regional-language dailies often deliver a stronger local response. Many families book one of each.",
      },
      {
        q: "Can you write the profile for me?",
        a: "Yes. Send the basic details — age, education, profession, family background and preferences — and we will draft a clear, respectful profile for your approval.",
      },
      {
        q: "Can I include a photograph?",
        a: "Photo boxed matrimonial ads are available in many papers. Ask the desk for the sizes offered in your chosen edition and we will confirm the rate before booking.",
      },
    ],
    keywords: [
      "matrimonial newspaper ad",
      "matrimonial classifieds online",
      "bride groom newspaper ad",
      "matrimonial ad in Times of India",
      "Hindi matrimonial ad",
      "Sunday matrimonial classified",
    ],
    related: ["change-of-name", "lost-and-found", "recruitment"],
  },

  "lost-and-found": {
    metaTitle: "Lost & Found Newspaper Ads",
    metaDescription:
      "Publish a lost document, share certificate, marksheet, deed or belonging notice in the newspaper format authorities expect. Book online with proof after print.",
    h1: "Lost & Found Newspaper Notices",
    eyebrow: "Public notices",
    intro: [
      "When a document goes missing, a newspaper notice creates a public record that banks, universities, registrars and police often ask for. The wording needs to identify the document clearly without exposing unnecessary personal details.",
      "We publish lost share certificates, marksheets, deeds, identity documents and belonging notices in the right city edition.",
    ],
    priceNote:
      "Lost and found notices are usually short text classifieds charged per line. The final rate depends on the newspaper, edition and the number of lines needed.",
    highlights: [
      "Lost share certificates and deeds",
      "Marksheets, certificates and identity documents",
      "Standard public-notice wording",
      "Low-cost text classified option",
    ],
    formats: [
      { name: "Lost document notice", text: "Identifies the document, number (if appropriate) and the fact that it is lost." },
      { name: "Lost share certificate", text: "The format companies and registrars commonly ask for before issuing a duplicate." },
      { name: "Lost & found classified", text: "A short notice for belongings, pets or other missing items." },
    ],
    faqs: [
      {
        q: "What should a lost document notice say?",
        a: "Include the document type, the name on it, the approximate date of loss and a statement that it is lost. Avoid publishing full ID numbers unless the authority specifically asks for them.",
      },
      {
        q: "Which paper do banks and companies accept?",
        a: "Requirements vary. Many ask for a newspaper circulating in the area where the loss occurred. Tell the desk which organisation requested the notice and we will suggest a suitable paper.",
      },
      {
        q: "Can I publish a lost share certificate notice?",
        a: "Yes. Send the company name, folio or certificate details and the wording from the registrar. We will confirm the format with the newspaper.",
      },
      {
        q: "How many days does it take?",
        a: "A text notice confirmed before the cut-off can usually run in the next edition. Ask the desk for the exact deadline for your chosen paper.",
      },
    ],
    keywords: [
      "lost document newspaper ad",
      "lost share certificate notice",
      "lost marksheet newspaper ad",
      "lost and found classified",
      "public notice for lost documents",
    ],
    related: ["statutory", "change-of-name", "matrimonial"],
  },

  recruitment: {
    metaTitle: "Recruitment Newspaper Ads — Hiring",
    metaDescription:
      "Book recruitment ads in national and regional newspapers. Hire for walk-ins, campus drives and senior roles with logo display options and proof after print.",
    h1: "Recruitment Newspaper Ads",
    eyebrow: "Jobs & hiring",
    intro: [
      "Recruitment advertising still works best when you need a wide, trusted reach in one day. A Sunday appointment section or a city edition can fill walk-in slots faster than a job board that gets lost in search results.",
      "We help HR teams write the ad, choose the right edition, and book a text classified or a logo display within budget.",
    ],
    priceNote:
      "Recruitment ads are priced by line for text classifieds and by size for display. Sunday appointments and premium pages cost more; multi-city orders are quoted together.",
    highlights: [
      "Walk-in, campus and senior hiring formats",
      "Sunday and weekday edition options",
      "Logo, QR code and display creative support",
      "One order across multiple cities",
    ],
    formats: [
      { name: "Text classified", text: "Role, qualification, experience, location and contact details in the appointments column." },
      { name: "Classified display", text: "A boxed ad with a logo, job summary and application instructions." },
      { name: "Main-page display", text: "A larger brand-led hiring ad for mass recruitment and campus drives." },
    ],
    faqs: [
      {
        q: "Which edition gets the best job responses?",
        a: "Sunday appointment sections have the largest readership in most papers. For urgent walk-ins, a weekday city edition can still deliver candidates for the next day.",
      },
      {
        q: "Can you design the recruitment ad?",
        a: "We can set clean text and logo-led classified display ads. For a full display creative, share your brand assets and we will confirm what the paper accepts.",
      },
      {
        q: "How do I handle applications?",
        a: "Include a phone number, email, WhatsApp link or walk-in address. QR codes can be added to display ads where the paper's production team supports them.",
      },
      {
        q: "Can I book the same ad in several cities?",
        a: "Yes. Send the list of cities and we will confirm the editions, sizes and combined rate before booking.",
      },
    ],
    keywords: [
      "recruitment newspaper ad",
      "job advertisement in newspaper",
      "walk-in interview ad",
      "hiring display ad",
      "Sunday appointment ads",
    ],
    related: ["statutory", "lost-and-found", "matrimonial"],
  },

  obituary: {
    metaTitle: "Obituary Newspaper Ads — Remembrance",
    metaDescription:
      "Place an obituary or remembrance notice in an Indian newspaper with sensitive drafting support, photo box options and proof after publication.",
    h1: "Obituary & Remembrance Ads",
    eyebrow: "Personal notices",
    intro: [
      "An obituary notice is a quiet record of a life and a way to inform family, friends and colleagues. The wording matters, and so does choosing a paper that the family and community actually read.",
      "Our desk handles these bookings with care. Share the details and we will prepare a draft for your approval before anything is sent to the paper.",
    ],
    priceNote:
      "Obituary notices are usually charged per line or per box. A photo remembrance box costs more than a text notice, and rates vary by edition and day.",
    highlights: [
      "Sensitive drafting help",
      "Text and photo remembrance formats",
      "English and regional language papers",
      "Next-day print where the deadline allows",
    ],
    formats: [
      { name: "Text notice", text: "A simple remembrance announcement with names, dates and family details." },
      { name: "Photo remembrance", text: "A boxed notice with a photograph and a short tribute." },
      { name: "Condolence announcement", text: "A notice from an organisation, association or extended family." },
    ],
    faqs: [
      {
        q: "How quickly can an obituary notice be published?",
        a: "Many papers can accept a notice for the next edition if it is confirmed before the cut-off. Call the desk and we will check the available date before you pay.",
      },
      {
        q: "Can you help with the wording?",
        a: "Yes. Send the name, age, date, family details and any message you want included. We will prepare a respectful draft for your approval.",
      },
      {
        q: "Can we include a photograph?",
        a: "Photo remembrance boxes are available in many publications. The size and rate depend on the paper and edition.",
      },
      {
        q: "Which newspaper should we choose?",
        a: "Choose the paper that family, friends and the community read. A local regional-language daily often reaches the right readers; an English national can add wider reach.",
      },
    ],
    keywords: [
      "obituary newspaper ad",
      "remembrance notice newspaper",
      "condolence ad in newspaper",
      "shraddhanjali newspaper ad",
      "obituary ad online",
    ],
    related: ["change-of-name", "lost-and-found", "statutory"],
  },

  statutory: {
    metaTitle: "Public Notice in Newspapers — Book Online",
    metaDescription:
      "Publish public, legal and statutory notices in leading Indian newspapers — company results, AGM, lost shares, possession, auction, court and tender notices with proof after print.",
    h1: "Public Notice in Newspapers",
    eyebrow: "Legal & public notices",
    intro: [
      "Statutory notices have to match the format the registrar, court or regulator expects. The wrong heading, a missing resolution line or an edition outside the required circulation can mean starting again.",
      "AD2PRINT publishes company, share, property and recovery notices in national and regional newspapers, working from the final draft approved by your company secretary or advocate.",
    ],
    priceNote:
      "Statutory notices are priced by size, edition and the number of insertions. Company results and AGM notices often use a fixed box; property and recovery notices vary with the wording.",
    highlights: [
      "Company results, board meetings and AGM notices",
      "Lost shares, IPO, buyback and postal ballot",
      "Land, deed, possession and public notices",
      "Auction, demand, insolvency and tender notices",
    ],
    formats: [
      { name: "Company notice", text: "Unaudited results, board meeting, AGM, amalgamation and registered-office changes." },
      { name: "Share notice", text: "Lost share certificate, IPO, rights issue, buyback, transfer and e-voting notices." },
      { name: "Property notice", text: "Land verification, lost deed, possession and public notices." },
      { name: "Recovery notice", text: "Auction, demand, insolvency and tender / e-tender notices." },
    ],
    faqs: [
      {
        q: "Which newspapers are accepted for statutory notices?",
        a: "It depends on the requirement — company law, court direction, lender or regulator. Tell us the rule or the authority asking, and we will confirm a suitable English and regional combination.",
      },
      {
        q: "Can you publish a company's unaudited financial results?",
        a: "Yes. Send the final results box in the prescribed format and we will place it in the newspaper and edition you select.",
      },
      {
        q: "Do you handle tender and e-tender notices?",
        a: "Yes. We publish tender invitations, corrections, auctions and expressions of interest in the editions specified by the organisation.",
      },
      {
        q: "How is the final rate calculated?",
        a: "The paper charges by column centimetre or a fixed minimum box. We confirm the size, edition, date and GST before booking.",
      },
    ],
    keywords: [
      "statutory notice newspaper",
      "AGM notice publication",
      "lost share certificate notice",
      "unaudited financial results newspaper ad",
      "possession notice newspaper",
      "tender notice publication",
    ],
    related: ["lost-and-found", "change-of-name", "matrimonial"],
  },
};

export function getCategoryContent(slug: string) {
  return CATEGORY_CONTENT[slug];
}

export const CATEGORY_STEPS = [
  {
    name: "Choose the category and paper",
    text: "Pick the notice type, then the newspaper and city edition. The desk confirms availability before you pay.",
  },
  {
    name: "Send or draft the wording",
    text: "Type the matter, upload a document, or ask us to draft it. Translation into the paper's language is included.",
  },
  {
    name: "Approve the proof",
    text: "Check the final wording, size and publication date. Nothing prints until you approve.",
  },
  {
    name: "Publish and collect proof",
    text: "The ad runs after editorial approval. You receive the e-paper page and a GST invoice for your records.",
  },
];
