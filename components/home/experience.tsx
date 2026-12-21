"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ShoppingCart, Check, ChevronDown, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";
import { GiftingGallery } from "@/components/home/gifting-gallery";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      className="hidden sm:block fixed left-0 top-0 z-[60] h-[3px] w-full origin-left bg-[#C5A45B] pointer-events-none"
      style={{ scaleX: scrollYProgress }}
    />
  );
}

const BESTSELLER_ITEMS = [
  {
    id: "bestseller-1",
    skuId: "marble-gift-box",
    name: "Sacred Buddha & Turtle Suite",
    categoryTag: "ALL PRODUCTS",
    shortDesc: "Polished hardwood stand, hand-finished Buddha & brass turtle burner",
    price: 4299,
    priceDisplay: "₹4,299",
    originalPrice: "₹4,999",
    image: "/uploads/product-1796625730918-ex50rwp.png",
    cleanImage: "/uploads/product-1796625730918-ex50rwp.png",
    video: "/videos/incense-burn.mp4",
    images: [
      "/uploads/product-1796625730918-ex50rwp.png",
      "/uploads/product-1796626526892-93fe7oc.jpg",
    ],
  },
  {
    id: "bestseller-2",
    skuId: "mdf-gift-box",
    name: "Heirloom Brass Turtle Trunk",
    categoryTag: "ALL PRODUCTS",
    shortDesc: "Slatted wooden chest, natural jute sack & brass turtle incense stand",
    price: 4599,
    priceDisplay: "₹4,599",
    image: "/uploads/product-1796626526892-93fe7oc.jpg",
    cleanImage: "/uploads/product-1796626526892-93fe7oc.jpg",
    video: "/videos/incense-burn.mp4",
    images: [
      "/uploads/product-1796626526892-93fe7oc.jpg",
      "/uploads/product-1796625730918-ex50rwp.png",
    ],
  },
  {
    id: "bestseller-3",
    skuId: "fragrance-air",
    name: "The Luxe Beauty Ritual",
    categoryTag: "ALL PRODUCTS",
    shortDesc: "This blush-toned beauty box is basically luxury wrapped in gold",
    price: 2899,
    priceDisplay: "₹2,899",
    originalPrice: "₹5,699",
    image: "/uploads/product-1796625241333-ty6qxfv.jpg",
    cleanImage: "/uploads/product-1796625241333-ty6qxfv.jpg",
    video: "/videos/incense-burn.mp4",
    images: [
      "/uploads/product-1796625241333-ty6qxfv.jpg",
      "/uploads/product-1796625241333-ty6qxfv.jpg",
    ],
  },
  {
    id: "bestseller-4",
    skuId: "fragrance-water",
    name: "Vedic Heritage Brass Chest",
    categoryTag: "ALL PRODUCTS",
    shortDesc: "Carved teakwood tray, spherical brass incense urn & oil lamp",
    price: 4899,
    priceDisplay: "₹4,899",
    image: "/uploads/product-1796624894941-ekaafdi.jpg",
    cleanImage: "/uploads/product-1796624894941-ekaafdi.jpg",
    video: "/videos/incense-burn.mp4",
    images: [
      "/uploads/product-1796624894941-ekaafdi.jpg",
      "/uploads/product-1796624894941-ekaafdi.jpg",
    ],
  },
];



const questions = [
  [
    "What is inside the marble gift trunk?",
    "The Elements in Harmony trunk brings together all five fragrance boxes (135 sticks in total), a solid brass turtle incense stand, a keepsake medallion, a tassel bookmark, and the Kurma ritual guide. You can review the full contents and available extras in the product customizer.",
  ],
  [
    "Can I personalise my gift?",
    "Yes. Select a product and choose its personalisation options before adding it to your bag. Options vary by piece, from a brass plaque or monogram to a gift message, ribbon, or lining. Your selections appear in the cart for review.",
  ],
  [
    "Can I try just one element?",
    "Each element is available individually in a box of 27 incense sticks. Explore Earth, Water, Fire, Air, and Space above, or choose the complete five-element suite to discover the full collection.",
  ],
  [
    "How do I care for the keepsake pieces?",
    "Keep the trunk dry and wipe it gently with a soft cloth. Let the brass holder cool completely before removing ash. Avoid abrasive cleaners, and store unused incense in a cool, dry place away from moisture.",
  ],
];

