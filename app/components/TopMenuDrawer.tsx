"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { NavPayload } from "@/lib/cms/nav";
import {
  defaultByMaterialsLinks,
  defaultIndustriesLinks,
  defaultIndustryFeatures,
  defaultProductFeatures,
  defaultProductsLinks,
  drawerPrimaryLinks,
  secondaryLinks,
  type NavFeature,
  type NavLink,
} from "@/lib/nav/defaults";
import CmsImage from "./CmsImage";

type TopPanel = "main" | "products" | "materials" | "industries";

type TopMenuDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  topOffset?: number;
};

/** Extra product stills so hover previews can show 6 large tiles */
const extraProductStills: NavFeature[] = [
  { name: "Welcome Kits", image: "/bo.webp", href: "/solutions" },
  { name: "Executive Gifts", image: "/products/15.jpg", href: "/products/executive-gifts" },
  { name: "Eco Collection", image: "/products/21.jpg", href: "/products/eco-collection" },
  { name: "Tech & Electronics", image: "/products/07.jpg", href: "/products/tech-electronics" },
  { name: "Luxury Writing", image: "/products/08.jpg", href: "/products/luxury-writing" },
  { name: "Travel", image: "/products/12.jpg", href: "/products/travel-collection" },
  { name: "Awards", image: "/products/18.jpg", href: "/products/awards-recognition" },
  { name: "Drinkware", image: "/products/05.jpg", href: "/products/drinkware" },
  { name: "Office Essentials", image: "/products/10.jpg", href: "/products/office-essentials" },
  { name: "Packaging", image: "/products/22.jpg", href: "/products/packaging-solutions" },
  { name: "Apparel", image: "/products/25.jpg", href: "/products/apparel-uniforms" },
  { name: "Luxury Gifts", image: "/products/16.jpg", href: "/products/luxury-gifts" },
];

const brandStoryPreviews: NavFeature[] = [
  { name: "Brand Stories", image: "/products/01.jpg", href: "/inspiration-gallery" },
  { name: "Selected Work", image: "/products/02.jpg", href: "/inspiration-gallery" },
  { name: "Client Moments", image: "/products/03.jpg", href: "/inspiration-gallery" },
  { name: "Signature Projects", image: "/products/04.jpg", href: "/inspiration-gallery" },
  { name: "Unboxing Stories", image: "/products/06.jpg", href: "/inspiration-gallery" },
  { name: "Crafted Gifts", image: "/products/09.jpg", href: "/inspiration-gallery" },
];

const behindDesignPreviews: NavFeature[] = [
  { name: "Process", image: "/sketch.webp", href: "/behind-the-design" },
  { name: "Workshop", image: "/made-in-italy-workshop.webp", href: "/behind-the-design" },
  { name: "Materials", image: "/materials/tiles/marble.webp", href: "/behind-the-design" },
  { name: "Detail", image: "/products/11.jpg", href: "/behind-the-design" },
  { name: "Making", image: "/products/13.jpg", href: "/behind-the-design" },
  { name: "Finish", image: "/products/14.jpg", href: "/behind-the-design" },
];

const ideasPreviews: NavFeature[] = [
  { name: "Ideas", image: "/products/17.jpg", href: "/resources" },
  { name: "Insights", image: "/products/19.jpg", href: "/resources" },
  { name: "Guides", image: "/products/20.jpg", href: "/resources" },
  { name: "Inspiration", image: "/products/23.jpg", href: "/resources" },
  { name: "Occasions", image: "/products/27.jpg", href: "/resources" },
  { name: "Trends", image: "/products/28.jpg", href: "/resources" },
];

