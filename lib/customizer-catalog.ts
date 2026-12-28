// Shared by the storefront, admin dashboard, editor and catalog API.
export interface CustomizerBox {
  id: string; title: string; size: string; capacity: number; price: number;
  image: string; description: string; active: boolean;
  features?: string[]; allowMonogram?: boolean;
}
export interface CustomizerGoody {
  id: string; name: string; category: "Fragrances" | "Accessories";
  price: number; image: string; description: string; active: boolean; stock: number;
}
export const CUSTOMIZER_BOXES: CustomizerBox[] = [
  {
    id: "heritage",
    title: "The Heritage Box",
    size: "8 x 8 x 4 cm",
    capacity: 5,
    price: 3069,
    image: "/uploads/product-1796625774305-ks7oriq.png",
    description: "Classic textured heirloom wood finish with antiqued brass clasp.",
  },
  {
    id: "kurma-case-small",
    title: "Kurma Leather Case (Small)",
    size: "8 x 6 x 2 cm",
    capacity: 5,
    price: 350,
    image: "/products/other-products-white-background/case/dsc09736-dsEBnZ.webp",
    description: "Premium green leather case with gold-embossed Kurma turtle emblem and brass clasp.",
  },
  {
    id: "kurma-gift-bag",
    title: "Kurma Gift Bag",
    size: "30 x 20 x 10 cm",
    capacity: 5,
    price: 150,
    image: "/products/other-products-white-background/bag/aa4145be-9dca-48c7-9061-19b158d9f652-YnOwzK.webp",
    description: "Premium green paper gift bag with gold Kurma turtle emblem and braided rope handles.",
  },
].map(box => ({ ...box, active: true }));
export const CUSTOMIZER_GOODIES: CustomizerGoody[] = ([
  {
    id: "fragrance-earth",
    name: "Earth Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-earth/white-background/dsc09471-FWETZ4.webp",
    description: "A warm and woody blend that connects you to nature's stability.",
  },
  {
    id: "fragrance-water",
    name: "Water Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-water/white-background/dsc09481-BskYA7.webp",
    description: "Cool aquatic notes that flow, purify and renew your space.",
  },
  {
    id: "fragrance-fire",
    name: "Fire Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-fire/white-background/dsc09490-89QPn0.webp",
    description: "Bold smoky warmth to energise, transform and inspire.",
  },
  {
    id: "fragrance-air",
    name: "Air Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-air/white-background/dsc09506-FhkRCL.webp",
    description: "Light floral top notes for clarity and uplift.",
  },
  {
    id: "fragrance-space",
    name: "Space Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-space/white-background/dsc09499-Rym0JD.webp",
    description: "Rare oudh and resin blend to expand and transcend.",
  },
  {
    id: "medallion",
    name: "Keepsake Brass Medallion",
    category: "Accessories",
    price: 649,
    image: "/products/other-products-white-background/medal/1d1a5410-f205-449e-a5fc-e7b41b31b6ff-e7j4IX.webp",
    description: "The five sacred elements embodied in a collectible brass coin.",
  },
  {
    id: "bookmark",
    name: "Silk Tassel Bookmark",
    category: "Accessories",
    price: 249,
    image: "/products/other-products-white-background/book-mark/dsc09818-P1PClU.webp",
    description: "Premium textured paper bookmark with silk tassel.",
  },
  {
    id: "kurma-leather-case",
    name: "Kurma Leather Case",
    category: "Accessories",
    price: 350,
    image: "/products/other-products-white-background/case/dsc09736-dsEBnZ.webp",
    description: "Premium green leather case with gold-embossed Kurma turtle emblem and brass clasp.",
  },
  {
    id: "kurma-clothe",
    name: "Kurma Signature Cloth",
    category: "Accessories",
    price: 299,
    image: "/products/other-products-white-background/clothe/dsc09726-H1ujcR.webp",
    description: "Branded cloth wrap with the Kurma emblem.",
  },
  {
    id: "thank-you-card",
    name: "Thank You Card",
    category: "Accessories",
    price: 49,
    image: "/products/other-products-white-background/thank-you-card/dsc09714-uyaAA0.webp",
    description: "Handcrafted thank you card with Kurma branding.",
  },
] as Omit<CustomizerGoody, "active" | "stock">[]).map(item => ({ ...item, active: true, stock: 25 }));

const LEGACY_BOX_IDS = new Set([
  "celebration", "wood-small", "wood-large", "rustic-basket", "jute-natural",
  "jute-cross", "cardboard-printed", "jute-yellow", "jute-premium", "pink-small", "pink-large",
]);

export function normalizeCustomizerBoxes(value: unknown): CustomizerBox[] {
  const saved = Array.isArray(value) ? value.filter((box): box is CustomizerBox =>
    !!box && typeof box.id === "string" && typeof box.title === "string" &&
    typeof box.price === "number" && Number.isFinite(box.price) && !LEGACY_BOX_IDS.has(box.id)
  ) : [];
  const current = CUSTOMIZER_BOXES.map(fallback => {
    const override = saved.find(box => box.id === fallback.id);
    if (!override) return { ...fallback };
    const result = { ...fallback, ...override };
    if (fallback.id === "heritage" && override.image === "/images/product/image.png") {
      result.image = fallback.image;
      if (override.price === 650) result.price = fallback.price;
    }
    return result;
  });
  const known = new Set(current.map(box => box.id));
  for (const box of saved) {
    if (!known.has(box.id)) { current.push({ ...box, active: box.active !== false }); known.add(box.id); }
  }
  return current;
}

type CatalogProduct = { id: string; name: string; price: number; image: string; description: string; stock?: number };
export function getCustomizerGoodies(products: CatalogProduct[] = [], saved: unknown = []): CustomizerGoody[] {
  const overrides = Array.isArray(saved) ? saved : [];
  return CUSTOMIZER_GOODIES.map(fallback => {
    const product = products.find(item => item.id === fallback.id);
    const override = overrides.find(item => item?.id === fallback.id);
    return { ...fallback, ...(product ? { name: product.name, price: product.price, image: product.image, description: product.description, stock: product.stock ?? 25 } : {}),
      ...(override && typeof override.price === "number" ? override : {}), id: fallback.id, category: fallback.category };
  });
}

export const CUSTOMIZER_IMAGE_PRESETS = CUSTOMIZER_BOXES.map(box => ({ label: box.title, url: box.image }));
