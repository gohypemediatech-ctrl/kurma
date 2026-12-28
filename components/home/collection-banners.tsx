"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface CollectionSlide {
  id: string;
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
}

const SLIDES: CollectionSlide[] = [
  {
    id: "complete-collection",
    src: "/images/banners/collection-banner-1-v2.jpg",
    alt: "Kurma Five Elements complete gift box collection including Earth, Water, Fire, Air, and Space incense boxes, emerald marble box, leatherette suite, and signature gift bag",
    eyebrow: "The Complete Collection",
    title: "All Five Elements, One Ritual",
    subtitle:
      "Handcrafted incense suites, heirloom emerald boxes, and signature gifting made in Mysore.",
    ctaLabel: "Shop All Products",
    href: "/shop",
  },
  {
    id: "brass-accessories",
    src: "/images/banners/collection-banner-2-v2.jpg",
    alt: "Kurma solid brass turtle incense burner, square engraved brass holder, medallion, Five Elements bookmark with emerald tassel, and woven pashmina cloth",
    eyebrow: "Brassware & Keepsakes",
    title: "Heirlooms Crafted to Endure",
    subtitle:
      "Moradabad solid cast brass burners, silk-tasseled bookmarks, medallions, and artisan wraps.",
    ctaLabel: "Explore Accessories",
    href: "/shop",
  },
];

const AUTO_ADVANCE_MS = 5500;

export function CollectionBanners() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Smooth GPU-composited scroll parallax across the banner frame
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.4,
  });
  const parallaxY = useTransform(smoothProgress, [0, 1], ["-6%", "6%"]);
  const parallaxScale = useTransform(smoothProgress, [0, 0.5, 1], [1.14, 1.09, 1.13]);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const current = SLIDES[activeIndex];
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <section
      ref={sectionRef}
      aria-label="Kurma full collection showcase"
      className="relative z-10 w-full bg-kurma-sand pt-14 sm:pt-20 pb-2 px-[clamp(12px,3.5vw,56px)]"
    >
      <div
        className="relative max-w-[1800px] mx-auto"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
      >
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] max-h-[680px] overflow-hidden rounded-[clamp(22px,2.5vw,38px)] bg-[#0E241B] shadow-[0_22px_50px_rgba(9,43,32,0.14)]">
          {/* Parallax Image Layer */}
          <motion.div
            style={{ y: parallaxY, scale: parallaxScale }}
            className="absolute inset-0 will-change-transform"
          >
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={current.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={current.src}
                  alt={current.alt}
                  fill
                  unoptimized
                  sizes="(max-width: 1800px) 100vw, 1800px"
                  className="object-cover object-center"
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Soft Editorial Bottom Scrim for Legible Text */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071A13]/80 via-[#071A13]/25 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071A13]/60 via-transparent to-transparent"
          />

          {/* Bottom Content Overlay */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-10 lg:p-14 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
            <div className="max-w-xl">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="inline-block text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#E8D9AE] font-semibold">
                    {current.eyebrow}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#FFFAF3] font-medium tracking-tight leading-[1.1] mt-2 drop-shadow-sm">
                    {current.title}
                  </h2>
                  <p className="text-xs sm:text-sm md:text-[15px] text-[#E6E0D3] mt-2.5 leading-relaxed max-w-md hidden sm:block">
                    {current.subtitle}
                  </p>
                  <Link
                    href={current.href}
                    className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3 rounded-full bg-[#C5A45B] hover:bg-[#d4b46a] text-[#092B20] text-xs sm:text-[13px] font-semibold tracking-wide transition-all duration-200 hover:-translate-y-0.5 shadow-md"
                  >
                    {current.ctaLabel}
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Minimal Slide Switcher Controls */}
            <div className="flex items-center gap-3 self-end">
              <div className="flex items-center gap-2 mr-1" role="tablist" aria-label="Collection banners">
                {SLIDES.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show banner ${idx + 1}: ${slide.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        isActive ? "w-8 bg-[#C5A45B]" : "w-2 bg-white/45 hover:bg-white/75"
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous banner"
                className="w-9 h-9 rounded-full bg-[#092B20]/70 hover:bg-[#092B20] border border-[#E8D9AE]/35 text-[#FAF7F2] flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next banner"
                className="w-9 h-9 rounded-full bg-[#092B20]/70 hover:bg-[#092B20] border border-[#E8D9AE]/35 text-[#FAF7F2] flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