const materialsLibraryPreviews: NavFeature[] = [
  { name: "Acrylic", image: "/materials/tiles/acrylic.webp", href: "/materials" },
  { name: "Leather", image: "/materials/tiles/leather.webp", href: "/materials" },
  { name: "Wood", image: "/materials/tiles/wood.webp", href: "/materials" },
  { name: "Crystal", image: "/materials/tiles/crystal.webp", href: "/materials" },
  { name: "Brass", image: "/materials/tiles/brass.webp", href: "/materials" },
  { name: "Marble", image: "/materials/tiles/marble.webp", href: "/materials" },
];

const industryExtras: NavFeature[] = [
  { name: "Real Estate", image: "/industries/real-estate.webp", href: "/industries" },
  { name: "Hospitality", image: "/industries/hospitality.webp", href: "/industries" },
  { name: "Healthcare", image: "/industries/healthcare.webp", href: "/industries" },
  { name: "Luxury", image: "/industries/luxury.webp", href: "/industries" },
  { name: "Aviation", image: "/industries/aviation.webp", href: "/industries" },
  { name: "Technology", image: "/industries/technology.webp", href: "/industries" },
];

/** Thumbnail per collection category for the visual category rail */
const collectionCategoryThumbs: Record<string, string> = {
  "Tech & Electronics": "/products/07.jpg",
  Drinkware: "/products/05.jpg",
  "Office Essentials": "/products/10.jpg",
  "Executive Gifts": "/products/15.jpg",
  "Eco Collection": "/products/21.jpg",
  "Health & Wellness": "/products/17.jpg",
  "Apparel & Uniforms": "/products/25.jpg",
  Aprons: "/products/27.jpg",
  "Staff ID": "/products/28.jpg",
  Keychains: "/products/29.jpg",
  "Awards & Recognition": "/products/18.jpg",
  "Packaging Solutions": "/products/22.jpg",
  "Luxury Gifts": "/products/16.jpg",
  "Luxury Writing": "/products/08.jpg",
  "Travel Collection": "/products/12.jpg",
};

function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M1 1L11 11M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1" strokeLinecap="square" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1" strokeLinecap="square" />
    </svg>
  );
}

