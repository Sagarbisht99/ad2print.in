"use client";

import { FaEnvelope } from "react-icons/fa";
import { useCategoryEnquiry } from "@/components/CategoryEnquiry";

export function FloatingActions() {
  const { openEnquiry } = useCategoryEnquiry();

  return (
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
  );
}
