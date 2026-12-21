"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Check, Heart } from "lucide-react";
import styles from "./category-showcase.module.css";
import cutoutImages from "@/lib/product-cutouts.json";
import { useCurrency } from "@/lib/currency";
import { useWishlist } from "@/lib/wishlist-context";
import type { ProductSKU } from "@/lib/products";

const productCutouts: Record<string, string> = cutoutImages;

export function FeaturedProductCard({ product, addedId, onAdd }: {
  product: ProductSKU;
  addedId: string | null;
  onAdd: (product: ProductSKU) => void;
}) {
  const { formatPrice, getUnitPrice, getOriginalPrice, formatAmount } = useCurrency();
  const { isInWishlist, toggleWishlist } = useWishlist();
            const original = getOriginalPrice(product.originalPrice, product.id, product.name);
            const price = getUnitPrice(product.price, product.id, product.name);
            const isAdded = addedId === product.id;
            const isSaved = isInWishlist(product.id);
            // featured lifestyle images now come directly from product.image in the database
            const displayImage = product.image.startsWith("/images/featured/") ? product.image : (productCutouts[product.image] ?? product.image);
            const hoverImage = product.gallery?.find((img) => img && img !== product.image && img !== displayImage) ?? null;
            const soldOut = product.stock !== undefined && product.stock <= 0;

            return (
              <article className={styles.card}>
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
                    <button type="button" onClick={() => onAdd(product)} className={styles.addButton}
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
}
