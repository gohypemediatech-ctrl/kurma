"use client";

import { useState, useMemo, useEffect, useRef, type PointerEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  getProductById,
  ProductSKU,
  formatPrice,
  createCartItemId,
  PRODUCTS,
} from "@/lib/products";
import { useProducts } from "@/lib/products-context";
import { useCurrency } from "@/lib/currency";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useCart } from "@/lib/cart-context";
import {
  Star,
  ShieldCheck,
  Check,
  PenTool,
  Lock,
  ArrowRight,
  QrCode,
  CreditCard,
  Banknote,
  CheckCircle2,
  Printer,
  RotateCcw,
  Leaf,
  ShoppingBag,
  Layers,
  ChevronRight,
  ChevronLeft,
  Plus,
  Minus,
  Mountain,
  Droplets,
  Flame,
  Wind,
  Compass,
  Gift,
  Truck,
  Share2,
  Copy,
  Bookmark,
  ChevronDown,
  AlertCircle,
  X,
} from "lucide-react";

// Sacred Element Fragrances that make up the Suite
const ELEMENT_FRAGRANCES = [
  {
    id: "fragrance-earth",
    name: "Earth (Prithvi)",
    icon: Mountain,
    notes: "Sacred Vetiver (Khus), Sandalwood & Forest Moss",
    image: "/images/featured/earth.jpg",
    price: 399,
    accent: "text-amber-800 bg-amber-50 border-amber-200",
  },
  {
    id: "fragrance-water",
    name: "Water (Jal)",
    icon: Droplets,
    notes: "Blue Lotus, Crisp Rain & Himalayan Amber",
    image: "/images/featured/water.jpg",
    price: 399,
    accent: "text-sky-800 bg-sky-50 border-sky-200",
  },
  {
    id: "fragrance-fire",
    name: "Fire (Agni)",
    icon: Flame,
    notes: "Golden Ceylon Clove, Cassia & Smoked Dammar",
    image: "/images/featured/fire.jpg",
    price: 399,
    accent: "text-orange-800 bg-orange-50 border-orange-200",
  },
  {
    id: "fragrance-air",
    name: "Air (Vayu)",
    icon: Wind,
    notes: "Desi Gulab Petals, Camphor & Morning Dew",
    image: "/uploads/product-1796625241333-ty6qxfv.jpg",
    price: 399,
    accent: "text-teal-800 bg-teal-50 border-teal-200",
  },
  {
    id: "fragrance-space",
    name: "Space (Akasha)",
    icon: Compass,
    notes: "Wild Oudh (Agarwood), Frankincense & Rare Myrrh",
    image: "/uploads/product-1796625694607-wdq11t0.jpg",
    price: 399,
    accent: "text-purple-800 bg-purple-50 border-purple-200",
  },
];

// Sacred Accessories available to add into the suite / box
interface AccessoryAddon {
  id: string;
  name: string;
  price: number;
  image: string;
  badge: string;
  description: string;
}

