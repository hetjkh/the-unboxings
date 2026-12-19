import type { FaqItem } from "./structured-data";

export type CategorySeoCopy = {
  heading: string;
  paragraphs: string[];
  faqs: FaqItem[];
};

const CATEGORY_SEO_MAP: Record<string, CategorySeoCopy> = {
  "executive-gifts": {
    heading: "Bespoke Executive Corporate Gifts in Dubai & the UAE",
    paragraphs: [
      "Executive gifting across Dubai, Abu Dhabi, and the GCC demands restraint, material presence, and quiet personalization. Rather than relying on mass-produced promotional items, The Unboxing curates and engineers luxury executive gift sets in marble, full-grain leather, walnut, optical crystal, and brushed brass.",
      "From C-suite onboarding and board recognition to private banking, real estate handovers, and VIP client appreciation, every executive collection can be individually monogrammed and housed in custom-engineered presentation packaging with discreet brand placement.",
    ],
    faqs: [
      {
        question: "What minimum order quantities apply to luxury executive gifts in Dubai?",
        answer:
          "Curated executive gift sets can start from small VIP batches of 20 to 50 pieces, while fully custom-tooled objects depend on material and production complexity. Share your brief for an exact recommendation.",
      },
      {
        question: "Can executive gifts be individually personalized with recipient names or initials?",
        answer:
          "Yes. We offer individual personalization—including blind debossing on leather, precision laser engraving on metal or stone, foil stamping, and verified Arabic or English typography.",
      },
      {
        question: "Do you provide custom luxury packaging and delivery across the UAE?",
        answer:
          "Yes. Every executive collection can be paired with custom-sized rigid boxes, tailored foam or velvet inserts, welcome cards, and coordinated delivery across Dubai, Abu Dhabi, and the wider UAE.",
      },
    ],
  },
  "luxury-gifts": {
    heading: "Luxury Corporate Gifts & Collectibles Crafted for UAE Brands",
    paragraphs: [
      "Designed for VIP clients, sovereign stakeholders, luxury hospitality, and milestone celebrations, our Luxury Gifts collection moves beyond conventional corporate hampers toward permanent, display-worthy objects.",
      "Every piece is curated or custom-developed around tactile materials—natural stone, smoked glass, fine fragrance vessels, crystal collectibles, and bespoke presentation boxes—delivered across Dubai, Abu Dhabi, and internationally.",
    ],
    faqs: [
      {
        question: "How far in advance should we order luxury corporate gifts in the UAE?",
        answer:
          "Curated luxury pieces with custom branding and packaging typically require 2 to 4 weeks. Fully bespoke commissions—including 3D renders and physical prototypes—typically require 5 to 8 weeks.",
      },
      {
        question: "Can The Unboxing create limited-edition numbered luxury gifts?",
        answer:
          "Yes. We regularly produce individually numbered private editions (such as 01/50 or 01/100) with custom provenance cards and architectural presentation cases.",
      },
      {
        question: "Can we inspect physical samples before approving bulk production?",
        answer:
          "Yes. We provide pre-production samples and material swatches so your team can verify weight, finish, color accuracy, and engraving quality before full production begins.",
      },
    ],
  },
  "packaging-solutions": {
    heading: "Custom Luxury Corporate Gift Packaging in Dubai & the UAE",
    paragraphs: [
      "In luxury corporate gifting, the opening sequence defines how the gift is perceived. The Unboxing engineers bespoke packaging in Dubai—from hidden-magnet rigid boxes and layered drawer reveals to precision-cut EVA, velvet, and molded inserts.",
      "Whether you are packaging real estate handover keys, private banking access cards, Ramadan editions, or product launch seeding kits, our structural packaging team aligns every dimension, wrap texture, and foil finish to your brand guidelines.",
    ],
    faqs: [
      {
        question: "Can you design custom packaging around products we already have?",
        answer:
          "Yes. We measure your existing products or cards and engineer custom-fitted rigid boxes, precision inserts, and multi-layer reveal structures around them.",
      },
      {
        question: "What finishing options are available for bespoke gift boxes in the UAE?",
        answer:
          "We offer hot-foil stamping, blind debossing, spot UV, linen and leatherette wraps, Pantone color matching, metal nameplates, magnetic closures, and integrated illumination.",
      },
      {
        question: "Do you handle kitting, assembly, and multi-address UAE fulfillment?",
        answer:
          "Yes. We manage full assembly, quality inspection, individual name matching, and scheduled delivery across Dubai, Abu Dhabi, Sharjah, and international destinations.",
      },
    ],
  },
  "awards-recognition": {
    heading: "Bespoke Corporate Trophies & Recognition Awards in Dubai & UAE",
    paragraphs: [
      "Long-service milestones, leadership summits, and gala awards deserve more than standard off-the-shelf plaques. The Unboxing designs custom architectural trophies and recognition pieces in optical crystal, marble, brushed brass, walnut, and acrylic.",
      "Each award can be built around your brand geometry, milestone timeline, or host city skyline—presented in a custom velvet-lined display case worthy of the stage.",
    ],
    faqs: [
      {
        question: "Can The Unboxing design completely custom corporate trophies from scratch?",
        answer:
          "Yes. Our design studio creates original award concepts with 3D visualizations and physical prototypes tailored to your event theme, industry, or milestone.",
      },
      {
        question: "How long does it take to produce bespoke awards in Dubai?",
        answer:
          "Curated crystal and stone awards with custom engraving typically take 2 to 3 weeks. Fully custom-engineered multi-material trophies generally require 4 to 6 weeks.",
      },
      {
        question: "Can each trophy be individually engraved with winner names and categories?",
        answer:
          "Yes. We manage individual winner engraving, final proof verification, and presentation box matching for conferences, gala dinners, and annual recognition programs.",
      },
    ],
  },
  "tech-electronics": {
    heading: "Premium Branded Tech Corporate Gifts in Dubai & the UAE",
    paragraphs: [
      "Everyday work technology remains one of the highest-utility corporate gift categories when chosen for build quality and restrained design. Our Tech & Electronics collection pairs wireless charging mats, leather cable organizers, travel adapters, and power accessories with subtle branding.",
      "Ideal for employee welcome kits, conferences, hybrid-work programs, and executive travel across Dubai and Abu Dhabi, every tech set can be assembled into a cohesive branded box.",
    ],
    faqs: [
      {
        question: "Are your branded tech gifts suitable for UAE and international travel?",
        answer:
          "Yes. Our travel adapters, multi-device charging stations, and power organizers are selected for modern business travellers flying across the UAE, Europe, Asia, and North America.",
      },
      {
        question: "What branding methods work best on corporate tech accessories?",
        answer:
          "Laser engraving on anodized aluminum, subtle UV printing, and blind debossing on leather tech wraps keep branding refined and durable for daily use.",
      },
      {
        question: "Can tech items be combined into employee onboarding kits?",
        answer:
          "Yes. We frequently combine tech organizers, wireless chargers, notebooks, drinkware, and welcome cards into turnkey onboarding boxes for UAE teams.",
      },
    ],
  },
  "office-essentials": {
    heading: "Luxury Desk Accessories & Branded Office Essentials in the UAE",
    paragraphs: [
      "Thoughtfully crafted desk objects stay in sight every working day. Our Office Essentials collection elevates everyday workspace tools—marble and brass desk organizers, walnut valet docks, full-grain leather blotters, and refined notebooks—into lasting brand touchpoints.",
      "Whether furnishing executive suites, welcoming new hires, or thanking corporate clients in Dubai and Abu Dhabi, each set is tailored around subtle branding and tactile longevity.",
    ],
    faqs: [
      {
        question: "Can we mix materials like marble, walnut, and leather in a custom desk set?",
        answer:
          "Yes. We curate coordinated desk suites combining natural stone, wood, brass, and leather under one cohesive palette and packaging language.",
      },
      {
        question: "What is the typical turnaround for branded notebooks and desk sets in Dubai?",
        answer:
          "Most curated office and desk collections with custom debossing or engraving are delivered within 2 to 3 weeks across the UAE.",
      },
      {
        question: "Are office essentials available for both small executive teams and bulk orders?",
        answer:
          "Yes. We fulfill both boutique leadership batches and large corporate rollouts across Dubai, Abu Dhabi, and the wider GCC.",
      },
    ],
  },
  "luxury-writing": {
    heading: "Luxury Executive Pens & Writing Gift Sets in Dubai & the UAE",
    paragraphs: [
      "A weighted fountain pen or precision-machined rollerball remains one of the most enduring symbols of executive recognition and partnership. Our Luxury Writing edit pairs refined writing instruments with leather presentation cases and custom engraving.",
      "Ideal for contract signings, senior onboarding, board gifts, and client milestones across Dubai and Abu Dhabi, every set emphasizes understated craft over loud promotional logos.",
    ],
    faqs: [
      {
        question: "Can luxury pens be individually engraved with recipient names or initials?",
        answer:
          "Yes. Precision laser engraving on the barrel or cap allows individual personalization while keeping corporate branding discreetly on the presentation case.",
      },
      {
        question: "Do luxury writing sets include custom presentation boxes?",
        answer:
          "Yes. Each pen can be presented in a fitted leatherette, walnut, or custom rigid gift box, optionally paired with a matching debossed notebook.",
      },
      {
        question: "Are refills standard for long-term everyday use?",
        answer:
          "Yes. Our writing instruments are selected for durability and widely available refills so they remain in use for years.",
      },
    ],
  },
  "travel-collection": {
    heading: "Luxury Corporate Travel Gifts & Leather Organizers in Dubai & UAE",
    paragraphs: [
      "Built for international executives, aviation partners, and conference VIPs travelling through Dubai and Abu Dhabi, our Travel Collection blends smart luggage, full-grain leather passport folios, watch rolls, and compact tech organizers.",
      "Every piece is selected for cabin-friendly weight, durability, and quiet monogramming so recipients genuinely carry it on every journey.",
    ],
    faqs: [
      {
        question: "What are the best corporate travel gifts for international VIPs visiting Dubai?",
        answer:
          "Slim leather passport wallets, personalized luggage tags, leather watch rolls, and compact cable organizers are lightweight, cabin-friendly, and used on every trip.",
      },
      {
        question: "How is branding applied to leather travel accessories?",
        answer:
          "We recommend blind debossing or tonal foil monogramming—putting the recipient's initials front and center while keeping company marks subtle inside.",
      },
      {
        question: "Can you deliver travel kits directly to Dubai and Abu Dhabi hotels for summits?",
        answer:
          "Yes. We coordinate direct venue and five-star hotel deliveries for VIP room drops, delegations, and international conferences across the UAE.",
      },
    ],
  },
  "eco-collection": {
    heading: "Sustainable & Eco-Conscious Corporate Gifts in Dubai & the UAE",
    paragraphs: [
      "Responsible corporate gifting in the UAE goes beyond generic labels—it starts with material integrity, durability, and eliminating unnecessary packaging waste. Our Eco Collection highlights cork, RPET felt, recycled aluminum, certified wood, and reusable lifestyle essentials.",
      "Designed for ESG-focused organizations, sustainability summits, and thoughtful employee programs across Dubai and Abu Dhabi, every piece is chosen to be kept and used long-term.",
    ],
    faqs: [
      {
        question: "What sustainable materials are available for corporate gifts in the UAE?",
        answer:
          "We work with cork, recycled aluminum, RPET felt, FSC-certified wood, recycled paper, reclaimed timber, and reusable stainless-steel drinkware.",
      },
      {
        question: "Can sustainable gifts also use plastic-free or reusable packaging?",
        answer:
          "Yes. We design minimal, plastic-free paper sleeves, fold-flat recycled boxes, and reusable storage cases that eliminate single-use packaging layers.",
      },
      {
        question: "Are eco corporate gifts suitable for large-scale UAE events and teams?",
        answer:
          "Yes. Our Eco Collection scales cleanly from 50 executive sets to thousands of event or employee units with transparent lead times.",
      },
    ],
  },
};