function FeatureGrid({
  items,
  label,
  columns = 3,
}: {
  items: NavFeature[];
  label?: string;
  columns?: number;
}) {
  const shown = items.slice(0, 6);
  return (
    <div>
      {label ? (
        <p className="m-0 mb-5 text-[10px] font-medium tracking-[0.2em] text-black/40 uppercase">
          {label}
        </p>
      ) : null}
      <div
        key={shown.map((i) => i.image).join("|")}
        className="grid gap-5 animate-[previewFade_380ms_ease]"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {shown.map((item) => (
          <Link
            key={`${item.href}-${item.name}-${item.image}`}
            href={item.href}
            className="group flex flex-col no-underline outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f0eeeb]">
              <CmsImage
                src={item.image}
                alt={item.name}
                fill
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 1200px) 28vw, 360px"
              />
            </div>
            <span className="mt-3 text-sm leading-5 tracking-[0.01em] text-black transition-opacity duration-300 group-hover:opacity-65">
              {item.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function LinkList({
  links,
  columns = 4,
  onHoverLink,
  onLeaveLinks,
}: {
  links: NavLink[];
  columns?: number;
  onHoverLink?: (link: NavLink) => void;
  onLeaveLinks?: () => void;
}) {
  return (
    <ul
      className="m-0 grid list-none gap-x-10 gap-y-0 p-0"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      onMouseLeave={onLeaveLinks}
    >
      {links.map((link) => (
        <li key={link.href + link.label}>
          <Link
            href={link.href}
            onMouseEnter={() => onHoverLink?.(link)}
            onFocus={() => onHoverLink?.(link)}
            className="block py-2 text-sm leading-5 text-black/80 no-underline transition-colors hover:text-black"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CollectionCategoryRail({
  links,
  activeHref,
  onHoverLink,
  onLeaveLinks,
  onNavigate,
  thumbFor,
}: {
  links: NavLink[];
  activeHref?: string | null;
  onHoverLink?: (link: NavLink) => void;
  onLeaveLinks?: () => void;
  onNavigate?: () => void;
  thumbFor: (link: NavLink) => string;
}) {
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0" onMouseLeave={onLeaveLinks}>
      {links.map((link, index) => {
        const active = activeHref === link.href;
        const thumb = thumbFor(link);
        return (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              onClick={onNavigate}
              onMouseEnter={() => onHoverLink?.(link)}
              onFocus={() => onHoverLink?.(link)}
              className={`group relative flex items-center gap-4 overflow-hidden rounded-sm no-underline transition-[background-color,transform] duration-300 ease-out ${
                active ? "bg-black/[0.04]" : "bg-transparent hover:bg-black/[0.03]"
              }`}
            >
              <span
                className={`w-8 shrink-0 pl-1 text-[10px] font-medium tracking-[0.14em] transition-colors duration-300 ${
                  active ? "text-black" : "text-black/30 group-hover:text-black/55"
                }`}
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="relative h-14 w-14 shrink-0 overflow-hidden bg-[#f0eeeb] sm:h-16 sm:w-16">
                <CmsImage
                  src={thumb}
                  alt=""
                  fill
                  className={`object-cover object-center transition-transform duration-700 ease-out ${
                    active ? "scale-105" : "scale-100 group-hover:scale-110"
                  }`}
                  sizes="64px"
                />
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-300 ${
                    active ? "bg-black/0" : "bg-black/10 group-hover:bg-black/0"
                  }`}
                />
              </span>

              <span className="min-w-0 flex-1 py-3 pr-3">
                <span
                  className={`block text-[13px] leading-5 tracking-[0.02em] transition-colors duration-300 sm:text-sm ${
                    active ? "text-black" : "text-black/70 group-hover:text-black"
                  }`}
                >
                  {link.label}
                </span>
                <span
                  className={`mt-1 block h-px origin-left bg-black transition-transform duration-500 ease-out ${
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                  style={{ width: "2.5rem" }}
                  aria-hidden="true"
                />
              </span>

              <span
                aria-hidden="true"
                className={`pr-3 text-sm transition-[opacity,transform] duration-300 ${
                  active
                    ? "translate-x-0 opacity-100"
                    : "translate-x-[-4px] opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                }`}
              >
                →
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function takeSix(items: NavFeature[]): NavFeature[] {
  if (items.length >= 6) return items.slice(0, 6);
  const padded = [...items];
  let i = 0;
  while (padded.length < 6 && items.length) {
    padded.push({ ...items[i % items.length], name: `${items[i % items.length].name}` });
    i += 1;
  }
  return padded.slice(0, 6);
}

export default function TopMenuDrawer({ isOpen, onClose, topOffset = 72 }: TopMenuDrawerProps) {
  const drawerRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelTriggerRef = useRef<HTMLButtonElement | null>(null);
  const [activePanel, setActivePanel] = useState<TopPanel>("main");
  const [hoveredNav, setHoveredNav] = useState<string>("Collections");
  const [hoveredLink, setHoveredLink] = useState<NavLink | null>(null);
  const [productsLinks, setProductsLinks] = useState(defaultProductsLinks);
  const [productFeatures, setProductFeatures] = useState(defaultProductFeatures);
  const [byMaterialsLinks, setByMaterialsLinks] = useState(defaultByMaterialsLinks);
  const navLoadedRef = useRef(false);

  useEffect(() => {
    if (!isOpen || navLoadedRef.current) return;
    let cancelled = false;
    fetch("/api/nav")
      .then((response) => response.json())
      .then((nav: NavPayload) => {
        if (cancelled) return;
        navLoadedRef.current = true;
        if (nav.productsLinks?.length) setProductsLinks(nav.productsLinks);
        if (nav.productFeatures?.length) setProductFeatures(nav.productFeatures);
        if (nav.byMaterialsLinks?.length) setByMaterialsLinks(nav.byMaterialsLinks);
      })
      .catch(() => {
        // Keep defaults
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      const timer = window.setTimeout(() => {
        setActivePanel("main");
        setHoveredNav("Collections");
        setHoveredLink(null);
      }, 500);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activePanel !== "main") {
          setActivePanel("main");
          requestAnimationFrame(() => panelTriggerRef.current?.focus({ preventScroll: true }));
          return;
        }
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, activePanel]);

  const openSubPanel = (panel: TopPanel, trigger: HTMLButtonElement) => {
    panelTriggerRef.current = trigger;
    setActivePanel(panel);
    setHoveredLink(null);
  };

  const goBack = () => {
    setActivePanel("main");
    setHoveredLink(null);
    requestAnimationFrame(() => panelTriggerRef.current?.focus({ preventScroll: true }));
  };

  const materialFeatures: NavFeature[] = useMemo(
    () =>
      byMaterialsLinks
        .filter((link) => link.image)
        .map((link) => ({
          name: link.label,
          image: link.image!,
          href: link.href,
        })),
    [byMaterialsLinks],
  );

  const collectionsPool = useMemo(() => {
    const merged = [...productFeatures, ...extraProductStills];
    const seen = new Set<string>();
    return merged.filter((item) => {
      if (seen.has(item.image)) return false;
      seen.add(item.image);
      return true;
    });
  }, [productFeatures]);

  const previewForNav = (label: string): { title: string; items: NavFeature[] } => {
    switch (label) {
      case "Collections":
        return { title: "Featured collections", items: takeSix(collectionsPool) };
      case "By Materials":
        return {
          title: "Material stories",
          items: takeSix(materialFeatures.length ? materialFeatures : materialsLibraryPreviews),
        };
      case "By Industry":
        return { title: "Industries", items: takeSix([...defaultIndustryFeatures, ...industryExtras]) };
      case "Brand Stories":
        return { title: "Brand stories", items: takeSix(brandStoryPreviews) };
      case "Behind the Design":
        return { title: "Behind the design", items: takeSix(behindDesignPreviews) };
      case "Materials":
        return { title: "Material library", items: takeSix(materialsLibraryPreviews) };
      case "Ideas & Insights":
        return { title: "Ideas & insights", items: takeSix(ideasPreviews) };
      default:
        return { title: "Featured", items: takeSix(collectionsPool) };
    }
  };

  const mainPreview = previewForNav(hoveredNav);

  /** When hovering a specific category/material link, spotlight related tiles */
  const linkPreviewItems = useMemo(() => {
    if (!hoveredLink) return null;
    if (hoveredLink.image) {
      const rest = materialFeatures.filter((m) => m.href !== hoveredLink.href).slice(0, 5);
      return takeSix([
        { name: hoveredLink.label, image: hoveredLink.image, href: hoveredLink.href },
        ...rest,
      ]);
    }

    const thumb =
      collectionCategoryThumbs[hoveredLink.label] ||
      collectionsPool.find(
        (p) => p.name.toLowerCase() === hoveredLink.label.toLowerCase() || p.href === hoveredLink.href,
      )?.image;

    if (thumb) {
      const lead: NavFeature = {
        name: hoveredLink.label,
        image: thumb,
        href: hoveredLink.href,
      };
      const rest = collectionsPool.filter((p) => p.image !== thumb).slice(0, 5);
      return takeSix([lead, ...rest]);
    }

    return null;
  }, [hoveredLink, materialFeatures, collectionsPool]);

  return (
    <>
      <style jsx global>{`
        @keyframes previewFade {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <div
        aria-hidden="true"
        data-lenis-prevent
        className={`fixed inset-0 z-[60] hidden bg-black/25 backdrop-blur-[2px] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:block ${
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        style={{ top: topOffset }}
        onClick={onClose}
      />

      <aside
        ref={drawerRef}
        id="desktop-top-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Main navigation"
        aria-hidden={!isOpen}
        inert={!isOpen}
        data-lenis-prevent
        className={`fixed inset-x-0 z-[70] hidden max-h-[min(90dvh,900px)] flex-col overflow-hidden bg-white shadow-[0_28px_64px_rgba(0,0,0,0.12)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:flex ${
          isOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-[calc(100%+12px)] opacity-0"
        }`}
        style={{ top: topOffset }}
      >
        <div className="mx-auto flex w-full max-w-[1440px] shrink-0 items-center justify-between gap-4 px-8 pt-5 pb-3 lg:px-16">
          {activePanel !== "main" ? (
            <button
              type="button"
              onClick={goBack}
              className="flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-xs font-bold tracking-[0.1em] text-black uppercase"
            >
              <BackIcon />
              Back
            </button>
          ) : (
            <p className="m-0 text-[10px] font-medium tracking-[0.22em] text-black/35 uppercase">
              Menu
            </p>
          )}
          <button
            ref={closeRef}
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/15 bg-transparent p-0 text-black transition-colors hover:bg-black hover:text-white"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
          <div className="mx-auto max-w-[1440px] px-8 pb-10 lg:px-16 lg:pb-12">
            {activePanel === "main" ? (
              <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)] gap-10 xl:gap-16">
                <nav aria-label="Main menu">
                  <ul className="m-0 list-none p-0">
                    {drawerPrimaryLinks.map((link) => {
                      const openPanel: TopPanel | null =
                        "panel" in link
                          ? link.panel
                          : link.label === "By Industry"
                            ? "industries"
                            : null;
                      const isActive = hoveredNav === link.label;

                      return (
                        <li key={link.label} className="border-b border-black/8">
                          {openPanel ? (
                            <button
                              type="button"
                              onMouseEnter={() => setHoveredNav(link.label)}
                              onFocus={() => setHoveredNav(link.label)}
                              onClick={(event) => openSubPanel(openPanel, event.currentTarget)}
                              className={`flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent py-4 text-left text-2xl font-light tracking-[-0.02em] uppercase transition-opacity xl:text-[32px] xl:leading-tight ${
                                isActive ? "text-black opacity-100" : "text-black/55 hover:text-black hover:opacity-100"
                              }`}
                            >
                              {link.label}
                              <ChevronIcon />
                            </button>
                          ) : (
                            <Link
                              href={"href" in link ? link.href : "/"}
                              onMouseEnter={() => setHoveredNav(link.label)}
                              onFocus={() => setHoveredNav(link.label)}
                              onClick={onClose}
                              className={`flex items-center justify-between gap-4 py-4 text-2xl font-light tracking-[-0.02em] uppercase no-underline transition-opacity xl:text-[32px] xl:leading-tight ${
                                isActive ? "text-black opacity-100" : "text-black/55 hover:text-black hover:opacity-100"
                              }`}
                            >
                              {link.label}
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  <ul className="m-0 mt-8 list-none p-0">
                    {secondaryLinks.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          onClick={onClose}
                          className="block py-1.5 text-sm text-black/70 no-underline transition-colors hover:text-black"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/contact-us#start-project"
                    onClick={onClose}
                    className="mt-10 inline-flex items-center gap-3 text-sm font-bold tracking-[0.1em] text-black uppercase no-underline"
                  >
                    Start a Project
                    <span aria-hidden="true">→</span>
                  </Link>
                </nav>

                <div className="min-w-0">
                  <FeatureGrid items={mainPreview.items} label={mainPreview.title} columns={3} />
                </div>
              </div>
            ) : null}

            {activePanel === "products" ? (
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-8 xl:gap-12">
                <div className="min-w-0">
                  <p className="m-0 text-[10px] font-medium tracking-[0.22em] text-black/35 uppercase">
                    Browse by category
                  </p>
                  <h2 className="m-0 mt-2 text-4xl font-light tracking-[-0.03em] text-black uppercase xl:text-5xl">
                    Collections
                  </h2>
                  <p className="mt-3 max-w-[34ch] text-sm leading-6 text-black/50">
                    Hover a category to preview pieces — then open the collection that fits the moment.
                  </p>

                  <div className="mt-6 max-h-[min(52vh,520px)] overflow-y-auto overscroll-y-contain pr-2">
                    <CollectionCategoryRail
                      links={productsLinks}
                      activeHref={hoveredLink?.href}
                      onHoverLink={setHoveredLink}
                      onLeaveLinks={() => setHoveredLink(null)}
                      onNavigate={onClose}
                      thumbFor={(link) =>
                        link.image ||
                        collectionCategoryThumbs[link.label] ||
                        collectionsPool.find((p) => p.href === link.href)?.image ||
                        "/products/07.jpg"
                      }
                    />
                  </div>

                  <Link
                    href="/products"
                    onClick={onClose}
                    className="mt-6 inline-flex items-center gap-2 border-t border-black/10 pt-5 text-xs font-bold tracking-[0.1em] text-black uppercase no-underline transition-opacity hover:opacity-60"
                  >
                    View all products →
                  </Link>
                </div>

                <div className="min-w-0 border-l border-black/8 pl-8 xl:pl-12">
                  <FeatureGrid
                    items={linkPreviewItems ?? takeSix(collectionsPool)}
                    label={hoveredLink ? hoveredLink.label : "Featured collections"}
                    columns={3}
                  />
                </div>
              </div>
            ) : null}

            {activePanel === "materials" ? (
              <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] gap-10 xl:gap-14">
                <div>
                  <p className="m-0 text-[10px] font-medium tracking-[0.22em] text-black/35 uppercase">
                    Material catalog
                  </p>
                  <h2 className="m-0 mt-2 text-4xl font-light tracking-[-0.03em] text-black uppercase xl:text-5xl">
                    By Materials
                  </h2>
                  <div className="mt-8">
                    <LinkList
                      links={byMaterialsLinks}
                      columns={2}
                      onHoverLink={setHoveredLink}
                      onLeaveLinks={() => setHoveredLink(null)}
                    />
                  </div>
                  <Link
                    href="/br-materials"
                    onClick={onClose}
                    className="mt-8 inline-flex items-center gap-2 text-xs font-bold tracking-[0.1em] text-black uppercase no-underline"
                  >
                    Explore materials →
                  </Link>
                </div>
                <FeatureGrid
                  items={
                    linkPreviewItems ??
                    takeSix(materialFeatures.length ? materialFeatures : materialsLibraryPreviews)
                  }
                  label={hoveredLink ? hoveredLink.label : "Material stories"}
                  columns={3}
                />
              </div>
            ) : null}

            {activePanel === "industries" ? (
              <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] gap-10 xl:gap-14">
                <div>
                  <h2 className="m-0 text-4xl font-light tracking-[-0.03em] text-black uppercase xl:text-5xl">
                    By Industry
                  </h2>
                  <div className="mt-8">
                    <LinkList
                      links={defaultIndustriesLinks}
                      columns={2}
                      onHoverLink={setHoveredLink}
                      onLeaveLinks={() => setHoveredLink(null)}
                    />
                  </div>
                  <Link
                    href="/industries"
                    onClick={onClose}
                    className="mt-8 inline-flex items-center gap-2 text-xs font-bold tracking-[0.1em] text-black uppercase no-underline"
                  >
                    View all industries →
                  </Link>
                </div>
                <FeatureGrid
                  items={takeSix([...defaultIndustryFeatures, ...industryExtras])}
                  label={hoveredLink ? hoveredLink.label : "Featured industries"}
                  columns={3}
                />
              </div>
            ) : null}
          </div>
        </div>
      </aside>
    </>
  );
}
