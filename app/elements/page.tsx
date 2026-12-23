"use client";

import { FeaturedProductCard } from "@/components/home/featured-product-card";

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
import { isRetiredProduct } from "@/lib/retired-products";
import {
  HAMPER_FRAGRANCE_IDS,
  isHamperFragrance,
  countHamperFragrances,
  isHamperSelectionComplete,
  updateHamperSelection,
} from "@/lib/hamper-selection";
import {
  ProductCardItem,
  getCleanTitle,
  getProductBadge,
  getDiscountPercent,
} from "@/components/home/product-showcase";
import Link from "next/link";
import heroStyles from "@/components/home/hero.module.css";
import boxStyles from "./box-selection.module.css";
import cutoutImages from "@/lib/product-cutouts.json";
const productCutouts: Record<string, string> = cutoutImages;
import {
  Check,
  Plus,
  Minus,
  Trash2,
  Gift,
  Heart,
  ChevronLeft,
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
    price: 3069,
    image: "/uploads/product-1796625774305-ks7oriq.png",
    description: "Classic textured heirloom wood finish with antiqued brass clasp.",
  },
  {
    id: "kurma-case-small",
    title: "Kurma Leather Case (Small)",
    size: "8 x 6 x 2 cm",
    capacity: 4,
    price: 350,
    image: "/products/other-products-white-background/case/dsc09736-dsEBnZ.webp",
    description: "Premium green leather case with gold-embossed Kurma turtle emblem and brass clasp.",
  },
  {
    id: "kurma-gift-bag",
    title: "Kurma Gift Bag",
    size: "30 x 20 x 10 cm",
    capacity: 5,
    price: 150,
    image: "/products/other-products-white-background/bag/aa4145be-9dca-48c7-9061-19b158d9f652-YnOwzK.webp",
    description: "Premium green paper gift bag with gold Kurma turtle emblem and braided rope handles.",
  },
];

