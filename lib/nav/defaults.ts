export type NavLink = {
  label: string;
  href: string;
  image?: string;
};

export type NavFeature = {
  name: string;
  image: string;
  href: string;
};

export type MegaSection = "collections" | "materials" | "industries";

export type DesktopNavItem =
  | { label: string; section: MegaSection }
  | { label: string; href: string };

/** Desktop header primary items — mega sections + direct links */
export const desktopNavItems: DesktopNavItem[] = [
  { label: "Collections", section: "collections" },
  { label: "By Materials", section: "materials" },
  { label: "By Industry", section: "industries" },
  { label: "Brand Stories", href: "/inspiration-gallery" },
  { label: "Behind the Design", href: "/behind-the-design" },
  { label: "Ideas & Insights", href: "/resources" },
];

export const defaultProductsLinks: NavLink[] = [
  { label: "Tech & Electronics", href: "/products/tech-electronics" },
  { label: "Drinkware", href: "/products/drinkware" },
  { label: "Office Essentials", href: "/products/office-essentials" },
  { label: "Executive Gifts", href: "/products/executive-gifts" },
  { label: "Eco Collection", href: "/products/eco-collection" },
  { label: "Health & Wellness", href: "/products/health-wellness" },
  { label: "Apparel & Uniforms", href: "/products/apparel-uniforms" },
  { label: "Aprons", href: "/products/aprons" },
  { label: "Staff ID", href: "/products/staff-id" },
  { label: "Keychains", href: "/products/keychains" },
  { label: "Awards & Recognition", href: "/products/awards-recognition" },
  { label: "Packaging Solutions", href: "/products/packaging-solutions" },
  { label: "Luxury Gifts", href: "/products/luxury-gifts" },
  { label: "Luxury Writing", href: "/products/luxury-writing" },
  { label: "Travel Collection", href: "/products/travel-collection" },
];

export type DrawerPrimaryLink =
  | { label: string; panel: "products" | "materials" }
  | { label: string; href: string };

export const drawerPrimaryLinks: DrawerPrimaryLink[] = [
  { label: "Collections", panel: "products" },
  { label: "By Materials", panel: "materials" },
  { label: "By Industry", href: "/industries" },
  { label: "Brand Stories", href: "/inspiration-gallery" },
  { label: "Behind the Design", href: "/behind-the-design" },
  { label: "Materials", href: "/materials" },
  { label: "Ideas & Insights", href: "/resources" },
];

export const secondaryLinks: NavLink[] = [
  { label: "About Us", href: "/about" },
  { label: "Our Process", href: "/about#process" },
  { label: "FAQ", href: "/faq" },
];

export const defaultIndustriesLinks: NavLink[] = [
  { label: "Real Estate", href: "/industries" },
  { label: "Hospitality", href: "/industries" },
  { label: "Government", href: "/industries" },
  { label: "Healthcare", href: "/industries" },
  { label: "Health & Wellness", href: "/industries" },
  { label: "Education", href: "/industries" },
  { label: "Aviation", href: "/industries" },
  { label: "Construction", href: "/industries" },
  { label: "Technology", href: "/industries" },
  { label: "Finance", href: "/industries" },
  { label: "Automotive", href: "/industries" },
  { label: "Luxury", href: "/industries" },
  { label: "Retail", href: "/industries" },
];

export const defaultIndustryFeatures: NavFeature[] = [
  { name: "Real Estate", image: "/industries/real-estate.webp", href: "/industries" },
  { name: "Hospitality", image: "/industries/hospitality.webp", href: "/industries" },
  { name: "Healthcare", image: "/industries/healthcare.webp", href: "/industries" },
  { name: "Luxury", image: "/industries/luxury.webp", href: "/industries" },
];

export const defaultProductFeatures: NavFeature[] = [
  { name: "Employee Welcome Kits", image: "/bo.webp", href: "/solutions" },
  { name: "Executive Gifts", image: "/products/15.jpg", href: "/products/executive-gifts" },
  { name: "Eco Collection", image: "/products/21.jpg", href: "/products/eco-collection" },
  { name: "Tech & Electronics", image: "/products/07.jpg", href: "/products/tech-electronics" },
];

export const defaultByMaterialsLinks: NavLink[] = [
  { label: "Acrylic", href: "/br-materials/acrylic", image: "/materials/tiles/acrylic.webp" },
  { label: "Wood", href: "/br-materials/wood", image: "/materials/tiles/wood.webp" },
  { label: "Leather", href: "/br-materials/leather", image: "/materials/tiles/leather.webp" },
  { label: "Marble", href: "/br-materials/marble", image: "/materials/tiles/marble.webp" },
  { label: "Brass", href: "/br-materials/brass", image: "/materials/tiles/brass.webp" },
  { label: "Steel", href: "/br-materials/steel", image: "/materials/tiles/steel.webp" },
  { label: "Crystal", href: "/br-materials/crystal", image: "/materials/tiles/crystal.webp" },
  { label: "Resin", href: "/br-materials/resin", image: "/materials/tiles/resin.webp" },
  { label: "Fabric", href: "/br-materials/fabric", image: "/materials/tiles/fabric.webp" },
  { label: "Glass", href: "/br-materials/glass", image: "/materials/tiles/glass.webp" },
  { label: "Concrete", href: "/br-materials/concrete", image: "/materials/tiles/concrete.webp" },
  { label: "Recycled", href: "/br-materials/recycled", image: "/materials/tiles/recycled.webp" },
];

export const megaSectionMeta: Record<
  MegaSection,
  { title: string; viewAll: { label: string; href: string }; trending: string }
> = {
  collections: {
    title: "Collections",
    viewAll: { label: "View all products", href: "/products" },
    trending: "Featured",
  },
  materials: {
    title: "By Materials",
    viewAll: { label: "Explore materials", href: "/br-materials" },
    trending: "Material stories",
  },
  industries: {
    title: "By Industry",
    viewAll: { label: "View all industries", href: "/industries" },
    trending: "Featured industries",
  },
};