export function getCategorySeoCopy(slug: string, categoryName: string): CategorySeoCopy {
  const matched = CATEGORY_SEO_MAP[slug];
  if (matched) return matched;

  return {
    heading: `Custom ${categoryName} Corporate Gifts in Dubai & the UAE`,
    paragraphs: [
      `At The Unboxing, our ${categoryName} collection is curated for UAE organizations that value material quality, thoughtful customization, and refined presentation over generic promotional merchandise.`,
      `Whether you are preparing executive gifts, employee onboarding kits, event merchandise, or client appreciation sets across Dubai, Abu Dhabi, and the wider GCC, we manage branding, custom packaging, quality control, and delivery end to end.`,
    ],
    faqs: [
      {
        question: `Can ${categoryName} products be customized with our brand identity?`,
        answer:
          "Yes. Depending on the material, we offer precision laser engraving, blind debossing, foil stamping, embroidery, UV printing, and custom-engineered gift packaging.",
      },
      {
        question: `What is the lead time for custom ${categoryName} orders in the UAE?`,
        answer:
          "Curated items with custom branding typically deliver within 2 to 4 weeks across Dubai and Abu Dhabi. Fully bespoke concepts and custom packaging require 4 to 8 weeks.",
      },
      {
        question: `Does The Unboxing handle bulk orders and UAE-wide delivery for ${categoryName}?`,
        answer:
          "Yes. We support both boutique executive quantities and large-scale corporate rollouts with delivery across Dubai, Abu Dhabi, Sharjah, the UAE, and internationally.",
      },
    ],
  };
}
