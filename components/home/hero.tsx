"use client";

import type { FC } from "react";
import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Barlow_Condensed } from "next/font/google";
import styles from "./hero.module.css";

const displayFont = Barlow_Condensed({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-hero-display",
  display: "swap",
});

interface HeroProps {
  onExploreGifts?: () => void;
  onExploreBestsellers?: () => void;
}

export const Hero: FC<HeroProps> = () => {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!frame || !img) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const rect = frame.getBoundingClientRect();
        const vh = window.innerHeight;
        const progress = Math.max(0, Math.min(1, -rect.top / rect.height));
        const scale = 1 + progress * 0.15;
        const translateY = progress * 30;
        img.style.transform = `scale(${scale}) translateY(${translateY}px)`;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="home" className={`${styles.hero} ${displayFont.variable}`} aria-labelledby="hero-heading">
      <div className={styles.composition}>
        <div ref={frameRef} className={styles.frame}>
          <div ref={imgRef} className={styles.bgWrap}>
          <Image src="/images/banner/hero-banner.png"
            alt="Kurma five elements luxury incense collection with singing bowl and sacred accessories"
            fill priority sizes="(max-width: 1800px) 100vw, 1800px" className={styles.background} />
          </div>
          {/* Animated smoke wisps */}
          <div className={styles.smokeLayer} aria-hidden="true">
            <div className={`${styles.smoke} ${styles.smoke1}`} />
            <div className={`${styles.smoke} ${styles.smoke2}`} />
            <div className={`${styles.smoke} ${styles.smoke3}`} />
          </div>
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
