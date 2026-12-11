/** By Materials categories — products are added from admin. */

export const brMaterialCategories = [
  {
    name: "Acrylic",
    slug: "acrylic",
    image: "/materials/tiles/acrylic.webp",
    description:
      "Light, precise and highly adaptable, acrylic brings clarity and architectural definition to bespoke objects.",
  },
  {
    name: "Wood",
    slug: "wood",
    image: "/materials/tiles/wood.webp",
    description:
      "Natural grain, rich texture and crafted joinery bring warmth, character and permanence to every piece.",
  },
  {
    name: "Leather",
    slug: "leather",
    image: "/materials/tiles/leather.webp",
    description:
      "Rich texture, natural character and a tactile finish that becomes more distinctive with use.",
  },
  {
    name: "Marble",
    slug: "marble",
    image: "/materials/tiles/marble.webp",
    description:
      "Natural veining, substantial weight and a timeless finish give every piece a distinctive sense of permanence.",
  },
  {
    name: "Brass",
    slug: "brass",
    image: "/materials/tiles/brass.webp",
    description:
      "Warm, substantial and enduring, brass brings refined contrast and a distinctive sense of craftsmanship to every piece.",
  },
  {
    name: "Steel",
    slug: "steel",
    image: "/materials/tiles/steel.webp",
    description:
      "Clean, durable and precisely finished, stainless steel brings a contemporary character to functional objects.",
  },
  {
    name: "Crystal",
    slug: "crystal",
    image: "/materials/tiles/crystal.webp",
    description:
      "Optical clarity, sculptural form and the play of light give crystal an unmistakable sense of distinction.",
  },
  {
    name: "Resin",
    slug: "resin",
    image: "/materials/tiles/resin.webp",
    description:
      "Colour, translucency and embedded elements allow resin to transform ideas, textures and stories into distinctive sculptural forms.",
  },
  {
    name: "Fabric",
    slug: "fabric",
    image: "/materials/tiles/fabric.webp",
    description:
      "Texture, softness and depth bring warmth and tactile character to presentation, packaging and everyday objects.",
  },
  {
    name: "Glass",
    slug: "glass",
    image: "/materials/tiles/glass.webp",
    description:
      "Clarity, reflection and sculptural form give glass a refined presence that feels both contemporary and timeless.",
  },
  {
    name: "Concrete",
    slug: "concrete",
    image: "/materials/tiles/concrete.webp",
    description:
      "Raw texture, sculptural form and substantial weight give concrete a distinctive architectural presence.",
  },
  {
    name: "Recycled",
    slug: "recycled",
    image: "/materials/tiles/recycled.webp",
    description:
      "Reclaimed fibres and recycled composites transform existing materials into distinctive objects with a more considered material story.",
  },
] as const;

/** No starter products — add them in Admin → By Mat. Products. */
export const brMaterialProducts: readonly {
  name: string;
  category: string;
  image: string;
  description: string;
}[] = [];
