"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useProducts } from "@/lib/products-context";
import { useCart } from "@/lib/cart-context";
import { ProductCardItem, getCleanTitle, getProductBadge, getDiscountPercent } from "./product-showcase";
import { createCartItemId, ProductSKU } from "@/lib/products";

export function OtherProducts() {
  const router = useRouter();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);

  const otherProducts = useMemo(() => {
    const nonFragrance = products.filter(
      (p) => p.category !== "Fragrances" && p.category !== "Gift Boxes"
    );
    const pool = nonFragrance.length >= 4 ? nonFragrance : products.filter((p) => p.category !== "Gift Boxes");
    return [...pool].sort(() => 0.5 - Math.random()).slice(0, 4);
  }, [products]);

  if (otherProducts.length === 0) return null;

  return (
    <section className="relative z-10 py-16 sm:py-20 px-4 sm:px-8 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#1C1B18] font-medium tracking-tight">
            Explore More from <span className="text-[#c5a45b]">Kurma</span>
          </h2>
          <p className="text-sm text-stone-500 mt-2">Sacred accessories and artisanal creations</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {otherProducts.map((product) => (
            <ProductCardItem
              key={product.id}
              product={product}
              activeMode="direct"
              addedId={addedId}
              onQuickAdd={(p: ProductSKU) => {
                addToCart({
                  id: createCartItemId(p.id),
                  skuId: p.id,
                  name: p.name,
                  price: p.price,
                  quantity: 1,
                  image: p.image,
                });
                setAddedId(p.id);
                setTimeout(() => setAddedId(null), 1200);
              }}
              onCustomize={(p: ProductSKU) => router.push(`/products/${p.id}`)}
              cleanTitle={getCleanTitle(product)}
              badge={getProductBadge(product.id)}
              discount={getDiscountPercent(product.price, product.originalPrice)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
