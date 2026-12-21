"use client";

import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useCart } from "@/lib/cart-context";

export default function CancellationPolicyPage() {
  const { cartCount, setIsCartOpen } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-kurma-cream text-[#1C1B18] selection:bg-[#EADBCC] font-sans">
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 md:pt-16 pb-16 sm:pb-28">
        {/* ========================================================================= */}
        {/* 1. HERO HEADER                                                            */}
        {/* ========================================================================= */}
        <div className="text-center pb-6 sm:pb-8">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-normal text-[#092B20] tracking-tight uppercase leading-[1.15]">
            Cancellation Policy
          </h1>
        </div>

        {/* ========================================================================= */}
        {/* 2. DIRECT EDITORIAL CONTENT (NO BOX CONTAINER)                            */}
        {/* ========================================================================= */}
        <div className="mt-4 sm:mt-6 space-y-8 sm:space-y-11 text-sm sm:text-base md:text-[17px] text-[#383229] leading-relaxed font-sans">
          <p className="text-base sm:text-lg md:text-[19px] text-[#1C1B18] font-normal leading-relaxed">
            At Kurma, every sacred incense suite, brassware piece, and bespoke gift box is prepared
            with care. If you need to cancel an order, please review our cancellation guidelines
            below.
          </p>

          {/* Section 1 */}
          <section className="space-y-3 sm:space-y-3.5">
            <h2 className="font-serif text-xl sm:text-2xl md:text-[26px] font-bold text-[#092B20] tracking-tight">
              1. Order Cancellation Window
            </h2>
            <p>
              Orders can be cancelled within 12 hours of placement or before the order has been
              packed and dispatched from our atelier, whichever is earlier. Once a shipping label
              and AWB number have been generated, the order cannot be cancelled.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3 sm:space-y-3.5">
            <h2 className="font-serif text-xl sm:text-2xl md:text-[26px] font-bold text-[#092B20] tracking-tight">
              2. Bespoke &amp; Customised Orders
            </h2>
            <p>
              Customised gift hampers, engraved brass plaques, monogrammed keepsake trunks, and
              personalised corporate gifting orders begin craftsmanship immediately upon
              confirmation and are not eligible for cancellation once production has started.
            </p>
          </section>

          {/* Section 3 */}
          <section className="space-y-3 sm:space-y-3.5">
            <h2 className="font-serif text-xl sm:text-2xl md:text-[26px] font-bold text-[#092B20] tracking-tight">
              3. How to Request a Cancellation
            </h2>
            <p>
              To request an order cancellation, please contact our concierge team as soon as
              possible with your Order ID (e.g., <span className="font-semibold">#KURMA-...</span>)
              via our{" "}
              <Link href="/contact" className="text-[#092B20] underline underline-offset-4 hover:text-[#8C6215]">
                Contact Page
              </Link>{" "}
              or email us at{" "}
              <a
                href="mailto:support@kurma.in"
                className="text-[#092B20] underline underline-offset-4 hover:text-[#8C6215]"
              >
                support@kurma.in
              </a>
              .
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3 sm:space-y-3.5">
            <h2 className="font-serif text-xl sm:text-2xl md:text-[26px] font-bold text-[#092B20] tracking-tight">
              4. Refund Timeline for Cancelled Orders
            </h2>
            <p>
              For eligible prepaid orders cancelled before dispatch, the full refund will be
              initiated to your original payment method within 5–7 business days. Cash on Delivery
              (COD) orders cancelled before dispatch carry no cancellation fee.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3 sm:space-y-3.5">
            <h2 className="font-serif text-xl sm:text-2xl md:text-[26px] font-bold text-[#092B20] tracking-tight">
              5. Cancellations by Kurma
            </h2>
            <p>
              In rare cases of unforeseen inventory unavailability, quality check issues, or
              unserviceable delivery pin codes, Kurma reserves the right to cancel an order. In such
              events, you will be notified promptly and any prepaid amount will be refunded in full.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
