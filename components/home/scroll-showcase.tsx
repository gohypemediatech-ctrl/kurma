"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useProducts } from "@/lib/products-context";
import { useCurrency } from "@/lib/currency";
import cutoutImages from "@/lib/product-cutouts.json";
import styles from "./scroll-showcase.module.css";

const ELEMENTS = [
  { id: "fragrance-earth", name: "Earth", color: "#31543b", background: "#e8eee3" },
  { id: "fragrance-water", name: "Water", color: "#355d83", background: "#e6edf3" },
  { id: "fragrance-fire", name: "Fire", color: "#963e35", background: "#f2e6df" },
  { id: "fragrance-air", name: "Air", color: "#957032", background: "#f3eddc" },
  { id: "fragrance-space", name: "Space", color: "#514461", background: "#ebe7ef" },
];

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;
const productCutouts: Record<string, string> = cutoutImages;
const elementImages: Record<string, string> = {
  "fragrance-earth": "/images/elements/earth.jpg",
  "fragrance-water": "/images/showcase/water-showcase.jpg",
  "fragrance-fire": "/images/showcase/fire-showcase-v3.jpg",
  "fragrance-air": "/images/elements/air.jpg",
  "fragrance-space": "/images/elements/space.jpg",
};

export function ScrollShowcase() {
  const { getProduct } = useProducts();
  const { formatPrice, getOriginalPrice, getUnitPrice, formatAmount } = useCurrency();

  return (
    <section id="five-elements" className={styles.section} aria-labelledby="elements-heading">
      <div className={styles.header}>
        <div>
          <h2 id="elements-heading" className={styles.heading}>
            The Five{" "}
            <span className={styles.headingAccent}>Elements</span>
          </h2>
        </div>
        <Link
          href="/shop"
          className={styles.label}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          Shop all <span style={{ fontSize: "14px" }}>→</span>
        </Link>
      </div>

      <div className={styles.track}>
        {ELEMENTS.map((element, index) => {
          const product = getProduct(element.id);
          if (!product) return null;
          const original = getOriginalPrice(product.originalPrice, product.id, product.name);
          const price = getUnitPrice(product.price, product.id, product.name);
          const soldOut = product.stock !== undefined && product.stock <= 0;

          const isEven = index % 2 === 1;

          return (
            <motion.div
              key={element.id}
              className={styles.productRow}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: LUXURY_EASE }}
            >
              <motion.div
                className={styles.imagePanel}
                style={{ backgroundColor: element.background }}
                initial={{ opacity: 0, x: isEven ? 60 : -60, scale: 0.95 }}
                whileInView={{ opacity: 1, x: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8, ease: LUXURY_EASE, delay: 0.1 }}
              >
                <div className={styles.productImageWrapper}>
                  <Image
                    src={elementImages[product.id] ?? productCutouts[product.image] ?? product.image}
                    alt={product.name}
                    fill
                    className={styles.productImg}
                    style={
                      product.id === "fragrance-air"
                        ? { objectPosition: "50% 72%" }
                        : product.id === "fragrance-water"
                          ? { objectPosition: "50% 62%" }
                          : product.id === "fragrance-fire"
                            ? { objectPosition: "50% 56%" }
                            : undefined
                    }
                    sizes="(max-width: 900px) 100vw, (max-width: 1472px) 47vw, 680px"
                  />
                </div>
              </motion.div>

              <motion.div
                className={styles.detailsPanel}
                initial={{ opacity: 0, x: isEven ? -40 : 40, y: 20 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8, ease: LUXURY_EASE, delay: 0.25 }}
              >
                <motion.h3
                  className={styles.productTitle}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, ease: LUXURY_EASE, delay: 0.35 }}
                >
                  {element.name}
                  <span>Incense</span>
                </motion.h3>

                <motion.div
                  className={styles.priceRow}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.45 }}
                >
                  <span className={styles.price}>
                    {formatPrice(product.price, product.id, product.name)}
                  </span>
                  {original && original > price ? (
                    <del>{formatAmount(original)}</del>
                  ) : null}
                </motion.div>

                <motion.p
                  className={styles.description}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  {product.description}
                </motion.p>

                <motion.div
                  className={styles.actions}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                >
                  <Link href={`/products/${product.id}`} className={styles.addButton}>
                    Buy Now
                  </Link>
                  <Link href={`/products/${product.id}`} className={styles.detailsLink}>
                    Product Detail <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </motion.div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

    </section>
  );
}
