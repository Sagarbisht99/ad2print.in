"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  FaChevronLeft,
  FaPlus,
  FaTicketAlt,
  FaTrashAlt,
} from "react-icons/fa";
import { AdminShell } from "@/components/admin/AdminShell";

type CouponItem = {
  id: string;
  code: string;
  discountPaise: number;
  createdAt: string;
};

function inr(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

const inputClass =
  "w-full rounded-lg border border-white/10 bg-[#141518] px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/30 focus:ring-2 focus:ring-maroon/50";
const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-white/45";

export default function AdminCouponsPage() {
  const router = useRouter();
  const [items, setItems] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("");
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<CouponItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/coupons", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/admin/login?from=/admin/coupons");
          return null;
        }
        if (!res.ok) throw new Error("Could not load coupons");
        return res.json();
      })
      .then((data) => {
        if (cancelled || !data) return;
        setItems(data.items ?? []);
        setError("");
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Could not load coupons. Check MongoDB connection.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function createCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    setError("");
    setNotice("");

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, discount: Number(discount) }),
      });

      if (res.status === 401) {
        router.replace("/admin/login?from=/admin/coupons");
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not create coupon.");
        return;
      }

      setItems((prev) => [data.item as CouponItem, ...prev]);
      setCode("");
      setDiscount("");
      setNotice(`Coupon ${data.item.code} created.`);
      window.setTimeout(() => setNotice(""), 4000);
    } catch {
      setError("Could not create coupon. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    setError("");

    try {
      const res = await fetch(`/api/admin/coupons/${toDelete.id}`, { method: "DELETE" });

      if (res.status === 401) {
        router.replace("/admin/login?from=/admin/coupons");
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not delete coupon.");
        setToDelete(null);
        return;
      }

      setItems((prev) => prev.filter((item) => item.id !== toDelete.id));
      setNotice(`Coupon ${toDelete.code} deleted.`);
      window.setTimeout(() => setNotice(""), 4000);
      setToDelete(null);
    } catch {
      setError("Could not delete coupon. Please try again.");
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AdminShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-start gap-3">
          <span className="mt-1 flex h-11 w-11 items-center justify-center rounded-xl bg-maroon text-white">
            <FaTicketAlt className="h-5 w-5" color="#ffffff" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-maroon-soft">
              Marketing
            </p>
            <h1 className="mt-1 font-display text-3xl">Coupons</h1>
            <p className="mt-2 max-w-xl text-sm text-white/55">
              Create flat-discount coupon codes for the name-change checkout, and delete codes
              that should stop working.
            </p>
          </div>
          <Link
            href="/admin"
            className="ml-auto inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/75 hover:bg-white/5 hover:text-white"
          >
            <FaChevronLeft className="h-3 w-3" color="#d0d1d3" />
            Back to enquiries
          </Link>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </p>
        ) : null}

        {notice ? (
          <p
            role="status"
            className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
          >
            {notice}
          </p>
        ) : null}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <form
            onSubmit={(event) => void createCoupon(event)}
            className="rounded-xl border border-white/10 bg-[#1b1c20] p-5"
          >
            <h2 className="font-display text-xl">Add coupon</h2>
            <p className="mt-1 text-sm leading-relaxed text-white/50">
              The discount is a flat rupee amount taken off the final order total.
            </p>

            <label className="mt-5 block">
              <span className={labelClass}>Coupon code</span>
              <input
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                placeholder="SAVE500"
                required
                minLength={3}
                maxLength={40}
                autoComplete="off"
                spellCheck={false}
                className={`${inputClass} uppercase tracking-wide placeholder:normal-case placeholder:tracking-normal`}
              />
              <span className="mt-1.5 block text-xs text-white/40">
                3–40 letters, numbers, hyphen or underscore. Codes are not case-sensitive.
              </span>
            </label>

            <label className="mt-4 block">
              <span className={labelClass}>Discount (₹)</span>
              <input
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
                type="number"
                inputMode="numeric"
                min={1}
                max={100000}
                step={1}
                placeholder="500"
                required
                className={inputClass}
              />
              <span className="mt-1.5 block text-xs text-white/40">
                Whole rupees. The payable amount never drops below ₹1.
              </span>
            </label>

            <button
              type="submit"
              disabled={creating}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-maroon px-4 py-2.5 text-sm font-semibold text-white hover:bg-maroon-deep disabled:opacity-60"
            >
              <FaPlus className="h-3.5 w-3.5" color="#ffffff" />
              {creating ? "Creating…" : "Create coupon"}
            </button>
          </form>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#1b1c20]">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-white/[0.03] px-5 py-3.5">
              <div>
                <h2 className="font-display text-lg">Active coupons</h2>
                <p className="mt-0.5 text-xs text-white/40">
                  {items.length} {items.length === 1 ? "code" : "codes"} in use
                </p>
              </div>
              <FaTicketAlt className="h-5 w-5 text-white/25" />
            </div>

            {loading ? (
              <p className="px-5 py-10 text-center text-sm text-white/50">Loading coupons…</p>
            ) : items.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <FaTicketAlt className="mx-auto h-7 w-7 text-white/20" />
                <p className="mt-3 text-sm text-white/55">No coupons yet.</p>
                <p className="mt-1 text-xs text-white/35">
                  Create one on the left and it will be available at checkout immediately.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-white/45">
                    <tr>
                      <th className="px-5 py-3 font-medium">Code</th>
                      <th className="px-5 py-3 font-medium">Discount</th>
                      <th className="px-5 py-3 font-medium">Created</th>
                      <th className="w-16 px-5 py-3 font-medium">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-white/5 text-white/75 last:border-0 hover:bg-white/[0.03]"
                      >
                        <td className="px-5 py-3.5">
                          <span className="rounded-md bg-white/[0.06] px-2.5 py-1 text-[13px] font-semibold tracking-wide text-white">
                            {item.code}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-emerald-300">
                          {inr(item.discountPaise)} off
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-white/45">
                          {new Date(item.createdAt).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => setToDelete(item)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-400/20 text-red-300 transition hover:border-red-400/40 hover:bg-red-500/10"
                            aria-label={`Delete coupon ${item.code}`}
                            title={`Delete ${item.code}`}
                          >
                            <FaTrashAlt className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {toDelete ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-4 sm:items-center">
          <div
            className="absolute inset-0"
            onClick={() => !deleting && setToDelete(null)}
          />
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-[#1b1c20] p-6 shadow-2xl">
            <h2 className="font-display text-xl">Delete coupon?</h2>
            <p className="mt-2 text-sm text-white/60">
              Coupon <span className="font-semibold text-white">{toDelete.code}</span> will stop
              working at checkout immediately. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setToDelete(null)}
                className="rounded-full border border-white/15 px-4 py-2 text-sm hover:bg-white/5 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="rounded-full bg-maroon px-4 py-2 text-sm font-semibold text-white hover:bg-maroon-deep disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Delete coupon"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
