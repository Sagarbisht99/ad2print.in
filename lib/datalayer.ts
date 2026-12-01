/**
 * Typed helpers for the Google Tag Manager / gtag.js data layer.
 *
 * There must be exactly one `window.dataLayer` array per page. The GTM snippet
 * in `app/layout.tsx` creates it before the container loads; these helpers only
 * reuse that array and never reassign it. Every push carries all of its own
 * variables so a Custom Event trigger in GTM can read them without relying on
 * an earlier push.
 *
 * Events pushed by the name-change payment flow (GA4 ecommerce names):
 *   begin_checkout     - checkout started / Razorpay order created
 *   add_payment_info   - payment window opened with Razorpay
 *   purchase           - payment captured and verified
 *   payment_failed     - custom: payment or verification failed
 *   payment_abandoned  - custom: Razorpay window dismissed by the customer
 *
 * In GTM, create Custom Event triggers for these event names and pass the
 * variables below into a GA4 Event tag (e.g. transaction_id, value, currency,
 * items). No personally identifiable information (name, email, phone) is sent.
 */

type DataLayerPayload = Record<string, unknown> & { event: string };

declare global {
  interface Window {
    dataLayer?: DataLayerPayload[];
  }
}

function push(payload: DataLayerPayload) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

export type DataLayerItem = {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  /** Unit price in major currency units (rupees), not paise. */
  price: number;
  quantity: number;
};

export type CheckoutParams = {
  currency: string;
  /** Order total in major currency units (rupees), not paise. */
  value: number;
  items: DataLayerItem[];
  order_id: string;
  city?: string;
  package_name?: string;
  gst_amount?: number;
  convenience_charge?: number;
};

export function trackBeginCheckout(params: CheckoutParams) {
  push({ event: "begin_checkout", ...params });
}

export function trackAddPaymentInfo(params: CheckoutParams & { payment_type: string }) {
  push({ event: "add_payment_info", ...params });
}

export function trackPurchase(params: CheckoutParams & { transaction_id: string }) {
  push({ event: "purchase", ...params });
}

export function trackPaymentFailed(params: CheckoutParams & { reason: string }) {
  push({ event: "payment_failed", ...params });
}

export function trackPaymentAbandoned(params: CheckoutParams) {
  push({ event: "payment_abandoned", ...params });
}
