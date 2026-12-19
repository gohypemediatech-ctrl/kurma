"use client";

import { useState, useMemo, useEffect, useRef, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useCart } from "@/lib/cart-context";
import { AnimatedWords } from "@/components/ui/animated-text";
import { useProducts } from "@/lib/products-context";
import { useCurrency } from "@/lib/currency";
import { createCartItemId } from "@/lib/products";
import {
  ProductCardItem,
  getCleanTitle,
  getProductBadge,
  getDiscountPercent,
} from "@/components/home/product-showcase";
import Link from "next/link";
import heroStyles from "@/components/home/hero.module.css";
import boxStyles from "./box-selection.module.css";
import {
  Check,
  Plus,
  Minus,
  Trash2,
  Gift,
  Heart,
  ChevronRight,
  SlidersHorizontal,
  X,
} from "lucide-react";

interface BoxOption {
  id: string;
  title: string;
  size: string;
  capacity: number;
  price: number;
  image: string;
  description?: string;
  active?: boolean;
}

interface GoodyOption {
  id: string;
  name: string;
  category: "Incense" | "Brassware" | "Keepsake" | "Wellness" | "Candle" | "Fragrances" | "Accessories";
  price: number;
  image: string;
  description: string;
}

const PRODUCT_TO_BOX_MAP: Record<string, string> = {
  "mdf-gift-box": "celebration",
  "marble-gift-box": "heritage",
  "5-elements-suite": "celebration",
  "empty-marble-box": "wood-small",
  "wicker-silk-incense-basket": "rustic-basket",
  "sacred-buddha-wooden-suite": "wood-small",
  "royal-tea-incense-leatherette-hamper": "jute-premium",
  "heirloom-slatted-wooden-trunk": "wood-large",
  "devotional-brass-puja-tray": "jute-premium",
  "mindfulness-crystal-sanctuary-crate": "wood-large",
  "festive-lotus-brass-leatherette-tray": "jute-premium",
  "celebration-keepsake-basket": "rustic-basket",
  "ancient-mantra-wooden-scroll-box": "wood-large",
  "zen-boat-botanical-gift-set": "wood-small",
  "golden-lotus-saffron-leatherette-suite": "jute-yellow",
};

const LEGACY_BOX_IMAGES: Record<string, string> = {
  "celebration": "/uploads/product-1796626526892-93fe7oc.jpg",
  "heritage": "/images/product/image.png",
  "pink-small": "/images/product/image7.png",
  "pink-large": "/images/product/image8.png",
  "wood-small": "/uploads/product-1796625730918-ex50rwp.png",
  "rustic-basket": "/images/product/image9.png",
  "wood-large": "/uploads/product-1796625801794-x573mb8.png",
  "jute-natural": "/uploads/product-1796625801794-x573mb8.png",
  "jute-cross": "/uploads/product-1796633164057-xr9qpp4.jpg",
  "cardboard-printed": "/images/product/image.png",
  "jute-yellow": "/images/product/image7.png",
  "jute-premium": "/images/product/image8.png"
};

const BOX_OPTIONS: BoxOption[] = [
  {
    id: "heritage",
    title: "The Heritage Box",
    size: "8 x 8 x 4 cm",
    capacity: 4,
    price: 650,
    image: "/uploads/product-1796625774305-ks7oriq.png",
    description: "Classic textured heirloom wood finish with antiqued brass clasp.",
  },
  {
    id: "kurma-case-small",
    title: "Kurma Leather Case (Small)",
    size: "8 x 6 x 2 cm",
    capacity: 4,
    price: 350,
    image: "/products/orher-product-creative/case/6f8d0d02-7de9-4431-ba8d-84c43872e94d-rE3QGc.webp",
    description: "Premium green leather case with gold-embossed Kurma turtle emblem and brass clasp.",
  },
  {
    id: "kurma-gift-bag",
    title: "Kurma Gift Bag",
    size: "30 x 20 x 10 cm",
    capacity: 5,
    price: 150,
    image: "/products/other-products-white-background/bag/aa4145be-9dca-48c7-9061-19b158d9f652-YnOwzK.webp",
    description: "Premium green paper gift bag with gold Kurma turtle emblem and rope handles.",
  },
];

const GOODIES_OPTIONS: GoodyOption[] = [
  {
    id: "fragrance-earth",
    name: "Earth Luxury Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-earth/white-background/dsc09471-FWETZ4.webp",
    description: "A warm and woody blend that connects you to nature's stability.",
  },
  {
    id: "fragrance-water",
    name: "Water Luxury Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-water/white-background/dsc09481-BskYA7.webp",
    description: "Cool aquatic notes that flow, purify and renew your space.",
  },
  {
    id: "fragrance-fire",
    name: "Fire Luxury Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-fire/white-background/dsc09490-89QPn0.webp",
    description: "Bold smoky warmth to energise, transform and inspire.",
  },
  {
    id: "fragrance-air",
    name: "Air Luxury Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-air/white-background/dsc09506-FhkRCL.webp",
    description: "Light floral top notes for clarity and uplift.",
  },
  {
    id: "fragrance-space",
    name: "Space Luxury Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-space/white-background/dsc09499-Rym0JD.webp",
    description: "Rare oudh and resin blend to expand and transcend.",
  },
  {
    id: "turtle-incense-holder",
    name: "Brass Turtle Incense Stand",
    category: "Accessories",
    price: 899,
    image: "/products/other-products-white-background/bag/aa4145be-9dca-48c7-9061-19b158d9f652-YnOwzK.webp",
    description: "Handcrafted solid brass turtle burner with sacred Kurma design.",
  },
  {
    id: "medallion",
    name: "Keepsake Brass Medallion",
    category: "Accessories",
    price: 649,
    image: "/products/orher-product-creative/book-mark/dsc00078-c8SH-P.webp",
    description: "The five sacred elements embodied in a collectible brass coin.",
  },
  {
    id: "bookmark",
    name: "Silk Tassel Bookmark",
    category: "Accessories",
    price: 249,
    image: "/products/orher-product-creative/book-mark/dsc00087-sI6VtZ.webp",
    description: "Premium textured paper bookmark with silk tassel.",
  },
];

function CustomiseContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { cartCount, setIsCartOpen, addToCart } = useCart();
  const { products: allProducts, getProduct } = useProducts();
  const { formatPrice, getUnitPrice } = useCurrency();
  const [alsoLikeAddedId, setAlsoLikeAddedId] = useState<string | null>(null);
  const alsoLikeProducts = useMemo(() => {
    return [...allProducts].sort(() => 0.5 - Math.random()).slice(0, 4);
  }, [allProducts]);

  // Customizer Step State: 1 | 2 | 3 | 4
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Dynamic Boxes & Goodies (syncing with admin customize configurations)
  const [boxes, setBoxes] = useState<BoxOption[]>(BOX_OPTIONS);
  const [goodiesList, setGoodiesList] = useState<GoodyOption[]>(GOODIES_OPTIONS);

  // Hydrate from kurma_custom_boxes and kurma_custom_goodies (administered exclusively by admin)
  useEffect(() => {
    const loadAdminConfigurations = () => {
      try {
        const storedBoxes = localStorage.getItem("kurma_custom_boxes");
        if (storedBoxes) {
          const parsed = JSON.parse(storedBoxes);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const activeOnly = parsed
              .filter((b: BoxOption) => b.active !== false)
              .map((b: BoxOption) => {
                const updated = BOX_OPTIONS.find((option) => option.id === b.id);
                const isOldImage = b.image === LEGACY_BOX_IMAGES[b.id] ||
                  (b.id === "celebration" && [
                    "/uploads/product-1796623800829-tc6yznl.jpg",
                    "/images/customizer/boxes/celebration.webp",
                  ].includes(b.image));
                return updated && isOldImage ? { ...b, image: updated.image } : b;
              });
            if (activeOnly.length > 0) {
              setBoxes(activeOnly);
            }
          }
        }

        const storedGoodies = localStorage.getItem("kurma_custom_goodies");
        if (storedGoodies) {
          const parsed = JSON.parse(storedGoodies);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const activeOnly = parsed.filter((g: GoodyOption & { active?: boolean }) => g.active !== false);
            if (activeOnly.length > 0) {
              setGoodiesList(activeOnly);
            }
          }
        }
      } catch { }
    };

    loadAdminConfigurations();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "kurma_custom_boxes" || e.key === "kurma_custom_goodies") {
        loadAdminConfigurations();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("kurma_custom_boxes_updated", loadAdminConfigurations);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("kurma_custom_boxes_updated", loadAdminConfigurations);
    };
  }, []);

  // Step 1: Selected Box (null by default, or auto-selected from URL searchParams)
  const [selectedBox, setSelectedBox] = useState<BoxOption | null>(null);
  const [showAllBoxes, setShowAllBoxes] = useState(false);

  // Synchronize selectedBox if admin edited its price, capacity, or details
  useEffect(() => {
    if (selectedBox) {
      const fresh = boxes.find((b) => b.id === selectedBox.id);
      if (fresh) {
        if (
          fresh.title !== selectedBox.title ||
          fresh.price !== selectedBox.price ||
          fresh.capacity !== selectedBox.capacity ||
          fresh.size !== selectedBox.size ||
          fresh.image !== selectedBox.image ||
          fresh.description !== selectedBox.description
        ) {
          setSelectedBox(fresh);
        }
      }
    }
  }, [boxes, selectedBox]);

  // Auto-select box if URL searchParams contain box or product ID
  useEffect(() => {
    const rawParam = searchParams.get("box") || searchParams.get("boxId") || searchParams.get("product") || searchParams.get("item");
    if (!rawParam) return;

    const paramLower = rawParam.toLowerCase().trim();
    const mappedBoxId = PRODUCT_TO_BOX_MAP[paramLower];

    let matchedBox = boxes.find((b) => b.id.toLowerCase() === paramLower);

    if (!matchedBox && mappedBoxId) {
      matchedBox = boxes.find((b) => b.id.toLowerCase() === mappedBoxId.toLowerCase());
    }

    if (!matchedBox) {
      matchedBox = boxes.find(
        (b) => b.title.toLowerCase().includes(paramLower) || paramLower.includes(b.id.toLowerCase())
      );
    }

    if (!matchedBox && rawParam) {
      matchedBox = boxes[0];
    }

    if (matchedBox) {
      setSelectedBox(matchedBox);
      setCurrentStep(1);
      setTimeout(() => {
        const el = document.getElementById("stepper-header");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 150);
    }
  }, [searchParams, boxes]);

  // Step 2: Selected Goodies (goodyId -> quantity)
  const [selectedGoodies, setSelectedGoodies] = useState<Record<string, number>>({});

  // Step 3: Personalization
  const [personalization, setPersonalization] = useState({
    recipientName: "",
    senderName: "",
    giftNote: "",
    brassPlaqueText: "",
  });

  const [addedToCartSuccess, setAddedToCartSuccess] = useState(false);

  // Step 2: Product Detail Modal Popup State
  const [selectedProductModal, setSelectedProductModal] = useState<GoodyOption | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProductModal(null);
      }
    };
    if (selectedProductModal) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [selectedProductModal]);

  // Calculate filled items in box
  const totalItemsSelected = useMemo(() => {
    return Object.values(selectedGoodies).reduce((sum, qty) => sum + qty, 0);
  }, [selectedGoodies]);

  // Helper to get goody by ID (from dynamic admin list or fallback)
  const getGoodyById = (id: string): GoodyOption | undefined => {
    return goodiesList.find((g) => g.id === id) || GOODIES_OPTIONS.find((g) => g.id === id);
  };

  // Calculate total price: Box Price + Goodies Total
  const goodiesPriceTotal = useMemo(() => {
    return Object.entries(selectedGoodies).reduce((sum, [goodyId, qty]) => {
      const item = getGoodyById(goodyId);
      return sum + (item ? item.price * qty : 0);
    }, 0);
  }, [selectedGoodies, goodiesList]);

  const boxPrice = selectedBox ? selectedBox.price : 0;
  const grandTotal = boxPrice + goodiesPriceTotal;

  // Visible box options (first 6 or all)
  const visibleBoxes = showAllBoxes ? boxes : boxes.slice(0, 6);

  const isFirstMount = useRef(true);

  const scrollToStepContent = (step: 1 | 2 | 3 | 4) => {
    const targetMap: Record<number, string> = {
      1: "step-1-choose-box",
      2: "step-2-fill-box",
      3: "make-it-personal-heading",
      4: "step-4-review-hamper",
    };

    const targetId = targetMap[step] || "stepper-header";

    const doScroll = () => {
      const el = document.getElementById(targetId) || document.getElementById("stepper-header");
      if (el) {
        const headerOffset = 85;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({
          top: Math.max(0, offsetPosition),
          behavior: "smooth",
        });
      }
    };

    doScroll();
    requestAnimationFrame(doScroll);
    setTimeout(doScroll, 40);
    setTimeout(doScroll, 120);
  };

  const handleStepChange = (step: 1 | 2 | 3 | 4) => {
    setCurrentStep(step);
    scrollToStepContent(step);
  };

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    scrollToStepContent(currentStep);
  }, [currentStep]);

  const handleSelectBox = (box: BoxOption) => {
    setSelectedBox(box);
  };

  const handleUpdateGoodyQty = (goodyId: string, delta: number) => {
    setSelectedGoodies((prev) => {
      const currentQty = prev[goodyId] || 0;
      const newQty = Math.max(0, currentQty + delta);
      const capacityLimit = selectedBox ? selectedBox.capacity : 99;

      // Check capacity limit
      if (delta > 0 && totalItemsSelected >= capacityLimit) {
        alert(`Your selected box (${selectedBox ? selectedBox.title : "hamper"}) holds up to ${capacityLimit} items. Upgrade your box in Step 1 to add more!`);
        return prev;
      }

      if (newQty === 0) {
        const next = { ...prev };
        delete next[goodyId];
        return next;
      }

      return { ...prev, [goodyId]: newQty };
    });
  };

  const handleAddCustomHamperToCart = () => {
    if (!selectedBox) {
      alert("Please select a gift box in Step 1 before adding your custom hamper to cart.");
      setCurrentStep(1);
      return;
    }

    const selectedItems = Object.entries(selectedGoodies)
      .map(([goodyId, qty]) => {
        const item = getGoodyById(goodyId);
        return item && qty > 0 ? { ...item, quantity: qty } : null;
      })
      .filter(Boolean);

    const goodiesSummaryList = selectedItems
      .map((item) => (item ? `${item.quantity}x ${item.name}` : ""))
      .filter(Boolean)
      .join(", ");

    // Save full custom hamper data for the dedicated checkout gift page
    const hamperData = {
      box: selectedBox,
      goodies: selectedItems,
      personalization,
      grandTotal,
      boxPrice,
      goodiesPriceTotal,
    };

    try {
      localStorage.setItem("kurma_custom_hamper", JSON.stringify(hamperData));
    } catch (e) {
      console.error(e);
    }

    addToCart({
      id: `custom-hamper-${Date.now()}`,
      skuId: selectedBox.id,
      name: `Custom Hamper: ${selectedBox.title}`,
      price: grandTotal,
      priceDisplay: `₹${grandTotal.toLocaleString("en-IN")}`,
      image: selectedBox.image,
      quantity: 1,
      customizations: {
        Box: selectedBox.title,
        Goodies: goodiesSummaryList || "Box only",
        Recipient: personalization.recipientName || "Valued Recipient",
        Note: personalization.giftNote || "Best Wishes",
      },
    });

    setAddedToCartSuccess(true);
    setIsCartOpen(false);

    // Automatically navigate to the dedicated Checkout Gift page
    router.push("/checkout-gift");
  };



  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900 selection:bg-[#eed08e] selection:text-[#1C1B18]">
      {/* Top Navigation */}
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1 w-full">
        {/* STEPPER PROGRESS HEADER & STEP CONTAINER (Matching User Screenshot 100%) */}
        <section id="stepper-header" className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 sm:pt-14 pb-4 relative z-20 scroll-mt-20 sm:scroll-mt-24">
          <div className="bg-[#FAF8F5] py-4 sm:py-6">
            {/* 4-Step Stepper Progress Bar */}
            <div className="relative pt-2 sm:pt-4 mb-5 sm:mb-7 pb-4 sm:pb-6 border-b border-stone-200/80">
              {/* Connecting Horizontal Line centered with step circles */}
              <div className="absolute top-[26px] sm:top-[36px] left-[12%] right-[12%] h-[1.5px] bg-stone-200 -z-0 hidden sm:block" />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-4 relative z-10 text-center">
                {/* STEP 1 */}
                <button
                  onClick={() => handleStepChange(1)}
                  className="flex flex-col items-center cursor-pointer group"
                >
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-serif text-xs sm:text-sm font-bold transition-all duration-300 ${currentStep === 1
                      ? "bg-[#092B20] text-[#F1DFAE] shadow-sm scale-110"
                      : currentStep > 1
                        ? "bg-[#092B20] text-[#F1DFAE]"
                        : "bg-white text-stone-400 border border-stone-300 group-hover:border-stone-400"
                      }`}
                  >
                    {currentStep > 1 ? <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" /> : "1"}
                  </div>
                  <span
                    className={`font-serif text-xs sm:text-base lg:text-lg font-semibold mt-2 sm:mt-3 transition-colors ${currentStep === 1 ? "text-[#1C1B18]" : "text-stone-700"
                      }`}
                  >
                    Choose your box
                  </span>
                </button>

                {/* STEP 2 */}
                <button
                  onClick={() => handleStepChange(2)}
                  className="flex flex-col items-center cursor-pointer group"
                >
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-serif text-xs sm:text-sm font-bold transition-all duration-300 ${currentStep === 2
                      ? "bg-[#092B20] text-[#F1DFAE] shadow-sm scale-110"
                      : currentStep > 2
                        ? "bg-[#092B20] text-[#F1DFAE]"
                        : "bg-white text-stone-400 border border-stone-300 group-hover:border-stone-400"
                      }`}
                  >
                    {currentStep > 2 ? <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" /> : "2"}
                  </div>
                  <span
                    className={`font-serif text-xs sm:text-base lg:text-lg font-semibold mt-2 sm:mt-3 transition-colors ${currentStep === 2 ? "text-[#1C1B18]" : "text-stone-700"
                      }`}
                  >
                    Select Goodies
                  </span>
                </button>

                {/* STEP 3 */}
                <button
                  onClick={() => handleStepChange(3)}
                  className="flex flex-col items-center cursor-pointer group"
                >
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-serif text-xs sm:text-sm font-bold transition-all duration-300 ${currentStep === 3
                      ? "bg-[#092B20] text-[#F1DFAE] shadow-sm scale-110"
                      : currentStep > 3
                        ? "bg-[#092B20] text-[#F1DFAE]"
                        : "bg-white text-stone-400 border border-stone-300 group-hover:border-stone-400"
                      }`}
                  >
                    {currentStep > 3 ? <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" /> : "3"}
                  </div>
                  <span
                    className={`font-serif text-xs sm:text-base lg:text-lg font-semibold mt-2 sm:mt-3 transition-colors ${currentStep === 3 ? "text-[#1C1B18]" : "text-stone-700"
                      }`}
                  >
                    Personalise It
                  </span>
                </button>

                {/* STEP 4 */}
                <button
                  onClick={() => handleStepChange(4)}
                  className="flex flex-col items-center cursor-pointer group"
                >
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-serif text-xs sm:text-sm font-bold transition-all duration-300 ${currentStep === 4
                      ? "bg-[#092B20] text-[#F1DFAE] shadow-sm scale-110"
                      : "bg-white text-stone-400 border border-stone-300 group-hover:border-stone-400"
                      }`}
                  >
                    4
                  </div>
                  <span
                    className={`font-serif text-xs sm:text-base lg:text-lg font-semibold mt-2 sm:mt-3 transition-colors ${currentStep === 4 ? "text-[#1C1B18]" : "text-stone-700"
                      }`}
                  >
                    Review &amp; Place Order
                  </span>
                </button>
              </div>
            </div>

            {/* STEP 1: CHOOSE YOUR BOX CONTENT */}
            {currentStep === 1 && (
              <div id="step-1-choose-box" className="space-y-7 animate-in fade-in duration-300 scroll-mt-24">
                <div className={boxStyles.intro}>
                  <h2 className={boxStyles.title}>Choose your empty box</h2>
                  <p>First, choose the packaging. Add incense and accessories in the next step, then personalise your gift.</p>
                </div>

                <div className={boxStyles.grid} aria-label="Choose your gift box">
                  {visibleBoxes.map((box) => {
                    const isSelected = selectedBox?.id === box.id;
                    return (
                      <button
                        type="button"
                        key={box.id}
                        onClick={() => handleSelectBox(box)}
                        className={boxStyles.card}
                        aria-pressed={isSelected}
                        aria-label={`Choose ${box.title}, ${box.capacity} items, ₹${box.price.toLocaleString("en-IN")}`}
                      >
                        <span className={boxStyles.photo}>
                          <Image
                            src={box.image}
                            alt={box.title}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 400px"
                            className={boxStyles.image}
                          />
                          <span className={boxStyles.capacity}>Fits {box.capacity} items</span>
                        </span>
                        <span className={boxStyles.info}>
                          <span className={boxStyles.name}>{box.title}</span>
                          <span className={boxStyles.size}>{box.size}</span>
                          <span className={boxStyles.price}>₹{box.price.toLocaleString("en-IN")}</span>
                        </span>
                        <span className={boxStyles.choice}>
                          <span>{isSelected ? "Selected" : "Choose this box"}</span>
                          <span className={boxStyles.indicator} aria-hidden="true">
                            {isSelected ? <Check size={13} /> : <Plus size={13} />}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>


                {/* Dynamically Revealed Summary Card Inside Step 1 (Matching User Screenshot 100%) */}
                {selectedBox ? (
                  <div className="pt-6 border-t border-stone-200/80 space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-300">
                    <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-7 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-5">
                      {/* Left: Thumbnail & Box Details */}
                      <div className="flex items-center gap-4 sm:gap-5 min-w-0 w-full sm:w-auto">
                        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[#F5F3EC] border border-stone-200 shrink-0">
                          <Image
                            src={selectedBox.image}
                            alt={selectedBox.title}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-serif text-lg sm:text-xl font-bold text-[#1C1B18] truncate">
                            {selectedBox.title}
                          </h4>
                          <p className="text-sm sm:text-base font-sans font-semibold text-stone-800 mt-1">
                            ₹{selectedBox.price.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>

                      {/* Right: Vertical Separator & Total Price */}
                      <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                        <div className="hidden sm:block h-12 w-[1px] bg-stone-200" />
                        <div className="text-left sm:text-right">
                          <span className="text-xs text-stone-500 uppercase tracking-widest block font-sans font-semibold mb-1">
                            TOTAL
                          </span>
                          <span className="font-sans text-2xl sm:text-3xl lg:text-[34px] font-bold text-stone-900 tracking-tight leading-none">
                            ₹{grandTotal.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Next Step Action Button */}
                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => handleStepChange(2)}
                        className="bg-[#121829] hover:bg-[#33312D] text-white px-8 sm:px-10 py-3 rounded-full text-sm font-semibold tracking-wider uppercase transition-all shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                      >
                        <span>Continue to goodies</span>
                        <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center pt-2 pb-4">
                    <p className="text-xs sm:text-sm text-stone-400">
                      Please select a gift box above to continue
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: SELECT GOODIES (Matching User Screenshots 1, 2 & 3) */}
            {currentStep === 2 && (
              <div id="step-2-fill-box" className="space-y-7 animate-in fade-in duration-300 scroll-mt-24">
                {/* Header Title Matching Screenshot 1 */}
                <div className="text-center max-w-3xl mx-auto space-y-2 pt-1 sm:pt-2">
                  <div className="flex items-center justify-center flex-wrap gap-x-4 sm:gap-x-5 gap-y-2">
                    <AnimatedWords
                      text="Fill your box"
                      as="h2"
                      className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#1C1B18] font-medium tracking-tight leading-tight justify-center"
                    />
                  </div>
                  <p className="text-xs sm:text-sm lg:text-base text-stone-600 font-sans font-normal tracking-wide leading-relaxed max-w-xl mx-auto">
                    Pick up to {selectedBox ? selectedBox.capacity : 4} items that fit your hamper
                  </p>
                </div>

                {/* Goodies Selection Grid Matching Screenshots 2 & 3 */}
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
                  {goodiesList.map((item) => {
                    const qty = selectedGoodies[item.id] || 0;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedProductModal(item)}
                        className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col justify-between group shadow-2xs hover:shadow-md cursor-pointer ${qty > 0 ? "border-[#1C1B18] ring-1 ring-[#1C1B18]" : "border-stone-200/90 hover:border-stone-400"
                          }`}
                      >
                        <div>
                          {/* Vertical Portrait Image Canvas matching home page (Aspect 3:4) */}
                          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f5f3ec] rounded-2xl flex items-center justify-center p-1.5 sm:p-3 mb-2 sm:mb-3">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              unoptimized
                              className="object-contain object-center p-1.5 sm:p-3 group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>

                          <div className="px-2.5 sm:px-4">
                            <h4 className="font-serif text-xs sm:text-sm font-semibold text-[#1C1B18] line-clamp-1 group-hover:text-[#8b5f10] transition-colors">
                              {item.name}
                            </h4>
                          </div>
                        </div>

                        {/* Card Footer: Price & Dark Plus Action Button */}
                        <div
                          className="px-2.5 sm:px-4 pb-3 sm:pb-4 pt-2 sm:pt-3 flex items-center justify-between"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="font-serif text-xs sm:text-sm font-bold text-stone-900">
                            ₹{item.price.toLocaleString("en-IN")}
                          </span>

                          {qty === 0 ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateGoodyQty(item.id, 1);
                              }}
                              aria-label={`Add ${item.name}`}
                              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#121829] hover:bg-[#33312D] text-white flex items-center justify-center transition-all shadow-2xs cursor-pointer active:scale-95"
                            >
                              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                            </button>
                          ) : (
                            <div className="flex items-center gap-1 sm:gap-1.5 bg-stone-100 rounded-full p-0.5 sm:p-1 border border-stone-200">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleUpdateGoodyQty(item.id, -1);
                                }}
                                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white text-stone-700 flex items-center justify-center hover:bg-stone-200 cursor-pointer text-[10px] sm:text-xs font-bold"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold text-stone-900 px-1">
                                {qty}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleUpdateGoodyQty(item.id, 1);
                                }}
                                className="w-6 h-6 rounded-full bg-[#121829] text-white flex items-center justify-center hover:bg-[#33312D] cursor-pointer text-xs font-bold"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Load More Products Button Matching Screenshot 3 */}
                <div className="text-center pt-2">
                  <button
                    onClick={() => { }}
                    className="border border-stone-300 hover:border-stone-400 text-stone-700 bg-white px-6 py-2 rounded-full text-xs font-medium transition-all shadow-2xs cursor-pointer"
                  >
                    Load more products
                  </button>
                </div>

                {/* Selected Box & Added Goodies Summary Card */}
                {selectedBox && (
                  <div className="pt-5">
                    <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-7 shadow-sm flex flex-col gap-5">
                      {/* Top: Selected Box Info Header */}
                      <div className="flex items-center gap-4 sm:gap-4.5 min-w-0 pb-4 border-b border-stone-100">
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-[#F5F3EC] border border-stone-200 shrink-0">
                          <Image
                            src={selectedBox.image}
                            alt={selectedBox.title}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold block font-sans">
                            Selected Gift Box
                          </span>
                          <h4 className="font-serif text-lg sm:text-xl font-bold text-[#1C1B18] truncate">
                            {selectedBox.title}
                          </h4>
                        </div>
                      </div>

                      {/* Middle: Added Goodies Item List (Underneath Title) */}
                      {totalItemsSelected > 0 && (
                        <div className="w-full">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                            {Object.entries(selectedGoodies).map(([goodyId, qty]) => {
                              const goody = getGoodyById(goodyId);
                              if (!goody || qty === 0) return null;
                              return (
                                <div
                                  key={goodyId}
                                  className="relative bg-stone-50 border border-stone-200/90 rounded-2xl p-2.5 sm:p-3 flex items-center gap-3 min-w-0"
                                >
                                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-white border border-stone-200 shrink-0 p-1">
                                    <Image src={goody.image} alt={goody.name} fill className="object-contain" />
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <h5 className="font-serif text-sm sm:text-[15px] font-semibold text-[#1C1B18] truncate">
                                      {goody.name}
                                    </h5>
                                    <p className="text-xs sm:text-sm font-sans font-medium text-stone-700 mt-0.5">
                                      ₹{goody.price.toLocaleString("en-IN")}
                                    </p>

                                    <div className="flex items-center gap-2 mt-1.5">
                                      <button
                                        onClick={() => handleUpdateGoodyQty(goodyId, -1)}
                                        className="w-6 h-6 rounded-full bg-white border border-stone-300 text-stone-700 flex items-center justify-center text-xs font-bold hover:bg-stone-100 cursor-pointer transition-all active:scale-95"
                                      >
                                        -
                                      </button>
                                      <span className="text-xs sm:text-sm font-bold font-sans text-stone-900 px-1">{qty}</span>
                                      <button
                                        onClick={() => handleUpdateGoodyQty(goodyId, 1)}
                                        className="w-6 h-6 rounded-full bg-white border border-stone-300 text-stone-700 flex items-center justify-center text-xs font-bold hover:bg-stone-100 cursor-pointer transition-all active:scale-95"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Bottom: Price Section (Box price & TOTAL on the side) */}
                      <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
                        <div className="text-sm font-sans text-stone-600 flex items-center gap-3">
                          <span>
                            Box Price: <strong className="font-semibold text-stone-900">₹{selectedBox.price.toLocaleString("en-IN")}</strong>
                          </span>
                          {goodiesPriceTotal > 0 && (
                            <>
                              <span className="text-stone-300">•</span>
                              <span>
                                Goodies Total: <strong className="font-semibold text-stone-900">₹{goodiesPriceTotal.toLocaleString("en-IN")}</strong>
                              </span>
                            </>
                          )}
                        </div>

                        <div className="text-left sm:text-right w-full sm:w-auto shrink-0">
                          <span className="text-xs text-stone-500 uppercase tracking-widest block font-sans font-semibold mb-1">
                            TOTAL
                          </span>
                          <span className="font-sans text-2xl sm:text-3xl lg:text-[34px] font-bold text-stone-900 tracking-tight leading-none">
                            ₹{grandTotal.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Navigation Buttons (Back & Next) Matching Screenshot 3 */}
                <div className="flex items-center justify-between pt-6 border-t border-stone-200/80 mt-6">
                  <button
                    onClick={() => handleStepChange(1)}
                    className="border border-stone-800 text-stone-800 hover:bg-stone-100 px-8 py-2.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Back
                  </button>

                  <button
                    onClick={() => handleStepChange(3)}
                    className="bg-[#121829] hover:bg-[#33312D] text-white px-8 py-2.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all shadow-md cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: MAKE IT PERSONAL (Matching User Screenshots 1, 2 & 3) */}
            {currentStep === 3 && (
              <div id="make-it-personal-form" className="space-y-7 animate-in fade-in duration-300 max-w-4xl mx-auto scroll-mt-24">
                {/* Header Title Matching Screenshot 1 */}
                <div id="make-it-personal-heading" className="text-center max-w-3xl mx-auto space-y-2 pt-1 sm:pt-2 scroll-mt-24">
                  <div className="flex items-center justify-center flex-wrap gap-x-4 sm:gap-x-5 gap-y-2">
                    <AnimatedWords
                      text="Make it personal"
                      as="h2"
                      className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#1C1B18] font-medium tracking-tight leading-tight justify-center"
                    />
                  </div>
                  <p className="text-xs sm:text-sm lg:text-base text-stone-600 font-sans font-normal tracking-wide leading-relaxed max-w-xl mx-auto">
                    Free with every gift box — no upsell.
                  </p>
                </div>

                {/* Personalisation Form Fields Matching Screenshots 1 & 2 */}
                <div className="max-w-2xl mx-auto space-y-6 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <label className="block font-serif text-sm font-semibold text-stone-800 mb-2">
                        Recipient name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Riya"
                        value={personalization.recipientName}
                        onChange={(e) => setPersonalization({ ...personalization, recipientName: e.target.value })}
                        className="w-full px-5 py-3.5 rounded-2xl bg-[#FAF5E9] border-none text-stone-900 placeholder:text-stone-400 font-sans focus:outline-none focus:ring-2 focus:ring-[#1C1B18]/20 text-sm sm:text-base shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="block font-serif text-sm font-semibold text-stone-800 mb-2">
                        Sender name
                      </label>
                      <input
                        type="text"
                        placeholder="From"
                        value={personalization.senderName}
                        onChange={(e) => setPersonalization({ ...personalization, senderName: e.target.value })}
                        className="w-full px-5 py-3.5 rounded-2xl bg-[#FAF5E9] border-none text-stone-900 placeholder:text-stone-400 font-sans focus:outline-none focus:ring-2 focus:ring-[#1C1B18]/20 text-sm sm:text-base shadow-2xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-serif text-sm font-semibold text-stone-800 mb-2">
                      Personal note
                    </label>
                    <textarea
                      rows={4}
                      placeholder="A few warm words..."
                      value={personalization.giftNote}
                      onChange={(e) => setPersonalization({ ...personalization, giftNote: e.target.value })}
                      className="w-full px-5 py-3.5 rounded-2xl bg-[#FAF5E9] border-none text-stone-900 placeholder:text-stone-400 font-sans focus:outline-none focus:ring-2 focus:ring-[#1C1B18]/20 text-sm sm:text-base resize-none shadow-2xs"
                    />
                  </div>
                </div>

                {/* Selected Box Summary Card */}
                {selectedBox && (
                  <div className="pt-5">
                    <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-7 shadow-sm flex flex-col gap-5">
                      {/* Top: Selected Box Info Header */}
                      <div className="flex items-center gap-4 sm:gap-4.5 min-w-0 pb-4 border-b border-stone-100">
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-[#F5F3EC] border border-stone-200 shrink-0">
                          <Image
                            src={selectedBox.image}
                            alt={selectedBox.title}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold block font-sans">
                            Selected Gift Box
                          </span>
                          <h4 className="font-serif text-lg sm:text-xl font-bold text-[#1C1B18] truncate">
                            {selectedBox.title}
                          </h4>
                        </div>
                      </div>

                      {/* Middle: Added Goodies Item List (Underneath Title) */}
                      {totalItemsSelected > 0 && (
                        <div className="w-full">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                            {Object.entries(selectedGoodies).map(([goodyId, qty]) => {
                              const goody = getGoodyById(goodyId);
                              if (!goody || qty === 0) return null;
                              return (
                                <div
                                  key={goodyId}
                                  className="relative bg-stone-50 border border-stone-200/90 rounded-2xl p-2.5 sm:p-3 flex items-center gap-3 min-w-0"
                                >
                                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-white border border-stone-200 shrink-0 p-1">
                                    <Image src={goody.image} alt={goody.name} fill className="object-contain" />
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <h5 className="font-serif text-sm sm:text-[15px] font-semibold text-[#1C1B18] truncate">
                                      {goody.name}
                                    </h5>
                                    <p className="text-xs sm:text-sm font-sans font-medium text-stone-700 mt-0.5">
                                      ₹{goody.price.toLocaleString("en-IN")}
                                    </p>

                                    <div className="flex items-center gap-2 mt-1.5">
                                      <button
                                        onClick={() => handleUpdateGoodyQty(goodyId, -1)}
                                        className="w-6 h-6 rounded-full bg-white border border-stone-300 text-stone-700 flex items-center justify-center text-xs font-bold hover:bg-stone-100 cursor-pointer transition-all active:scale-95"
                                      >
                                        -
                                      </button>
                                      <span className="text-xs sm:text-sm font-bold font-sans text-stone-900 px-1">{qty}</span>
                                      <button
                                        onClick={() => handleUpdateGoodyQty(goodyId, 1)}
                                        className="w-6 h-6 rounded-full bg-white border border-stone-300 text-stone-700 flex items-center justify-center text-xs font-bold hover:bg-stone-100 cursor-pointer transition-all active:scale-95"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Bottom: Price Section (Box price & TOTAL on the side) */}
                      <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
                        <div className="text-sm font-sans text-stone-600 flex items-center gap-3">
                          <span>
                            Box Price: <strong className="font-semibold text-stone-900">₹{selectedBox.price.toLocaleString("en-IN")}</strong>
                          </span>
                          {goodiesPriceTotal > 0 && (
                            <>
                              <span className="text-stone-300">•</span>
                              <span>
                                Goodies Total: <strong className="font-semibold text-stone-900">₹{goodiesPriceTotal.toLocaleString("en-IN")}</strong>
                              </span>
                            </>
                          )}
                        </div>

                        <div className="text-left sm:text-right w-full sm:w-auto shrink-0">
                          <span className="text-xs text-stone-500 uppercase tracking-widest block font-sans font-semibold mb-1">
                            TOTAL
                          </span>
                          <span className="font-sans text-2xl sm:text-3xl lg:text-[34px] font-bold text-stone-900 tracking-tight leading-none">
                            ₹{grandTotal.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Navigation Buttons (Back & Next) Matching Screenshot 3 */}
                <div className="flex items-center justify-between pt-6 border-t border-stone-200/80 mt-6">
                  <button
                    onClick={() => handleStepChange(2)}
                    className="border border-stone-800 text-stone-800 hover:bg-stone-100 px-8 py-2.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Back
                  </button>

                  <button
                    onClick={() => handleStepChange(4)}
                    className="bg-[#121829] hover:bg-[#33312D] text-white px-8 py-2.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all shadow-md cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: REVIEW & PLACE ORDER */}
            {currentStep === 4 && (
              <div id="step-4-review-hamper" className="space-y-7 animate-in fade-in duration-300 max-w-4xl mx-auto scroll-mt-24">
                {/* Header */}
                <div className="text-center max-w-3xl mx-auto space-y-2 pt-1 sm:pt-2">
                  <div className="flex items-center justify-center flex-wrap gap-x-4 sm:gap-x-5 gap-y-2">
                    <AnimatedWords
                      text="Review your hamper"
                      as="h2"
                      className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#1C1B18] font-medium tracking-tight leading-tight justify-center"
                    />
                  </div>
                  <p className="text-xs sm:text-sm lg:text-base text-stone-600 font-sans font-normal tracking-wide leading-relaxed">
                    Looks lovely. Anything to tweak?
                  </p>
                </div>

                {/* Warm Summary Table matching User Screenshot 1 */}
                <div className="bg-[#FAF5E9] rounded-2xl border border-stone-200/80 p-6 sm:p-8">
                  <div className="divide-y divide-stone-200/60">
                    {/* Row 1: Box */}
                    <div className="flex items-start sm:items-center justify-between py-4 gap-4">
                      <span className="text-stone-500 font-sans text-xs sm:text-sm shrink-0 w-20">Box</span>
                      <span className="font-serif text-sm sm:text-base font-bold text-stone-900 text-right">
                        {selectedBox?.title || "The Heritage Box"}
                      </span>
                    </div>

                    {/* Row 2: Items */}
                    <div className="flex items-start sm:items-center justify-between py-4 gap-4">
                      <span className="text-stone-500 font-sans text-xs sm:text-sm shrink-0 w-20">Items</span>
                      <span className="font-sans text-xs sm:text-sm font-bold text-stone-900 text-right max-w-2xl leading-relaxed">
                        {Object.entries(selectedGoodies)
                          .filter(([_, qty]) => qty > 0)
                          .map(([goodyId, qty]) => {
                            const goody = getGoodyById(goodyId);
                            return goody ? (qty > 1 ? `${goody.name} (x${qty})` : goody.name) : null;
                          })
                          .filter(Boolean)
                          .join(" | ") || "No goodies added"}
                      </span>
                    </div>

                    {/* Row 3: For */}
                    <div className="flex items-start sm:items-center justify-between py-4 gap-4">
                      <span className="text-stone-500 font-sans text-xs sm:text-sm shrink-0 w-20">For</span>
                      <span className="font-sans text-xs sm:text-sm font-semibold text-stone-900 text-right">
                        {personalization.recipientName ? personalization.recipientName : "—"}
                      </span>
                    </div>

                    {/* Row 4: Card */}
                    <div className="flex items-start sm:items-center justify-between py-4 gap-4">
                      <span className="text-stone-500 font-sans text-xs sm:text-sm shrink-0 w-20">Card</span>
                      <span className="font-sans text-xs sm:text-sm font-semibold text-stone-900 text-right">
                        {personalization.giftNote ? "Personalized Note Included" : "—"}
                      </span>
                    </div>

                    {/* Row 5: Total */}
                    <div className="flex items-center justify-between pt-4 gap-4">
                      <span className="text-stone-500 font-sans text-xs sm:text-sm shrink-0 w-20">Total</span>
                      <span className="font-sans text-2xl sm:text-3xl font-bold text-stone-900 text-right">
                        ₹{grandTotal.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Selected Box Summary Card */}
                {selectedBox && (
                  <div className="pt-5">
                    <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-7 shadow-sm flex flex-col gap-5">
                      {/* Top: Selected Box Info Header */}
                      <div className="flex items-center gap-4 sm:gap-4.5 min-w-0 pb-4 border-b border-stone-100">
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-[#F5F3EC] border border-stone-200 shrink-0">
                          <Image
                            src={selectedBox.image}
                            alt={selectedBox.title}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold block font-sans">
                            Selected Gift Box
                          </span>
                          <h4 className="font-serif text-lg sm:text-xl font-bold text-[#1C1B18] truncate">
                            {selectedBox.title}
                          </h4>
                        </div>
                      </div>

                      {/* Middle: Added Goodies Item List (Underneath Title) */}
                      {totalItemsSelected > 0 && (
                        <div className="w-full">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                            {Object.entries(selectedGoodies).map(([goodyId, qty]) => {
                              const goody = getGoodyById(goodyId);
                              if (!goody || qty === 0) return null;
                              return (
                                <div
                                  key={goodyId}
                                  className="relative bg-stone-50 border border-stone-200/90 rounded-2xl p-2.5 sm:p-3 flex items-center gap-3 min-w-0"
                                >
                                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-white border border-stone-200 shrink-0 p-1">
                                    <Image src={goody.image} alt={goody.name} fill className="object-contain" />
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <h5 className="font-serif text-sm sm:text-[15px] font-semibold text-[#1C1B18] truncate">
                                      {goody.name}
                                    </h5>
                                    <p className="text-xs sm:text-sm font-sans font-medium text-stone-700 mt-0.5">
                                      ₹{goody.price.toLocaleString("en-IN")}
                                    </p>

                                    <div className="flex items-center gap-2 mt-1.5">
                                      <button
                                        onClick={() => handleUpdateGoodyQty(goodyId, -1)}
                                        className="w-6 h-6 rounded-full bg-white border border-stone-300 text-stone-700 flex items-center justify-center text-xs font-bold hover:bg-stone-100 cursor-pointer transition-all active:scale-95"
                                      >
                                        -
                                      </button>
                                      <span className="text-xs sm:text-sm font-bold font-sans text-stone-900 px-1">{qty}</span>
                                      <button
                                        onClick={() => handleUpdateGoodyQty(goodyId, 1)}
                                        className="w-6 h-6 rounded-full bg-white border border-stone-300 text-stone-700 flex items-center justify-center text-xs font-bold hover:bg-stone-100 cursor-pointer transition-all active:scale-95"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Bottom: Price Section (Box price & TOTAL on the side) */}
                      <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
                        <div className="text-sm font-sans text-stone-600 flex items-center gap-3">
                          <span>
                            Box Price: <strong className="font-semibold text-stone-900">₹{selectedBox.price.toLocaleString("en-IN")}</strong>
                          </span>
                          {goodiesPriceTotal > 0 && (
                            <>
                              <span className="text-stone-300">•</span>
                              <span>
                                Goodies Total: <strong className="font-semibold text-stone-900">₹{goodiesPriceTotal.toLocaleString("en-IN")}</strong>
                              </span>
                            </>
                          )}
                        </div>

                        <div className="text-left sm:text-right w-full sm:w-auto shrink-0">
                          <span className="text-xs text-stone-500 uppercase tracking-widest block font-sans font-semibold mb-1">
                            TOTAL
                          </span>
                          <span className="font-sans text-2xl sm:text-3xl lg:text-[34px] font-bold text-stone-900 tracking-tight leading-none">
                            ₹{grandTotal.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Navigation Buttons: Back & Checkout gift */}
                <div className="flex items-center justify-between pt-6 border-t border-stone-200/80 mt-6">
                  <button
                    onClick={() => handleStepChange(3)}
                    className="border border-stone-800 text-stone-800 hover:bg-stone-100 px-8 py-2.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Back
                  </button>

                  <button
                    onClick={handleAddCustomHamperToCart}
                    className="bg-[#121829] hover:bg-[#33312D] text-white px-8 py-2.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center gap-2"
                  >
                    {addedToCartSuccess ? "Added!" : "Checkout gift"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* STEP 2: PRODUCT DETAILS POPUP MODAL */}
      {selectedProductModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedProductModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-lg sm:max-w-2xl bg-[#FAF8F5] rounded-3xl border border-[#eed08e]/50 shadow-2xl overflow-hidden p-5 sm:p-7 animate-in zoom-in-95 duration-200 text-stone-900 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedProductModal(null)}
              aria-label="Close details"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-700 flex items-center justify-center transition-colors cursor-pointer z-10"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-7 items-center pt-2 sm:pt-0">
              {/* Left Column: Image Canvas */}
              <div className="sm:col-span-5 flex flex-col items-center">
                <div className="relative aspect-[3/4] w-full max-w-[200px] sm:max-w-none rounded-2xl bg-[#F5F3EC] border border-stone-200/80 p-3 flex items-center justify-center overflow-hidden shadow-xs">
                  <Image
                    src={selectedProductModal.image}
                    alt={selectedProductModal.name}
                    fill
                    unoptimized
                    className="object-contain p-2"
                  />
                </div>
              </div>

              {/* Right Column: Details & Hamper Actions */}
              <div className="sm:col-span-7 space-y-4">
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1C1B18] mt-1 leading-snug">
                    {selectedProductModal.name}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-serif text-2xl font-bold text-stone-900">
                      ₹{selectedProductModal.price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-stone-500 font-sans">
                      (Inclusive of taxes)
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-stone-200/80 space-y-2">
                  <h4 className="text-[11px] font-bold text-stone-800 uppercase tracking-wider">
                    About this Creation
                  </h4>
                  <p className="text-xs sm:text-sm text-stone-600 font-sans leading-relaxed">
                    {selectedProductModal.description}
                  </p>
                </div>

                {/* Hamper Capacity & Action CTA */}
                <div className="pt-2 border-t border-stone-200/80 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-stone-600">
                    <span>Current Hamper Count:</span>
                    <strong className="text-stone-900">
                      {totalItemsSelected} / {selectedBox ? selectedBox.capacity : 4} items
                    </strong>
                  </div>

                  {(() => {
                    const modalQty = selectedGoodies[selectedProductModal.id] || 0;
                    if (modalQty === 0) {
                      return (
                        <button
                          onClick={() => handleUpdateGoodyQty(selectedProductModal.id, 1)}
                          className="w-full py-3.5 px-6 rounded-full bg-[#121829] hover:bg-[#33312D] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                        >
                          <Plus className="w-4 h-4 stroke-[2.5]" />
                          <span>Add to Hamper (+ ₹{selectedProductModal.price})</span>
                        </button>
                      );
                    }
                    return (
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-white rounded-full p-1.5 border border-stone-300 shadow-2xs">
                          <button
                            onClick={() => handleUpdateGoodyQty(selectedProductModal.id, -1)}
                            className="w-7 h-7 rounded-full bg-stone-100 text-stone-700 flex items-center justify-center hover:bg-stone-200 cursor-pointer font-bold"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-serif font-bold text-sm text-stone-900 px-3">
                            {modalQty} in box
                          </span>
                          <button
                            onClick={() => handleUpdateGoodyQty(selectedProductModal.id, 1)}
                            className="w-7 h-7 rounded-full bg-[#121829] text-white flex items-center justify-center hover:bg-[#33312D] cursor-pointer font-bold"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => setSelectedProductModal(null)}
                          className="flex-1 py-3 px-4 rounded-full bg-[#092B20] text-[#F1DFAE] text-xs font-semibold uppercase tracking-wider hover:bg-[#33312D] transition-colors cursor-pointer text-center"
                        >
                          Done
                        </button>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* You May Also Like */}
      {alsoLikeProducts.length > 0 && (
        <section className="bg-[#FAF8F5] border-t border-stone-200 py-12 sm:py-16 px-4 sm:px-8">
          <div className="max-w-[1360px] mx-auto">
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#092B20] text-center mb-8 sm:mb-10">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {alsoLikeProducts.map((product) => (
                <ProductCardItem
                  key={product.id}
                  product={product}
                  activeMode="direct"
                  addedId={alsoLikeAddedId}
                  onQuickAdd={(p) => {
                    addToCart({
                      id: createCartItemId(p.id),
                      skuId: p.id,
                      name: p.name,
                      price: getUnitPrice(p.price, p.id, p.name),
                      priceDisplay: formatPrice(p.price, p.id, p.name),
                      image: p.image,
                      quantity: 1,
                    });
                    setAlsoLikeAddedId(p.id);
                    setTimeout(() => setAlsoLikeAddedId(null), 1400);
                  }}
                  onCustomize={(p) => router.push(`/products/${p.id}`)}
                  badge={getProductBadge(product.id)}
                  discount={getDiscountPercent(product.price, product.originalPrice)}
                  cleanTitle={getCleanTitle(product)}
                  variant="minimal"
                  theme="light"
                  containerAspect="aspect-[3/4]"
                  objectFit="object-cover object-center"
                  imagePadding="p-0"
                  imageScale="group-hover:scale-[1.03]"
                  cardBg="bg-white border border-[#E8E2D6] rounded-2xl shadow-sm hover:shadow-lg"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}

export default function CustomisePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#1C1B18] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CustomiseContent />
    </Suspense>
  );
}
