"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FaArrowRight,
  FaBox,
  FaCheck,
  FaCopy,
  FaFileAlt,
  FaHeadset,
  FaInfoCircle,
  FaUser,
} from "react-icons/fa";
import { NewspaperLogo } from "@/components/NewspaperWall";
import {
  trackAddPaymentInfo,
  trackBeginCheckout,
  trackPaymentAbandoned,
  trackPaymentFailed,
  trackPurchase,
  type CheckoutParams,
  type DataLayerItem,
} from "@/lib/datalayer";
import type { Newspaper } from "@/lib/data";
import { postEnquiry } from "@/lib/enquiry-api";
import {
  isValidEmail,
  isValidIndianMobile,
  parseEnquiry,
  type EnquiryFieldErrors,
} from "@/lib/enquiry-schema";
import {
  calculateNameChangeLineQuote,
  NAME_CHANGE_CHARS_PER_LINE,
} from "@/lib/name-change-pricing";
import { calculatePricing, formatInr, nameChangeGstRate } from "@/lib/pricing";
import { applyCouponDiscount, type Coupon } from "@/lib/coupons";
import { wrapTextLines } from "@/lib/text-lines";
import {
  openRazorpayCheckout,
  PaymentCancelledError,
  type RazorpayPaymentResponse,
} from "@/lib/razorpay-client";
import { SITE } from "@/lib/site";

export type NameChangeBooking = {
  city: string;
  papers: Newspaper[];
  label: string;
  unit: string;
  rate?: number;
  mrp?: number;
  baseLines?: number;
  extraLineRate?: number;
};

type PaymentStatus =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "paying" }
  | { kind: "verifying" }
  | { kind: "draft" }
  | { kind: "error"; message: string }
  | {
      kind: "success";
      paymentId: string;
      emailSent: boolean;
      adminNotified: boolean;
      savedInbox: boolean;
      warning?: string;
    };

