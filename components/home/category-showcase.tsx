"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./category-showcase.module.css";
import { FeaturedProductCard } from "./featured-product-card";
import { useProducts } from "@/lib/products-context";
import { useCurrency } from "@/lib/currency";
import { createCartItemId, ProductSKU } from "@/lib/products";
import { CartItem } from "@/components/cart/cart-drawer";


interface CategoryShowcaseProps {
  onAddToCart: (item: CartItem) => void;
}

export function CategoryShowcase({ onAddToCart }: CategoryShowcaseProps) {
  const { products, loading } = useProducts();
  const { formatPrice, getUnitPrice } = useCurrency();
  const [addedId, setAddedId] = useState<string | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
  }, []);

  const handleAdd = (product: ProductSKU) => {
    onAddToCart({
      id: createCartItemId(product.id),
      skuId: product.id,
      name: product.name,
      price: getUnitPrice(product.price, product.id, product.name),
      priceDisplay: formatPrice(product.price, product.id, product.name),
      image: product.image,
      quantity: 1,
    });
    setAddedId(product.id);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setAddedId(null), 1400);
  };

  if (loading && products.length === 0) {
    return (
      <section id="category-showcase" className={styles.section} aria-labelledby="collections-heading">
        <div className={styles.container}>
          <div className={styles.header}>
            <div>
              <h2 id="collections-heading" className={styles.heading}>Featured <span className="text-kurma-green">Products</span></h2>
              <p className={styles.description}>Thoughtful gifts, elemental scents, and pieces for your daily rituals.</p>
            </div>
          </div>
          <div id="collection-products" className={styles.grid}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`${styles.card} animate-pulse`} aria-hidden="true">
                <div className={styles.imageLink} />
                <div className={styles.details}>
                  <div className="h-3.5 w-3/4 rounded bg-[#E8DFD0] mb-2" />
                  <div className="h-3 w-full rounded bg-[#E8DFD0]/70 mb-4" />
                  <div className="h-4 w-20 rounded bg-[#E8DFD0] mt-auto" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (products.length === 0) return null;

  return (
    <section id="category-showcase" className={styles.section} aria-labelledby="collections-heading">
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h2 id="collections-heading" className={styles.heading}>Featured <span className="text-kurma-green">Products</span></h2>
            <p className={styles.description}>Thoughtful gifts, elemental scents, and pieces for your daily rituals.</p>
          </div>
          <p className={styles.count}>{products.length} products</p>
        </div>

        <div id="collection-products" className={styles.grid}>
          {products.slice(0, 4).map((product) => (
            <FeaturedProductCard key={product.id} product={product} addedId={addedId} onAdd={handleAdd} />
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center rounded-full bg-white border border-[#092B20] px-8 py-3 text-sm font-medium tracking-wider uppercase text-[#092B20] transition-all duration-200 hover:bg-[#092B20] hover:text-white"
          >
            Show More
          </Link>
        </div>
        <span className={styles.status} role="status">{addedId ? "Product added to bag" : ""}</span>
      </div>
    </section>
  );
}
