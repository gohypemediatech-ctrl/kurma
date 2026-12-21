"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ProductSKU } from "@/lib/products";
import cutoutImages from "@/lib/product-cutouts.json";
import { useProducts } from "@/lib/products-context";

const productCutouts: Record<string, string> = cutoutImages;
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { RealisticSmoke } from "@/components/home/realistic-smoke";
import { useCart } from "@/lib/cart-context";
import { createCartItemId } from "@/lib/products";
import { ShoppingCart, Heart, ChevronDown } from "lucide-react";

type SortOption = "featured" | "newest" | "price-low" | "price-high";

export default function ShopPage() {
  const router = useRouter();
  const { cartCount, setIsCartOpen, addToCart } = useCart();
  const { products, loading } = useProducts();

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [visibleCount, setVisibleCount] = useState(16);
  const [addedId, setAddedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = new Map<string, number>();
    products.forEach((p) => {
      cats.set(p.category, (cats.get(p.category) || 0) + 1);
    });
    return Array.from(cats.entries());
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = activeCategory === "all"
      ? [...products]
      : products.filter((p) => p.category === activeCategory);

    switch (sortBy) {
      case "price-low":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        list.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        list.reverse();
        break;
    }
    return list;
  }, [products, activeCategory, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  const sortLabels: Record<SortOption, string> = {
    featured: "FEATURED",
    newest: "NEWEST",
    "price-low": "PRICE: LOW TO HIGH",
    "price-high": "PRICE: HIGH TO LOW",
  };

  const handleAddToCart = (product: ProductSKU) => {
    addToCart({
      id: createCartItemId(product.id),
      skuId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image,
    });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#092B20] text-[#E8D9AE]">
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      {/* Hero Banner — styled to match the home page rounded hero frame */}
      <section className="w-full bg-[#092B20] pt-[14px] px-[clamp(12px,3.5vw,56px)]">
        <div className="relative max-w-[1800px] mx-auto">
          <div className="relative w-full aspect-[16/9] max-h-[680px] overflow-hidden rounded-[clamp(22px,2.5vw,38px)] bg-[#382317]">
            <Image
              src="/images/shop/shop-hero-banner-v2-clean.jpg"
              alt="Kurma Sacred Collection"
              fill
              priority
              className="object-cover object-[center_72%]"
              sizes="(max-width: 1800px) 100vw, 1800px"
            />
            <RealisticSmoke preset="shop" />
          </div>
        </div>
      </section>

      {/* Shop Content */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
        {/* Header & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#E8D9AE] tracking-tight">
              Shop All
            </h1>
            <p className="text-sm text-[#E8D9AE]/50 mt-1 uppercase tracking-widest">
              {loading && products.length === 0 ? "Loading..." : `${filteredProducts.length} items`}
            </p>
          </div>

          {/* Sort */}
          <div className="relative">
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#E8D9AE]/60 hover:text-[#E8D9AE] cursor-pointer transition-colors"
            >
              Sort by: <span className="font-semibold text-[#E8D9AE]">{sortLabels[sortBy]}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {showSortMenu && (
              <div className="absolute right-0 top-8 bg-white border border-stone-200 rounded-lg shadow-lg z-20 min-w-[200px] py-1">
                {(Object.keys(sortLabels) as SortOption[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => { setSortBy(key); setShowSortMenu(false); }}
                    className={`w-full text-left px-4 py-2.5 text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                      sortBy === key ? "bg-stone-100 font-semibold text-stone-900" : "text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    {sortLabels[key]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-10 border-b border-[#1a4a38] pb-6">
          <button
            onClick={() => { setActiveCategory("all"); setVisibleCount(16); }}
            className={`px-4 py-2 rounded-full text-xs uppercase tracking-widest font-medium transition-all cursor-pointer ${
              activeCategory === "all"
                ? "bg-[#C5A45B] text-[#092B20]"
                : "bg-[#0e3a2b] text-[#E8D9AE]/70 hover:bg-[#1a4a38]"
            }`}
          >
            All ({loading && products.length === 0 ? "…" : products.length})
          </button>
          {categories.map(([cat, count]) => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setVisibleCount(16); }}
              className={`px-4 py-2 rounded-full text-xs uppercase tracking-widest font-medium transition-all cursor-pointer ${
                activeCategory === cat
                  ? "bg-[#C5A45B] text-[#092B20]"
                  : "bg-[#0e3a2b] text-[#E8D9AE]/70 hover:bg-[#1a4a38]"
              }`}
            >
              {cat} ({String(count).padStart(2, "0")})
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {loading && products.length === 0
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse" aria-hidden="true">
                  <div className="aspect-[3/4] rounded-xl bg-kurma-sand mb-3" />
                  <div className="h-2.5 w-1/3 rounded bg-[#1a4a38] mb-2" />
                  <div className="h-4 w-3/4 rounded bg-[#1a4a38] mb-2" />
                  <div className="h-4 w-1/4 rounded bg-[#1a4a38]" />
                </div>
              ))
            : visibleProducts.map((product) => {
            const displayImage = productCutouts[product.image] ?? product.image;
            return (
            <div key={product.id} className="group cursor-pointer">
              {/* Image */}
              <Link href={`/products/${product.id}`} className="block relative aspect-[3/4] overflow-hidden rounded-xl bg-kurma-sand mb-3">
                <Image
                  src={displayImage}
                  alt={product.name}
                  fill
                  unoptimized
                  className="object-contain p-4 sm:p-6 group-hover:scale-105 transition-transform duration-500"
                />
                {/* Badge */}
                {product.badge && (
                  <span className="absolute top-3 left-3 bg-[#C5A45B] text-[#092B20] text-[9px] uppercase tracking-[0.15em] font-semibold px-2.5 py-1 rounded-full">
                    {product.badge}
                  </span>
                )}
                {/* Wishlist */}
                <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white cursor-pointer">
                  <Heart className="w-4 h-4 text-stone-500" />
                </button>
              </Link>

              {/* Info */}
              <div className="space-y-1 px-0.5">
                <p className="text-[10px] uppercase tracking-[0.15em] text-[#E8D9AE]/45 font-medium">
                  {product.category}
                </p>
                <Link href={`/products/${product.id}`}>
                  <h3 className="text-sm sm:text-base font-medium text-[#E8D9AE] leading-snug group-hover:text-[#C5A45B] transition-colors line-clamp-2">
                    {product.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm sm:text-base font-semibold text-[#E8D9AE]">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-xs text-[#E8D9AE]/40 line-through">
                        ₹{product.originalPrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={(e) => { e.preventDefault(); handleAddToCart(product); }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      addedId === product.id
                        ? "bg-emerald-600 text-white scale-110"
                        : "bg-[#092B20] text-white hover:bg-[#123D2D]"
                    }`}
                  >
                    {addedId === product.id ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    ) : (
                      <ShoppingCart className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>

        {/* Load More */}
        {visibleCount < filteredProducts.length && (
          <div className="text-center mt-12">
            <p className="text-xs text-[#E8D9AE]/45 uppercase tracking-widest mb-4">
              Showing {visibleProducts.length} of {filteredProducts.length}
            </p>
            <button
              onClick={() => setVisibleCount((c) => c + 8)}
              className="px-10 py-3 border border-[#C5A45B]/50 text-[#E8D9AE] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#C5A45B] hover:text-[#092B20] transition-colors cursor-pointer rounded-full"
            >
              Load More
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
