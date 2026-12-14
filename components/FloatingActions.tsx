"use client";

import { FaEnvelope, FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { useCategoryEnquiry } from "@/components/CategoryEnquiry";
import { SITE } from "@/lib/site";

export function FloatingActions() {
  const { openEnquiry } = useCategoryEnquiry();

  return (
    <>
      <div className="fixed bottom-16 left-4 z-[60] flex flex-col gap-3">
        <button
          type="button"
          onClick={openEnquiry}
          aria-label="Enquiry now"
          aria-haspopup="dialog"
          title="Enquiry now"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-white shadow-[0_8px_22px_rgba(26,27,30,0.4)] transition hover:scale-105 hover:bg-charcoal lg:hidden"
        >
          <FaEnvelope className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-center gap-2.5 sm:bottom-6 sm:right-6">
        <a
          href={`https://wa.me/${SITE.whatsapp}`}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp the desk"
          title="WhatsApp the desk"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_8px_22px_rgba(11,107,55,0.35)] transition hover:scale-105 hover:bg-[#20bd5a]"
        >
          <FaWhatsapp className="h-6 w-6" aria-hidden />
        </a>
        <a
          href={`tel:${SITE.phone.replace(/\s/g, "")}`}
          aria-label={`Call ${SITE.phone}`}
          title={`Call ${SITE.phone}`}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-maroon text-white shadow-[0_8px_22px_rgba(200,16,46,0.35)] transition hover:scale-105 hover:bg-maroon-deep"
        >
          <FaPhoneAlt className="h-[18px] w-[18px]" aria-hidden />
        </a>
      </div>
    </>
  );
}
