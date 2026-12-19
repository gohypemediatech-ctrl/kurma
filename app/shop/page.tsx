"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { PRODUCTS, ProductSKU } from "@/lib/products";
import { useProducts } from "@/lib/products-context";
import {
  ProductCardItem,
  getCleanTitle,
  getProductBadge,
  getDiscountPercent,
} from "@/components/home/product-showcase";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useCart } from "@/lib/cart-context";
import { AnimatedText } from "@/components/ui/animated-text";

export default function ShopPage() {
  const router = useRouter();
  const { cartCount, setIsCartOpen, quickAddToCart } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);

  const handleQuickAdd = (product: ProductSKU) => {
    quickAddToCart(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1400);
  };

  const handleCustomize = (product: ProductSKU) => {
    router.push(`/products/${product.id}`);
  };

  const { products } = useProducts();

  // Grouped products synchronized with Neon database
  const giftBoxes = useMemo(
    () => products.filter((p) => p.category === "Gift Boxes"),
    [products]
  );
  const fragrances = useMemo(
    () => products.filter((p) => p.category === "Fragrances"),
    [products]
  );
  const accessories = useMemo(
    () => products.filter((p) => p.category === "Sacred Accessories"),
    [products]
  );


  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900 selection:bg-[#eed08e] selection:text-[#1C1B18]">
      {/* Navigation Bar */}
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      {/* 1. DISTINCT LUXURY EDITORIAL SHOP BANNER - Custom Product Suite Collection */}
      <section className="relative w-full h-[34vh] sm:h-[56vh] lg:h-[64vh] min-h-[240px] sm:min-h-[440px] max-h-[640px] bg-[#EDE1D1] border-b border-[#DDD3C2] overflow-hidden flex items-center select-none">
        {/* Full-Bleed End-to-End Background Image */}
        <div className="absolute inset-0 w-full h-full pointer-events-none">
          <Image
            src="/images/shop/shop-hero-banner-redesign.jpg"
            alt="Kurma Sacred Collection: Heirloom Walnut Keepsake Trunk, 5 Elements Incense Suites, Green-Veined Marble Box, Solid Brass Turtle Burner, Medallion and Mysore Sandalwood"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        </div>
      </section>

      {/* Main Content Area */}
      <main className="relative z-10 -mt-6 rounded-t-[28px] flex-1 w-full bg-[#FAF7F2] border-t border-[#EAE3D5] text-[#1C1B18] py-10 sm:py-14 lg:py-16 px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16">
        <div className="w-full max-w-[1360px] mx-auto space-y-10 sm:space-y-12">
          <section className="space-y-7 sm:space-y-9">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[38px] font-serif text-[#092B20] font-medium tracking-tight leading-tight">
                Shop All Products
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8">
              {products.map((product) => (
                <ProductCardItem
                  key={product.id}
                  product={product}
                  activeMode="direct"
                  addedId={addedId}
                  onQuickAdd={handleQuickAdd}
                  onCustomize={handleCustomize}
                  badge={getProductBadge(product.id)}
                  discount={getDiscountPercent(
                    product.price,
                    product.originalPrice
                  )}
                  cleanTitle={getCleanTitle(product)}
                  variant="minimal"
                  theme="light"
                  containerAspect="aspect-[4/5]"
                  objectFit="object-cover object-center"
                  imagePadding="p-0"
                  imageScale="group-hover:scale-[1.03]"
                  cardBg="bg-white border border-[#E8E2D6] rounded-2xl shadow-sm hover:shadow-lg"
                />
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
