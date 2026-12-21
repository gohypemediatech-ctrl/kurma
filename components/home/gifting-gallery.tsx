"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus, Check, Heart } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";
import { useCurrency } from "@/lib/currency";
import { useProducts } from "@/lib/products-context";

export interface HamperItem {
  id: string;
  skuId: string;
  name: string;
  subtitle: string;
  price: number;
  priceDisplay: string;
  originalPrice?: string;
  category: "all" | "wicker" | "leatherette" | "brass" | "crates";
  tag: string;
  rating: number;
  reviewsCount: number;
  image: string;
  description: string;
  inclusions: string[];
}

export const HAMPER_ITEMS: HamperItem[] = [
  {
    id: "hamper-1",
    skuId: "wicker-silk-incense-basket",
    name: "Imperial Wicker & Silk Fragrance Basket",
    subtitle: "Handwoven wicker basket with silk pouch, Ganesha medallion & trio agarbatti sticks",
    price: 3499,
    priceDisplay: "₹3,499",
    originalPrice: "₹4,299",
    category: "wicker",
    tag: "Handwoven Classic",
    rating: 5.0,
    reviewsCount: 48,
    image: "/uploads/product-1796624817091-hufpa6m.jpg",
    description: "An elegant gift presentation featuring a handwoven wicker basket lined with dark emerald raw silk, emerald silk gift pouch with gold tie, handcrafted Ganesha medallion, and 3 agarbatti stick boxes.",
    inclusions: ["3 Packs Artisanal Agarbatti Sticks", "Handcrafted Silk Gift Pouch", "Brass-plated Ganesha Keepsake", "Handwoven Wicker Basket"]
  },
  {
    id: "hamper-2",
    skuId: "sacred-buddha-wooden-suite",
    name: "Sacred Buddha & Fragrance Wooden Suite",
    subtitle: "Polished hardwood stand, hand-finished Buddha statue & 5-element agarbatti boxes",
    price: 4299,
    priceDisplay: "₹4,299",
    originalPrice: "₹4,999",
    category: "crates",
    tag: "Sacred Rituals",
    rating: 4.9,
    reviewsCount: 62,
    image: "/uploads/product-1796625694607-wdq11t0.jpg",
    description: "Elevate your meditation sanctuary with this serene rosewood pedestal set featuring an antique solid brass Buddha idol, traditional brass diya lamp, and five elemental agarbatti boxes.",
    inclusions: ["Meditative Brass Buddha Idol", "Polished Hardwood Burner Base", "5 Elemental Agarbatti Suites (135 sticks)", "Kurma Ritual Guide"]
  },
  {
    id: "hamper-3",
    skuId: "royal-tea-incense-leatherette-hamper",
    name: "The Royal Tea & Fragrance Leatherette Hamper",
    subtitle: "Round stitched leatherette tray, designer ceramic cup, organic tea & agarbatti sticks",
    price: 3899,
    priceDisplay: "₹3,899",
    originalPrice: "₹4,500",
    category: "leatherette",
    tag: "Signature Suite",
    rating: 5.0,
    reviewsCount: 39,
    image: "/uploads/product-1796626526892-93fe7oc.jpg",
    description: "A thoughtful gift tray for tea lovers and mindfulness seekers, combining a premium artisan ceramic cup, embossed brass canister of Organic Tea, and 3 agarbatti stick boxes.",
    inclusions: ["Handcrafted Leatherette Tray", "Artisan Ceramic Cup", "Embossed Brass Canister of Organic Tea", "3 Agarbatti Suites", "Brass Diya Holder"]
  },
  {
    id: "hamper-4",
    skuId: "heirloom-slatted-wooden-trunk",
    name: "Heirloom Slatted Wooden Chest & Burlap Trunk",
    subtitle: "Lidded wooden chest, natural jute sack & multi-scent agarbatti packs",
    price: 4599,
    priceDisplay: "₹4,599",
    originalPrice: "₹5,200",
    category: "wicker",
    tag: "Heirloom Edition",
    rating: 4.9,
    reviewsCount: 54,
    image: "/uploads/product-1796633164057-xr9qpp4.jpg",
    description: "Unbox timeless tradition with this vintage slatted wooden chest housing premium agarbatti boxes, a rustic natural burlap pouch with a gold wax seal, and a solid brass turtle burner.",
    inclusions: ["Slatted Wooden Chest with Clasp", "Natural Jute Sack with Seal", "3 Agarbatti Suites (81 sticks)", "Brass Turtle Incense Holder"]
  },
  {
    id: "hamper-5",
    skuId: "devotional-brass-puja-tray",
    name: "Devotional Brass Puja & Fragrance Tray",
    subtitle: "Engraved brass thali, twin brass diyas, Ganesha idol & dual agarbatti suites",
    price: 3299,
    priceDisplay: "₹3,299",
    originalPrice: "₹3,999",
    category: "brass",
    tag: "Ceremonial Suite",
    rating: 5.0,
    reviewsCount: 71,
    image: "/uploads/product-1796625590279-lxg18z0.jpg",
    description: "Crafted for festive rituals and daily prayers, this tray includes an engraved brass thali, twin glowing brass oil lamps, a golden Ganesha idol, and fragrant agarbatti packs.",
    inclusions: ["Engraved Brass Puja Thali", "Twin Artisan Brass Diyas", "Solid Brass Ganesha Idol", "2 Premium Agarbatti Stick Boxes"]
  },
  {
    id: "hamper-6",
    skuId: "mindfulness-crystal-sanctuary-crate",
    name: "Mindfulness & Crystal Sanctuary Crate",
    subtitle: "Natural pine wood crate, raw crystals, aromatic agarbatti & brass turtle burner",
    price: 3999,
    priceDisplay: "₹3,999",
    originalPrice: "₹4,699",
    category: "crates",
    tag: "Wellness Gift",
    rating: 4.9,
    reviewsCount: 31,
    image: "/kurma-images/Other products ( white background)/Medal/DSC09684.JPG",
    description: "Bring peace and positive energy to any home with this pine crate featuring healing raw quartz and amethyst crystals, aromatic agarbatti packs, and sacred brass incense accessories.",
    inclusions: ["Natural Pine Crate", "Healing Raw Quartz & Amethyst", "4 Fragrance Agarbatti Packs", "Brass Incense Holder"]
  },
  {
    id: "hamper-7",
    skuId: "festive-lotus-brass-leatherette-tray",
    name: "Festive Lotus Brass & Fragrance Tray",
    subtitle: "Dark leatherette tray, lotus brass candle stands & golden agarbatti canister",
    price: 4799,
    priceDisplay: "₹4,799",
    originalPrice: "₹5,500",
    category: "leatherette",
    tag: "Festive Bestseller",
    rating: 5.0,
    reviewsCount: 89,
    image: "/kurma-images/hampers/hamper-1.jpg",
    description: "An opulent arrangement featuring brass lotus candle holders, a golden brass tea tin, engraved thali, and four elemental agarbatti stick boxes.",
    inclusions: ["Stitched Leatherette Tray", "Dual Brass Lotus Diya Holders", "Brass Agarbatti Canister", "4 Elemental Agarbatti Suites"]
  },
  {
    id: "hamper-8",
    skuId: "celebration-keepsake-basket",
    name: "Milestone Celebration Sacred Fragrance Basket",
    subtitle: "Wicker tray with solid brass turtle burner, silk pouch & fragrance trio",
    price: 2999,
    priceDisplay: "₹2,999",
    originalPrice: "₹3,600",
    category: "wicker",
    tag: "Special Occasion",
    rating: 4.8,
    reviewsCount: 42,
    image: "/kurma-images/hampers/hamper-2.jpg",
    description: "Make milestone celebrations unforgettable with this decorative keepsake hamper complete with a solid brass turtle burner, silk gift pouch, and soothing agarbatti suites.",
    inclusions: ["Heirloom Keepsake Chest", "Solid Brass Turtle Holder", "Handcrafted Silk Gift Pouch", "3 Fragrance Agarbatti Suites"]
  },
  {
    id: "hamper-9",
    skuId: "marble-gift-box",
    name: "Elements in Harmony Marble Suite",
    subtitle: "Handcrafted green marble keepsake chest with all 5 elemental fragrances",
    price: 4999,
    priceDisplay: "₹4,999",
    originalPrice: "₹5,999",
    category: "leatherette",
    tag: "Flagship Suite",
    rating: 5.0,
    reviewsCount: 64,
    image: "/kurma-images/hampers/hamper-3.jpg",
    description: "Our signature green marble heirloom chest housing all five sacred elemental incense suites, brass turtle burner, and medallion.",
    inclusions: ["Green Marble Heirloom Box", "All 5 Elemental Incense Suites", "Solid Brass Turtle Burner", "5 Elements Medallion"]
  },
  {
    id: "hamper-10",
    skuId: "fragrance-water",
    name: "Water (Jal) Incense",
    subtitle: "100% charcoal-free aquatic botanicals & white floral essence",
    price: 399,
    priceDisplay: "₹399",
    originalPrice: "₹499",
    category: "crates",
    tag: "100% Charcoal-Free",
    rating: 4.9,
    reviewsCount: 53,
    image: "/kurma-images/hampers/hamper-4.jpg",
    description: "A refreshing and tranquil blend inspired by sacred flowing waters. Cleanses the mind and uplifts the spirit.",
    inclusions: ["Gold-Foiled Box", "Hand-Rolled Incense Sticks", "Pure Essential Oils"]
  },
  {
    id: "hamper-11",
    skuId: "fragrance-air",
    name: "Air (Vayu) Incense & Brass Burner",
    subtitle: "Desi gulab petals, camphor & morning dew with solid brass turtle",
    price: 399,
    priceDisplay: "₹399",
    originalPrice: "₹499",
    category: "brass",
    tag: "Handcrafted Devotion",
    rating: 4.9,
    reviewsCount: 47,
    image: "/kurma-images/hampers/hamper-5.jpg",
    description: "A light, crisp, and airy blend that brings freshness and freedom, paired with our Moradabad solid brass turtle burner.",
    inclusions: ["Air Incense Box", "Pure Solid Brass Craft", "Hand-Rolled Incense Sticks"]
  }
];

