"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { getCategoriesOrdered } from "@/lib/data";

type Ctx = {
  openCategory: (slug: string) => void;
  openEnquiry: () => void;
  openEnquiryWith: (message: string) => void;
};

const CategoryEnquiryContext = createContext<Ctx | null>(null);

const ENQUIRY_CATEGORY_SLUGS = new Set(
  getCategoriesOrdered().map((category) => category.slug),
);
const NAME_CHANGE_SLUGS = new Set(["change-of-name"]);
const CATEGORY_LANDING_PATHS: Record<string, string> = {
  "/matrimonial": "matrimonial",
  "/matrimonial/book": "matrimonial",
  "/property": "property",
  "/property/book": "property",
  "/obituary": "obituary",
  "/obituary/book": "obituary",
  "/lost-and-found": "lost-and-found",
  "/lost-and-found/book": "lost-and-found",
};

/**
 * Returns the category slug whose link should open the enquiry popup.
 * Every category except Change of Name opens the popup; Change of Name keeps
 * navigating to its dedicated /change-name booking flow.
 */
function enquiryCategoryForPath(pathname: string): string | undefined {
  const direct = CATEGORY_LANDING_PATHS[pathname];
  if (direct && !NAME_CHANGE_SLUGS.has(direct)) return direct;

  const match = pathname.match(/^\/categories\/([^/]+)$/);
  if (!match) return undefined;
  const slug = decodeURIComponent(match[1]);
  if (!ENQUIRY_CATEGORY_SLUGS.has(slug) || NAME_CHANGE_SLUGS.has(slug)) return undefined;
  return slug;
}

export function useCategoryEnquiry() {
  const ctx = useContext(CategoryEnquiryContext);
  if (!ctx) {
    throw new Error("useCategoryEnquiry must be used inside CategoryEnquiryProvider");
  }
  return ctx;
}

export function CategoryEnquiryProvider({ children }: { children: ReactNode }) {
  const [slug, setSlug] = useState<string | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [prefillMessage, setPrefillMessage] = useState<string | undefined>(undefined);
  const categories = getCategoriesOrdered();
  const selected = useMemo(
    () => categories.find((c) => c.slug === slug) ?? null,
    [categories, slug],
  );

  const openCategory = useCallback((next: string) => setSlug(next), []);
  const openEnquiry = useCallback(() => {
    setPrefillMessage(undefined);
    setEnquiryOpen(true);
  }, []);
  const openEnquiryWith = useCallback((message: string) => {
    setPrefillMessage(message);
    setEnquiryOpen(true);
  }, []);
  const close = useCallback(() => {
    setSlug(null);
    setEnquiryOpen(false);
    setPrefillMessage(undefined);
  }, []);

  const anyOpen = Boolean(selected) || enquiryOpen;

  useEffect(() => {
    if (!anyOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [anyOpen, close]);

  // Every category except Change of Name opens the enquiry form popup instead
  // of navigating — wherever its links appear (header dropdown, category grid,
  // footer, etc.). Change of Name has its own /change-name booking flow, so
  // those links navigate normally.
  useEffect(() => {
    function onDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      const href = anchor?.getAttribute("href");
      if (!href) return;

      let categorySlug: string | undefined;
      try {
        const url = new URL(href, window.location.origin);
        if (url.origin !== window.location.origin) return;
        const pathname = url.pathname.replace(/\/$/, "") || "/";
        categorySlug = enquiryCategoryForPath(pathname);
        if (!categorySlug) return;
      } catch {
        return;
      }

      event.preventDefault();
      openCategory(categorySlug);
    }

    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, [openCategory]);

  // Old page URLs redirect here with ?enquiry=... so the popup opens.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const enquiry = params.get("enquiry");
    const openSlug =
      enquiry === "matrimonial" || enquiry === "change-of-name"
        ? enquiry
        : params.get("matrimonial") === "1"
          ? "matrimonial"
          : null;
    if (!openSlug) return;

    params.delete("matrimonial");
    params.delete("enquiry");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );

    const timer = window.setTimeout(() => openCategory(openSlug), 0);
    return () => window.clearTimeout(timer);
  }, [openCategory]);

  return (
    <CategoryEnquiryContext.Provider value={{ openCategory, openEnquiry, openEnquiryWith }}>
      {children}
      {selected ? <CategoryEnquiryModal category={selected.name} onClose={close} /> : null}
      {enquiryOpen ? <GeneralEnquiryModal onClose={close} defaultMessage={prefillMessage} /> : null}
    </CategoryEnquiryContext.Provider>
  );
}

function GeneralEnquiryModal({
  onClose,
  defaultMessage,
}: {
  onClose: () => void;
  defaultMessage?: string;
}) {
  return (
    <EnquiryModalShell
      onClose={onClose}
      labelledBy="enquiry-modal-title"
      title="Enquiry now"
      description="Tell us what you want to publish. Share the newspaper, city and wording if you have it — the desk replies with the rate and next steps."
    >
      <EnquiryForm
        compact
        source="contact"
        submitLabel="Send enquiry"
        defaultMessage={defaultMessage ?? "I want to enquire about a newspaper advertisement."}
      />
    </EnquiryModalShell>
  );
}

function CategoryEnquiryModal({
  category,
  onClose,
}: {
  category: string;
  onClose: () => void;
}) {
  const normalized = category.toLowerCase();
  const isMatrimonial = normalized === "matrimonial";
  const isNameChange = normalized === "change of name";

  return (
    <EnquiryModalShell
      onClose={onClose}
      labelledBy="category-enquiry-modal-title"
      title={
        isMatrimonial
          ? "Book Matrimonial Ad"
          : isNameChange
            ? "Book Change of Name Ad"
            : `Enquire for ${category}`
      }
      description={
        isMatrimonial
          ? "Share your requirement — the desk will reply with matrimonial packages, wording help and the next available publication date."
          : isNameChange
            ? "Share your requirement — the desk will reply with newspaper options, packages, wording help and the next available publication date."
            : "Name, mobile, email, and message — we reply with the paper, wording, and next steps."
      }
    >
      <EnquiryForm
        key={category}
        compact
        source="category"
        submitLabel="Send enquiry"
        categoryName={category}
        defaultMessage={
          isMatrimonial
            ? "I want to book a matrimonial ad. Please share the packages and next steps."
            : isNameChange
              ? "I want to book a change of name ad. Please share the newspaper options and next steps."
              : `I want to book a ${category} ad.`
        }
      />
    </EnquiryModalShell>
  );
}

function EnquiryModalShell({
  title,
  description,
  children,
  onClose,
  labelledBy,
}: {
  title: string;
  description: string;
  children: ReactNode;
  onClose: () => void;
  labelledBy: string;
}) {
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        aria-label="Close enquiry form"
      />
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-line bg-white p-6 shadow-2xl sm:max-w-3xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-charcoal transition hover:bg-paper-2"
          aria-label="Close"
        >
          ×
        </button>
        <div className="grid gap-6 sm:grid-cols-[0.85fr_1.15fr] sm:gap-8">
          <div>
            <h3
              id={labelledBy}
              className="pr-8 font-display text-xl text-ink sm:pr-0 sm:text-2xl"
            >
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-charcoal">{description}</p>
          </div>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