const GOODIES_OPTIONS: GoodyOption[] = [
  {
    id: "fragrance-earth",
    name: "Earth Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-earth/white-background/dsc09471-FWETZ4.webp",
    description: "A warm and woody blend that connects you to nature's stability.",
  },
  {
    id: "fragrance-water",
    name: "Water Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-water/white-background/dsc09481-BskYA7.webp",
    description: "Cool aquatic notes that flow, purify and renew your space.",
  },
  {
    id: "fragrance-fire",
    name: "Fire Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-fire/white-background/dsc09490-89QPn0.webp",
    description: "Bold smoky warmth to energise, transform and inspire.",
  },
  {
    id: "fragrance-air",
    name: "Air Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-air/white-background/dsc09506-FhkRCL.webp",
    description: "Light floral top notes for clarity and uplift.",
  },
  {
    id: "fragrance-space",
    name: "Space Incense",
    category: "Fragrances",
    price: 399,
    image: "/products/kurma-space/white-background/dsc09499-Rym0JD.webp",
    description: "Rare oudh and resin blend to expand and transcend.",
  },
  {
    id: "medallion",
    name: "Keepsake Brass Medallion",
    category: "Accessories",
    price: 649,
    image: "/products/other-products-white-background/medal/1d1a5410-f205-449e-a5fc-e7b41b31b6ff-e7j4IX.webp",
    description: "The five sacred elements embodied in a collectible brass coin.",
  },
  {
    id: "bookmark",
    name: "Silk Tassel Bookmark",
    category: "Accessories",
    price: 249,
    image: "/products/other-products-white-background/book-mark/dsc09818-P1PClU.webp",
    description: "Premium textured paper bookmark with silk tassel.",
  },
  {
    id: "kurma-leather-case",
    name: "Kurma Leather Case",
    category: "Accessories",
    price: 350,
    image: "/products/other-products-white-background/case/dsc09736-dsEBnZ.webp",
    description: "Premium green leather case with gold-embossed Kurma turtle emblem and brass clasp.",
  },
  {
    id: "kurma-clothe",
    name: "Kurma Signature Cloth",
    category: "Accessories",
    price: 299,
    image: "/products/other-products-white-background/clothe/dsc09726-H1ujcR.webp",
    description: "Branded cloth wrap with the Kurma emblem.",
  },
  {
    id: "thank-you-card",
    name: "Thank You Card",
    category: "Accessories",
    price: 49,
    image: "/products/other-products-white-background/thank-you-card/dsc09714-uyaAA0.webp",
    description: "Handcrafted thank you card with Kurma branding.",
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
  const dynamicGoodies = useMemo<GoodyOption[]>(() => {
    const fromStore: GoodyOption[] = allProducts
      .filter((p) => p.category !== "Gift Boxes" && p.id !== "gift-bag")
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: (p.category === "Fragrances" ? "Fragrances" : "Accessories") as GoodyOption["category"],
        price: p.price,
        image: p.image,
        description: p.description,
      }));
    return fromStore.length > 0 ? fromStore : GOODIES_OPTIONS;
  }, [allProducts]);
  const [goodiesList, setGoodiesList] = useState<GoodyOption[]>(GOODIES_OPTIONS);
  const fragranceOptions = HAMPER_FRAGRANCE_IDS.map((id) =>
    goodiesList.find((item) => item.id === id) || GOODIES_OPTIONS.find((item) => item.id === id)!
  );
  const accessoryOptions = goodiesList.filter((item) =>
    item.category !== "Fragrances" && item.category !== "Incense" && !isHamperFragrance(item.id) && !isRetiredProduct(item.id)
  );

  useEffect(() => {
    if (dynamicGoodies.length > 0) {
      setGoodiesList(dynamicGoodies);
    }
  }, [dynamicGoodies]);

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
              const hasBag = parsed.some((b: BoxOption) => b.id === "kurma-gift-bag");
              const bagOption = BOX_OPTIONS.find((option) => option.id === "kurma-gift-bag");
              setBoxes(!hasBag && bagOption ? [...activeOnly, bagOption] : activeOnly);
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
  const fragrancesSelected = countHamperFragrances(selectedGoodies);
  const selectionComplete = isHamperSelectionComplete(selectedGoodies);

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
    if (step > 1 && !selectedBox) return;
    if (step > 2 && !selectionComplete) {
      setCurrentStep(2);
      scrollToStepContent(2);
      return;
    }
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
    setSelectedGoodies((prev) => updateHamperSelection(prev, goodyId, delta));
  };

  const renderFragranceIncrement = (id: string, name: string) => isHamperFragrance(id) ? (
    <button
      type="button"
      onClick={() => handleUpdateGoodyQty(id, 1)}
      disabled={fragrancesSelected >= 5}
      aria-label={`Add another ${name}`}
      className="w-7 h-7 rounded-full bg-[#092B20] text-white flex items-center justify-center hover:bg-[#0d3a2b] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
    >
      <Plus className="w-3.5 h-3.5" />
    </button>
  ) : null;

  const handleAddCustomHamperToCart = () => {
    if (!selectedBox) {
      alert("Please select a gift box in Step 1 before adding your custom hamper to cart.");
      setCurrentStep(1);
      return;
    }

    if (!selectionComplete) {
      handleStepChange(2);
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
    <div className="min-h-screen flex flex-col bg-kurma-sand text-stone-900 selection:bg-[#eed08e] selection:text-[#1C1B18]">
      {/* Top Navigation */}
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1 w-full">
        {/* Customization progress and step content */}
        <section id="stepper-header" className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-6 sm:pt-10 pb-8 relative z-20 scroll-mt-20 sm:scroll-mt-24">
          <div>
            {/* Refined 4-Step Progress Bar */}
            <div className="relative bg-kurma-cream/30 border border-[#092B20]/20 rounded-2xl px-4 sm:px-10 py-5 sm:py-6 mb-10 sm:mb-12">
              {/* Connecting Track + Active Fill */}
              <div className="hidden sm:block absolute top-[43px] left-[13%] right-[13%] h-[2px] bg-[#092B20]/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-kurma-green transition-all duration-500 ease-out motion-reduce:transition-none"
                  style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-3 relative z-10 text-center">
                {([
                  { num: 1, eyebrow: "Step 01", label: "Choose Box" },
                  { num: 2, eyebrow: "Step 02", label: "Select Goodies" },
                  { num: 3, eyebrow: "Step 03", label: "Personalise" },
                  { num: 4, eyebrow: "Step 04", label: "Review & Order" },
                ] as const).map((step) => {
                  const isActive = currentStep === step.num;
                  const isCompleted = currentStep > step.num;
                  return (
                    <button
                      key={step.num}
                      type="button"
                      onClick={() => handleStepChange(step.num)}
                      disabled={(step.num > 1 && !selectedBox) || (step.num > 2 && !selectionComplete)}
                      aria-current={isActive ? "step" : undefined}
                      className="flex flex-col items-center cursor-pointer group rounded-lg focus-visible:outline-2 focus-visible:outline-[#092B20] focus-visible:outline-offset-4 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-serif text-xs sm:text-sm font-semibold transition-all duration-300 ${
                          isActive
                            ? "bg-[#092B20] text-[#FAF7F2] ring-4 ring-[#092B20]/15 shadow-sm"
                            : isCompleted
                              ? "bg-[#092B20] text-[#FAF7F2]"
                              : "bg-[#C7B79F] text-[#092B20] border border-[#092B20]/30 group-hover:bg-kurma-cream group-hover:border-[#092B20]"
                        }`}
                      >
                        {isCompleted ? <Check className="w-4 h-4 stroke-[2.5]" /> : step.num}
                      </div>
                      <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-[#092B20] font-semibold mt-2">
                        {step.eyebrow}
                      </span>
                      <span
                        className={`font-serif text-xs sm:text-sm lg:text-[15px] mt-0.5 transition-colors ${
                          isActive ? "text-[#092B20] font-semibold" : "text-[#092B20] font-medium"
                        }`}
                      >
                        {step.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 1: CHOOSE YOUR BOX CONTENT */}
            {currentStep === 1 && (
              <div id="step-1-choose-box" className="space-y-8 animate-in fade-in duration-300 scroll-mt-24">
                <div className={boxStyles.intro}>
                  <span className={boxStyles.eyebrow}>Bespoke Gifting</span>
                  <h2 className={boxStyles.title}>Choose Your Keepsake Box</h2>
                  <p>Start with your handcrafted Kurma packaging, then fill it with elemental fragrances and sacred accessories.</p>
                </div>

                <div className={boxStyles.grid} aria-label="Choose your gift box">
                  {visibleBoxes.map((box) => {
                    const isSelected = selectedBox?.id === box.id;
                    const displayImg = productCutouts[box.image] ?? box.image;
                    return (
                      <button
                        type="button"
                        key={box.id}
                        onClick={() => handleSelectBox(box)}
                        className={boxStyles.card}
                        aria-pressed={isSelected}
                        aria-label={`Choose ${box.title}`}
                      >
                        <span className={boxStyles.photo}>
                          <Image
                            src={displayImg}
                            alt={box.title}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 420px"
                            className={boxStyles.image}
                          />
                        </span>
                        <span className={boxStyles.info}>
                          <span className={boxStyles.name}>{box.title}</span>
                          <span className={boxStyles.size}>{box.size}</span>
                          <span className={boxStyles.description}>{box.description}</span>
                        </span>
                        <span className={boxStyles.choice}>
                          <span>{isSelected ? "Selected" : "Choose this box"}</span>
                          <span className={boxStyles.indicator} aria-hidden="true">
                            {isSelected ? <Check size={13} strokeWidth={2.5} /> : <Plus size={13} strokeWidth={2.2} />}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedBox ? (
                  <div className="mt-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex items-center justify-between gap-4 py-3.5 px-4 sm:px-6 rounded-2xl bg-[#092B20] text-[#FAF7F2] shadow-lg">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#F3EDE2] shrink-0">
                          <Image
                            src={productCutouts[selectedBox.image] ?? selectedBox.image}
                            alt={selectedBox.title}
                            fill
                            unoptimized
                            className="object-contain p-1.5"
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-serif text-sm sm:text-base font-medium text-[#FAF7F2] truncate">
                            {selectedBox.title}
                          </h4>
                          <p className="text-xs text-[#E8D9AE]/80 mt-0.5">
                            Choose five fragrances, then add your keepsakes
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStepChange(2)}
                        className="bg-[#C5A45B] hover:bg-[#d4b46a] text-[#092B20] px-5 sm:px-7 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
                      >
                        Continue
                        <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center pt-1 pb-2">
                    <p className="text-sm sm:text-base font-medium text-kurma-green">
                      Select a keepsake box above to begin curating your hamper.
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
                    Choose any five fragrance boxes. Repeat your favourites, then add your keepsakes.
                  </p>
                  <p role="status" className="text-sm font-semibold text-[#092B20]">
                    {fragrancesSelected} of 5 fragrance boxes selected
                    {selectionComplete ? " · Your selection is complete" : " · Select five boxes to continue"}
                  </p>
                </div>

                {/* Goodies Selection Grid Matching Screenshots 2 & 3 */}
                {[
                  { title: "The five fragrances", description: "Mix and match five boxes, including multiples of the same fragrance.", items: fragranceOptions, grid: "lg:grid-cols-5" },
                  { title: "Add keepsakes", description: "Optional additions, one of each product.", items: accessoryOptions, grid: "lg:grid-cols-4" },
                ].map((group) => (
                  <section key={group.title} className="space-y-4" aria-label={group.title}>
                    <div>
                      <h3 className="font-serif text-xl sm:text-2xl text-[#092B20]">{group.title}</h3>
                      <p className="text-sm text-[#092B20] mt-1">{group.description}</p>
                    </div>
                    <div className={`grid grid-cols-2 md:grid-cols-3 ${group.grid} gap-3 sm:gap-5`}>
                      {group.items.map((item) => {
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
                              className="px-2.5 sm:px-4 pb-3 sm:pb-4 pt-2 sm:pt-3 flex flex-wrap gap-2 items-center justify-between"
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
                                  disabled={isHamperFragrance(item.id) && fragrancesSelected >= 5}
                                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#121829] hover:bg-[#33312D] text-white flex items-center justify-center transition-all shadow-2xs cursor-pointer active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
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
                                    aria-label={`Remove ${item.name}`}
                                    className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white text-stone-700 flex items-center justify-center hover:bg-stone-200 cursor-pointer text-[10px] sm:text-xs font-bold"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="text-xs font-bold text-stone-900 px-1">
                                    {isHamperFragrance(item.id) ? qty : "Selected"}
                                  </span>
                                  {renderFragranceIncrement(item.id, item.name)}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))}

                {/* Selected Box & Added Goodies Summary Card */}
                {selectedBox && (
                  <div className="pt-4">
                    <div className="bg-[#FAF7F2] rounded-2xl border border-[#E5DCCB] overflow-hidden shadow-[0_2px_14px_rgba(9,43,32,0.05)]">
                      {/* Header: Selected Box + Capacity Pill */}
                      <div className="flex items-center justify-between gap-4 p-5 sm:p-6 border-b border-[#E8DFD0]">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-[#F3EDE2] border border-[#E5DCCB] shrink-0">
                            <Image
                              src={productCutouts[selectedBox.image] ?? selectedBox.image}
                              alt={selectedBox.title}
                              fill
                              unoptimized
                              className="object-contain p-1.5"
                            />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[10px] uppercase tracking-[0.18em] text-[#092B20] font-semibold block">
                              Selected Keepsake Box
                            </span>
                            <h4 className="font-serif text-lg sm:text-xl font-medium text-[#092B20] truncate">
                              {selectedBox.title}
                            </h4>
                          </div>
                        </div>

                        <span className="shrink-0 px-3 py-1.5 rounded-full bg-white border border-[#C5A45B]/50 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] text-[#092B20]">
                          {totalItemsSelected} items selected
                        </span>
                      </div>

                      {/* Added Goodies List */}
                      {totalItemsSelected > 0 && (
                        <div className="p-5 sm:p-6 border-b border-[#E8DFD0]">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {Object.entries(selectedGoodies).map(([goodyId, qty]) => {
                              const goody = getGoodyById(goodyId);
                              if (!goody || qty === 0) return null;
                              const gImg = productCutouts[goody.image] ?? goody.image;
                              return (
                                <div
                                  key={goodyId}
                                  className="bg-white border border-[#E5DCCB] rounded-xl p-3 flex items-center gap-3 min-w-0"
                                >
                                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden bg-[#F3EDE2] shrink-0">
                                    <Image src={gImg} alt={goody.name} fill unoptimized className="object-contain p-1" />
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <h5 className="font-serif text-sm font-medium text-[#092B20] truncate">
                                      {goody.name}
                                    </h5>
                                    <p className="text-xs font-semibold text-[#6B665C] mt-0.5">
                                      ₹{goody.price.toLocaleString("en-IN")}
                                    </p>

                                    <div className="flex items-center gap-2 mt-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateGoodyQty(goodyId, -1)}
                                        aria-label={`Decrease ${goody.name}`}
                                        className="w-6 h-6 rounded-full bg-[#F3EDE2] border border-[#DFD5C3] text-[#092B20] flex items-center justify-center text-xs font-bold hover:bg-[#E8DFCE] cursor-pointer transition-colors"
                                      >
                                        −
                                      </button>
                                      <span className="text-xs font-semibold text-[#092B20] min-w-[14px] text-center tabular-nums">
                                        {qty}
                                      </span>
                                      {renderFragranceIncrement(goodyId, goody.name)}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Price Summary Strip */}
                      <div className="px-5 sm:px-6 py-4 bg-[#092B20] text-[#FAF7F2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="text-xs sm:text-sm text-[#D1DBD2] flex flex-wrap items-center gap-2.5">
                          <span>
                            Box: <strong className="font-semibold text-[#FAF7F2]">₹{selectedBox.price.toLocaleString("en-IN")}</strong>
                          </span>
                          {goodiesPriceTotal > 0 && (
                            <>
                              <span className="text-[#C5A45B]/60">&bull;</span>
                              <span>
                                Goodies: <strong className="font-semibold text-[#FAF7F2]">₹{goodiesPriceTotal.toLocaleString("en-IN")}</strong>
                              </span>
                            </>
                          )}
                        </div>

                        <div className="text-left sm:text-right w-full sm:w-auto shrink-0">
                          <span className="text-[10px] text-[#C5A45B] uppercase tracking-[0.18em] block font-semibold">
                            Total
                          </span>
                          <span className="font-serif text-2xl sm:text-3xl font-medium text-[#FAF7F2] tracking-tight leading-none">
                            ₹{grandTotal.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Navigation Buttons */}
                <div className="flex items-center justify-between pt-6 border-t border-[#D8CEBC] mt-6">
                  <button
                    type="button"
                    onClick={() => handleStepChange(1)}
                    className="border border-[#092B20]/40 text-[#092B20] hover:bg-[#FAF7F2] px-7 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.1em] transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Back
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStepChange(3)}
                    disabled={!selectionComplete}
                    className="bg-[#092B20] hover:bg-[#0d3a2b] text-[#E8D9AE] px-8 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.1em] transition-all shadow-md cursor-pointer flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue
                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            )}


            {/* STEP 3: MAKE IT PERSONAL */}
            {currentStep === 3 && (
              <div id="make-it-personal-form" className="space-y-8 animate-in fade-in duration-300 max-w-5xl mx-auto scroll-mt-24">
                {/* Editorial Header */}
                <div id="make-it-personal-heading" className="text-center max-w-2xl mx-auto space-y-2 pt-1 scroll-mt-24">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A6833B]">
                    Complimentary Blessing Card
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-[#092B20] font-medium tracking-tight leading-tight">
                    Make It Personal
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6B665C] leading-relaxed max-w-lg mx-auto">
                    Your note is printed on heavyweight textured card and tucked inside your keepsake box — free with every order.
                  </p>
                </div>

                {/* 2-Column Layout: Form | Live Gift Card Preview */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 lg:gap-8 items-stretch">
                  {/* Left: Personalisation Form Card */}
                  <div className="bg-[#FAF7F2] rounded-2xl border border-[#E5DCCB] p-6 sm:p-8 shadow-[0_2px_12px_rgba(9,43,32,0.04)] flex flex-col justify-between gap-6">
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                        <div>
                          <label
                            htmlFor="kurma-recipient-name"
                            className="block text-[11px] uppercase tracking-[0.14em] font-semibold text-[#092B20] mb-2"
                          >
                            Recipient name
                          </label>
                          <input
                            id="kurma-recipient-name"
                            type="text"
                            maxLength={40}
                            placeholder="e.g. Ananya"
                            value={personalization.recipientName}
                            onChange={(e) => setPersonalization({ ...personalization, recipientName: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl bg-white border border-[#DFD5C3] text-[#1C1B18] placeholder:text-[#A8A196] text-sm transition-all focus:outline-none focus:border-[#C5A45B] focus:ring-2 focus:ring-[#C5A45B]/20"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="kurma-sender-name"
                            className="block text-[11px] uppercase tracking-[0.14em] font-semibold text-[#092B20] mb-2"
                          >
                            From (Sender name)
                          </label>
                          <input
                            id="kurma-sender-name"
                            type="text"
                            maxLength={40}
                            placeholder="e.g. With love, Aarav"
                            value={personalization.senderName}
                            onChange={(e) => setPersonalization({ ...personalization, senderName: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl bg-white border border-[#DFD5C3] text-[#1C1B18] placeholder:text-[#A8A196] text-sm transition-all focus:outline-none focus:border-[#C5A45B] focus:ring-2 focus:ring-[#C5A45B]/20"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label
                            htmlFor="kurma-gift-note"
                            className="block text-[11px] uppercase tracking-[0.14em] font-semibold text-[#092B20]"
                          >
                            Personal note
                          </label>
                          <span className="text-[11px] text-[#8A847A] tabular-nums">
                            {personalization.giftNote.length}/200
                          </span>
                        </div>
                        <textarea
                          id="kurma-gift-note"
                          rows={4}
                          maxLength={200}
                          placeholder="Write a few warm words to accompany your gift..."
                          value={personalization.giftNote}
                          onChange={(e) => setPersonalization({ ...personalization, giftNote: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-white border border-[#DFD5C3] text-[#1C1B18] placeholder:text-[#A8A196] text-sm leading-relaxed resize-none transition-all focus:outline-none focus:border-[#C5A45B] focus:ring-2 focus:ring-[#C5A45B]/20"
                        />
                      </div>

                      {/* Quick Blessing Inspiration Chips */}
                      <div className="space-y-2 pt-1">
                        <span className="block text-[10px] uppercase tracking-[0.14em] text-[#8A847A] font-medium">
                          Quick blessing ideas
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {[
                            "Wishing you peace, stillness, and harmony.",
                            "May these sacred scents bring warmth to your home.",
                            "With heartfelt gratitude and best wishes always.",
                          ].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setPersonalization({ ...personalization, giftNote: preset })}
                              className="text-[11px] px-3 py-1.5 rounded-full bg-[#F3EDE2] hover:bg-[#E8DFCE] border border-[#DFD5C3] text-[#3F3B33] transition-colors cursor-pointer"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Live Kurma Blessing Card Preview */}
                  <div className="rounded-2xl bg-[#092B20] p-6 sm:p-8 flex items-center justify-center shadow-md relative overflow-hidden">
                    <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#C5A45B]/10 blur-2xl" />
                    <div className="w-full max-w-sm bg-[#F8F3E9] rounded-xl p-6 sm:p-7 text-center shadow-xl border border-[#C5A45B]/60 relative">
                      <div className="border border-[#C5A45B]/35 rounded-lg px-4 py-6 sm:py-7 flex flex-col items-center justify-between min-h-[260px]">
                        <div className="flex flex-col items-center gap-1.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/images/logo-transparent.png"
                            alt="Kurma"
                            className="h-11 w-auto object-contain"
                          />
                          <span className="text-[9px] uppercase tracking-[0.26em] text-[#A6833B] font-semibold">
                            Live Card Preview
                          </span>
                        </div>

                        <div className="space-y-3 my-4 w-full">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B665C]">
                            For{" "}
                            <span className="font-semibold text-[#092B20]">
                              {personalization.recipientName.trim() || "Someone Special"}
                            </span>
                          </p>
                          <p className="font-serif italic text-sm sm:text-[15px] text-[#2C2822] leading-relaxed break-words">
                            &ldquo;
                            {personalization.giftNote.trim() ||
                              "Wishing you moments of calm, balance, and quiet joy."}
                            &rdquo;
                          </p>
                          <p className="text-[11px] tracking-[0.12em] text-[#6B665C] pt-1">
                            &mdash;{" "}
                            <span className="font-medium text-[#092B20]">
                              {personalization.senderName.trim() || "Your Name"}
                            </span>
                          </p>
                        </div>

                        <span className="text-[9px] uppercase tracking-[0.22em] text-[#A6833B]/80">
                          Five Elements &bull; One Essence
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Navigation Buttons */}
                <div className="flex items-center justify-between pt-6 border-t border-[#D8CEBC]">
                  <button
                    type="button"
                    onClick={() => handleStepChange(2)}
                    className="border border-[#092B20]/40 text-[#092B20] hover:bg-[#FAF7F2] px-7 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.1em] transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Back
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStepChange(4)}
                    className="bg-[#092B20] hover:bg-[#0d3a2b] text-[#E8D9AE] px-8 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.1em] transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    Review &amp; Order
                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            )}


            {/* STEP 4: REVIEW & PLACE ORDER */}
            {currentStep === 4 && (
              <div id="step-4-review-hamper" className="space-y-8 animate-in fade-in duration-300 max-w-4xl mx-auto scroll-mt-24">
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto space-y-2 pt-1">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A6833B]">
                    Final Check
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-[#092B20] font-medium tracking-tight leading-tight">
                    Review Your Hamper
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6B665C] leading-relaxed">
                    Everything looks thoughtfully curated. Adjust quantities or proceed to checkout.
                  </p>
                </div>

                {/* Review Card */}
                {selectedBox && (
                  <div className="bg-[#FAF7F2] rounded-2xl border border-[#E5DCCB] shadow-[0_2px_14px_rgba(9,43,32,0.05)] overflow-hidden">
                    {/* Box Header */}
                    <div className="flex items-center gap-5 p-6 sm:p-8 border-b border-[#E8DFD0]">
                      <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-[#F3EDE2] border border-[#E5DCCB] shrink-0">
                        <Image
                          src={productCutouts[selectedBox.image] ?? selectedBox.image}
                          alt={selectedBox.title}
                          fill
                          unoptimized
                          className="object-contain p-2.5"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] uppercase tracking-[0.18em] text-[#092B20] font-semibold block mb-1">
                          Keepsake Gift Box
                        </span>
                        <h4 className="font-serif text-xl sm:text-2xl font-medium text-[#092B20]">
                          {selectedBox.title}
                        </h4>
                        <p className="text-sm font-medium text-[#6B665C] mt-1">
                          ₹{selectedBox.price.toLocaleString("en-IN")} &middot; {selectedBox.size}
                        </p>
                      </div>
                    </div>

                    {/* Items */}
                    {totalItemsSelected > 0 && (
                      <div className="p-6 sm:p-8 border-b border-[#E8DFD0]">
                        <h5 className="text-[10px] uppercase tracking-[0.18em] text-[#092B20] font-semibold mb-4">
                          Selected Goodies ({totalItemsSelected})
                        </h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {Object.entries(selectedGoodies).map(([goodyId, qty]) => {
                            const goody = getGoodyById(goodyId);
                            if (!goody || qty === 0) return null;
                            const gImg = productCutouts[goody.image] ?? goody.image;
                            return (
                              <div key={goodyId} className="flex items-center gap-4 bg-white border border-[#E5DCCB] rounded-xl p-3">
                                <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-lg overflow-hidden bg-[#F3EDE2] shrink-0">
                                  <Image src={gImg} alt={goody.name} fill unoptimized className="object-contain p-1.5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <h5 className="font-serif text-sm sm:text-base font-medium text-[#092B20] leading-snug truncate">
                                    {goody.name}
                                  </h5>
                                  <p className="text-xs sm:text-sm font-semibold text-[#6B665C] mt-0.5">
                                    ₹{goody.price.toLocaleString("en-IN")}
                                  </p>
                                  <div className="flex items-center gap-2 mt-2">
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateGoodyQty(goodyId, -1)}
                                      className="w-6 h-6 rounded-full bg-[#F3EDE2] border border-[#DFD5C3] text-[#092B20] flex items-center justify-center hover:bg-[#E8DFCE] cursor-pointer text-xs font-bold"
                                    >
                                      −
                                    </button>
                                    <span className="text-xs font-semibold text-[#092B20] min-w-[16px] text-center tabular-nums">{qty}</span>
                                    {renderFragranceIncrement(goodyId, goody.name)}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Personalization Summary */}
                    <div className="p-6 sm:p-8 border-b border-[#E8DFD0]">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] uppercase tracking-[0.18em] text-[#092B20] font-semibold">
                          Complimentary Blessing Card
                        </span>
                        <button
                          type="button"
                          onClick={() => handleStepChange(3)}
                          className="text-[11px] font-medium text-[#092B20] underline underline-offset-4 hover:text-[#A6833B] cursor-pointer"
                        >
                          Edit note
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-white border border-[#E5DCCB] rounded-xl p-4">
                        <div>
                          <span className="text-[#8A847A] text-[10px] uppercase tracking-[0.12em] block mb-1">For</span>
                          <span className="font-medium text-[#092B20]">{personalization.recipientName || "—"}</span>
                        </div>
                        <div>
                          <span className="text-[#8A847A] text-[10px] uppercase tracking-[0.12em] block mb-1">From</span>
                          <span className="font-medium text-[#092B20]">{personalization.senderName || "—"}</span>
                        </div>
                        {personalization.giftNote && (
                          <div className="sm:col-span-2 pt-3 border-t border-[#EEE8DC]">
                            <span className="text-[#8A847A] text-[10px] uppercase tracking-[0.12em] block mb-1">Message</span>
                            <p className="font-serif italic text-[#2C2822] leading-relaxed">
                              &ldquo;{personalization.giftNote}&rdquo;
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Emerald Total Strip */}
                    <div className="px-6 sm:px-8 py-5 bg-[#092B20] text-[#FAF7F2] flex items-center justify-between gap-4">
                      <div className="text-xs sm:text-sm text-[#D1DBD2] space-y-0.5">
                        <p>
                          Box: <strong className="font-semibold text-[#FAF7F2]">₹{selectedBox.price.toLocaleString("en-IN")}</strong>
                        </p>
                        {goodiesPriceTotal > 0 && (
                          <p>
                            Goodies: <strong className="font-semibold text-[#FAF7F2]">₹{goodiesPriceTotal.toLocaleString("en-IN")}</strong>
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase tracking-[0.18em] text-[#C5A45B] font-semibold block mb-1">
                          Total
                        </span>
                        <span className="font-serif text-3xl sm:text-4xl font-medium text-[#FAF7F2] tracking-tight leading-none">
                          ₹{grandTotal.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Navigation Buttons */}
                <div className="flex items-center justify-between pt-6 border-t border-[#D8CEBC]">
                  <button
                    type="button"
                    onClick={() => handleStepChange(3)}
                    className="border border-[#092B20]/40 text-[#092B20] hover:bg-[#FAF7F2] px-7 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.1em] transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Back
                  </button>

                  <button
                    type="button"
                    onClick={handleAddCustomHamperToCart}
                    className="bg-[#092B20] hover:bg-[#0d3a2b] text-[#E8D9AE] px-8 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.1em] transition-all shadow-md cursor-pointer flex items-center gap-2"
                  >
                    {!selectionComplete ? "Choose five fragrance boxes" : addedToCartSuccess ? "Added!" : "Checkout Gift"}
                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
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
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedProductModal(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="hamper-product-title"
        >
          <div
            className="relative w-full max-w-[480px] md:max-w-[820px] bg-kurma-cream border border-[#092B20]/15 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[92dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedProductModal(null)}
              aria-label="Close details"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 w-10 h-10 rounded-full bg-kurma-cream hover:bg-[#E8DFD0] text-kurma-green flex items-center justify-center transition-colors cursor-pointer z-10 border border-stone-200"
            >
              <X className="w-4 h-4 stroke-[2]" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-[44%_56%]">
              <div className="relative w-full h-[min(48dvh,420px)] md:h-[clamp(400px,65dvh,540px)] md:self-center bg-[#E8DFD0]">
                <Image
                  src={selectedProductModal.image}
                  alt={selectedProductModal.name}
                  fill
                  unoptimized
                  sizes="(min-width: 768px) 360px, (max-width: 504px) calc(100vw - 24px), 480px"
                  className="object-contain object-center p-3"
                />
              </div>

              <div className="min-w-0 flex flex-col justify-center gap-6 px-6 py-7 sm:px-8 md:py-12">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-[#506052] font-medium mb-2">
                      {selectedProductModal.category}
                    </p>
                    <h3 id="hamper-product-title" className="font-serif text-2xl sm:text-[28px] font-medium text-kurma-green leading-tight pr-5">
                      {selectedProductModal.name}
                    </h3>
                  </div>

                  <p className="text-sm text-[#506052] leading-7">
                    {selectedProductModal.description}
                  </p>

                  <p className="text-2xl font-semibold text-kurma-green">
                    ₹{selectedProductModal.price.toLocaleString("en-IN")}
                  </p>

                  <div className="flex items-center justify-between gap-3 text-xs text-[#506052] pt-4 border-t border-[#092B20]/15">
                    <span>Your hamper</span>
                    <span className="font-medium text-stone-800">
                      {totalItemsSelected} items selected
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {(() => {
                    const modalQty = selectedGoodies[selectedProductModal.id] || 0;
                    if (modalQty === 0) {
                      return (
                        <button
                          aria-label="Add one to hamper"
                          onClick={() => handleUpdateGoodyQty(selectedProductModal.id, 1)}
                          disabled={isHamperFragrance(selectedProductModal.id) && fragrancesSelected >= 5}
                          className="w-full min-h-12 rounded-full py-3.5 bg-[#092B20] hover:bg-[#123D2D] text-[#FAF7F2] text-sm font-semibold border border-[#092B20] transition-colors cursor-pointer active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Add to hamper
                        </button>
                      );
                    }
                    return (
                      <>
                        <div className="flex items-center justify-center gap-4 py-2">
                          <button
                            aria-label="Remove one from hamper"
                            onClick={() => handleUpdateGoodyQty(selectedProductModal.id, -1)}
                            className="w-9 h-9 rounded-full border border-stone-300 text-stone-700 flex items-center justify-center hover:bg-stone-100 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-medium text-lg text-stone-900 min-w-[60px] text-center">
                            {modalQty} in box
                          </span>
                          {renderFragranceIncrement(selectedProductModal.id, selectedProductModal.name)}
                        </div>
                        <button
                          onClick={() => setSelectedProductModal(null)}
                          className="w-full min-h-12 rounded-full py-3.5 bg-[#092B20] text-white text-sm font-medium tracking-wide transition-colors cursor-pointer hover:bg-[#0a3728]"
                        >
                          Done
                        </button>
                      </>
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
        <section className="bg-kurma-sand border-t border-stone-200 py-12 sm:py-16 px-4 sm:px-8">
          <div className="max-w-[1360px] mx-auto">
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#092B20] text-center mb-8 sm:mb-10">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {alsoLikeProducts.map((product) => (
                <FeaturedProductCard
                  key={product.id}
                  product={product}
                  addedId={alsoLikeAddedId}
                  onAdd={(p) => {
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
        <div className="min-h-screen bg-kurma-sand flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#1C1B18] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CustomiseContent />
    </Suspense>
  );
}
