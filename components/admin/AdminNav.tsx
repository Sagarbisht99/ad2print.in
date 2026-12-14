"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaExternalLinkAlt, FaInbox, FaSignOutAlt, FaTicketAlt } from "react-icons/fa";

export function AdminNav({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const onInbox = pathname === "/admin";
  const onCoupons = pathname === "/admin/coupons";

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <Link
          href="/admin"
          aria-label="Enquiries"
          title="Enquiries"
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border ${
            onInbox
              ? "border-maroon bg-maroon text-white"
              : "border-white/15 text-white/75 hover:bg-white/10 hover:text-white"
          }`}
        >
          <FaInbox className="h-4 w-4" color="#ffffff" />
        </Link>
        <Link
          href="/admin/coupons"
          aria-label="Coupons"
          title="Coupons"
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border ${
            onCoupons
              ? "border-maroon bg-maroon text-white"
              : "border-white/15 text-white/75 hover:bg-white/10 hover:text-white"
          }`}
        >
          <FaTicketAlt className="h-4 w-4" color="#ffffff" />
        </Link>
        <button
          type="button"
          onClick={logout}
          aria-label="Log out"
          title="Log out"
          className="ml-0.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/75 hover:bg-white/10 hover:text-white"
        >
          <FaSignOutAlt className="h-4 w-4" color="#ffffff" />
        </button>
      </div>
    );
  }

  return (
    <nav className="flex flex-1 flex-col p-3">
      <Link
        href="/admin"
        className={`inline-flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
          onInbox ? "bg-maroon text-white shadow-[0_8px_20px_rgba(178,31,45,0.35)]" : "text-white/75 hover:bg-white/5 hover:text-white"
        }`}
      >
        <FaInbox className="h-4 w-4" color="#ffffff" />
        Enquiries
      </Link>
      <Link
        href="/admin/coupons"
        className={`mt-1 inline-flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
          onCoupons ? "bg-maroon text-white shadow-[0_8px_20px_rgba(178,31,45,0.35)]" : "text-white/75 hover:bg-white/5 hover:text-white"
        }`}
      >
        <FaTicketAlt className="h-4 w-4" color="#ffffff" />
        Coupons
      </Link>
      <Link
        href="/"
        target="_blank"
        rel="noreferrer"
        className="mt-1 inline-flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white"
      >
        <FaExternalLinkAlt className="h-3.5 w-3.5" color="#d0d1d3" />
        View website
      </Link>
      <button
        type="button"
        onClick={logout}
        className="mt-auto inline-flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-white/70 hover:bg-white/5 hover:text-white"
      >
        <FaSignOutAlt className="h-4 w-4" color="#d0d1d3" />
        Log out
      </button>
    </nav>
  );
}
