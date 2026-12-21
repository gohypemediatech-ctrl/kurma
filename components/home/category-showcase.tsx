"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Check, Heart } from "lucide-react";
import styles from "./category-showcase.module.css";
import cutoutImages from "@/lib/product-cutouts.json";
import { useProducts } from "@/lib/products-context";
import { useCurrency } from "@/lib/currency";
import { useWishlist } from "@/lib/wishlist-context";
import { createCartItemId, ProductSKU } from "@/lib/products";
import { CartItem } from "@/components/cart/cart-drawer";

const productCutouts: Record<string, string> = cutoutImages;

interface CategoryShowcaseProps {
  onAddToCart: (item: CartItem) => void;
}

export function CategoryShowcase({ onAddToCart }: CategoryShowcaseProps) {
  const { products, loading } = useProducts();
  const { formatPrice, getUnitPrice, getOriginalPrice, formatAmount } = useCurrency();
  const { isInWishlist, toggleWishlist } = useWishlist();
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
          {products.slice(0, 4).map((product) => {
            const original = getOriginalPrice(product.originalPrice, product.id, product.name);
            const price = getUnitPrice(product.price, product.id, product.name);
            const isAdded = addedId === product.id;
            const isSaved = isInWishlist(product.id);
            // featured lifestyle images now come directly from product.image in the database
            const displayImage = product.image.startsWith("/images/featured/") ? product.image : (productCutouts[product.image] ?? product.image);
            const hoverImage = product.gallery?.find((img) => img && img !== product.image && img !== displayImage) ?? null;
            const soldOut = product.stock !== undefined && product.stock <= 0;

            return (
              <article key={product.id} className={styles.card}>
                <button type="button" className={styles.wishlist} aria-pressed={isSaved}
                  aria-label={`${isSaved ? "Remove" : "Save"} ${product.name} ${isSaved ? "from" : "to"} wishlist`}
                  onClick={() => toggleWishlist({
                    id: product.id, skuId: product.id, name: product.name, image: product.image,
                    price, priceDisplay: formatPrice(product.price, product.id, product.name),
                  })}>
                  <Heart size={21} strokeWidth={1.5} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
                </button>
                <Link href={`/products/${product.id}`} className={`${styles.imageLink} ${hoverImage ? styles.hasHoverImage : ""}`}>
                  <Image src={displayImage} alt={product.name} fill className={styles.image}
                    sizes="(max-width: 380px) 90vw, (max-width: 800px) 45vw, (max-width: 1100px) 30vw, 23vw" />
                  {hoverImage && (
                    <Image src={hoverImage} alt="" aria-hidden="true" fill className={styles.hoverImage}
                      sizes="(max-width: 380px) 90vw, (max-width: 800px) 45vw, (max-width: 1100px) 30vw, 23vw" />
                  )}
                </Link>
                <div className={styles.details}>
                  <Link href={`/products/${product.id}`} className={styles.nameLink}>
                    <h3 className={styles.name}>{product.name}</h3>
                  </Link>
                  <p className={styles.subtitle}>{product.subtitle || product.description}</p>
                  <div className={styles.purchaseRow}>
                    <div className={styles.prices}>
                      <span className={styles.price}>{formatPrice(product.price, product.id, product.name)}</span>
                      {original && original > price ? <del className={styles.original}>{formatAmount(original)}</del> : null}
                    </div>
                    <button type="button" onClick={() => handleAdd(product)} className={styles.addButton}
                      disabled={soldOut}
                      title={soldOut ? "Sold out" : isAdded ? "Added to bag" : "Add to bag"}
                      aria-label={soldOut ? `${product.name} is sold out` : isAdded ? `${product.name} added to bag` : `Add ${product.name} to bag`}>
                      {isAdded ? <Check size={20} strokeWidth={1.6} aria-hidden="true" /> : <ShoppingBag size={20} strokeWidth={1.6} aria-hidden="true" />}
                    </button>
                  </div>
                  {soldOut && <span className={styles.stock}>Sold out</span>}
                </div>
              </article>
            );
          })}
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
