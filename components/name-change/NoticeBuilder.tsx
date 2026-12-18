"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
  oldName: "Previous name",
  newName: "New name",
  address: "House no., street, city, pincode",
};

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-base text-ink outline-none transition placeholder:text-charcoal/80 focus:border-maroon/60 focus:ring-2 focus:ring-maroon/20 sm:text-sm";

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

function formatDate(value: string) {
  if (!value) return "Not selected";
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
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

  return (
    <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div id="compose-fields" className="min-w-0 scroll-mt-24">
        <h2 className="font-display text-2xl text-ink sm:text-3xl">Compose your advertisement</h2>

        <div className="mt-6 space-y-4">
          <fieldset>
            <legend className="mb-1.5 text-[15px] font-bold text-ink">
              Applicant type / Age category <span className="text-maroon">*</span>
            </legend>
            <div className="flex flex-wrap gap-5 text-sm text-ink">
              <Radio
                checked={ageGroup === "adult"}
                onChange={() => setAgeGroup("adult")}
                label="Adult (18+ years)"
              />
              <Radio
                checked={ageGroup === "minor"}
                onChange={() => {
                  setAgeGroup("minor");
                  if (guardianKind === "husband") setGuardianKind("father");
                }}
                label="Minor (Below 18 years)"
              />
            </div>
            <p className="mt-1.5 text-[13px] text-charcoal">
              {isMinor
                ? "Notice will be published by the father or mother."
                : "Notice will be published in the person's own name."}
            </p>
          </fieldset>

          <Field label={isMinor ? "Child's previous name" : "Previous name"} required>
            <input
              value={oldName}
              onChange={(e) => setOldName(e.target.value)}
              placeholder={PLACEHOLDER.oldName}
              maxLength={80}
              className={inputClass}
            />
          </Field>
          <Field label={isMinor ? "Child's new name" : "New name"} required>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={PLACEHOLDER.newName}
              maxLength={80}
              className={inputClass}
            />
          </Field>

          <fieldset>
            <legend className="mb-1.5 text-[15px] font-bold text-ink">
              {isMinor ? "Child's gender" : "Gender"} <span className="text-maroon">*</span>
            </legend>
            <div className="flex flex-wrap gap-5 text-sm text-ink">
              <Radio checked={gender === "male"} onChange={() => setGenderAndKind("male")} label="Male" />
              <Radio checked={gender === "female"} onChange={() => setGenderAndKind("female")} label="Female" />
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-1.5 text-[15px] font-bold text-ink">
              Relation <span className="text-maroon">*</span>
            </legend>
            <div className="flex flex-wrap gap-5 text-sm text-ink">
              <Radio
                checked={guardianKind === "father"}
                onChange={() => setGuardianKind("father")}
                label="Father's name"
              />
              <Radio
                checked={guardianKind === "mother"}
                onChange={() => setGuardianKind("mother")}
                label="Mother's name"
              />
              {isMinor ? null : (
                <Radio
                  checked={guardianKind === "husband"}
                  onChange={() => setGuardianKind("husband")}
                  label="Husband's name"
                  disabled={gender === "male"}
                />
              )}
            </div>
            <input
              value={guardian}
              onChange={(e) => setGuardian(e.target.value)}
              placeholder={guardianFieldLabel(guardianKind)}
              maxLength={80}
              aria-label={guardianFieldLabel(guardianKind)}
              className={`${inputClass} mt-3`}
            />
          </fieldset>

          <Field label="Address" required>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={PLACEHOLDER.address}
              maxLength={200}
              rows={4}
              className={`${inputClass} resize-y`}
            />
          </Field>

          <Field label="Mobile Number" required error={fieldErrors.mobile}>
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
              className={`${inputClass} ${fieldErrors.mobile ? "border-maroon" : ""}`}
            />
          </Field>

          <Field label="Email address" required error={fieldErrors.email}>
            <input
              value={contact.email}
              onChange={(e) => updateEmail(e.target.value)}
              onBlur={validateEmail}
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              maxLength={160}
              aria-invalid={Boolean(fieldErrors.email)}
              className={`${inputClass} ${fieldErrors.email ? "border-maroon" : ""}`}
            />
          </Field>

          <Field label="Release Date / (प्रकाशन की तारीख)" required>
            <input
              value={releaseDate}
              onChange={(e) => setReleaseDate(e.target.value)}
              type="date"
              min={todayValue()}
              onBlur={(e) => setReleaseDate(e.target.value)}
              className={inputClass}
            />
          </Field>
          <p className="text-[13px] leading-relaxed text-charcoal">
            Next-day publication deadline: 5:00 PM
          </p>

          <p className="text-[13px] leading-relaxed text-charcoal">
            You can send the affidavit, PAN, Aadhaar etc. later on WhatsApp.
          </p>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-charcoal">
          For urgent bookings, call {SITE.phone}. We may be able to book an earlier date.
        </p>

        {error ? <p className="mt-4 text-sm text-maroon">{error}</p> : null}

        {status.kind === "error" ? (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-maroon/30 bg-maroon/5 px-4 py-3 text-sm text-maroon"
          >
            {status.message}
          </p>
        ) : null}

        <section className="mt-10 border border-line bg-white">
          <div className="border-b border-line px-5 py-4 sm:px-6">
            <h2 className="font-display text-2xl text-ink sm:text-[28px]">
              Ads Preview &amp; Payment Details
            </h2>
          </div>

          <div className="px-5 py-5 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="ad-matter"
                  className="mb-1.5 block text-[13px] font-bold uppercase tracking-wide text-charcoal"
                >
                  Ad matter (editable)
                </label>
                <textarea
                  id="ad-matter"
                  value={notice}
                  onChange={(e) => setCustomNotice(e.target.value)}
                  rows={7}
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

              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-1">
                  <span className="text-[13px] font-bold uppercase tracking-wide text-charcoal">
                    Ad preview
                  </span>
                </div>
                {/* Preview card mirrors the reference ad-booking UI: white box,
                    centred heading, red indicative note, narrow serif column. */}
                <div
                  role="group"
                  aria-label="Advertisement preview"
                  className="rounded-md border border-line bg-white px-3 py-3 shadow-sm"
                >
                  <p className="text-center text-[13px] font-bold text-ink">Ad Preview</p>
                  <p className="mt-0.5 text-center text-[11px] font-semibold leading-tight text-maroon">
                    (This Is An Indicative Preview Only)
                  </p>

                  {previewLines.length ? (
                    // One continuous justified column: every line sits below the
                    // previous one, words spread with space-between so each line
                    // ends flush at the right edge. Only the final line stays
                    // natural, exactly as in print.
                    <div className="mx-auto mt-3 flex w-fit max-w-full flex-col border-y border-line py-2 font-serif text-[13.5px] leading-[1.5] text-[#111]">
                      {previewLines.map((line, lineIndex) => (
                        <div
                          key={lineIndex}
                          className={`flex min-h-[1.5em] gap-[0.25em] ${
                            lineIndex === previewLines.length - 1
                              ? "justify-start"
                              : "justify-between"
                          }`}
                        >
                          {line.split(" ").map((word, wordIndex) => (
                            <span key={wordIndex}>{word}</span>
                          ))}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mx-auto mt-3 flex min-h-28 w-[15rem] max-w-full items-center justify-center text-center font-serif text-sm text-charcoal">
                      Your advertisement text will appear here.
                    </div>
                  )}

                  <p className="mt-3 text-center text-[13px] font-semibold text-ink">
                    Estimated Line count: <span className="text-maroon">{totalLines}</span>
                  </p>
                  {lineQuote && lineQuote.extraLines > 0 ? (
                    <p className="mt-1 text-center text-[11px] leading-snug text-charcoal">
                      {lineQuote.extraLines} extra line{lineQuote.extraLines === 1 ? "" : "s"} at{" "}
                      {inr(lineQuote.extraLineRate)} each
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] text-charcoal">
                This wording will be printed as shown.
              </span>
              <div className="flex items-center gap-3">
                <div className="flex overflow-hidden rounded-lg border border-line bg-white">
                  {(["english", "hindi"] as const).map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setLang(value)}
                      className={`px-3 py-1 text-xs font-semibold transition ${
                        lang === value ? "bg-maroon text-white" : "text-charcoal hover:text-maroon"
                      }`}
                    >
                      {value === "english" ? "English" : "हिन्दी"}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => void copyNotice()}
                  className="text-xs font-semibold text-maroon hover:underline"
                >
                  {copied ? "Copied" : "Copy text"}
                </button>
              </div>
            </div>

            <dl className="mt-5 text-sm">
              <SummaryRow label="Date of Release" value={formatDate(releaseDate)} />
              <SummaryRow label="Name" value={newName.trim() || oldName.trim() || "—"} />
              <SummaryRow label="Email address" value={contact.email || "—"} />
              <SummaryRow label="Mobile Number" value={contact.mobile || "—"} />
              {pricing ? (
                <>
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
                  <SummaryRow
                    label="GST"
                    hint="5%"
                    value={formatInr(pricing.gstPaise)}
                  />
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
                </>
              ) : null}
            </dl>

            {pricing ? (
              <div className="mt-4 border-t border-line pt-4">
                {appliedCoupon ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">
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
                      className="rounded-lg border border-maroon px-4 text-sm font-semibold text-maroon transition hover:bg-maroon hover:text-white disabled:opacity-60"
                    >
                      {couponLoading ? "Checking…" : "Apply"}
                    </button>
                  </form>
                )}
                {couponError ? (
                  <p className="mt-2 text-xs font-semibold text-maroon">{couponError}</p>
                ) : null}
              </div>
            ) : null}

            {payablePricing ? (
              <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-3">
                <span className="font-display text-lg font-semibold text-ink">Total Amount</span>
                <span className="font-display text-2xl font-semibold text-maroon">
                  {formatInr(payablePricing.totalPaise)}
                </span>
              </div>
            ) : null}

            {status.kind === "saving" ? (
              <p
                role="status"
                className="mt-4 rounded-lg border border-line bg-paper-2/60 px-4 py-2.5 text-sm text-charcoal"
              >
                Saving your draft in the admin panel…
              </p>
            ) : null}

            {status.kind === "paying" ? (
              <p
                role="status"
                className="mt-4 rounded-lg border border-line bg-paper-2/60 px-4 py-2.5 text-sm text-charcoal"
              >
                Draft saved. Opening the payment window…
              </p>
            ) : null}

            {status.kind === "verifying" ? (
              <p
                role="status"
                className="mt-4 rounded-lg border border-line bg-paper-2/60 px-4 py-2.5 text-sm text-charcoal"
              >
                Payment received. Verifying… please do not close this page.
              </p>
            ) : null}

            {draftId && status.kind !== "success" && status.kind !== "verifying" ? (
              <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
                Draft saved in our admin panel. Complete the payment to confirm your booking.
              </p>
            ) : null}

            {status.kind === "success" ? (
              <div className="mt-5 border border-emerald-200 bg-emerald-50 p-5 text-center">
                <p className="font-display text-xl text-emerald-800">Payment successful</p>
                <p className="mt-2 text-sm text-charcoal">
                  {payablePricing ? `${formatInr(payablePricing.totalPaise)} paid` : "Payment received"}. Payment
                  ID: <span className="font-semibold text-ink">{status.paymentId}</span>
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
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submit()}
                  className="btn-primary w-full disabled:opacity-60 sm:w-auto"
                >
                  {status.kind === "saving"
                    ? "Saving draft…"
                    : status.kind === "paying"
                      ? "Opening payment…"
                      : status.kind === "verifying"
                        ? "Verifying payment…"
                        : "Make Payment"}
                </button>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-charcoal">
                  {appliedCoupon
                    ? `Coupon ${appliedCoupon.code} applied: pay ${formatInr(payablePricing.totalPaise)} only.`
                    : "Your draft is saved before payment. Total includes GST and a convenience charge."}
                </p>
              </div>
            ) : (
              <div className="mt-5 border border-line bg-paper-2/40 p-4 text-center">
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
      </div>

      <aside className="min-w-0 space-y-5 lg:sticky lg:top-24 lg:self-start">
        {booking ? (
          <div className="border border-maroon/40 bg-white p-5">
            <h2 className="font-display text-xl text-ink">Your Selected Paper</h2>
            <div className="mt-3 space-y-2 text-sm">
              <p className="text-ink">
                <span className="font-semibold">Paper Name:</span> {booking.label}
              </p>
              <p className="text-ink">
                <span className="font-semibold">Edition:</span> {booking.city}
              </p>
              {booking.rate ? (
                <p className="text-ink">
                  <span className="font-semibold">Package rate:</span>{" "}
                  {formatInr(Math.round(booking.rate * 100))} / {booking.unit}
                </p>
              ) : null}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-3">
              {booking.papers.map((paper) => (
                <span key={paper.slug} className="inline-flex h-8 items-center">
                  <NewspaperLogo paper={paper} />
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <div className="border border-line bg-white p-5">
          <h2 className="font-display text-xl text-ink">Contact Us</h2>
          <p className="mt-2 text-sm text-charcoal">
            Need help? Call{" "}
            <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="font-semibold text-maroon">
              {SITE.phone}
            </a>
          </p>
          <p className="mt-1 text-sm">
            <a href={`mailto:${SITE.email}`} className="text-maroon hover:underline">
              {SITE.email}
            </a>
          </p>
          <p className="mt-3 text-xs leading-relaxed text-charcoal">
            {SITE.hours}. {SITE.cutoff}.
          </p>
        </div>
      </aside>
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
      <dd className="max-w-[65%] text-right font-medium text-ink break-words">{value}</dd>
    </div>
  );
}

function Radio({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <label className={`inline-flex items-center gap-2 ${disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}>
      <input
        type="radio"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="h-4 w-4 accent-maroon"
      />
      <span className="font-semibold">{label}</span>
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
      <span className="mb-1.5 block font-bold text-[15px] text-ink">
        {label}
        {required ? <span className="text-maroon"> *</span> : null}
      </span>
      {children}
      {error ? <span className="mt-1.5 block text-xs font-semibold text-maroon">{error}</span> : null}
    </label>
  );
}
