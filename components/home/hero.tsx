"use client";

import type { FC } from "react";
import Image from "next/image";
import Link from "next/link";
import { Barlow_Condensed } from "next/font/google";
import styles from "./hero.module.css";

const displayFont = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-hero-display",
  display: "swap",
});

interface HeroProps {
  onExploreGifts?: () => void;
  onExploreBestsellers?: () => void;
}

export const Hero: FC<HeroProps> = () => {
  return (
    <section id="home" className={`${styles.hero} ${displayFont.variable}`} aria-labelledby="hero-heading">
      <div className={styles.composition}>
        <div className={styles.frame}>
          <Image src="/Banner%20image/Gemini_Generated_Image_l4daidl4daidl4da-clean.png"
            alt="Kurma five elements luxury incense collection with singing bowl and sacred accessories"
            fill preload sizes="(max-width: 1800px) 100vw, 1800px" className={styles.background} />
          <div className={styles.shade} />
          <div className={styles.content}>
            <h1 id="hero-heading" className={styles.heading}>
              Elements in<br />Harmony<br />Higher<br />Consciousness
            </h1>
            <Link href="/shop" className={styles.primary}>Shop</Link>
          </div>
        </div>
      </div>
    </section>
  );
};
