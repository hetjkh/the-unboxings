import { absoluteUrl, getSiteUrl } from "./seo";

export type BreadcrumbItem = {
  name: string;
  path: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

const BRAND_NAME = "The Unboxing";
const BRAND_EMAIL = "hello@theunboxing.ae";
const BRAND_PHONE = "+971506023071";
const BRAND_SAME_AS = [
  "https://www.linkedin.com/company/the-unboxing/about/",
  "https://www.instagram.com/theunboxing.ae/",
];

function toAbsoluteAssetUrl(src: string | undefined): string {
  if (!src) return absoluteUrl("/og-default.jpg");
  if (/^https?:\/\//i.test(src)) return src;
  return absoluteUrl(src);
}

export function organizationJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: BRAND_NAME,
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/ioc.png"),
    },
    email: BRAND_EMAIL,
    telephone: BRAND_PHONE,
    sameAs: BRAND_SAME_AS,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: BRAND_PHONE,
        email: BRAND_EMAIL,
        contactType: "sales",
        areaServed: ["AE", "SA", "QA", "KW", "BH", "OM"],
        availableLanguage: ["English", "Arabic"],
      },
    ],
  };
}

export function localBusinessJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl}/#localbusiness`,
    name: BRAND_NAME,
    description:
      "Bespoke luxury corporate gifting, executive gift sets, employee welcome kits, custom packaging, and branded merchandise studio in Dubai & the UAE.",
    url: siteUrl,
    image: absoluteUrl("/og-default.jpg"),
    logo: absoluteUrl("/ioc.png"),
    telephone: BRAND_PHONE,
    email: BRAND_EMAIL,
    priceRange: "$$-$$$$",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dubai",
      addressRegion: "Dubai",
      addressCountry: "AE",
    },
    areaServed: [
      { "@type": "City", name: "Dubai" },
      { "@type": "City", name: "Abu Dhabi" },
      { "@type": "Country", name: "United Arab Emirates" },
    ],
    sameAs: BRAND_SAME_AS,
  };
}

export function websiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: BRAND_NAME,
    url: siteUrl,
    publisher: { "@id": `${siteUrl}/#organization` },
    inLanguage: "en-AE",
  };
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqPageJsonLd(items: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function productJsonLd({
  name,
  description,
  image,
  path,
  categoryName,
  sku,
}: {
  name: string;
  description: string;
  image?: string;
  path: string;
  categoryName: string;
  sku: string;
}) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: [toAbsoluteAssetUrl(image)],
    sku,
    category: categoryName,
    url: absoluteUrl(path),
    brand: {
      "@type": "Brand",
      name: BRAND_NAME,
    },
    manufacturer: {
      "@id": `${siteUrl}/#organization`,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "AED",
      availability: "https://schema.org/InStock",
      url: absoluteUrl(path),
      seller: {
        "@id": `${siteUrl}/#organization`,
      },
      areaServed: {
        "@type": "Country",
        name: "United Arab Emirates",
      },
    },
  };
}

export function collectionPageJsonLd({
  name,
  description,
  path,
  items,
}: {
  name: string;
  description: string;
  path: string;
  items: { name: string; path: string; image?: string }[];
}) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: absoluteUrl(path),
    isPartOf: { "@id": `${siteUrl}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.slice(0, 40).map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: absoluteUrl(item.path),
        ...(item.image ? { image: toAbsoluteAssetUrl(item.image) } : {}),
      })),
    },
  };
}

export function articleJsonLd({
  title,
  description,
  image,
  path,
  section,
  datePublished,
  dateModified,
}: {
  title: string;
  description: string;
  image?: string;
  path: string;
  section?: string;
  datePublished?: string;
  dateModified?: string;
}) {
  const siteUrl = getSiteUrl();
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: [toAbsoluteAssetUrl(image)],
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    ...(section ? { articleSection: section } : {}),
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    author: {
      "@type": "Organization",
      name: `${BRAND_NAME} Editorial Team`,
      url: siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: BRAND_NAME,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/ioc.png"),
      },
    },
    inLanguage: "en-AE",
  };
}