function inr(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

// A printed classified line fits 28 characters. Words are never broken unless
// a single word is longer than a whole line. Shared with the server-side quote.
const AD_LINE_CHARS = NAME_CHANGE_CHARS_PER_LINE;

type Gender = "male" | "female";
type GuardianKind = "father" | "mother" | "husband";
type AgeGroup = "adult" | "minor";
type Lang = "english" | "hindi";

const PLACEHOLDER = {
  oldName: "e.g., Rahul Kumar",
  newName: "e.g., Rahul Sharma",
  address: "House No., Street/Block, Locality, City, State & Pincode",
};

const inputClass =
  "w-full rounded-xl border border-line bg-white px-3.5 py-3 text-base text-ink outline-none transition placeholder:text-charcoal/50 focus:border-maroon/60 focus:ring-2 focus:ring-maroon/20 sm:text-sm";

function relationLabel(gender: Gender, kind: GuardianKind, lang: Lang) {
  if (kind === "husband") {
    return lang === "hindi" ? { short: "पत्नी", phrase: "पत्नी" } : { short: "W/o", phrase: "Wife of" };
  }
  if (gender === "female") {
    return lang === "hindi" ? { short: "पुत्री", phrase: "पुत्री" } : { short: "D/o", phrase: "Daughter of" };
  }
  return lang === "hindi" ? { short: "पुत्र", phrase: "पुत्र" } : { short: "S/o", phrase: "Son of" };
}

function guardianFieldLabel(kind: GuardianKind) {
  if (kind === "mother") return "Mother's name";
  if (kind === "husband") return "Husband's name";
  return "Father's name";
}

function guardianFullLabel(kind: GuardianKind) {
  if (kind === "mother") return "Mother's Full Name";
  if (kind === "husband") return "Husband's Full Name";
  return "Father's Full Name";
}

function childNoun(gender: Gender, lang: Lang) {
  if (gender === "female") {
    return lang === "hindi" ? "पुत्री" : "daughter";
  }
  return lang === "hindi" ? "पुत्र" : "son";
}

function todayValue() {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function NoticeBuilder({
  booking,
}: {
  cities?: string[];
  booking?: NameChangeBooking;
}) {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("english");
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("adult");
  const [gender, setGender] = useState<Gender>("male");
  const [guardianKind, setGuardianKind] = useState<GuardianKind>("father");
  const [oldName, setOldName] = useState("");
  const [guardian, setGuardian] = useState("");
  const [newName, setNewName] = useState("");
  const [address, setAddress] = useState("");
  const [releaseDate, setReleaseDate] = useState("");

  const [contact, setContact] = useState({ mobile: "", email: "" });
  const [fieldErrors, setFieldErrors] = useState<EnquiryFieldErrors>({});
  const [error, setError] = useState("");
  const [status, setStatus] = useState<PaymentStatus>({ kind: "idle" });
  const [draftId, setDraftId] = useState<string | null>(null);
  const [draftKey, setDraftKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  // When set, the user has hand-edited the ad matter and it no longer follows
  // the generated wording until they reset it.
  const [customNotice, setCustomNotice] = useState<string | null>(null);
  const [editMatterOpen, setEditMatterOpen] = useState(false);
  // Coupon applied to the payment summary. The server re-reads the code from
  // the admin-managed coupon list and decides the final amount, so this is only
  // the live preview.
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const rel = relationLabel(gender, guardianKind, lang);
  const edition = booking?.city;
  const isMinor = ageGroup === "minor";
  const busy =
    status.kind === "saving" || status.kind === "paying" || status.kind === "verifying";

  const generatedNotice = useMemo(() => {
    const oldN = oldName.trim();
    const newN = newName.trim();
    const addr = address.trim() || edition || "";
    const guard = guardian.trim();

    // Don't show a sample person's notice by default — wait until the user
    // fills the required details so the preview stays generic and empty.
    if (!oldN || !newN || !guard || !addr) return "";

    // Delhi editions require the "for all purposes" wording; other cities keep
    // the shorter notice. Applied only to the auto-generated matter — the user
    // can still edit the ad matter directly.
    const includePurpose = edition === "Delhi";
    const englishPurpose = includePurpose ? " for all purposes" : "";
    const hindiPurpose = includePurpose ? ", सभी प्रयोजनों के लिए" : "";

    if (isMinor) {
      const parent = guard;
      const child = childNoun(gender, lang);

      if (lang === "hindi") {
        return `मैं, ${parent}, निवासी ${addr}, ने अपने नाबालिग ${child} का नाम ${oldN} से बदलकर ${newN} रख दिया है${hindiPurpose}।`;
      }

      return `I, ${parent}, R/o ${addr}, have changed my minor ${child}'s name from ${oldN} to ${newN}${englishPurpose}.`;
    }

    if (lang === "hindi") {
      return `मैं, ${oldN}, ${rel.short} ${guard}, निवासी ${addr}, ने अपना नाम बदलकर ${newN} रख लिया है${hindiPurpose}।`;
    }

    return `I, ${oldN}, ${rel.short} ${guard}, R/o ${addr}, have changed my name to ${newN}${englishPurpose}.`;
  }, [
    lang,
    isMinor,
    rel.short,
    gender,
    oldName,
    guardian,
    newName,
    address,
    edition,
  ]);

  const notice = customNotice ?? generatedNotice;
  // One continuous preview column: every wrapped line is stacked below the
  // previous one, with no block divisions or labels.
  const previewLines = useMemo(() => wrapTextLines(notice, AD_LINE_CHARS), [notice]);
  const totalLines = previewLines.length;

  // The package covers its included lines. Every extra line — even one holding
  // a single word — adds the package's extra-line rate (20% of base by default).
  // The server recalculates the same quote from the same package data.
  const lineQuote = booking?.rate
    ? calculateNameChangeLineQuote(booking.rate, notice, {
        baseLines: booking.baseLines,
        extraLineRate: booking.extraLineRate,
        charsPerLine: AD_LINE_CHARS,
      })
    : null;
  const adRate = lineQuote?.rate ?? booking?.rate;
  const pricing = adRate
    ? calculatePricing(adRate, { gstRate: nameChangeGstRate(booking?.city) })
    : null;
  // The coupon is a flat discount off the final payable amount.
  const payablePricing =
    pricing && appliedCoupon ? applyCouponDiscount(pricing, appliedCoupon) : pricing;

  function setGenderAndKind(next: Gender) {
    setGender(next);
    if (next === "male" && guardianKind === "husband") setGuardianKind("father");
  }

  async function copyNotice() {
    try {
      await navigator.clipboard.writeText(notice);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function applyCoupon() {
    const code = couponInput.trim();
    if (!code) {
      setCouponError("Enter a coupon code.");
      return;
    }

    setCouponLoading(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        coupon?: Coupon;
        error?: string;
      };

      if (!res.ok || !data.coupon) {
        setAppliedCoupon(null);
        setCouponError(data.error || "This coupon code is not valid.");
        return;
      }

      setAppliedCoupon(data.coupon);
      setCouponInput(data.coupon.code);
    } catch {
      setCouponError("Could not check this coupon. Please try again.");
    } finally {
      setCouponLoading(false);
    }
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  }

  function updateMobile(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 10);
    setContact((c) => ({ ...c, mobile: digits }));
    setFieldErrors((f) => ({
      ...f,
      mobile: f.mobile
        ? /^[6-9]\d{9}$/.test(digits)
          ? undefined
          : "Enter a valid 10-digit Indian mobile number"
        : undefined,
    }));
  }

  function validateMobile() {
    const value = contact.mobile.trim();
    if (!value) {
      setFieldErrors((f) => ({ ...f, mobile: "Enter your mobile number" }));
      return;
    }
    if (!isValidIndianMobile(value)) {
      setFieldErrors((f) => ({
        ...f,
        mobile: "Enter a valid 10-digit Indian mobile number",
      }));
      return;
    }
    setFieldErrors((f) => ({ ...f, mobile: undefined }));
  }

  function updateEmail(value: string) {
    setContact((c) => ({ ...c, email: value }));
    setFieldErrors((f) => ({
      ...f,
      email: f.email ? (isValidEmail(value) ? undefined : "Enter a valid email address") : undefined,
    }));
  }

  function validateEmail() {
    const value = contact.email.trim();
    if (!value) {
      setFieldErrors((f) => ({ ...f, email: "Enter your email address" }));
      return;
    }
    if (!isValidEmail(value)) {
      setFieldErrors((f) => ({ ...f, email: "Enter a valid email address" }));
      return;
    }
    setFieldErrors((f) => ({ ...f, email: undefined }));
  }

  async function submit() {
    setError("");

    if (!oldName.trim() || !newName.trim() || !address.trim()) {
      setError("Please fill the previous name, new name and address.");
      return;
    }

    if (!guardian.trim()) {
      setError(
        isMinor
          ? "Please fill the father's or mother's name."
          : "Please fill the father's, mother's or husband's name.",
      );
      return;
    }

    if (!releaseDate) {
      setError("Please select the release date.");
      return;
    }

    if (releaseDate < todayValue()) {
      setError("Release date cannot be in the past.");
      return;
    }

    if (notice.trim().length < 10) {
      setError("Please enter the ad matter (at least a few words).");
      return;
    }

    const details = {
      oldName: oldName.trim(),
      guardian: guardian.trim(),
      newName: newName.trim(),
      address: address.trim(),
      releaseDate,
    };

    const relationLine = isMinor
      ? `${guardianFieldLabel(guardianKind)}: ${details.guardian}`
      : `Relation: ${rel.short} ${details.guardian} (${guardianFieldLabel(guardianKind)})`;

    const message = [
      "Change of Name request",
      "",
      booking ? `City: ${booking.city}` : "",
      booking ? `Selected paper: ${booking.label}` : "",
      booking ? `Package: ${booking.unit}` : "",
      booking?.rate
        ? `Package rate: ${inr(booking.rate)}`
        : "",
      lineQuote && lineQuote.extraLines > 0
        ? `Extra Line Charge (${lineQuote.extraLines}): ${inr(lineQuote.extraLineAmount)}`
        : "",
      pricing ? `GST: ${formatInr(pricing.gstPaise)}` : "",
      pricing ? `Convenience charge: ${formatInr(pricing.conveniencePaise)}` : "",
      appliedCoupon && payablePricing
        ? `Coupon: ${appliedCoupon.code} (-${formatInr(payablePricing.discountPaise ?? 0)})`
        : "",
      payablePricing ? `Total payable: ${formatInr(payablePricing.totalPaise)}` : "",
      isMinor
        ? "Applicant type / Age category: Minor (Below 18 years)"
        : "Applicant type / Age category: Adult (18+ years)",
      isMinor ? `Child's previous name: ${details.oldName}` : `Previous name: ${details.oldName}`,
      isMinor ? `Child's new name: ${details.newName}` : `New name: ${details.newName}`,
      `Gender: ${gender === "female" ? "Female" : "Male"}`,
      relationLine,
      `Address: ${details.address}`,
      `Release date: ${details.releaseDate}`,
      `Language: ${lang === "hindi" ? "Hindi" : "English"}`,
      "",
      "Draft notice:",
      notice,
    ]
      .filter((line) => line !== "")
      .join("\n");

    const payload = {
      name: isMinor ? details.guardian : details.oldName,
      mobile: contact.mobile,
      email: contact.email,
      message,
      category: "Change of Name",
      source: "category" as const,
    };

    const parsed = parseEnquiry(payload);
    if (!parsed.ok) {
      setFieldErrors(parsed.fields);
      setError(parsed.error);
      return;
    }

    if (!booking?.rate) {
      setError("Online payment is not available for this package. Please call the desk.");
      return;
    }

    const { name: customerName, mobile, email } = parsed.data;
    const currentDraftKey = `${mobile}|${email}|${message}`;
    // Kept outside the try block so failed/abandoned payments can still be
    // reported to the data layer with the order details.
    let placedOrder: CheckoutParams | null = null;

    setFieldErrors({});
    setError("");
    setStatus({ kind: "saving" });

    try {
      let activeDraftId = draftId;

      // Step 1: save the draft in the admin panel before any payment. The admin is
      // emailed immediately with "payment pending" and again after payment succeeds.
      if (!activeDraftId || draftKey !== currentDraftKey) {
        const { ok, data } = await postEnquiry({
          name: customerName,
          mobile,
          email,
          message,
          category: "Change of Name",
          source: "category",
          notifyAdmin: true,
          paymentPending: true,
        });

        if (!ok) {
          setFieldErrors(data.fields ?? {});
          throw new Error(data.error || "Could not save your draft. Please try again.");
        }

        if (!data.id) {
          throw new Error("Could not save your draft. Please try again.");
        }

        activeDraftId = String(data.id);
        setDraftId(activeDraftId);
        setDraftKey(currentDraftKey);
      }

      // Step 2: take payment for the selected package (base + GST + convenience charge).
      setStatus({ kind: "paying" });

      const orderRes = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: "name-change",
          name: customerName,
          email,
          phone: mobile,
          city: booking.city,
          papers: booking.papers.map((paper) => paper.slug),
          purpose: booking.label,
          content: notice,
          coupon: appliedCoupon?.code,
        }),
      });
      const order = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok) {
        throw new Error(order.error || "Could not start payment. Please try again.");
      }

      // Currency values in the data layer are major units (rupees); Razorpay
      // and the pricing helpers work in paise.
      const total = Number(
        ((order.pricing?.totalPaise ?? payablePricing?.totalPaise ?? 0) / 100).toFixed(2),
      );
      const items: DataLayerItem[] = [
        {
          item_id: `name-change-${booking.city.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          item_name: booking.label,
          item_category: "Change of Name",
          item_variant: booking.unit,
          price: total,
          quantity: 1,
        },
      ];
      const checkoutParams: CheckoutParams = {
        currency: order.currency || "INR",
        value: total,
        items,
        order_id: order.orderId,
        city: booking.city,
        package_name: booking.unit,
        gst_amount: Number(((order.pricing?.gstPaise ?? payablePricing?.gstPaise ?? 0) / 100).toFixed(2)),
        convenience_charge: Number(
          ((order.pricing?.conveniencePaise ?? payablePricing?.conveniencePaise ?? 0) / 100).toFixed(2),
        ),
      };
      placedOrder = checkoutParams;
      trackBeginCheckout(checkoutParams);
      trackAddPaymentInfo({ ...checkoutParams, payment_type: "razorpay" });

      const payment: RazorpayPaymentResponse = await openRazorpayCheckout({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        orderId: order.orderId,
        description: booking.label,
        prefill: {
          name: customerName,
          email,
          contact: mobile,
        },
        notes: {
          city: booking.city,
          papers: booking.label,
        },
      });

      setStatus({ kind: "verifying" });

      const verifyRes = await fetch("/api/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payment, enquiryId: activeDraftId, message }),
      });
      const verified = await verifyRes.json().catch(() => ({}));
      if (!verifyRes.ok) {
        throw new Error(verified.error || "Payment verification failed.");
      }

      const paymentRef = verified.paymentId || payment.razorpay_payment_id;
      setStatus({
        kind: "success",
        paymentId: paymentRef,
        emailSent: Boolean(verified.emailSent),
        adminNotified: Boolean(verified.adminNotified),
        savedInbox: Boolean(verified.savedToInbox),
        warning: verified.warning,
      });
      trackPurchase({
        ...checkoutParams,
        transaction_id: paymentRef,
      });

      // Send the customer to a dedicated confirmation page with the details
      // they need to refer to later. Keep the inline success panel above as a
      // fallback in case navigation is interrupted.
      const thanks = new URLSearchParams({
        ref: String(paymentRef ?? ""),
        city: booking.city,
        papers: booking.label,
        date: releaseDate,
        amount: String(Math.round(total * 100)),
      });
      thanks.set("mail", verified.emailSent ? "1" : "0");
      router.push(`/name-change/thank-you?${thanks.toString()}`);
    } catch (err) {
      if (err instanceof PaymentCancelledError) {
        if (placedOrder) trackPaymentAbandoned(placedOrder);
        setStatus({ kind: "draft" });
        return;
      }
      const message = err instanceof Error ? err.message : "Payment could not be completed.";
      if (placedOrder) trackPaymentFailed({ ...placedOrder, reason: message });
      setStatus({ kind: "error", message });
    }
  }

  const packageLanguages = booking
    ? Array.from(new Set(booking.papers.map((paper) => paper.language)))
    : [];
  const packageSubtitle = booking
    ? booking.unit === "Both ads"
      ? `Combo Offer · ${packageLanguages.join(" + ")} Daily`
      : `${packageLanguages.join(" + ")} Daily`
    : "";

  return (
    <div id="compose-fields" className="mx-auto w-full max-w-4xl min-w-0 scroll-mt-24">
      <div>
        <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
          Draft Your Name Change Ad
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-charcoal sm:text-base">
          Fill in the details below. Your legal advertisement matter updates automatically in the
          live newspaper preview.
        </p>
      </div>

      <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_10px_30px_rgba(26,26,26,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-maroon/[0.07] text-maroon">
              <FaFileAlt className="h-4 w-4" aria-hidden />
            </span>
            <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
              Applicant &amp; Advertisement Details
            </h2>
          </div>
          <span className="inline-flex items-center rounded-full border border-maroon/25 bg-maroon/[0.04] px-3 py-1 text-[11px] font-semibold text-maroon">
            Fields with * are required
          </span>
        </div>

        <div className="space-y-5 px-5 py-5 sm:px-6 sm:py-6">
          <fieldset>
            <legend className="mb-2 text-sm font-bold text-ink">
              Applicant Category <span className="text-maroon">*</span>
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <CategoryRadio
                checked={ageGroup === "adult"}
                onChange={() => setAgeGroup("adult")}
                label="Adult (18+ Years)"
              />
              <CategoryRadio
                checked={ageGroup === "minor"}
                onChange={() => {
                  setAgeGroup("minor");
                  if (guardianKind === "husband") setGuardianKind("father");
                }}
                label="Minor (Below 18)"
              />
            </div>
            <p className="mt-2 text-xs text-charcoal">
              {isMinor
                ? "Notice will be published by the father or mother."
                : "Notice will be published in the person's own name."}
            </p>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={isMinor ? "Child's Previous Name" : "Previous / Old Name"} required>
              <input
                value={oldName}
                onChange={(e) => setOldName(e.target.value)}
                placeholder={PLACEHOLDER.oldName}
                maxLength={80}
                className={inputClass}
              />
            </Field>
            <Field label={isMinor ? "Child's New Name" : "New / Changed Name"} required>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={PLACEHOLDER.newName}
                maxLength={80}
                className={inputClass}
              />
            </Field>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-bold text-ink">
              {isMinor ? "Child's Gender" : "Gender"} <span className="text-maroon">*</span>
            </legend>
            <div className="flex flex-wrap gap-2.5">
              <PillRadio
                checked={gender === "male"}
                onChange={() => setGenderAndKind("male")}
                label="Male"
                icon={<FaUser className="h-3.5 w-3.5" aria-hidden />}
              />
              <PillRadio
                checked={gender === "female"}
                onChange={() => setGenderAndKind("female")}
                label="Female"
                icon={<FaUser className="h-3.5 w-3.5" aria-hidden />}
              />
            </div>
          </fieldset>

          <fieldset className="rounded-xl border border-line bg-paper/50 p-4 sm:p-5">
            <legend className="px-1 text-sm font-bold text-ink">
              Relation Type <span className="text-maroon">*</span>
            </legend>
            <div className="flex flex-wrap gap-2.5">
              <PillRadio
                checked={guardianKind === "father"}
                onChange={() => setGuardianKind("father")}
                label={
                  gender === "female" ? "Father's Name (D/o)" : "Father's Name (S/o)"
                }
              />
              <PillRadio
                checked={guardianKind === "mother"}
                onChange={() => setGuardianKind("mother")}
                label="Mother's Name"
              />
              {isMinor ? null : (
                <PillRadio
                  checked={guardianKind === "husband"}
                  onChange={() => setGuardianKind("husband")}
                  label="Husband's Name (W/o)"
                  disabled={gender === "male"}
                />
              )}
            </div>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.1em] text-charcoal">
                {guardianFullLabel(guardianKind)} <span className="text-maroon">*</span>
              </span>
              <input
                value={guardian}
                onChange={(e) => setGuardian(e.target.value)}
                placeholder={`Enter ${guardianFullLabel(guardianKind).toLowerCase()}`}
                maxLength={80}
                aria-label={guardianFieldLabel(guardianKind)}
                className={inputClass}
              />
            </label>
          </fieldset>

          <div>
            <Field label="Complete Residential Address" required>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={PLACEHOLDER.address}
                maxLength={200}
                rows={3}
                className={`${inputClass} resize-y`}
              />
            </Field>
            <p className="mt-1.5 text-xs text-charcoal">
              Ensure the address matches your Aadhaar Card or supporting ID proof.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mobile Number" required error={fieldErrors.mobile}>
              <div
                className={`flex overflow-hidden rounded-xl border bg-white transition focus-within:border-maroon/60 focus-within:ring-2 focus-within:ring-maroon/20 ${
                  fieldErrors.mobile ? "border-maroon" : "border-line"
                }`}
              >
                <span className="inline-flex shrink-0 items-center border-r border-line bg-paper px-3 text-sm font-semibold text-charcoal">
                  +91
                </span>
                <input
                  value={contact.mobile}
                  onChange={(e) => updateMobile(e.target.value)}
                  onBlur={validateMobile}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  aria-invalid={Boolean(fieldErrors.mobile)}
                  className="min-w-0 flex-1 bg-transparent px-3.5 py-3 text-base text-ink outline-none placeholder:text-charcoal/50 sm:text-sm"
                />
              </div>
            </Field>

            <Field label="Email Address" required error={fieldErrors.email}>
              <input
                value={contact.email}
                onChange={(e) => updateEmail(e.target.value)}
                onBlur={validateEmail}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={160}
                aria-invalid={Boolean(fieldErrors.email)}
                className={`${inputClass} ${fieldErrors.email ? "border-maroon" : ""}`}
              />
            </Field>
          </div>

          <Field label="Preferred Date of Release" required>
            <input
              value={releaseDate}
              onChange={(e) => setReleaseDate(e.target.value)}
              type="date"
              min={todayValue()}
              onBlur={(e) => setReleaseDate(e.target.value)}
              className={`${inputClass} max-w-xs`}
            />
          </Field>

          <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <FaInfoCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                Publication Deadline &amp; Documents
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-950/80">
                Next-day publication booking closes at{" "}
                <span className="font-semibold">5:00 PM IST</span>. You do not need to upload
                documents right now—you can easily share your Affidavit, PAN, or Aadhaar copy later
                via WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {booking ? (
        <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_10px_30px_rgba(26,26,26,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[linear-gradient(120deg,#7a0a1c_0%,#c8102e_100%)] px-5 py-3.5 text-white sm:px-6">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em]">
              <FaBox className="h-3.5 w-3.5" aria-hidden /> Selected Package
            </p>
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[10px] font-semibold text-white">
              {booking.city} Edition
            </span>
          </div>
          <div className="px-5 py-5 sm:px-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
                  {booking.label}
                </h2>
                <p className="mt-1 text-sm text-charcoal">{packageSubtitle}</p>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                {booking.mrp && booking.rate && booking.mrp > booking.rate ? (
                  <p className="text-xs font-medium text-charcoal line-through">
                    {inr(booking.mrp)}
                  </p>
                ) : null}
                <p className="font-display text-2xl font-bold leading-none text-maroon sm:text-3xl">
                  {booking.rate ? inr(booking.rate) : "On request"}
                </p>
                <p className="mt-1 text-[11px] text-charcoal">
                  for {booking.baseLines ?? 5} lines
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {booking.papers.map((paper) => (
                <span
                  key={paper.slug}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-paper/60 px-3"
                >
                  <NewspaperLogo
                    paper={paper}
                    className="h-6 max-w-[7rem] object-contain"
                  />
                </span>
              ))}
            </div>

            <p className="mt-5 border-t border-line pt-3 text-[11px] leading-relaxed text-charcoal/80">
              Disclaimer: AD2Print is an independent authorized booking platform facilitating
              advertisements for newspapers mentioned above.
            </p>
          </div>
        </section>
      ) : null}

      <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_10px_30px_rgba(26,26,26,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-maroon" aria-hidden />
            <h2 className="font-display text-lg font-semibold text-ink sm:text-xl">
              Live Ad Preview
            </h2>
          </div>
          <div className="flex overflow-hidden rounded-full border border-line bg-paper p-0.5">
            {(["english", "hindi"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setLang(value)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  lang === value
                    ? "bg-white text-maroon shadow-sm"
                    : "text-charcoal hover:text-maroon"
                }`}
              >
                {value === "english" ? "English" : "हिंदी"}
              </button>
            ))}
          </div>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <div
            role="group"
            aria-label="Advertisement preview"
            className="rounded-xl border border-[#eadfcd] bg-[#fbf8f1] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:p-5"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#eadfcd] pb-2.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6f6558]">
                Change of Name
              </p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#9a8f7f]">
                Indicative Preview
              </p>
            </div>

            {previewLines.length ? (
              // One continuous justified column: every line sits below the
              // previous one, words spread with space-between so each line
              // ends flush at the right edge. Only the final line stays
              // natural, exactly as in print.
              <div className="mx-auto mt-3 flex w-fit max-w-full flex-col font-serif text-[14px] leading-[1.65] text-[#111] sm:text-[15px]">
                {previewLines.map((line, lineIndex) => (
                  <div
                    key={lineIndex}
                    className={`flex min-h-[1.65em] gap-[0.25em] ${
                      lineIndex === previewLines.length - 1 ? "justify-start" : "justify-between"
                    }`}
                  >
                    {line.split(" ").map((word, wordIndex) => (
                      <span key={wordIndex}>{word}</span>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 min-h-20 font-serif text-sm leading-relaxed text-[#7a7064]">
                Your advertisement text will appear here as you fill the details above.
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink sm:text-sm">
              <input
                type="checkbox"
                checked={editMatterOpen}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setEditMatterOpen(checked);
                  if (!checked) setCustomNotice(null);
                }}
                className="h-4 w-4 accent-maroon"
              />
              Edit ad text manually
            </label>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-maroon/25 bg-maroon/[0.04] px-3 py-1 text-[11px] font-semibold text-maroon">
              Est. Lines: <span className="font-bold">{totalLines}</span>
            </span>
          </div>

          {editMatterOpen ? (
            <div className="mt-3 rounded-xl border border-line bg-paper/50 p-3.5">
              <label
                htmlFor="ad-matter"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-charcoal"
              >
                Ad matter (editable)
              </label>
              <textarea
                id="ad-matter"
                value={notice}
                onChange={(e) => setCustomNotice(e.target.value)}
                rows={5}
                maxLength={600}
                aria-describedby="ad-matter-hint"
                className={`${inputClass} resize-y whitespace-pre-wrap font-normal`}
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span id="ad-matter-hint" className="text-xs text-charcoal">
                  {customNotice === null
                    ? "Auto-generated from your details. You can edit it directly."
                    : "Edited manually."}
                </span>
                {customNotice !== null ? (
                  <button
                    type="button"
                    onClick={() => setCustomNotice(null)}
                    className="text-xs font-semibold text-maroon hover:underline"
                  >
                    Reset to generated
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          {lineQuote && lineQuote.extraLines > 0 ? (
            <p className="mt-2 text-xs leading-snug text-charcoal">
              {lineQuote.extraLines} extra line{lineQuote.extraLines === 1 ? "" : "s"} at{" "}
              {inr(lineQuote.extraLineRate)} each
            </p>
          ) : null}

          {pricing ? (
            <div className="mt-5 rounded-xl border border-line bg-paper/40 px-4 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-ink">Payment Summary</h3>
                <span className="text-[11px] text-charcoal">
                  Includes GST &amp; convenience charge
                </span>
              </div>
              <dl className="mt-2 text-sm">
                <SummaryRow
                  label="Package rate"
                  value={formatInr(Math.round((booking?.rate ?? 0) * 100))}
                />
                {lineQuote && lineQuote.extraLines > 0 ? (
                  <SummaryRow
                    label={`Extra Line Charge (${lineQuote.extraLines})`}
                    value={formatInr(Math.round(lineQuote.extraLineAmount * 100))}
                  />
                ) : null}
                <SummaryRow label="GST" hint="5%" value={formatInr(pricing.gstPaise)} />
                <SummaryRow
                  label="Convenience Charge"
                  value={formatInr(pricing.conveniencePaise)}
                />
                {appliedCoupon ? (
                  <SummaryRow
                    label={`Coupon (${appliedCoupon.code})`}
                    value={`− ${formatInr(payablePricing?.discountPaise ?? 0)}`}
                  />
                ) : null}
              </dl>

              <div className="mt-3 border-t border-line pt-3">
                {appliedCoupon ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-maroon/20 bg-maroon/[0.04] px-3 py-2.5 text-sm text-ink">
                    <span>
                      Coupon <span className="font-semibold">{appliedCoupon.code}</span> applied
                      {" · "}
                      {formatInr(payablePricing?.discountPaise ?? 0)} off
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-xs font-semibold text-maroon hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void applyCoupon();
                    }}
                    className="flex items-stretch gap-2"
                  >
                    <input
                      value={couponInput}
                      onChange={(event) => {
                        setCouponInput(event.target.value);
                        setCouponError("");
                      }}
                      placeholder="Coupon code"
                      maxLength={40}
                      aria-label="Coupon code"
                      className={`${inputClass} flex-1`}
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="rounded-xl border border-maroon px-4 text-sm font-semibold text-maroon transition hover:bg-maroon hover:text-white disabled:opacity-60"
                    >
                      {couponLoading ? "Checking…" : "Apply"}
                    </button>
                  </form>
                )}
                {couponError ? (
                  <p className="mt-2 text-xs font-semibold text-maroon">{couponError}</p>
                ) : null}
              </div>

              {payablePricing ? (
                <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-3">
                  <span className="font-display text-lg font-semibold text-ink">Total Amount</span>
                  <span className="font-display text-2xl font-semibold text-maroon">
                    {formatInr(payablePricing.totalPaise)}
                  </span>
                </div>
              ) : null}
            </div>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-maroon/25 bg-maroon/[0.04] px-4 py-3 text-sm font-medium text-maroon"
            >
              {error}
            </p>
          ) : null}

          {status.kind === "error" ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-maroon/30 bg-maroon/5 px-4 py-3 text-sm text-maroon"
            >
              {status.message}
            </p>
          ) : null}

          {status.kind === "saving" || status.kind === "paying" || status.kind === "verifying" ? (
            <p
              role="status"
              className="mt-4 rounded-xl border border-line bg-paper-2/60 px-4 py-2.5 text-sm text-charcoal"
            >
              {status.kind === "saving"
                ? "Saving your draft in the admin panel…"
                : status.kind === "paying"
                  ? "Draft saved. Opening the payment window…"
                  : "Payment received. Verifying… please do not close this page."}
            </p>
          ) : null}

          {draftId && status.kind !== "success" && status.kind !== "verifying" ? (
            <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
              Draft saved in our admin panel. Complete the payment to confirm your booking.
            </p>
          ) : null}

          {status.kind === "success" ? (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <p className="font-display text-xl text-emerald-800">Payment successful</p>
              <p className="mt-2 text-sm text-charcoal">
                {payablePricing ? `${formatInr(payablePricing.totalPaise)} paid` : "Payment received"}
                . Payment ID: <span className="font-semibold text-ink">{status.paymentId}</span>
              </p>
              <p className="mt-2 text-sm text-charcoal">
                {status.emailSent
                  ? `Payment confirmation sent to ${contact.email}.`
                  : status.warning ||
                    "Payment confirmed, but the confirmation email could not be sent."}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-charcoal">
                {status.adminNotified || status.savedInbox
                  ? "Our desk has received your details and will confirm the wording, paper, and publishing date on WhatsApp."
                  : "Please contact the desk with your payment ID so we can process your booking."}
              </p>
            </div>
          ) : payablePricing ? (
            <div className="mt-5">
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => void copyNotice()}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 text-sm font-semibold text-ink transition hover:border-maroon/35 hover:text-maroon sm:w-44"
                >
                  <FaCopy className="h-3.5 w-3.5" aria-hidden />
                  {copied ? "Copied!" : "Copy Text"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submit()}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-maroon px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(200,16,46,0.25)] transition hover:bg-maroon-deep disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status.kind === "saving"
                    ? "Saving draft…"
                    : status.kind === "paying"
                      ? "Opening payment…"
                      : status.kind === "verifying"
                        ? "Verifying payment…"
                        : "Proceed to Payment"}
                  <FaArrowRight className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-charcoal">
                {appliedCoupon
                  ? `Coupon ${appliedCoupon.code} applied: pay ${formatInr(payablePricing.totalPaise)} only.`
                  : "Your draft is saved before payment. Total includes GST and a convenience charge."}
              </p>
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-line bg-paper-2/40 p-4 text-center">
              <p className="text-sm text-charcoal">
                Online payment is not available for this package. Please call{" "}
                <a
                  href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                  className="font-semibold text-maroon"
                >
                  {SITE.phone}
                </a>{" "}
                to book.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white px-5 py-5 shadow-[0_10px_30px_rgba(26,26,26,0.04)] sm:flex-nowrap sm:px-6">
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-maroon/20 bg-maroon/[0.06] text-maroon">
          <FaHeadset className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal">
            Need Booking Help?
          </p>
          <a
            href={`tel:${SITE.phone.replace(/\s/g, "")}`}
            className="mt-1 block font-display text-lg font-bold text-ink hover:text-maroon"
          >
            {SITE.phone}
          </a>
          <p className="mt-0.5 text-xs text-charcoal">
            <a href={`mailto:${SITE.email}`} className="hover:text-maroon">
              {SITE.email}
            </a>{" "}
            · 10:00 AM – 7:00 PM IST
          </p>
        </div>
      </section>

      <p className="mt-4 text-center text-xs leading-relaxed text-charcoal">
        For urgent bookings, call{" "}
        <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="font-semibold text-maroon">
          {SITE.phone}
        </a>
        . We may be able to book an earlier date.
      </p>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 last:border-b-0">
      <dt className="text-charcoal">
        {label}
        {hint ? (
          <span className="ml-1.5 align-baseline text-[11px] font-normal text-charcoal/70">
            {hint}
          </span>
        ) : null}
      </dt>
      <dd className="max-w-[65%] break-words text-right font-medium text-ink">{value}</dd>
    </div>
  );
}

function CategoryRadio({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-bold transition focus-within:ring-2 focus-within:ring-maroon/20 ${
        checked
          ? "border-maroon bg-maroon/[0.05] text-ink shadow-[0_4px_14px_rgba(200,16,46,0.06)]"
          : "border-line bg-white text-ink hover:border-maroon/35"
      }`}
    >
      <input type="radio" checked={checked} onChange={onChange} className="sr-only" />
      <span
        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
          checked ? "border-maroon bg-maroon text-white" : "border-line bg-white"
        }`}
      >
        {checked ? <FaCheck className="h-2.5 w-2.5" aria-hidden /> : null}
      </span>
      <span>{label}</span>
    </label>
  );
}

function PillRadio({
  checked,
  onChange,
  label,
  icon,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <label
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-maroon/20 ${
        disabled
          ? "cursor-not-allowed border-line bg-paper text-charcoal/50"
          : checked
            ? "cursor-pointer border-maroon bg-maroon/[0.06] text-maroon shadow-sm"
            : "cursor-pointer border-line bg-white text-ink hover:border-maroon/35"
      }`}
    >
      <input
        type="radio"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="sr-only"
      />
      {icon}
      <span>{label}</span>
    </label>
  );
}

function Field({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block text-sm font-bold text-ink">
        {label}
        {required ? <span className="text-maroon"> *</span> : null}
      </span>
      {children}
      {error ? <span className="mt-1.5 block text-xs font-semibold text-maroon">{error}</span> : null}
    </label>
  );
}