function BestsellerCard({
  item,
  isLiked,
  isAdded,
  onToggleWishlist,
  onAddToCart,
  isDuplicate = false,
}: {
  item: (typeof BESTSELLER_ITEMS)[0];
  isLiked: boolean;
  isAdded: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (item: (typeof BESTSELLER_ITEMS)[0]) => void;
  isDuplicate?: boolean;
}) {
  const router = useRouter();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isWishlisted = isInWishlist(item.id) || isInWishlist(item.skuId) || isLiked;
  const [activeIdx, setActiveIdx] = useState(0);
  const images = item.images && item.images.length > 0 ? item.images : [item.image];
  const currentImg = images[activeIdx] || item.image;

  // Track touch drag movement to prevent accidental clicks while swiping horizontally
  const touchStartXRef = useRef(0);
  const touchStartYRef = useRef(0);
  const hasDraggedRef = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      touchStartXRef.current = e.touches[0].clientX;
      touchStartYRef.current = e.touches[0].clientY;
      hasDraggedRef.current = false;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      const dx = Math.abs(e.touches[0].clientX - touchStartXRef.current);
      const dy = Math.abs(e.touches[0].clientY - touchStartYRef.current);
      if (dx > 8 || dy > 8) {
        hasDraggedRef.current = true;
      }
    }
  };

  // Track hover state to cycle through product images one by one
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isHovered || images.length <= 1) return;
    const firstTimer = setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % images.length);
    }, 350);
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % images.length);
    }, 1200);
    return () => {
      clearTimeout(firstTimer);
      clearInterval(interval);
    };
  }, [isHovered, images.length]);

  const handleCardClick = () => {
    if (hasDraggedRef.current) return;
    router.push(`/products/${item.skuId}`);
  };

  return (
    <div
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setActiveIdx(0);
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
      className={`flex-shrink-0 w-[88%] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] lg:snap-start group relative flex flex-col cursor-pointer select-none transition-all duration-300 ${
        isDuplicate ? "lg:hidden" : ""
      }`}
    >
      {/* Modern Image Canvas with in-card scrolling/carousel */}
      <div className="relative w-full aspect-[3/4] overflow-hidden rounded-sm sm:rounded-md bg-transparent flex items-center justify-center">
        <Image
          src={currentImg}
          alt={item.name}
          fill
          loading="lazy"
          draggable={false}
          className="absolute inset-0 w-full h-full pointer-events-none select-none object-cover object-center transition-all duration-500 ease-out"
          sizes="(max-width: 640px) 85vw, (max-width: 1024px) 50vw, 25vw"
        />

        {/* Wishlist Heart Button on Upper Right */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(item.id);
            toggleWishlist({
              id: item.id,
              name: item.name,
              price: item.price,
              priceDisplay: item.priceDisplay,
              image: currentImg,
              skuId: item.skuId,
            });
          }}
          title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="group/btn absolute top-4 right-4 z-20 p-1 sm:p-1.5 flex items-center justify-center transition-all duration-300 active:scale-90 cursor-pointer bg-transparent border-none text-white hover:scale-110"
        >
          <Heart
            className={`w-4.5 h-4.5 sm:w-5 sm:h-5 transition-all duration-300 stroke-white stroke-[2.2] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] ${
              isWishlisted
                ? "fill-white text-white scale-110 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                : "fill-transparent text-white group-hover/btn:scale-110"
            }`}
          />
        </button>

        {/* Previous & Next Carousel Navigation Arrows (visible on hover) */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIdx((prev) => (prev - 1 + images.length) % images.length);
              }}
              title="Previous image"
              aria-label="Previous image"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-xs z-20 cursor-pointer shadow-md"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIdx((prev) => (prev + 1) % images.length);
              }}
              title="Next image"
              aria-label="Next image"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-xs z-20 cursor-pointer shadow-md"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.2]" />
            </button>
          </>
        )}

        {/* Slide Indicator Dots at Bottom Center (Hidden on Mobile) */}
        {images.length > 1 && (
          <div className="hidden md:flex absolute bottom-2.5 inset-x-0 items-center justify-center gap-1.5 z-20">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(idx);
                }}
                aria-label={`Go to image ${idx + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  idx === activeIdx
                    ? "w-2.5 h-1.5 bg-stone-900 shadow-xs"
                    : "w-1.5 h-1.5 bg-stone-400/60 hover:bg-stone-600"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Minimalist Info Row Directly Beneath Image */}
      <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
        <div className="space-y-0.5 min-w-0 flex-1">
          <h3 className="text-xs sm:text-[13px] font-medium tracking-tight leading-snug truncate text-stone-900 group-hover:text-stone-600 transition-colors">
            {item.name}
          </h3>
          <div className="flex items-center gap-1.5 pt-0.5 h-4">
            <span className="text-xs sm:text-[12.5px] font-medium text-stone-700">
              {item.priceDisplay}
            </span>
            {item.originalPrice && (
              <span className="text-[11px] line-through text-stone-400">
                {item.originalPrice}
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons on Far Right matching ProductCardItem */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Quick Add to Cart Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(item);
            }}
            title={`Quick add ${item.name} to cart`}
            aria-label={`Quick add ${item.name} to cart`}
            className="p-1 rounded-md text-stone-800 hover:text-black hover:bg-stone-100 transition-all duration-200 hover:scale-110 cursor-pointer"
          >
            {isAdded ? (
              <Check className="w-4 h-4 stroke-[2.5] text-[#7A5A28]" />
            ) : (
              <ShoppingCart className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[1.9]" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}



export function RitualAndQuestions({ onExploreGifts }: { onExploreGifts?: () => void } = {}) {
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(0);
  const [likedItems, setLikedItems] = useState<Record<string, boolean>>({});
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const { addToCart } = useCart();
  const reduced = useReducedMotion();

  const handleExploreGifts = onExploreGifts || (() => {
    const el = document.getElementById("catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  });

  // Bestsellers Carousel Scroll State (4 items per view, matching reels)
  const bestsellersScrollRef = useRef<HTMLDivElement>(null);
  const bestsellersRafId = useRef<number | null>(null);
  const [bestsellerPage, setBestsellerPage] = useState(0);
  const totalBestsellerPages = Math.ceil(BESTSELLER_ITEMS.length / 4);
  const [canScrollBestsellersLeft, setCanScrollBestsellersLeft] = useState(false);
  const [canScrollBestsellersRight, setCanScrollBestsellersRight] = useState(true);

  // Auto-scroll and touch interaction tracking for mobile
  const isInteractingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const isSectionVisibleRef = useRef(true);
  const resumeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const autoScrollRafId = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);

  const updateBestsellersScrollState = useCallback(() => {
    if (bestsellersRafId.current !== null) return;
    bestsellersRafId.current = requestAnimationFrame(() => {
      bestsellersRafId.current = null;
      if (bestsellersScrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = bestsellersScrollRef.current;
        const newLeft = scrollLeft > 20;
        const newRight = scrollLeft < scrollWidth - clientWidth - 20;
        setCanScrollBestsellersLeft((prev) => (prev !== newLeft ? newLeft : prev));
        setCanScrollBestsellersRight((prev) => (prev !== newRight ? newRight : prev));

        const isMobileView = typeof window !== "undefined" && window.innerWidth < 1024;
        const halfWidth = scrollWidth / 2;
        const effectiveScroll = isMobileView && halfWidth > 0 ? scrollLeft % halfWidth : scrollLeft;

        const pageIndex = Math.min(
          totalBestsellerPages - 1,
          Math.max(0, Math.round(effectiveScroll / (clientWidth || 1)))
        );
        setBestsellerPage((prev) => (prev !== pageIndex ? pageIndex : prev));
      }
    });
  }, [totalBestsellerPages]);

  // Handle scroll events with seamless looping for infinite smooth carousel on mobile
  const handleScroll = useCallback(() => {
    const container = bestsellersScrollRef.current;
    if (container) {
      const isMobileView = typeof window !== "undefined" && window.innerWidth < 1024;
      if (isMobileView) {
        const halfWidth = container.scrollWidth / 2;
        if (halfWidth > 0) {
          if (container.scrollLeft >= halfWidth) {
            container.scrollLeft -= halfWidth;
          } else if (container.scrollLeft <= 0 && isInteractingRef.current) {
            container.scrollLeft += halfWidth;
          }
        }
      }
    }
    updateBestsellersScrollState();
  }, [updateBestsellersScrollState]);

  useEffect(() => {
    updateBestsellersScrollState();
    const current = bestsellersScrollRef.current;
    if (current) {
      current.addEventListener("scroll", handleScroll, { passive: true });
    }
    return () => {
      if (current) current.removeEventListener("scroll", handleScroll);
      if (bestsellersRafId.current !== null) cancelAnimationFrame(bestsellersRafId.current);
    };
  }, [handleScroll, updateBestsellersScrollState]);

  // IntersectionObserver to pause auto-scroll when section is out of viewport (battery & GPU friendly)
  useEffect(() => {
    const container = bestsellersScrollRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isSectionVisibleRef.current = entry.isIntersecting;
        });
      },
      { threshold: 0.05 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Continuous smooth auto-scroll loop for mobile devices
  useEffect(() => {
    let isMounted = true;

    const loop = (timestamp: number) => {
      if (!isMounted) return;

      if (lastTimestampRef.current === null) {
        lastTimestampRef.current = timestamp;
      }
      const elapsed = Math.min(timestamp - lastTimestampRef.current, 50);
      lastTimestampRef.current = timestamp;

      const container = bestsellersScrollRef.current;
      const isMobileView = typeof window !== "undefined" && window.innerWidth < 1024;

      if (
        container &&
        isMobileView &&
        isSectionVisibleRef.current &&
        !isInteractingRef.current &&
        !isHoveredRef.current
      ) {
        const halfWidth = container.scrollWidth / 2;
        if (halfWidth > 0) {
          // Smooth continuous drift (~36px/sec -> 0.036px/ms)
          const delta = 0.036 * elapsed;
          container.scrollLeft += delta;

          if (container.scrollLeft >= halfWidth) {
            container.scrollLeft -= halfWidth;
          }
        }
      }

      autoScrollRafId.current = requestAnimationFrame(loop);
    };

    autoScrollRafId.current = requestAnimationFrame(loop);

    return () => {
      isMounted = false;
      if (autoScrollRafId.current !== null) {
        cancelAnimationFrame(autoScrollRafId.current);
      }
      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const handleTouchStart = () => {
    isInteractingRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  const handleTouchEnd = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      isInteractingRef.current = false;
    }, 2200);
  };

  const handlePointerDown = () => {
    isInteractingRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  const handlePointerUp = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      isInteractingRef.current = false;
    }, 2200);
  };

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
  };

  const handleBestsellersScroll = (direction: "left" | "right") => {
    if (bestsellersScrollRef.current) {
      isInteractingRef.current = true;
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = setTimeout(() => {
        isInteractingRef.current = false;
      }, 3000);

      const container = bestsellersScrollRef.current;
      const isMobileView = typeof window !== "undefined" && window.innerWidth < 1024;

      if (isMobileView) {
        const firstCard = container.firstElementChild as HTMLElement;
        const cardWidth = firstCard ? firstCard.offsetWidth : container.clientWidth * 0.88;
        const gap = 16;
        const step = cardWidth + gap;

        container.scrollBy({
          left: direction === "left" ? -step : step,
          behavior: "smooth",
        });
      } else {
        const containerWidth = container.clientWidth;
        container.scrollBy({
          left: direction === "left" ? -containerWidth : containerWidth,
          behavior: "smooth",
        });
      }
    }
  };

  const goToBestsellersPage = (pageIdx: number) => {
    if (bestsellersScrollRef.current) {
      isInteractingRef.current = true;
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = setTimeout(() => {
        isInteractingRef.current = false;
      }, 3000);

      const containerWidth = bestsellersScrollRef.current.clientWidth;
      bestsellersScrollRef.current.scrollTo({
        left: pageIdx * containerWidth,
        behavior: "smooth",
      });
      setBestsellerPage(pageIdx);
    }
  };



  const toggleWishlist = (id: string) => {
    setLikedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddToCart = (item: (typeof BESTSELLER_ITEMS)[0]) => {
    addToCart({
      id: item.id,
      skuId: item.skuId,
      name: item.name,
      price: item.price,
      priceDisplay: item.priceDisplay,
      image: item.image,
      quantity: 1,
    });

    setAddedIds((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [item.id]: false }));
    }, 2000);
  };

  return (
    <>
    </>
  );
}

const FAQ_ITEMS = [
  {
    question: "What makes Kurma 5 Elements Incense 100% charcoal-free & non-toxic?",
    answer:
      "Kurma incense sticks are handcrafted using pure natural flower extracts, sacred resins, organic wood powders, and therapeutic essential oils without synthetic charcoal, phthalates, or chemical binders. This guarantees zero toxic black soot, clean indoor air, and a soothing 60-minute burn time.",
  },
  {
    question: "What is included in The 5 Elements Complete Luxury Suite?",
    answer:
      "The complete suite includes 5 distinct sacred fragrances (Earth, Water, Fire, Air, Space — 135 total sticks), a heavy solid brass turtle incense holder, a metallic keepsake medallion & tassel bookmark, and an artisan gold-embossed presentation gift box.",
  },
  {
    question: "Can I customize hampers with corporate logos or personal names?",
    answer:
      "Yes! We offer custom brass plaque engraving, personalized gold foil sleeves, custom greeting cards, and bespoke wax seals for corporate executive gifts, weddings, and grand celebrations. You can customize on product pages or contact our concierge team.",
  },
  {
    question: "What are your shipping timelines and delivery coverage across India?",
    answer:
      "We deliver across 18,000+ pincodes in India with free express shipping on orders above ₹1,999. Orders are dispatched within 24 hours. Metro city deliveries arrive in 2–3 business days, while tier-2/3 cities take 3–5 business days in shock-proof transit packaging.",
  },
  {
    question: "How do I clean and maintain the solid brass turtle incense burner?",
    answer:
      "Our turtle burners are cast from heavy virgin brass with a protective anti-tarnish finish. Simply wipe with a soft dry cloth after use. For long-term shine, a gentle wipe with brass polish or natural lemon-and-salt restores its heirloom golden luster instantly.",
  },
  {
    question: "Are Kurma fragrance suites suitable for daily puja and mindfulness?",
    answer:
      "Formulated according to ancient Ayurvedic and Pancha Mahabhuta (5 Elements) principles, Kurma fragrances are ideal for daily morning rituals, evening dhyana/meditation, yoga practice, housewarmings (Griha Pravesh), and luxury festive gifting.",
  },
];

function FAQItem({ item, isOpen, onToggle }: { item: { question: string; answer: string }; isOpen: boolean; onToggle: () => void }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(contentRef.current.scrollHeight);
    }
  }, [isOpen]);

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 py-5 text-left cursor-pointer group"
      >
        <span className={`text-[16px] sm:text-[18px] lg:text-[20px] font-medium leading-snug tracking-[-0.01em] transition-colors duration-300 ${
          isOpen ? "text-[#092B20]" : "text-[#092B20]"
        }`}>
          {item.question}
        </span>
        <span className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-[20px] font-light transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen
            ? "bg-[#C5A45B] text-white rotate-45"
            : "bg-[#092B20]/8 text-[#092B20]"
        }`}>
          +
        </span>
      </button>
      <div
        ref={contentRef}
        className="overflow-hidden transition-[max-height] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ maxHeight: isOpen ? `${height}px` : "0px" }}
      >
        <p
          className="text-[14px] sm:text-[15px] lg:text-[16px] text-[#1C1B18]/55 leading-[1.8] tracking-[0.01em] pb-6 pr-10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? "translateY(0)" : "translateY(-12px)",
            transitionDelay: isOpen ? "150ms" : "0ms",
          }}
        >
          {item.answer}
        </p>
      </div>
    </div>
  );
}

export function KurmaFAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="w-full bg-kurma-sand py-16 sm:py-20 lg:py-28 px-6 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[800px]">
        <h2 className="font-['Playfair_Display',Georgia,serif] font-normal text-[#092B20] text-[clamp(28px,3.8vw,48px)] leading-[1.1] tracking-tight mb-10 text-center">
          Frequently Asked<br /><span className="text-kurma-green">Questions</span>
        </h2>

        <div className="divide-y divide-[#092B20]/10">
          {FAQ_ITEMS.map((item, index) => (
            <FAQItem
              key={index}
              item={item}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
