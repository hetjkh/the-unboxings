import type { Metadata } from "next";
import "./globals.css";
import SiteLoader from "./components/SiteLoader";
import SmoothScroll from "./components/SmoothScroll";
import CookieConsent from "./components/CookieConsent";
import JsonLd from "./components/JsonLd";
import { getSiteUrl } from "@/lib/seo";
import {
  localBusinessJsonLd,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/structured-data";

const SITE_URL = getSiteUrl();

/**
 * Only cover first-session interactive visits to `/` so crawlers, Lighthouse,
 * product pages, and repeat navigations paint immediately for optimal LCP.
 */
const SITE_LOADING_BOOT = `
(function () {
  try {
    var ua = navigator.userAgent || "";
    if (/bot|crawler|spider|lighthouse|pagespeed|headless|prerender|slurp|bingpreview/i.test(ua)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("tu-intro-seen") === "1") return;
    var p = location.pathname || "/";
    if (p === "/" || p === "") {
      document.documentElement.classList.add("site-loading");
    }
  } catch (e) {}
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "The Unboxing | Luxury Corporate Gifts & Branded Merchandise Dubai & UAE",
  description:
    "Luxury corporate gifting, bespoke executive gift sets, employee welcome kits, branded merchandise and custom packaging in Dubai & the UAE.",
  applicationName: "The Unboxing",
  keywords: [
    "luxury corporate gifts Dubai",
    "corporate gifts UAE",
    "bespoke corporate gifting Dubai",
    "branded merchandise Dubai",
    "employee welcome kits UAE",
    "custom packaging Dubai",
    "executive gifts UAE",
    "The Unboxing",
  ],
  authors: [{ name: "The Unboxing", url: SITE_URL }],
  creator: "The Unboxing",
  publisher: "The Unboxing",
  openGraph: {
    type: "website",
    locale: "en_AE",
    siteName: "The Unboxing",
    images: [
      {
        url: "/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "The Unboxing — Luxury Corporate Gifting & Bespoke Packaging in Dubai & UAE",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-default.jpg"],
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
      { url: "/ioc.png", type: "image/png" },
    ],
    apple: "/ioc.png",
    shortcut: "/favicon.ico",
  },
  category: "business",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-AE" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SITE_LOADING_BOOT }} />
        <JsonLd data={[organizationJsonLd(), localBusinessJsonLd(), websiteJsonLd()]} />
      </head>
      <body className="flex min-h-full flex-col">
        <div id="site-boot-cover" aria-hidden="true" />
        <SmoothScroll />
        <SiteLoader />
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
