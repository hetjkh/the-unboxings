import type { Metadata } from "next";

/**
 * Canonical site URL for sitemap, robots, Open Graph, etc.
 * Set NEXT_PUBLIC_SITE_URL in production (e.g. https://www.theunboxing.ae).
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (explicit) return explicit;

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim().replace(/\/$/, "");
  if (vercel) return `https://${vercel}`;

  const vercelUrl = process.env.VERCEL_URL?.trim().replace(/\/$/, "");
  if (vercelUrl) return `https://${vercelUrl}`;

  return "https://theunboxing.ae";
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

const DEFAULT_OG_IMAGE = {
  url: "/og-default.jpg",
  width: 1200,
  height: 630,
  alt: "The Unboxing — Luxury Corporate Gifting & Bespoke Branded Experiences UAE",
};

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: string | { url: string; alt?: string; width?: number; height?: number };
  robots?: Metadata["robots"];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
};

/** Per-page title, description, canonical, Open Graph and Twitter tags. */
export function pageMetadata({
  title,
  description,
  path,
  image,
  robots,
  type = "website",
  publishedTime,
  modifiedTime,
}: PageMetadataInput): Metadata {
  const canonical = !path || path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const ogImage =
    typeof image === "string"
      ? { url: image, alt: title }
      : image
        ? { alt: title, ...image }
        : DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type,
      locale: "en_AE",
      siteName: "The Unboxing",
      title,
      description,
      url: canonical,
      images: [ogImage],
      ...(type === "article"
        ? {
            ...(publishedTime ? { publishedTime } : {}),
            ...(modifiedTime ? { modifiedTime } : {}),
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url],
    },
    ...(robots ? { robots } : {}),
  };
}