const ACCESSORY_ADDONS: AccessoryAddon[] = [
  {
    id: "medallion",
    name: "Sacred 5 Elements Medallion",
    price: 499,
    image: "/images/product/medallion-clean.png",
    badge: "Antique Talisman",
    description: "Heavy brass meditation coin engraved with the 5 sacred elements",
  },
  {
    id: "bookmark",
    name: "Silk Tassel Gold Bookmark",
    price: 199,
    image: "/images/product/bookmark-clean.png",
    badge: "Deckle Paper",
    description: "Textured paper tag with gold foil Kurma emblem & emerald silk tassel",
  },
  {
    id: "pashmina-pocket-square",
    name: "Embroidered Pashmina Square",
    price: 999,
    image: "/images/product/pashmina-clean.png",
    badge: "Pure Cashmere Blend",
    description: "Dark forest green pashmina with hand-embroidered gold zari Kurma turtle",
  },
];

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id as string;
  const productId = rawId || "5-elements-suite";

  const {
    cartCount,
    setIsCartOpen,
    addToCart,
    cartItems,
    getProductStock,
    triggerStockWarning,
  } = useCart();
  const {
    formatPrice: formatRegionalPrice,
    getUnitPrice: getRegionalUnitPrice,
    getOriginalPrice: getRegionalOriginalPrice,
    formatAmount,
  } = useCurrency();
  const [localStockWarning, setLocalStockWarning] = useState<string | null>(null);

  const { getProduct, products } = useProducts();
  const elementsScrollRef = useRef<HTMLDivElement>(null);
  const elementsDrag = useRef<{ pointerId: number; startX: number; scrollLeft: number } | null>(null);
  const suppressElementClick = useRef(false);

  const startElementsDrag = (event: PointerEvent<HTMLDivElement>) => {
    suppressElementClick.current = false;
    // Touch scrolling stays native so horizontal swipes and vertical page scrolling both work.
    if (event.pointerType === "touch" || event.button !== 0) return;
    elementsDrag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      scrollLeft: event.currentTarget.scrollLeft,
    };
  };

  const moveElementsDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = elementsDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const distance = event.clientX - drag.startX;
    if (!suppressElementClick.current && Math.abs(distance) < 6) return;

    const row = event.currentTarget;
    if (!suppressElementClick.current) {
      suppressElementClick.current = true;
      row.setPointerCapture(event.pointerId);
      row.dataset.dragging = "true";
      row.style.scrollBehavior = "auto";
      row.style.scrollSnapType = "none";
    }
    event.preventDefault();
    row.scrollLeft = drag.scrollLeft - distance;
  };

  const finishElementsDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (elementsDrag.current?.pointerId !== event.pointerId) return;
    elementsDrag.current = null;
    const row = event.currentTarget;
    delete row.dataset.dragging;
    row.style.removeProperty("scroll-behavior");
    row.style.removeProperty("scroll-snap-type");
    if (row.hasPointerCapture(event.pointerId)) row.releasePointerCapture(event.pointerId);
  };

  // Load product definition with live DB synchronization
  const product: ProductSKU = useMemo(() => {
    return (
      getProduct(productId) ||
      getProductById(productId) ||
      getProduct("5-elements-suite") ||
      getProductById("5-elements-suite") ||
      PRODUCTS[0]
    );
  }, [getProduct, productId]);

  const isSuite = product.id === "5-elements-suite" || product.id === "marble-gift-box" || product.id === "mdf-gift-box";
  const isFragrance = product.category === "Fragrances";
  const isTurtleHolder =
    product.id === "turtle-incense-holder" ||
    productId === "turtle-incense-holder";
  const isMarbleBox =
    product.id === "marble-gift-box" ||
    productId === "marble-gift-box";
  const isMdfBox =
    product.id === "mdf-gift-box" ||
    productId === "mdf-gift-box";
  const isHamper =
    product.id === "wicker-silk-incense-basket" ||
    productId === "wicker-silk-incense-basket" ||
    product.category === "Gift Boxes" ||
    [
      "wicker-silk-incense-basket",
      "sacred-buddha-wooden-suite",
      "royal-tea-incense-leatherette-hamper",
      "heirloom-slatted-wooden-trunk",
      "devotional-brass-puja-tray",
      "mindfulness-crystal-sanctuary-crate",
      "festive-lotus-brass-leatherette-tray",
      "celebration-keepsake-basket",
    ].includes(product.id);
  // Clean presentation across all product pages
  const hidePromotionalElements = true;

  // Curate gallery images strictly from the product's own image and gallery
  const galleryImages = useMemo(() => {
    const list: { src: string; title: string; badge: string }[] = [];

    // 1. Primary main visual (front view)
    if (product.image) {
      list.push({
        src: product.image,
        title: `${product.name} Front View`,
        badge: "Front Presentation",
      });
    }

    // 2. Product's own gallery items
    if (product.gallery && product.gallery.length > 0) {
      product.gallery.forEach((img, idx) => {
        if (img && !list.some((item) => item.src === img)) {
          list.push({
            src: img,
            title: `Artisanal Detail ${idx + 1}`,
            badge: "Artisanal Detail",
          });
        }
      });
    }

    return list;
  }, [product]);

  const [selectedImage, setSelectedImage] = useState<string>(product.image);
  const [imgFade, setImgFade] = useState(true);

  const changeImage = (src: string) => {
    if (src === selectedImage) return;
    setImgFade(false);
    setTimeout(() => {
      setSelectedImage(src);
      setImgFade(true);
    }, 150);
  };

  useEffect(() => {
    setSelectedImage(product.image);
    setImgFade(true);
  }, [product.image]);

  const activeIndex = useMemo(() => {
    const idx = galleryImages.findIndex((img) => img.src === (selectedImage || galleryImages[0].src));
    return idx >= 0 ? idx : 0;
  }, [galleryImages, selectedImage]);

  const nextImage = () => {
    const nextIdx = (activeIndex + 1) % galleryImages.length;
    changeImage(galleryImages[nextIdx].src);
  };

  const prevImage = () => {
    const prevIdx = (activeIndex - 1 + galleryImages.length) % galleryImages.length;
    changeImage(galleryImages[prevIdx].src);
  };

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  const [suitePreviewId, setSuitePreviewId] = useState<string | null>(null);
  const suiteDialogRef = useRef<HTMLDialogElement>(null);
  const suitePreview = ELEMENT_FRAGRANCES.find((element) => element.id === suitePreviewId);
  const suitePreviewProduct = suitePreviewId ? getProduct(suitePreviewId) : undefined;

  useEffect(() => {
    const dialog = suiteDialogRef.current;
    if (!suitePreviewId || !dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [suitePreviewId]);

  // Additional Elements added if viewing an individual fragrance
  const [additionalElements, setAdditionalElements] = useState<Record<string, boolean>>({});

  // Add-on Sacred Accessories state
  const [selectedAddons, setSelectedAddons] = useState<Record<string, boolean>>({});

  // Customization fields state (engraving, wrap, blessing)
  const [customValues, setCustomValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    product.customizationFields.forEach((f) => {
      if (f.defaultValue) initial[f.id] = f.defaultValue;
      else if (f.options && f.options.length > 0) initial[f.id] = f.options[0].value;
      else initial[f.id] = "";
    });
    return initial;
  });

  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    description: true,
    notes: false,
    craftsmanship: false,
  });
  const [copiedPromo, setCopiedPromo] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const toggleAccordion = (key: string) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Toggle accessory add-on
  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) => ({
      ...prev,
      [addonId]: !prev[addonId],
    }));
  };

  // Toggle additional element (for single fragrance pages)
  const toggleAdditionalElement = (elementId: string) => {
    setAdditionalElements((prev) => ({
      ...prev,
      [elementId]: !prev[elementId],
    }));
  };

  // Calculate unit price including add-on products and field deltas
  const addonsTotal = useMemo(() => {
    return Object.entries(selectedAddons).reduce((sum, [id, isSelected]) => {
      if (!isSelected) return sum;
      const item = ACCESSORY_ADDONS.find((a) => a.id === id);
      return sum + (item ? item.price : 0);
    }, 0);
  }, [selectedAddons]);

  const extraElementsTotal = useMemo(() => {
    return Object.entries(additionalElements).reduce((sum, [_, isSelected]) => {
      if (!isSelected) return sum;
      return sum + 399;
    }, 0);
  }, [additionalElements]);

  const fieldsDeltaTotal = useMemo(() => {
    let delta = 0;
    product.customizationFields.forEach((field) => {
      if (field.options) {
        const selectedOpt = field.options.find(
          (opt) => opt.value === customValues[field.id]
        );
        if (selectedOpt?.priceDelta) {
          delta += selectedOpt.priceDelta;
        }
      }
    });
    return delta;
  }, [product.customizationFields, customValues]);

  const unitPrice = product.price + addonsTotal + extraElementsTotal + fieldsDeltaTotal;
  const totalPrice = unitPrice * quantity;

  // Checkout form state
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "cod">("upi");
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderId: string;
    total: number;
    placedAt: string;
  } | null>(null);

  const [copiedUpi, setCopiedUpi] = useState(false);
  const upiId = "kurma.vedic@icici";

  const handleFieldChange = (id: string, val: string) => {
    setCustomValues((prev) => ({ ...prev, [id]: val }));
  };

  const getReadableCustomizations = () => {
    const readable: Record<string, string> = {};

    // Standard fields (engraving, etc.)
    product.customizationFields.forEach((f) => {
      const val = customValues[f.id];
      if (val && val.trim() !== "" && val !== "None") {
        readable[f.label] = val;
      }
    });

    // Included suite elements
    if (isSuite) {
      readable["Elements in Suite"] = ELEMENT_FRAGRANCES.map((element) => element.name).join(", ");
    }

    // Additional elements (if on fragrance page)
    if (isFragrance) {
      const extra = Object.entries(additionalElements)
        .filter(([_, active]) => active)
        .map(([id]) => ELEMENT_FRAGRANCES.find((e) => e.id === id)?.name || id);
      if (extra.length > 0) {
        readable["Additional Elements"] = extra.join(" + ");
      }
    }

    // Selected sacred accessories
    const activeAddons = Object.entries(selectedAddons)
      .filter(([_, active]) => active)
      .map(([id]) => ACCESSORY_ADDONS.find((a) => a.id === id)?.name || id);
    if (activeAddons.length > 0) {
      readable["Sacred Accessories Added"] = activeAddons.join(" + ");
    }

    return readable;
  };

  const productStock = useMemo(() => {
    if (typeof product?.stock === "number") return product.stock;
    return getProductStock ? getProductStock(product?.id) : 25;
  }, [product, getProductStock]);

  const inCartQty = useMemo(() => {
    if (!product?.id || !cartItems) return 0;
    return cartItems
      .filter((i) => i.id === product.id || i.skuId === product.id)
      .reduce((sum, i) => sum + i.quantity, 0);
  }, [cartItems, product?.id]);

  const remainingAvailableStock = Math.max(0, productStock - inCartQty);

  const handleIncrementQuantity = () => {
    if (quantity + inCartQty >= productStock) {
      const msg = `Only ${remainingAvailableStock} available in stock for "${product.name}" (${inCartQty} already in your cart).`;
      setLocalStockWarning(msg);
      if (triggerStockWarning) triggerStockWarning(msg);
      setTimeout(() => setLocalStockWarning(null), 4000);
      return;
    }
    setQuantity((q) => q + 1);
  };

  const handleAddToCart = () => {
    if (remainingAvailableStock <= 0) {
      const msg = `Cannot add more "${product.name}". Only ${productStock} items available in stock and all ${productStock} are already in your cart.`;
      setLocalStockWarning(msg);
      if (triggerStockWarning) triggerStockWarning(msg);
      setIsCartOpen(true);
      return;
    }

    const success = addToCart({
      id: createCartItemId(product.id),
      skuId: product.id,
      name: product.name,
      price: getRegionalUnitPrice(unitPrice, product.id, product.name),
      priceDisplay: formatRegionalPrice(unitPrice, product.id, product.name),
      image: selectedImage || product.image,
      quantity,
      stock: productStock,
      customizations: getReadableCustomizations(),
    });

    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1400);
    }
  };

  const handleBuyNow = () => {
    const buyNowItem = {
      id: createCartItemId(product.id),
      skuId: product.id,
      name: product.name,
      price: getRegionalUnitPrice(unitPrice, product.id, product.name),
      priceDisplay: formatRegionalPrice(unitPrice, product.id, product.name),
      image: selectedImage || product.image,
      quantity,
      customizations: getReadableCustomizations(),
    };
    try {
      localStorage.setItem("kurma_buy_now_item", JSON.stringify(buyNowItem));
    } catch {

    }
    router.push(`/checkout?productId=${encodeURIComponent(product.id)}&quantity=${quantity}`);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.name.trim() || !customer.phone.trim() || !customer.address.trim()) {
      alert("Please provide recipient name, phone, and complete delivery address.");
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      const generatedId = `KRM-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderConfirmation({
        orderId: generatedId,
        total: totalPrice,
        placedAt: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      });

      addToCart({
        id: createCartItemId(product.id),
        skuId: product.id,
        name: product.name,
        price: getRegionalUnitPrice(unitPrice, product.id, product.name),
        priceDisplay: formatRegionalPrice(unitPrice, product.id, product.name),
        image: selectedImage || product.image,
        quantity,
        customizations: getReadableCustomizations(),
      });

      setIsProcessing(false);
    }, 1100);
  };

  return (
    <div className="min-h-screen flex flex-col bg-kurma-cream text-stone-900 selection:bg-[#eed08e] selection:text-[#072515]">
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8 pb-8">
        {/* Breadcrumb Navigation */}
        {!hidePromotionalElements && (
          <nav className="flex items-center gap-2 text-xs font-sans text-stone-400">
            <Link href="/" className="hover:text-stone-800 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-stone-300" />
            <Link href="/elements" className="hover:text-stone-800 transition-colors">
              5 Elements
            </Link>
            <ChevronRight className="w-3 h-3 text-stone-300" />
            <span className="text-stone-800 font-medium truncate max-w-[200px] sm:max-w-none">
              {product.name}
            </span>
          </nav>
        )}

        {/* ORDER SUCCESS SCREEN */}
        {orderConfirmation ? (
          <div className="bg-white rounded-3xl border border-[#eed08e]/80 shadow-2xl p-6 sm:p-12 max-w-2xl mx-auto text-center space-y-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-[#fbf6ea] border-2 border-[#eed08e] text-[#c0881b] flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-9 h-9 stroke-[2.2]" />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-serif text-stone-900 font-normal">
                Thank You, {customer.name || "Devotee"}!
              </h2>
              <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed">
                Your order has been confirmed and queued for immediate packing.
              </p>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200 rounded-2xl p-5 text-left text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
                <div>
                  <span className="text-[10px] text-stone-400 uppercase">Order ID</span>
                  <p className="font-mono font-bold text-sm text-stone-900">{orderConfirmation.orderId}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-stone-400 uppercase">Total</span>
                  <p className="font-bold text-stone-900 text-sm">₹{orderConfirmation.total}</p>
                </div>
              </div>
              <div className="space-y-1.5 text-stone-600">
                <div className="flex justify-between">
                  <span>Product:</span>
                  <span className="font-medium text-stone-900">{product.name} (x{quantity})</span>
                </div>
                {Object.entries(getReadableCustomizations()).map(([label, val]) => (
                  <div key={label} className="flex justify-between">
                    <span>{label}:</span>
                    <span className="font-medium text-stone-900">{val}</span>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOrderConfirmation(null)}
              className="w-full py-3.5 px-4 rounded-lg bg-[#092B20] hover:bg-[#123D2D] text-white text-sm font-medium cursor-pointer transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          /* NIKE-STYLE PRODUCT LAYOUT: Thumbnails | Main Image | Details */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8 xl:gap-12 items-start w-full">

            {/* LEFT: Vertical Thumbnails + Main Image */}
            <div className="lg:col-span-6 flex flex-col lg:flex-row gap-3 lg:gap-4 lg:sticky lg:top-20 min-w-0 max-w-[560px]">

              {/* Vertical Thumbnail Strip (desktop only) */}
              {galleryImages.length > 1 && (
                <div className="hidden lg:flex flex-col gap-2.5 w-[72px] shrink-0">
                  {galleryImages.map((img, idx) => {
                    const isActive = selectedImage === img.src || (idx === 0 && !selectedImage);
                    return (
                      <button
                        key={img.src + idx}
                        type="button"
                        onClick={() => changeImage(img.src)}
                        className={`relative aspect-square rounded-md overflow-hidden border-2 transition-all duration-200 cursor-pointer bg-[#f5f5f5] ${
                          isActive ? "border-stone-900" : "border-transparent hover:border-stone-300"
                        }`}
                      >
                        <Image
                          src={img.src}
                          alt={img.title}
                          fill
                          className="object-cover"
                          sizes="72px"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Main Large Image */}
              <div className="relative flex-1 w-full overflow-hidden rounded-lg bg-[#f5f5f5] group select-none">
                <Image
                  src={selectedImage || galleryImages[0]?.src || product.image}
                  alt={galleryImages[activeIndex]?.title || product.name}
                  width={1000}
                  height={1200}
                  priority
                  className={`w-full h-auto block transition-all duration-300 ease-out group-hover:scale-[1.03] ${imgFade ? "opacity-100 scale-100" : "opacity-0 scale-[0.97]"}`}
                  sizes="(max-width: 1024px) 100vw, 56vw"
                />

                {/* Nav arrows */}
                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevImage}
                      aria-label="Previous view"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-stone-700 shadow-md flex items-center justify-center cursor-pointer transition-all opacity-0 group-hover:opacity-100 z-20"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={nextImage}
                      aria-label="Next view"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-stone-700 shadow-md flex items-center justify-center cursor-pointer transition-all opacity-0 group-hover:opacity-100 z-20"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Horizontal thumbnails on mobile */}
              {galleryImages.length > 1 && (
                <div className="flex lg:hidden gap-2 overflow-x-auto pb-1">
                  {galleryImages.map((img, idx) => {
                    const isActive = selectedImage === img.src || (idx === 0 && !selectedImage);
                    return (
                      <button
                        key={img.src + idx}
                        type="button"
                        onClick={() => changeImage(img.src)}
                        className={`relative w-16 h-16 rounded-md overflow-hidden border-2 shrink-0 cursor-pointer bg-[#f5f5f5] ${
                          isActive ? "border-stone-900" : "border-transparent"
                        }`}
                      >
                        <Image src={img.src} alt={img.title} fill className="object-cover" sizes="64px" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT: Product Details */}
            <div className="lg:col-span-6 min-w-0 space-y-5 pt-6 lg:pt-0">
              {/* Title */}
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-serif font-medium text-stone-900 tracking-tight leading-tight">
                  {product.id === "fragrance-earth" || product.id === "fragance-earth"
                    ? "The Essence of Earth (With Brass Stand)"
                    : product.id === "marble-gift-box"
                      ? "Elements in Harmony Heritage Marble Gift Box"
                      : product.name}
                </h1>
                <p className="text-sm text-stone-500 leading-relaxed">
                  {product.subtitle || "Handcrafted Vedic formulation with pure Mysore botanicals & temple flower resins"}
                </p>
              </div>

              {/* Price */}
              <div className="space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-medium text-stone-900">
                    {formatRegionalPrice(unitPrice, product.id, product.name)}
                  </span>
                  {product.originalPrice && product.originalPrice > unitPrice && (
                    <>
                      <span className="text-base text-stone-400 line-through">
                        {formatAmount(
                          getRegionalOriginalPrice(product.originalPrice, product.id, product.name) ||
                            product.originalPrice
                        )}
                      </span>
                      <span className="text-sm font-semibold text-emerald-600">
                        {Math.round(((product.originalPrice - unitPrice) / product.originalPrice) * 100)}% off
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs text-stone-400">(MRP Inclusive of all taxes)</p>
              </div>

              {/* Included Elements in Suite */}
              {isSuite && (
                <div className="space-y-3 pt-1">
                  <div className="space-y-1">
                    <span className="text-sm font-semibold text-stone-900">Included in Suite (5 Boxes)</span>
                    <p className="text-[11px] text-stone-500">One of each fragrance. Tap to preview.</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {ELEMENT_FRAGRANCES.map((element) => {
                      const liveElement = getProduct(element.id);
                      return (
                        <button
                          type="button"
                          key={element.id}
                          onClick={() => setSuitePreviewId(element.id)}
                          aria-haspopup="dialog"
                          aria-label={`Preview ${element.name}, included in suite`}
                          className="p-2 sm:p-2.5 rounded-lg border border-stone-200 bg-white text-left transition-colors flex items-center gap-2.5 cursor-pointer hover:border-[#092B20] hover:bg-[#FAF7F2] focus-visible:outline-2 focus-visible:outline-[#092B20] focus-visible:outline-offset-2"
                        >
                          <div className="relative w-9 h-14 sm:w-10 sm:h-16 rounded-md overflow-hidden shrink-0 bg-[#f5f5f5]">
                            <Image src={liveElement?.image || element.image} alt={element.name} fill sizes="40px" className="object-contain" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-xs font-medium text-stone-900 block leading-snug">{element.name}</span>
                            <span className="text-[11px] text-emerald-700 block mt-0.5">Included</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Complementary Elements for fragrance */}
              {isFragrance && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.1em] text-[#1C1B18]">
                      Pair with Complementary Elements
                    </span>
                    <Link
                      href="/shop"
                      className="text-[11px] sm:text-xs text-[#1C1B18] underline underline-offset-4 hover:text-[#A6833B] transition-colors shrink-0"
                    >
                      View all
                    </Link>
                  </div>

                  <div className="relative">
                    <div
                      ref={elementsScrollRef}
                      onPointerDown={startElementsDrag}
                      onPointerMove={moveElementsDrag}
                      onPointerUp={finishElementsDrag}
                      onPointerCancel={finishElementsDrag}
                      onLostPointerCapture={finishElementsDrag}
                      onPointerLeave={(event) => {
                        if (!event.currentTarget.hasPointerCapture(event.pointerId)) finishElementsDrag(event);
                      }}
                      onDragStart={(event) => event.preventDefault()}
                      onClickCapture={(event) => {
                        if (suppressElementClick.current && event.detail !== 0) {
                          event.preventDefault();
                          event.stopPropagation();
                          suppressElementClick.current = false;
                        }
                      }}
                      className="flex gap-2.5 overflow-x-auto pb-1.5 scroll-smooth snap-x snap-mandatory select-none cursor-grab data-[dragging=true]:cursor-grabbing data-[dragging=true]:[&_a]:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {ELEMENT_FRAGRANCES.filter((el) => el.id !== product.id).map((element) => {
                        const liveEl = getProduct(element.id);
                        const primaryImg = liveEl?.image || element.image;
                        const unitPrice = liveEl?.price ?? element.price;
                        const origPrice = liveEl?.originalPrice;
                        const elementLabel = (liveEl?.elements?.[0] || element.id.replace("fragrance-", "")).toUpperCase();

                        return (
                          <Link
                            key={element.id}
                            href={`/products/${element.id}`}
                            draggable={false}
                            className="w-[33%] sm:w-[27%] shrink-0 snap-start text-left cursor-grab rounded-lg focus-visible:outline-2 focus-visible:outline-[#092B20] focus-visible:outline-offset-2"
                          >
                            <div
                              className="relative w-full aspect-[3/4] overflow-hidden rounded-lg bg-[#FAF7F2] mb-1.5 border border-stone-200/80"
                            >
                              <Image
                                src={primaryImg}
                                alt={element.name}
                                draggable={false}
                                fill
                                unoptimized
                                sizes="(max-width: 640px) 33vw, 130px"
                                className="object-cover object-center"
                              />
                            </div>
                            <span className="block text-[9px] uppercase tracking-[0.08em] text-stone-500 truncate">
                              {elementLabel}
                            </span>
                            <span className="block text-[11px] font-medium text-[#1C1B18] truncate mt-0.5">
                              {element.name}
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[11px] font-semibold text-[#1C1B18]">
                                {formatRegionalPrice(unitPrice, element.id, element.name)}
                              </span>
                              {origPrice && origPrice > unitPrice && (
                                <span className="text-[10px] text-stone-400 line-through">
                                  {formatRegionalPrice(origPrice, element.id, element.name)}
                                </span>
                              )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      aria-label="Scroll complementary elements"
                      onClick={() => elementsScrollRef.current?.scrollBy({ left: 160, behavior: "smooth" })}
                      className="absolute right-1 top-[33%] -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 border border-stone-200 shadow-sm flex items-center justify-center text-[#1C1B18] cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}


              {/* Quantity */}
              <div className="space-y-2 pt-1">
                <span className="text-sm font-semibold text-stone-900">Quantity</span>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-stone-300 rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-10 h-10 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center text-sm font-medium text-stone-900">
                      {String(quantity).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={handleIncrementQuantity}
                      className="w-10 h-10 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="text-xs text-stone-500">
                    Available: <span className={remainingAvailableStock <= 5 ? "text-amber-700 font-semibold" : "font-medium"}>{remainingAvailableStock}</span>
                  </span>
                </div>
                {localStockWarning && (
                  <div className="flex items-center gap-1.5 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{localStockWarning}</span>
                  </div>
                )}
              </div>

              {/* CTA Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`w-full py-3.5 rounded-lg text-sm font-medium transition-all cursor-pointer active:scale-[0.98] border ${added
                    ? "bg-emerald-700 border-emerald-700 text-white"
                    : "bg-white border-stone-900 text-stone-900 hover:bg-stone-50"
                    }`}
                >
                  {added ? "Added ✓" : "Add to cart"}
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full py-3.5 rounded-lg bg-[#092B20] hover:bg-[#123D2D] text-white text-sm font-medium transition-all cursor-pointer active:scale-[0.98]"
                >
                  Buy it now
                </button>
              </div>

              {/* Short description */}
              <p className="text-sm text-stone-600 leading-relaxed pt-1">
                {product.description}
              </p>

              {/* Accordions */}
              <div className="border-t border-stone-200 pt-2 space-y-0">
                <button
                  type="button"
                  onClick={() => toggleAccordion("description")}
                  className="w-full py-4 text-left flex items-center justify-between text-sm font-semibold text-stone-900 cursor-pointer border-b border-stone-200 hover:text-stone-600 transition-colors"
                >
                  <span>Description</span>
                  <ChevronDown className={`w-4 h-4 text-stone-500 transition-transform duration-200 ${openAccordions["description"] ? "rotate-180" : ""}`} />
                </button>
                {openAccordions["description"] && (
                  <div className="py-4 text-sm text-stone-600 space-y-3 leading-relaxed border-b border-stone-200">
                    <div className="grid grid-cols-1 gap-2">
                      {product.details.map((detail, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm text-stone-600">
                          <span className="text-stone-400 mt-0.5">•</span>
                          <span>{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => toggleAccordion("shipping")}
                  className="w-full py-4 text-left flex items-center justify-between text-sm font-semibold text-stone-900 cursor-pointer border-b border-stone-200 hover:text-stone-600 transition-colors"
                >
                  <span>Shipping & Returns</span>
                  <ChevronDown className={`w-4 h-4 text-stone-500 transition-transform duration-200 ${openAccordions["shipping"] ? "rotate-180" : ""}`} />
                </button>
                {openAccordions["shipping"] && (
                  <div className="py-4 text-sm text-stone-600 space-y-2 leading-relaxed border-b border-stone-200">
                    <p>Free shipping on all orders above ₹999.</p>
                    <p>Delivery within 2–3 business days. Next-day delivery available in Delhi NCR.</p>
                    <p>Easy returns within 7 days of delivery.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Why Kurma - Trust Strip */}
        <section className="mt-14 sm:mt-20 border-t border-b border-[#E5DCCB] bg-[#FAF7F2]/60 rounded-2xl px-4 sm:px-8 py-8 sm:py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E5DCCB]/80">
            {[
              { icon: Leaf, title: "100% Natural", desc: "Pure botanicals, charcoal-free & zero synthetic scent" },
              { icon: ShieldCheck, title: "Authenticity Guaranteed", desc: "Crafted with verified certificate of authenticity" },
              { icon: Truck, title: "Free Shipping", desc: "Complimentary delivery on all orders above ₹999" },
              { icon: RotateCcw, title: "Easy Returns", desc: "Hassle-free returns within 7 days of delivery" },
            ].map((item, idx) => (
              <div
                key={item.title}
                className={`flex flex-col items-center text-center gap-3 px-3 sm:px-6 ${
                  idx >= 2 ? "pt-6 lg:pt-0" : "pb-6 lg:pb-0"
                }`}
              >
                <div className="w-11 h-11 rounded-full bg-white border border-[#C5A45B]/60 shadow-xs flex items-center justify-center">
                  <item.icon className="w-[18px] h-[18px] text-[#092B20]" strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.08em] text-[#092B20]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#6B665C] mt-1.5 leading-relaxed max-w-[190px] mx-auto">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Key Features / The Kurma Promise — 3-Column Circular Detail Showcase */}
        {(() => {
          const heroSrc = galleryImages[0]?.src || product.image;
          const leftTopSrc = galleryImages[0]?.src || product.image;
          const leftBottomSrc = galleryImages[1]?.src || heroSrc;
          const rightTopSrc = galleryImages[2]?.src || galleryImages[1]?.src || heroSrc;
          const rightBottomSrc = galleryImages[3]?.src || galleryImages[1]?.src || heroSrc;

          const leftFeatures = [
            {
              src: leftTopSrc,
              pos: "object-[50%_22%]",
              scale: "scale-[1.35]",
              alt: `${product.name} botanical craft detail`,
              text: "Pure Mysore botanicals, charcoal-free & hand-rolled with natural resins",
            },
            {
              src: leftBottomSrc,
              pos: "object-[50%_75%]",
              scale: "scale-[1.25]",
              alt: `${product.name} artisanal finish detail`,
              text: "Heirloom gold-foil & brass finishing crafted by 5th-gen artisan families",
            },
          ];

          const rightFeatures = [
            {
              src: rightTopSrc,
              pos: "object-[50%_30%]",
              scale: "scale-[1.28]",
              alt: `${product.name} authentic packaging detail`,
              text: "Clean, meditative slow burn with zero toxic smoke or synthetic additives",
            },
            {
              src: rightBottomSrc,
              pos: "object-[50%_60%]",
              scale: "scale-[1.22]",
              alt: `${product.name} keepsake presentation detail`,
              text: "Presentation-ready keepsake packaging backed by authenticity guarantee",
            },
          ];

          return (
            <section className="mt-16 sm:mt-24 py-12 sm:py-16 px-4 sm:px-8 rounded-3xl bg-[#FAF7F2] border border-[#E5DCCB]">
              {/* Centered Header */}
              <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
                <span className="text-[11px] uppercase tracking-[0.24em] text-[#A6833B] font-semibold">
                  The Kurma Promise
                </span>
                <h2 className="text-2xl sm:text-4xl font-serif font-medium text-[#092B20] mt-2 tracking-tight">
                  Key Features
                </h2>
                <p className="text-xs sm:text-sm text-[#6B665C] mt-2.5 leading-relaxed max-w-lg mx-auto">
                  Every Kurma creation honors centuries-old Vedic formulations — uniting pure botanicals, solid brasswork, and quiet ritual.
                </p>
              </div>

              {/* 3-Column Feature Layout: 2 circles | tall hero image | 2 circles */}
              <div className="grid grid-cols-1 md:grid-cols-[1fr_minmax(280px,420px)_1fr] gap-10 md:gap-8 lg:gap-12 items-center max-w-6xl mx-auto">
                {/* Left Callouts (order-2 on mobile so hero leads) */}
                <div className="order-2 md:order-1 grid grid-cols-2 md:grid-cols-1 gap-8 md:gap-12">
                  {leftFeatures.map((feat, idx) => (
                    <div key={idx} className="flex flex-col items-center text-center group">
                      <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 border border-[#C5A45B] bg-white shadow-sm overflow-hidden transition-transform duration-300 group-hover:scale-105">
                        <div className="relative w-full h-full rounded-full overflow-hidden bg-[#F5F0E6]">
                          <Image
                            src={feat.src}
                            alt={feat.alt}
                            fill
                            unoptimized
                            className={`object-cover ${feat.pos} ${feat.scale}`}
                            sizes="140px"
                          />
                        </div>
                      </div>
                      <p className="text-xs sm:text-[13px] text-[#3F3B33] leading-relaxed mt-4 max-w-[230px]">
                        {feat.text}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Center Tall Portrait Hero */}
                <div className="order-1 md:order-2 flex justify-center">
                  <div className="relative w-full max-w-[420px] aspect-[3/4] rounded-2xl overflow-hidden bg-[#F5F0E6] border border-[#E5DCCB] shadow-md">
                    <Image
                      src={heroSrc}
                      alt={`${product.name} craftsmanship showcase`}
                      fill
                      unoptimized
                      className="object-cover object-center"
                      sizes="(max-width: 768px) 90vw, 420px"
                    />
                  </div>
                </div>

                {/* Right Callouts */}
                <div className="order-3 grid grid-cols-2 md:grid-cols-1 gap-8 md:gap-12">
                  {rightFeatures.map((feat, idx) => (
                    <div key={idx} className="flex flex-col items-center text-center group">
                      <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 border border-[#C5A45B] bg-white shadow-sm overflow-hidden transition-transform duration-300 group-hover:scale-105">
                        <div className="relative w-full h-full rounded-full overflow-hidden bg-[#F5F0E6]">
                          <Image
                            src={feat.src}
                            alt={feat.alt}
                            fill
                            unoptimized
                            className={`object-cover ${feat.pos} ${feat.scale}`}
                            sizes="140px"
                          />
                        </div>
                      </div>
                      <p className="text-xs sm:text-[13px] text-[#3F3B33] leading-relaxed mt-4 max-w-[230px]">
                        {feat.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Subtle Stats Bar */}
              <div className="mt-12 sm:mt-14 pt-8 border-t border-[#E5DCCB] max-w-2xl mx-auto grid grid-cols-3 gap-4 text-center">
                {[
                  { value: "135+", label: "Sticks per suite" },
                  { value: "100%", label: "Charcoal free" },
                  { value: "5th Gen", label: "Artisan families" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-xl sm:text-2xl font-serif font-medium text-[#092B20]">
                      {stat.value}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#6B665C] mt-1">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          );
        })()}


        {/* How to Use */}
        <section className="mt-14 sm:mt-20 pt-10 sm:pt-12 border-t border-stone-200">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#C5A45B] font-medium">Ritual Guide</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-stone-900 mt-2">
              How to enjoy your Kurma experience
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            {[
              { step: "01", title: "Prepare your space", desc: "Find a calm, ventilated area. Place your brass turtle burner or any heat-safe holder on a stable surface." },
              { step: "02", title: "Light & set intention", desc: "Light the tip of the incense stick, let it flame for a few seconds, then gently blow out. Set your intention as the ember glows." },
              { step: "03", title: "Breathe & be present", desc: "Let the sacred fragrance fill your space. Each stick burns for 35-45 minutes of pure, meditative aroma." },
            ].map((item) => (
              <div key={item.step} className="text-center px-4">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#092B20] text-sm font-medium text-[#092B20] mb-4">
                  {item.step}
                </span>
                <h3 className="text-sm font-semibold text-stone-900 mb-2">{item.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Suggested Products Section */}
        {product && (
          <section className="mt-14 sm:mt-20 pt-10 sm:pt-12 border-t border-stone-200">
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h2 className="text-lg sm:text-xl font-serif font-medium text-stone-900">
                You may also like
              </h2>
              <Link href="/shop" className="text-sm text-stone-500 hover:text-stone-900 transition-colors flex items-center gap-1">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-5 gap-y-6">
              {(products.length > 0 ? products : PRODUCTS)
                .filter((p) => p.id !== product.id)
                .slice(0, 4)
                .map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.id}`}
                    className="group block"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      />
                    </div>
                    <div className="mt-2.5">
                      <h3 className="text-sm font-medium text-stone-900 line-clamp-1 group-hover:text-stone-600 transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-sm text-stone-600 mt-0.5">
                        {formatRegionalPrice(item.price, item.id, item.name)}
                      </p>
                    </div>
                  </Link>
                ))}
            </div>
          </section>
        )}
      </main>
      <dialog
        ref={suiteDialogRef}
        aria-labelledby="suite-preview-title"
        onClose={() => setSuitePreviewId(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) suiteDialogRef.current?.close();
        }}
        className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl border-0 p-0 bg-[#FAF7F2] text-stone-900 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        {suitePreview && (
          <div className="relative grid sm:grid-cols-2">
            <button
              type="button"
              autoFocus
              aria-label="Close fragrance preview"
              onClick={() => suiteDialogRef.current?.close()}
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm text-[#092B20] hover:bg-stone-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#092B20]"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative min-h-64 sm:min-h-[440px] bg-[#F3EDE2]">
              <Image
                src={suitePreviewProduct?.image || suitePreview.image}
                alt={suitePreview.name}
                fill
                sizes="(max-width: 640px) 90vw, 384px"
                className="object-contain p-6"
              />
            </div>
            <div className="p-6 sm:p-8 sm:pt-16 space-y-5">
              <div>
                <p className="text-xs font-semibold text-emerald-700 mb-2">Included in your suite · 1 box</p>
                <h2 id="suite-preview-title" className="font-serif text-2xl text-[#092B20]">{suitePreview.name}</h2>
                {suitePreviewProduct?.subtitle && <p className="text-sm text-stone-500 mt-2">{suitePreviewProduct.subtitle}</p>}
              </div>
              <p className="text-sm leading-relaxed text-stone-600">{suitePreviewProduct?.description || suitePreview.notes}</p>
              {suitePreviewProduct?.details && (
                <ul className="list-disc pl-4 space-y-2 text-sm leading-relaxed text-stone-600">
                  {suitePreviewProduct.details.slice(0, 4).map((detail) => <li key={detail}>{detail}</li>)}
                </ul>
              )}
              <button
                type="button"
                onClick={() => suiteDialogRef.current?.close()}
                className="w-full rounded-full py-3 bg-[#092B20] text-white text-sm font-medium cursor-pointer hover:bg-[#123D2D]"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </dialog>
      <Footer />
    </div>
  );
}
