import type { Metadata } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import { AppShell } from "@/components/AppShell";
import { JsonLd } from "@/components/JsonLd";
import { organizationJsonLd, websiteJsonLd, DEFAULT_DESCRIPTION, DEFAULT_KEYWORDS, SITE_URL } from "@/lib/seo";
import { SITE } from "@/lib/site";
import "./globals.css";

// Fonts are self-hosted so builds never depend on a Google Fonts response.
// (next/font/google can fail with "queries have exactly one entry" in Turbopack
// when Google returns extensionless /l/font?kit=… URLs — see vercel/next.js#99114.)
// Space Grotesk is the single family used across the whole site. The full
// variable font is self-hosted (not the Google latin subset) so glyphs like
// ₹ and → render in the brand font instead of falling back to a system face.
const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-variable.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AD2PRINT — Book Newspaper Ads Online India",
    template: "%s · AD2PRINT",
  },
  description: DEFAULT_DESCRIPTION,
  keywords: DEFAULT_KEYWORDS,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE_URL }],
  creator: SITE.name,
  publisher: SITE.name,
  category: "advertising",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE.name,
    title: "AD2PRINT — Book Newspaper Ads Online India",
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/og/ad2print-1200x630.png",
        width: 1200,
        height: 630,
        alt: "AD2PRINT — book newspaper ads in 280+ Indian papers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AD2PRINT — Book Newspaper Ads Online",
    description: DEFAULT_DESCRIPTION,
    images: ["/og/ad2print-1200x630.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png", sizes: "32x32" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: SITE.name,
    statusBarStyle: "default",
  },
  // Local SEO signals for the Ghaziabad / Indirapuram desk.
  other: {
    "geo.region": "IN-UP",
    "geo.placename": "Ghaziabad, Indirapuram",
    "geo.position": "28.6416;77.3708",
    ICBM: "28.6416, 77.3708",
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport = {
  themeColor: "#c8102e",
  width: "device-width",
  initialScale: 1,
};

const GTM_ID = "GTM-NQFQ5KWW";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${spaceGrotesk.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans text-ink">
        {/* Google Tag Manager — canonical snippet. It creates the single data
            layer and queues the gtm.js event before loading the container, so
            "All Pages" triggers fire and later pushes are processed in order. */}
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
        {/* Google Tag Manager — noscript fallback */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
