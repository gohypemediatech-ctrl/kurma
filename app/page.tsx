"use client";

import { MotionConfig } from "motion/react";
import { ScrollProgress, KurmaFAQSection } from "@/components/home/experience";
import { Navbar } from "@/components/layout/navbar";
import { Hero } from "@/components/home/hero";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { BrandStory } from "@/components/home/brand-story";
import { ScrollShowcase } from "@/components/home/scroll-showcase";
import { CollectionBanners } from "@/components/home/collection-banners";
import Link from "next/link";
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
    <div className="min-h-screen w-full max-w-full flex flex-col bg-kurma-sand text-[#1C1B18] font-sans selection:bg-[#C5A45B]/20 selection:text-[#092B20]">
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

            {/* Full Collection Dual Banner Showcase */}
            <CollectionBanners />

            {/* Customize Gift CTA */}
            <section className="relative z-10 py-16 sm:py-20 px-4 sm:px-8">
              <div className="max-w-5xl mx-auto">
                <Link
                  href="/elements"
                  className="block relative overflow-hidden rounded-2xl bg-[#092B20] p-8 sm:p-12 lg:p-16 text-center group transition-shadow hover:shadow-2xl"
                >
                  <div className="relative z-10">
                    <span className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#c5a45b] font-medium">
                      Personalized Gifting
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-white font-medium tracking-tight mt-3 leading-tight">
                      Customize Your <span className="text-[#c5a45b]">Gift Hamper</span>
                    </h2>
                    <p className="text-sm sm:text-base text-white/70 mt-3 max-w-xl mx-auto leading-relaxed">
                      Choose a box, pick your favourite fragrances &amp; accessories, add a handwritten note — create a gift as unique as the person receiving it.
                    </p>
                    <div className="mt-6 inline-flex items-center gap-2 px-7 py-3 bg-[#c5a45b] text-[#092B20] text-sm font-semibold rounded-full group-hover:bg-[#d4b76a] transition-colors">
                      Start Customizing
                      <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                    </div>
                  </div>
                </Link>
              </div>
            </section>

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