export function GiftingGallery() {
  const router = useRouter();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { formatPrice, getUnitPrice } = useCurrency();
  const { products } = useProducts();

  const galleryItems: HamperItem[] =
    products.length > 0
      ? products
          .filter(
            (p) =>
              (p.category as string) !== "Brassware" &&
              (p.category as string) !== "Accessories"
          )
          .map((p) => ({
          id: p.id,
          skuId: p.id,
          name: p.name,
          subtitle: p.subtitle || "",
          price: p.price,
          priceDisplay: `₹${p.price.toLocaleString("en-IN")}`,
          category: "all",
          tag: p.badge || p.category,
          rating: 5.0,
          reviewsCount: 12,
          image: p.image,
          description: p.description,
          inclusions: p.details || [],
        }))
      : HAMPER_ITEMS;
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [cardImgIdx, setCardImgIdx] = useState<Record<string, number>>({});

  // 3D Coverflow active index & drag state
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(1200);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef(0);
  const touchStartY = useRef(0);
  const dragStartTime = useRef(0);
  const hasMovedRef = useRef(false);
  const isSwipingHorizontal = useRef<boolean | null>(null);
  const lastWheelStepTimeRef = useRef<number>(0);
  const wheelDeltaAccumulator = useRef<number>(0);
  const lastWheelDirectionRef = useRef<number>(0);

  // Responsive dimensions
  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;
  const spacing = isMobile ? 180 : isTablet ? 230 : 275;
  const cardWidth = isMobile ? 270 : isTablet ? 305 : 335;

  // Navigation handlers
  const goToNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % galleryItems.length);
  }, [galleryItems.length]);

  const goToPrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + galleryItems.length) % galleryItems.length);
  }, [galleryItems.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowLeft") {
        goToPrev();
      } else if (e.key === "ArrowRight") {
        goToNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNext, goToPrev]);

  // Mouse wheel horizontal scrolling
  useEffect(() => {
    const el = sectionRef.current || stageRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const isShift = e.shiftKey;
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || isShift;

      if (!isHorizontal) return;

      e.preventDefault();

      const delta = isShift && Math.abs(e.deltaX) <= Math.abs(e.deltaY) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 3) return;

      const now = Date.now();
      const currentDirection = Math.sign(delta);

      if (lastWheelDirectionRef.current !== 0 && currentDirection !== lastWheelDirectionRef.current) {
        wheelDeltaAccumulator.current = 0;
      }
      lastWheelDirectionRef.current = currentDirection;

      const timeSinceLastStep = now - lastWheelStepTimeRef.current;
      if (timeSinceLastStep < 900) return;

      wheelDeltaAccumulator.current += delta;
      const THRESHOLD = 18;

      if (Math.abs(wheelDeltaAccumulator.current) >= THRESHOLD) {
        if (wheelDeltaAccumulator.current > 0) {
          goToNext();
        } else {
          goToPrev();
        }
        lastWheelStepTimeRef.current = now;
        wheelDeltaAccumulator.current = 0;
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
    };
  }, [goToNext, goToPrev]);

  // Mouse click-and-drag
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    dragStartX.current = e.clientX;
    dragStartTime.current = Date.now();
    hasMovedRef.current = false;
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const diffX = e.clientX - dragStartX.current;
      if (Math.abs(diffX) > 6) {
        hasMovedRef.current = true;
      }
      setDragOffset(diffX);
    };

    const handleMouseUp = (e: MouseEvent) => {
      const diffX = e.clientX - dragStartX.current;
      const duration = Date.now() - dragStartTime.current;
      const velocity = Math.abs(diffX) / Math.max(duration, 1);

      setIsDragging(false);
      setDragOffset(0);

      const SWIPE_THRESHOLD = 50;
      if (diffX < -SWIPE_THRESHOLD || (diffX < -20 && velocity > 0.4)) {
        goToNext();
      } else if (diffX > SWIPE_THRESHOLD || (diffX > 20 && velocity > 0.4)) {
        goToPrev();
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, goToNext, goToPrev]);

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    dragStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    dragStartTime.current = Date.now();
    hasMovedRef.current = false;
    isSwipingHorizontal.current = null;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const diffX = e.touches[0].clientX - dragStartX.current;
    const diffY = e.touches[0].clientY - touchStartY.current;

    if (isSwipingHorizontal.current === null) {
      if (Math.abs(diffX) > 8 || Math.abs(diffY) > 8) {
        isSwipingHorizontal.current = Math.abs(diffX) > Math.abs(diffY);
      }
    }

    if (isSwipingHorizontal.current === false) {
      return;
    }

    if (Math.abs(diffX) > 6) {
      hasMovedRef.current = true;
    }
    setDragOffset(diffX);
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    const diffX = dragOffset;
    const duration = Date.now() - dragStartTime.current;
    const velocity = Math.abs(diffX) / Math.max(duration, 1);

    setIsDragging(false);
    setDragOffset(0);

    if (isSwipingHorizontal.current === false) {
      isSwipingHorizontal.current = null;
      return;
    }

    const SWIPE_THRESHOLD = 40;
    if (diffX < -SWIPE_THRESHOLD || (diffX < -15 && velocity > 0.35)) {
      goToNext();
    } else if (diffX > SWIPE_THRESHOLD || (diffX > 15 && velocity > 0.35)) {
      goToPrev();
    }

    isSwipingHorizontal.current = null;
  };

  const handleCardClick = (idx: number) => {
    if (hasMovedRef.current) return;
    if (idx === activeIndex) {
      router.push(`/products/${galleryItems[idx].skuId}`);
    } else {
      setActiveIndex(idx);
    }
  };

  const handleAddToCart = (e: React.MouseEvent, hamper: HamperItem) => {
    e.stopPropagation();
    addToCart({
      id: hamper.id,
      skuId: hamper.skuId,
      name: hamper.name,
      price: getUnitPrice(hamper.price, hamper.skuId, hamper.name),
      priceDisplay: formatPrice(hamper.price, hamper.skuId, hamper.name),
      image: hamper.image,
      quantity: 1,
    });

    setAddedIds((prev) => ({ ...prev, [hamper.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [hamper.id]: false }));
    }, 1500);
  };

  const handleToggleWishlist = (e: React.MouseEvent | React.TouchEvent, hamper: HamperItem) => {
    e.stopPropagation();

    toggleWishlist({
      id: hamper.id,
      name: hamper.name,
      price: getUnitPrice(hamper.price, hamper.skuId, hamper.name),
      priceDisplay: formatPrice(hamper.price, hamper.skuId, hamper.name),
      image: hamper.image,
      skuId: hamper.skuId,
    });
  };

  return (
    <section
      ref={sectionRef}
      id="gifting-gallery"
      className="mt-14 sm:mt-20 py-8 sm:py-10 px-2 sm:px-6 md:px-8 text-[#E8D9AE] w-full overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/images/scroll-showcase-bg.jpg')" }}
    >
      <div className="mx-auto max-w-[1700px] w-full">
        {/* Section Header */}
        <div className="text-center max-w-5xl mx-auto mb-4 sm:mb-6 px-4">
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-medium tracking-tight uppercase leading-tight text-black">
            Sacred Gifting Suites
          </h2>
        </div>
        {/* Horizontal Slide-In Showcase Stage (ppphantom.com style) */}
        <div className="relative w-full max-w-4xl mx-auto">
          {/* Main Centered Product Slide */}
          <div className="relative mx-auto w-[280px] sm:w-[340px] md:w-[380px] aspect-[3/4]">
            <AnimatePresence mode="popLayout" custom={direction}>
              {(() => {
                const activeHamper = galleryItems[activeIndex] || galleryItems[0];
                const isWishlisted =
                  isInWishlist(activeHamper.id) ||
                  (activeHamper.skuId ? isInWishlist(activeHamper.skuId) : false);
                return (
                  <motion.div
                    key={activeHamper.id}
                    custom={direction}
                    variants={{
                      enter: (dir: number) => ({
                        x: dir > 0 ? "60vw" : "-60vw",
                        opacity: 0,
                      }),
                      center: {
                        x: 0,
                        opacity: 1,
                      },
                      exit: (dir: number) => ({
                        x: dir > 0 ? "-60vw" : "60vw",
                        opacity: 0,
                      }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                    className="group absolute inset-0 w-full h-full overflow-hidden rounded-2xl bg-[#E3E5EA] border border-stone-200/90 shadow-lg"
                  >
                  <Link
                    href={`/products/${activeHamper.skuId || activeHamper.id}`}
                    className="block relative w-full h-full"
                  >
                    <Image
                      src={activeHamper.image}
                      alt={activeHamper.name}
                      fill
                      className="object-cover object-center"
                      sizes="(max-width: 640px) 280px, 380px"
                    />
                  </Link>

                  {/* Wishlist Heart */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleWishlist(e, activeHamper);
                    }}
                    aria-label="Toggle wishlist"
                    className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm cursor-pointer transition-transform hover:scale-105"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isWishlisted
                          ? "fill-red-500 text-red-500"
                          : "text-stone-700"
                      }`}
                    />
                  </button>

                  {/* Bottom Info Overlay */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-4 pt-10 flex items-end justify-between gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${activeHamper.skuId || activeHamper.id}`}
                        className="text-sm sm:text-base font-semibold text-white hover:text-[#eed08e] transition-colors line-clamp-1"
                      >
                        {activeHamper.name}
                      </Link>
                      <p className="text-xs sm:text-sm font-bold text-[#eed08e] mt-0.5">
                        {formatPrice(activeHamper.price, activeHamper.skuId, activeHamper.name)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(e, activeHamper);
                      }}
                      className="w-8 h-8 rounded-full bg-white/20 hover:bg-[#092B20] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      title="Add to Cart"
                    >
                      {addedIds[activeHamper.id] ? (
                        <Check className="w-4 h-4 stroke-[2.5]" />
                      ) : (
                        <Plus className="w-4 h-4 stroke-[2.2]" />
                      )}
                    </button>
                  </div>
                  </motion.div>
                );
              })()}
            </AnimatePresence>
          </div>

          {/* Bottom Small Thumbnail Strip (ppphantom.com style) */}
          <div className="mt-6 flex items-center justify-center gap-2 sm:gap-2.5 flex-wrap px-2">
            {galleryItems.map((hamper, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={hamper.id}
                  type="button"
                  onClick={() => {
                    setDirection(idx >= activeIndex ? 1 : -1);
                    setActiveIndex(idx);
                  }}
                  aria-label={`View ${hamper.name}`}
                  className={`relative w-11 h-11 sm:w-13 sm:h-13 rounded-lg overflow-hidden border transition-all duration-200 cursor-pointer bg-[#E3E5EA] ${
                    isSelected
                      ? "opacity-100 border-[#092B20] ring-2 ring-[#092B20]/30 scale-105"
                      : "opacity-45 hover:opacity-85 border-stone-200"
                  }`}
                >
                  <Image
                    src={hamper.image}
                    alt={hamper.name}
                    fill
                    className="object-cover object-center"
                    sizes="52px"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}