"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import styles from "./navbar.module.css";

import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingBag,
  Menu,
  X,
  Search,
  User,
  LogOut,
  Gift,
  Package,
  ChevronRight,
  PhoneCall,
  ShieldCheck,
  Heart,
} from "lucide-react";
import { PRODUCTS, formatPrice, ProductSKU } from "@/lib/products";
import { useProducts } from "@/lib/products-context";
import { useWishlist } from "@/lib/wishlist-context";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onExploreProducts?: () => void;
}

interface UserProfile {
  name: string;
  email: string;
  role?: string;
}

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { wishlistCount, setIsWishlistOpen } = useWishlist();

  // SSR Mount State for React Portals
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Popover / Drawer States
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  // Search States
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const searchCollections = [
    {
      title: "The 5 Sacred Elements Incense",
      href: "/shop",
      image: "/uploads/product-1796625590279-lxg18z0.jpg",
      itemCount: "5 Sacred Elemental Aromas",
    },
    {
      title: "Gift Trunks & Keepsake Suites",
      href: "/gift-trunks",
      image: "/uploads/product-1796625730918-ex50rwp.png",
      itemCount: "4 Heirloom Keepsake Boxes",
    },
    {
      title: "Solid Brass Turtle Burners & Accessories",
      href: "/products/turtle-incense-holder",
      image: "/uploads/product-1796633164057-xr9qpp4.jpg",
      itemCount: "Handcrafted Solid Brass Burners",
    },
    {
      title: "Sacred Rituals & Meditation",
      href: "/ritual",
      image: "/images/product/banner-heritage-trunk.jpg",
      itemCount: "Morning & Evening Ritual Guides",
    },
  ];

  const { products, getProduct } = useProducts();

  const recommendedProducts = useMemo(() => {
    const defaultIds = [
      { id: "turtle-incense-holder", img: "/uploads/product-1796633164057-xr9qpp4.jpg" },
      { id: "5-elements-suite", img: "/images/product/suite-portrait.jpg" },
      { id: "marble-gift-box", img: "/uploads/product-1796625730918-ex50rwp.png" },
      { id: "fragrance-earth", img: "/uploads/product-1796625590279-lxg18z0.jpg" },
      { id: "fragrance-water", img: "/uploads/product-1796624894941-ekaafdi.jpg" },
      { id: "fragrance-fire", img: "/uploads/product-1796624817091-hufpa6m.jpg" },
      { id: "fragrance-air", img: "/uploads/product-1796625241333-ty6qxfv.jpg" },
      { id: "fragrance-space", img: "/uploads/product-1796625694607-wdq11t0.jpg" },
    ];
    const list: Array<ProductSKU & { displayImage?: string }> = [];
    for (const item of defaultIds) {
      const p = getProduct(item.id) || PRODUCTS.find((prod) => prod.id === item.id);
      if (p) {
        list.push({
          ...p,
          displayImage: p.image || item.img,
        });
      }
    }
    return list;
  }, [getProduct]);

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen]);

  // Auth User State
  const [user, setUser] = useState<UserProfile | null>(null);

  const isAdmin =
    user?.role === "ADMIN" ||
    user?.email === "admin@kurmaluxury.com" ||
    user?.email === "admin@kurma.com" ||
    user?.email === "kurma@gmail.com" ||
    user?.email === "vishal1@gmail.com" ||
    user?.email === "vishalsingh123764@gmail.com";
  const userDisplayName = isAdmin ? "Admin" : (user?.name || "Patron");

  // Anti-bounce click timestamp and modal open timestamp refs
  // Guarantees zero double-firing from mobile touch/click synthesis
  // and prevents synthetic click events from immediately dismissing newly opened backdrops
  const lastActionTimeRef = useRef(0);
  const searchOpenedAtRef = useRef(0);
  const mobileMenuOpenedAtRef = useRef(0);

  const guardAction = (action: () => void, threshold = 350) => {
    const now = Date.now();
    if (now - lastActionTimeRef.current < threshold) {
      return;
    }
    lastActionTimeRef.current = now;
    action();
  };

  // Load saved user from localStorage
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("kurma_user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch {
      // ignore parsing error
    }
  }, []);

  // Auto-close popovers & menus on route navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setAccountMenuOpen(false);
  }, [pathname]);

  // Lock body scroll cleanly when mobile menu or search modal is open
  useEffect(() => {
    if (!mobileMenuOpen && !searchOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [mobileMenuOpen, searchOpen]);

  // Auto-close mobile drawer on desktop resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Global keyboard shortcut: Cmd+K / Ctrl+K to open search, Esc to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        guardAction(() => {
          setSearchOpen((prev) => {
            const next = !prev;
            if (next) searchOpenedAtRef.current = Date.now();
            return next;
          });
        });
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Auto-focus search input when search modal opened (with safe delay for mobile keyboard)
  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    } else {
      setSearchQuery("");
    }
  }, [searchOpen]);

  // Unified Toggle Handlers with Touch-safe Guard
  const handleToggleSearch = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.stopPropagation();
    }
    guardAction(() => {
      setMobileMenuOpen(false);
      setAccountMenuOpen(false);
      setSearchOpen((prev) => {
        const next = !prev;
        if (next) searchOpenedAtRef.current = Date.now();
        return next;
      });
    });
  };

  const handleToggleMobileMenu = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.stopPropagation();
    }
    guardAction(() => {
      setSearchOpen(false);
      setAccountMenuOpen(false);
      setMobileMenuOpen((prev) => {
        const next = !prev;
        if (next) mobileMenuOpenedAtRef.current = Date.now();
        return next;
      });
    });
  };

  const handleOpenCartDrawer = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.stopPropagation();
    }
    guardAction(() => {
      setMobileMenuOpen(false);
      setSearchOpen(false);
      setAccountMenuOpen(false);
      onOpenCart();
    });
  };

  const handleToggleAccountMenu = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.stopPropagation();
    }
    guardAction(() => {
      setMobileMenuOpen(false);
      setSearchOpen(false);
      setAccountMenuOpen((prev) => !prev);
    });
  };

  // Safe backdrop dismissal handlers (ignore clicks within 350ms of open to prevent mobile ghost clicks)
  const handleCloseSearchModal = (e: React.MouseEvent) => {
    if (e.target !== e.currentTarget) return;
    if (Date.now() - searchOpenedAtRef.current < 350) return;
    setSearchOpen(false);
  };

  const handleCloseMobileMenu = (e: React.MouseEvent) => {
    if (e.target !== e.currentTarget) return;
    if (Date.now() - mobileMenuOpenedAtRef.current < 350) return;
    setMobileMenuOpen(false);
  };

  // Live product search filtering
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return products.filter((p) => {
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.badge?.toLowerCase().includes(q) ||
        p.elements?.some((el) => el.toLowerCase().includes(q))
      );
    }).slice(0, 6);
  }, [searchQuery, products]);

  // Quick search keywords
  const popularKeywords = [
    "Solid Brass Turtle",
    "5 Elements Suite",
    "Mysore Sandalwood",
    "Marble Gift Box",
    "Water Element",
    "Temple Flora",
  ];

  // Handle Search Result Selection
  const handleSelectProduct = (productId: string) => {
    setSearchOpen(false);
    setSearchQuery("");
    router.push(`/products/${productId}`);
  };

  // Submit search query
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchOpen(false);
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSignOut = () => {
    if (isAdmin) {
      try {
        fetch("/api/auth/admin-session", { method: "POST" });
      } catch {}
    }
    localStorage.removeItem("kurma_user");
    setUser(null);
    setAccountMenuOpen(false);
  };

  const desktopNavLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Customize", href: "/elements" },
    { name: "Contact Us", href: "/contact" },
  ];

  const mobileNavLinks = [
    { name: "HOME", href: "/", badge: "Sanctuary" },
    { name: "SHOP", href: "/shop", badge: "Collection" },
    { name: "CUSTOMIZE", href: "/elements", badge: "Bespoke" },
    { name: "WISHLIST", href: "/wishlist", badge: "Saved" },
    { name: "ABOUT", href: "/about", badge: "Heritage" },
    { name: "CONTACT", href: "/contact", badge: "Support" },
  ];

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. TOP FIXED HEADER (z-[80] to remain permanently pinned at the top on scroll) */}
      {/* ========================================================================= */}
      <div className={styles.spacer}>
        <header className={styles.header}>
          <div className={styles.bar}>
          {/* Brand Logo */}
          <Link
            href="/"
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen(false);
              setAccountMenuOpen(false);
            }}
            className={styles.brand}
            aria-label="Kurma Home"
          >
            <Image
              src="/images/logo-transparent.png"
              alt="Kurma"
              width={64}
              height={80}
              preload
              className={styles.logo}
            />
          </Link>

          {/* Desktop Navigation Links (>= 1024px) - Perfectly Centered */}
          <nav aria-label="Main navigation" className={styles.links}>
            {desktopNavLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative py-2 transition-opacity cursor-pointer text-[#092B20] ${
                    isActive
                      ? "opacity-100"
                      : "opacity-60 hover:opacity-100"
                  }`}
                >
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action CTAs: Search, Login/Account, Cart, Hamburger */}
          <div className={styles.actions}>
            {/* 1. SEARCH BUTTON */}
            <button
              type="button"
              onClick={handleToggleSearch}
              aria-label={searchOpen ? "Close search modal" : "Search creations"}
              title="Search (Ctrl+K)"
              data-nav="search"
              className={`w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full border flex items-center justify-center transition-all cursor-pointer touch-manipulation ${
                searchOpen
                  ? "bg-[#092B20] text-[#FAF7F2] border-[#092B20]"
                  : "bg-transparent text-[#092B20]/60 hover:text-[#092B20] border-transparent"
              }`}
            >
              <Search className="w-4.5 h-4.5 stroke-[1.8] pointer-events-none" />
            </button>

            {/* 2. LOGIN / ACCOUNT BUTTON */}
            <div className={styles.account} data-nav="account">
              {user ? (
                // Logged-in State: User Avatar Button & Dropdown
                <>
                  <button
                    type="button"
                    onClick={handleToggleAccountMenu}
                    aria-label="Account menu"
                    aria-expanded={accountMenuOpen}
                    className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full border border-transparent bg-transparent text-[#092B20]/60 hover:text-[#092B20] flex items-center justify-center transition-all cursor-pointer touch-manipulation"
                  >
                    <User className="w-4.5 h-4.5 stroke-[1.8] pointer-events-none" />
                  </button>

                  {/* Account Popover Menu */}
                  {accountMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setAccountMenuOpen(false)}
                      />
                      <div className="absolute top-full right-0 mt-2 w-56 bg-[#FAF7F2] rounded-2xl shadow-xl border border-[#092B20]/10 py-2.5 z-40 animate-in fade-in zoom-in-95 duration-150 text-[#092B20]">
                        <div className="px-4 py-2 border-b border-[#092B20]/10">
                          <p className="text-xs font-bold truncate text-[#092B20]">
                            {userDisplayName}
                          </p>
                          <p className="text-[11px] text-[#092B20]/50 truncate">
                            {user.email}
                          </p>
                        </div>
                        <div className="py-1">
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => {
                                setAccountMenuOpen(false);
                                router.push("/admin");
                              }}
                              className="w-full px-4 py-2 text-left text-xs font-semibold text-[#C5A45B] hover:bg-[#F0EBE3] flex items-center gap-2 cursor-pointer transition-colors border-b border-[#092B20]/10"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-[#C5A45B] pointer-events-none" />
                              <span>Admin Dashboard</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setAccountMenuOpen(false);
                              router.push("/track-order");
                            }}
                            className="w-full px-4 py-2 text-left text-xs text-[#092B20]/70 hover:bg-[#F0EBE3] hover:text-[#092B20] flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            <Package className="w-3.5 h-3.5 text-[#092B20]/40 pointer-events-none" />
                            <span>Track Orders &amp; Consignments</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAccountMenuOpen(false);
                              router.push("/wishlist");
                            }}
                            className="w-full px-4 py-2 text-left text-xs text-[#092B20]/70 hover:bg-[#F0EBE3] hover:text-[#092B20] flex items-center justify-between cursor-pointer transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <Heart className="w-3.5 h-3.5 text-[#092B20]/40 pointer-events-none" />
                              <span>My Wishlist</span>
                            </div>
                            {wishlistCount > 0 && (
                              <span className="text-[10px] font-bold bg-[#C5A45B] text-[#092B20] px-1.5 py-0.2 rounded-full">
                                {wishlistCount}
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAccountMenuOpen(false);
                              router.push("/elements");
                            }}
                            className="w-full px-4 py-2 text-left text-xs text-[#092B20]/70 hover:bg-[#F0EBE3] hover:text-[#092B20] flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            <Gift className="w-3.5 h-3.5 text-[#092B20]/40 pointer-events-none" />
                            <span>Custom Keepsake Hamper</span>
                          </button>
                        </div>
                        <div className="pt-1 border-t border-[#092B20]/10">
                          <button
                            type="button"
                            onClick={handleSignOut}
                            className="w-full px-4 py-2 text-left text-xs text-red-500 hover:bg-[#F0EBE3] flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            <LogOut className="w-3.5 h-3.5 pointer-events-none" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </>
              ) : (
                // Guest / Not Logged In Button -> Navigate directly to dedicated login page
                <Link
                  href="/login"
                  prefetch={true}
                  aria-label="Patron Sign In"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSearchOpen(false);
                    setAccountMenuOpen(false);
                  }}
                  className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full border border-transparent bg-transparent text-[#092B20]/60 hover:text-[#092B20] flex items-center justify-center transition-all cursor-pointer touch-manipulation"
                >
                  <User className="w-4.5 h-4.5 stroke-[1.8] pointer-events-none" />
                </Link>
              )}
            </div>

            {/* 3. WISHLIST ICON BUTTON (NEXT TO CART) */}
            <button
              type="button"
              data-nav="wishlist"
              onClick={() => {
                setAccountMenuOpen(false);
                setMobileMenuOpen(false);
                setSearchOpen(false);
                setIsWishlistOpen(true);
              }}
              aria-label={`View wishlist with ${wishlistCount} items`}
              className="relative w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full border border-transparent bg-transparent text-[#E8D9AE] hover:text-white hidden lg:flex items-center justify-center transition-all cursor-pointer touch-manipulation"
            >
              <Heart
                className={`w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[1.75] ${
                  wishlistCount > 0 ? "fill-[#C5A45B] text-[#C5A45B]" : "text-[#E8D9AE]"
                } pointer-events-none`}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 bg-[#C5A45B] text-[#092B20] border border-[#092B20] rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs pointer-events-none">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* 4. CART ICON BUTTON */}
            <button
              type="button"
              data-nav="cart"
              onClick={handleOpenCartDrawer}
              aria-label={`View shopping cart with ${cartCount} items`}
              className="relative w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full border border-transparent bg-transparent text-[#092B20]/60 hover:text-[#092B20] flex items-center justify-center transition-all cursor-pointer touch-manipulation"
            >
              <span className={styles.cartIcon}><ShoppingBag size={20} strokeWidth={1.7} aria-hidden="true" /></span>
              <span className={styles.cartLabel}>Cart ({cartCount})</span>
              <span className={styles.mobileCount}>{cartCount}</span>
            </button>

            {/* 4. MOBILE HAMBURGER TOGGLE BUTTON */}
            <button
              type="button"
              data-nav="menu"
              onClick={handleToggleMobileMenu}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className={`w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full border flex items-center justify-center transition-all cursor-pointer touch-manipulation lg:hidden ${
                mobileMenuOpen
                  ? "bg-[#092B20] text-[#FAF7F2] border-[#092B20]"
                  : "bg-transparent text-[#092B20]/60 hover:text-[#092B20] border-transparent"
              }`}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 pointer-events-none" />
              ) : (
                <Menu className="w-5 h-5 pointer-events-none" />
              )}
            </button>
          </div>
        </div>
      </header>
    </div>

      {/* ========================================================================= */}
      {/* 2. MOBILE NAVIGATION DRAWER & SEARCH MODAL (VIA REACT PORTALS)            */}
      {/* Mount directly into document.body to isolate from sticky & transformed    */}
      {/* layouts, guaranteeing 100% reliable touch coordinates on actual mobile    */}
      {/* ========================================================================= */}
      {mounted && typeof document !== "undefined" && (
        <>
          {/* MOBILE NAVIGATION DRAWER */}
          {mobileMenuOpen &&
            createPortal(
              <div
                className="fixed top-16 sm:top-20 inset-x-0 bottom-0 z-[75] lg:hidden flex flex-col justify-start"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile Navigation Menu"
              >
                {/* Backdrop below header */}
                <div
                  className="absolute inset-0 bg-stone-950/60 backdrop-blur-xs transition-opacity duration-200"
                  onClick={handleCloseMobileMenu}
                  aria-hidden="true"
                />

                {/* Slide-Down Drawer Container */}
                <div
                  id="mobile-navigation"
                  className="relative z-10 w-full bg-[#FAF7F2] border-b border-[#092B20]/8 shadow-2xl flex flex-col max-h-[calc(100dvh-4rem)] sm:max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain text-[#092B20] transition-all duration-200 p-4 sm:p-5"
                >
                  {/* Navigation Link Cards */}
                  <nav className="space-y-1.5" aria-label="Mobile Navigation Links">
                    {mobileNavLinks.map((link) => {
                      const isActive =
                        link.href === "/"
                          ? pathname === "/"
                          : pathname?.startsWith(link.href);

                      return (
                        <Link
                          key={link.name}
                          href={link.href}
                          prefetch={true}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center justify-between px-4 py-3.5 rounded-xl transition-all cursor-pointer touch-manipulation ${
                            isActive
                              ? "bg-[#092B20] text-[#FAF7F2] font-bold border border-[#092B20] shadow-xs"
                              : "bg-[#F0EBE3] hover:bg-[#092B20]/10 text-[#092B20] border border-[#092B20]/10"
                          }`}
                        >
                          <span className="text-sm font-semibold tracking-wide uppercase font-sans">
                            {link.name}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 ${
                              isActive ? "text-[#FAF7F2]" : "text-[#092B20]/40"
                            }`}
                          />
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              </div>,
              document.body
            )}

          {/* TOP FULL-WIDTH LUXURY SEARCH OVERLAY (SLIDING DOWN SMOOTHLY FROM UNDERNEATH THE NAVBAR) */}
          {createPortal(
            <AnimatePresence>
              {searchOpen && (
                <div
                  className="fixed inset-0 z-[70] overflow-hidden select-none"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Search Kurma Creations & Collections"
                >
                  {/* Backdrop below panel */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="fixed inset-0 top-16 sm:top-20 bg-stone-950/60 backdrop-blur-xs z-[71]"
                    onClick={handleCloseSearchModal}
                    aria-hidden="true"
                  />

                  {/* Dropdown Panel sliding down smoothly from underneath the navbar */}
                  <motion.div
                    initial={{ y: "-100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-100%", opacity: 0 }}
                    transition={{
                      duration: 0.38,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="fixed top-16 sm:top-20 inset-x-0 z-[75] bg-[#FAF8F5] border-b border-[#DDD3C2] rounded-b-2xl shadow-2xl flex flex-col max-h-[calc(100dvh-4rem)] sm:max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain text-stone-900"
                  >
                    {/* Search Bar Row & Content Container */}
                    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6 sm:space-y-7 bg-[#FAF8F5] text-stone-900">
                    {/* Search Bar Row (Refined Input with Search Icon + X Close Button beside it) */}
                    <div className="flex items-center gap-3 sm:gap-4 w-full">
                      <form
                        onSubmit={handleSearchSubmit}
                        className="flex-1 relative flex items-center bg-white focus-within:bg-white rounded-xl border border-[#DDD3C2] focus-within:border-[#8b5f10] transition-all p-1.5 pl-4 sm:pl-6 pr-3 shadow-xs"
                      >
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search here...."
                          className="flex-1 min-w-0 bg-transparent border-none outline-none text-xs sm:text-sm md:text-base text-stone-900 placeholder:text-stone-400 font-sans py-1 sm:py-1.5 focus:outline-none focus:ring-0"
                          style={{ outline: "none", boxShadow: "none", border: "none" }}
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            className="p-1 rounded-full text-stone-400 hover:text-stone-700 transition-colors mr-1 cursor-pointer"
                            aria-label="Clear search input"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="submit"
                          aria-label="Submit search"
                          className="p-1 text-[#8b5f10] hover:text-[#553a0a] transition-colors cursor-pointer"
                        >
                          <Search className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[1.8]" />
                        </button>
                      </form>
                    </div>

                    {/* Main Content Area: Collections & Recommended Products when no query */}
                    {!searchQuery.trim() ? (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-7 sm:gap-8 lg:gap-12 items-start pt-1">
                        {/* LEFT COLUMN: Collections List (exact layout from screenshot) */}
                        <div className="md:col-span-5 lg:col-span-5 space-y-3.5">
                          <div className="flex items-center justify-between pb-1">
                            <h3 className="text-sm sm:text-base font-bold text-stone-900 font-serif tracking-tight">
                              Collections
                            </h3>
                          </div>

                          <div className="divide-y divide-[#DDD3C2]/60">
                            {searchCollections.map((col) => (
                              <Link
                                key={col.title}
                                href={col.href}
                                onClick={() => setSearchOpen(false)}
                                className="flex items-center gap-3.5 py-3 group cursor-pointer hover:bg-[#F5F2EB]/70 px-2 rounded-lg transition-all"
                              >
                                <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-md overflow-hidden bg-white border border-[#DDD3C2] shrink-0 p-1 shadow-2xs group-hover:scale-103 transition-transform">
                                  <Image
                                    src={col.image}
                                    alt={col.title}
                                    fill
                                    className="object-contain p-0.5 pointer-events-none"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <span className="text-xs sm:text-[13.5px] font-semibold text-stone-900 group-hover:text-[#8b5f10] transition-colors block font-serif truncate">
                                    {col.title}
                                  </span>
                                  <span className="text-[10.5px] text-stone-500 font-sans block mt-0.5">
                                    {col.itemCount}
                                  </span>
                                </div>
                                <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-[#8b5f10] group-hover:translate-x-0.5 transition-all shrink-0" />
                              </Link>
                            ))}
                          </div>
                        </div>

                        {/* RIGHT COLUMN: Recommended Products (Filling the empty space on the side) */}
                        <div className="md:col-span-7 lg:col-span-7 md:border-l md:border-[#DDD3C2]/70 md:pl-7 lg:pl-10 space-y-3.5">
                          <div className="flex items-center justify-between pb-1">
                            <h3 className="text-sm sm:text-base font-bold text-stone-900 font-serif tracking-tight">
                              Recommended Products
                            </h3>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                            {recommendedProducts.map((product) => (
                              <div
                                key={product.id}
                                onClick={() => handleSelectProduct(product.id)}
                                title={product.name}
                                className="group/item bg-white hover:bg-[#FAF8F5] rounded-lg border border-[#DDD3C2] hover:border-[#8b5f10] p-2 sm:p-2.5 flex flex-col justify-between transition-all shadow-2xs hover:shadow-md cursor-pointer select-none"
                              >
                                <div className="relative w-full aspect-[3/4] rounded-md overflow-hidden bg-[#FAF8F5] flex items-center justify-center">
                                  <Image
                                    src={product.displayImage || product.image}
                                    alt={product.name}
                                    fill
                                    className="object-contain object-center group-hover/item:scale-105 transition-transform duration-500"
                                    sizes="(max-width: 640px) 45vw, 15vw"
                                  />
                                </div>

                                <div className="mt-2 pt-1.5 border-t border-stone-100 flex items-center justify-center">
                                  <span className="text-xs font-bold text-stone-900 group-hover/item:text-[#8b5f10] font-sans tracking-tight transition-colors">
                                    Rs. {product.price.toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Live Search Results View */
                      <div className="space-y-4 pt-1">
                        <div className="flex items-center justify-between pb-2 text-xs text-stone-500 font-sans border-b border-[#DDD3C2]/60">
                          <span>
                            Found <strong className="text-stone-900">{searchResults.length}</strong>{" "}
                            {searchResults.length === 1 ? "creation" : "creations"} matching &ldquo;{searchQuery}&rdquo;
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
                            }}
                            className="text-[#8b5f10] font-bold hover:underline cursor-pointer touch-manipulation"
                          >
                            View in full catalog &rarr;
                          </button>
                        </div>

                        {searchResults.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {searchResults.map((product) => (
                              <div
                                key={product.id}
                                onClick={() => handleSelectProduct(product.id)}
                                className="p-3 rounded-lg bg-white hover:bg-[#FAF8F5] border border-stone-200/90 hover:border-[#8b5f10] flex items-center justify-between gap-3.5 transition-all cursor-pointer group shadow-2xs hover:shadow-xs"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <div className="relative w-12 h-12 rounded-md bg-[#FAF8F5] border border-stone-200 overflow-hidden shrink-0 p-1">
                                    <Image
                                      src={product.image}
                                      alt={product.name}
                                      fill
                                      className="object-contain p-0.5 group-hover:scale-105 transition-transform pointer-events-none"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className="text-xs sm:text-sm font-semibold text-stone-900 group-hover:text-[#8b5f10] truncate transition-colors font-serif">
                                      {product.name}
                                    </h4>
                                    <p className="text-[11px] text-stone-500 truncate">
                                      {product.subtitle}
                                    </p>
                                    <span className="inline-block mt-0.5 text-[9px] uppercase tracking-wider font-bold text-[#8b5f10] bg-[#eed08e]/20 px-1.5 py-0.5 rounded">
                                      {product.category}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-xs sm:text-sm font-bold text-stone-900 font-sans tracking-tight">
                                    Rs. {product.price.toLocaleString("en-IN")}
                                  </span>
                                  <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-[#8b5f10] transition-colors pointer-events-none" />
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="py-10 text-center space-y-3">
                            <div className="w-12 h-12 rounded-full bg-[#FAF8F5] text-[#8b5f10] flex items-center justify-center mx-auto border border-[#DDD3C2]">
                              <Search className="w-6 h-6 stroke-[1.5]" />
                            </div>
                            <p className="text-sm font-medium text-stone-800">
                              No creations found for &ldquo;{searchQuery}&rdquo;
                            </p>
                            <p className="text-xs text-stone-500 max-w-xs mx-auto">
                              Try searching for &ldquo;brass&rdquo;, &ldquo;turtle&rdquo;, &ldquo;sandalwood&rdquo;, &ldquo;trunk&rdquo;, or &ldquo;suite&rdquo;.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
        </>
      )}
    </>
  );
}
