"use client";

import { MotionConfig } from "motion/react";
import { ScrollProgress, KurmaFAQSection } from "@/components/home/experience";
import { Navbar } from "@/components/layout/navbar";
import { Hero } from "@/components/home/hero";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { BrandStory } from "@/components/home/brand-story";
import { ScrollShowcase } from "@/components/home/scroll-showcase";
import { ReviewsSection } from "@/components/home/reviews-section";
import { Footer } from "@/components/layout/footer";
import { useCart } from "@/lib/cart-context";

export default function Home() {
  const {
    cartCount,
    setIsCartOpen,
    addToCart,
  } = useCart();

  const scrollToCatalog = () => {
    const el = document.getElementById("catalog");
    if (el) {
      el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  };

  const scrollToBestsellers = () => {
    const el = document.getElementById("bestsellers");
    if (el) {
      el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#EFE8DC] text-[#1C1B18] font-sans selection:bg-[#C5A45B]/20 selection:text-[#092B20]">
      <ScrollProgress />
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onExploreProducts={scrollToCatalog}
      />

      <main id="main-content" className="flex-1 w-full max-w-full relative">
        <MotionConfig reducedMotion="user">
          {/* Full-Bleed Hero Slideshow */}
          <Hero
            onExploreGifts={scrollToCatalog}
            onExploreBestsellers={scrollToBestsellers}
          />

          {/* Content Sections */}
          <div id="home-content-stack" className="relative z-10">
            {/* Product Catalog by Category */}
            <div id="catalog">
              <CategoryShowcase onAddToCart={addToCart} />
            </div>

            {/* Brand Story & Value Propositions */}
            <BrandStory />

            {/* Five Elements Showcase */}
            <ScrollShowcase />



            {/* Testimonials */}
            <ReviewsSection onExploreProducts={scrollToCatalog} />

            {/* FAQ */}
            <div className="relative z-10">
              <KurmaFAQSection />
            </div>
          </div>
        </MotionConfig>
      </main>

      <Footer />
    </div>
  );
}
