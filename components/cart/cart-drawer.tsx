"use client";

import { useState } from "react";
import Image from "next/image";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useCurrency } from "@/lib/currency";

export interface CartHamperItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  customizations?: Record<string, any> | null;
}

export interface CartItem {
  id: string;
  skuId?: string;
  name: string;
  price: number;
  priceDisplay?: string;
  image: string;
  quantity: number;
  stock?: number;
  customizations?: Record<string, string>;
  hamperItems?: CartHamperItem[];
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onExploreProducts: () => void;
  onClearCart?: () => void;
  stockWarning?: string | null;
  onClearStockWarning?: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onExploreProducts,
  onClearCart,
  stockWarning,
  onClearStockWarning,
}: CartDrawerProps) {
  const { region, formatAmount } = useCurrency();
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState<number>(0);
  const [isCouponFreeShipping, setIsCouponFreeShipping] = useState<boolean>(false);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "checkout" | "success">("cart");
  const [orderId, setOrderId] = useState("KRM-592814");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Checkout address state
  const [shippingDetails, setShippingDetails] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    paymentMethod: "cod" as "cod" | "online",
  });

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingThreshold = region === "US" ? 50 : 499;
  const isFreeShipping = subtotal >= freeShippingThreshold;

  const discountAmount = appliedCoupon ? couponDiscount : 0;
  const defaultShippingFee = region === "US" ? 5 : 49;
  const shippingFee = items.length === 0 ? 0 : (isFreeShipping || isCouponFreeShipping) ? 0 : defaultShippingFee;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    if (!couponCode.trim()) return;

    const clean = couponCode.trim().toUpperCase();
    setIsValidatingCoupon(true);

    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: clean,
          items,
          subtotal,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setAppliedCoupon(data.code);
        setCouponDiscount(data.discountAmount || 0);
        setIsCouponFreeShipping(Boolean(data.freeShipping));
        setCouponCode("");
        setCouponError("");
      } else {
        setAppliedCoupon(null);
        setCouponDiscount(0);
        setIsCouponFreeShipping(false);
        setCouponError(data.error || "Invalid coupon code.");
      }
    } catch {
      setCouponError("Could not validate coupon. Please check connection.");
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleProceedCheckout = () => {
    onClose();
    try {
      localStorage.removeItem("kurma_buy_now_item");
      if (items && items.length > 0) {
        localStorage.setItem("kurma_cart", JSON.stringify(items));
      }
    } catch { }
    if (typeof window !== "undefined") {
      window.location.href = "/checkout?from=cart";
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingDetails.name || !shippingDetails.phone || !shippingDetails.address) {
      alert("Please enter your name, phone number, and delivery address.");
      return;
    }

    setIsSubmittingOrder(true);
    const generatedOrderNumber = `KURMA-${Math.floor(10000 + Math.random() * 90000)}`;
    setOrderId(generatedOrderNumber);

    try {
      const orderPayload = {
        orderNumber: generatedOrderNumber,
        customerName: shippingDetails.name.trim(),
        customerPhone: shippingDetails.phone.trim(),
        customerEmail: "",
        city: shippingDetails.city?.trim() || "Mumbai, MH",
        totalAmount: grandTotal,
        couponCode: appliedCoupon || null,
        discountAmount,
        paymentMethod: shippingDetails.paymentMethod === "cod" ? "Cash on Delivery" : "UPI / Online Payment",
        paymentStatus: shippingDetails.paymentMethod === "cod" ? "Payment pending" : "Paid",
        fulfillmentStatus: "Processing",
        channel: "Kurma Sanctuary",
        carrier: "BlueDart Express",
        boxTitle: items[0]?.name
          ? `${items[0].name}${items.length > 1 ? ` (+${items.length - 1} more)` : ""}`
          : "Sacred Kurma Collection",
        boxImage: items[0]?.image || "/images/product/image.png",
        shippingAddress: {
          fullName: shippingDetails.name.trim(),
          phone: shippingDetails.phone.trim(),
          street: shippingDetails.address.trim(),
          city: shippingDetails.city?.trim() || "",
          pincode: shippingDetails.pincode?.trim() || "",
          country: "India",
          fullAddress: `${shippingDetails.address.trim()}${shippingDetails.city ? `, ${shippingDetails.city.trim()}` : ""}${shippingDetails.pincode ? ` - ${shippingDetails.pincode.trim()}` : ""}`,
        },
        items: items.map((it) => ({
          productId: it.skuId || it.id,
          sku: it.skuId || it.id,
          name: it.name,
          price: it.price,
          quantity: it.quantity || 1,
          image: it.image,
          customizations: it.customizations || null,
        })),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.order?.orderNumber) {
          setOrderId(data.order.orderNumber);
        }
      }
    } catch (err) {
      console.warn("Could not reach /api/orders, fallback active", err);
    } finally {
      setIsSubmittingOrder(false);
      setCheckoutStep("success");
      if (onClearCart) onClearCart();
    }
  };

  const handleCloseAndReset = () => {
    setCheckoutStep("cart");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] overflow-hidden select-none">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
        onClick={handleCloseAndReset}
      />

      {/* Slide-over Panel */}
      <div className="fixed inset-y-0 right-0 flex w-full sm:w-auto max-w-full sm:pl-10">
        <div className="w-full sm:w-[420px] max-w-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-stone-200 bg-[#fbf6ea]/60">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#c0881b]" />
              <h2 className="text-base sm:text-lg font-serif font-bold text-stone-900">
                {checkoutStep === "cart"
                  ? `Your Cart (${totalCount})`
                  : checkoutStep === "checkout"
                  ? "Express Checkout"
                  : "Order Confirmed!"}
              </h2>
            </div>
            <button
              onClick={handleCloseAndReset}
              className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors cursor-pointer shrink-0"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* STEP 1: CART VIEW */}
          {checkoutStep === "cart" && (
            <>
              {/* Stock Warning Notice */}
              {stockWarning && (
                <div className="mx-4 sm:mx-6 mt-3 p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-2.5 text-xs text-amber-900 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="flex-1 font-medium leading-snug">{stockWarning}</div>
                  {onClearStockWarning && (
                    <button
                      type="button"
                      onClick={onClearStockWarning}
                      className="text-amber-700 hover:text-amber-900 cursor-pointer p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {/* Items List */}
              <div
                className="flex-1 overflow-y-auto px-4 sm:px-6 py-3 divide-y divide-stone-100"
                data-lenis-prevent
              >
                {items.length === 0 ? (
                  <div className="py-12 sm:py-16 text-center space-y-4">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#fbf6ea] text-[#c0881b] rounded-full flex items-center justify-center mx-auto">
                      <ShoppingBag className="w-7 h-7 sm:w-8 sm:h-8 stroke-[1.5]" />
                    </div>
                    <div>
                      <h3 className="text-base font-serif font-bold text-stone-900">
                        Your sacred cart is empty
                      </h3>
                      <p className="text-stone-500 text-xs mt-1 max-w-xs mx-auto">
                        Explore our handcrafted Mysore sandalwood, temple flora, and heirloom brass burners.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        onExploreProducts();
                      }}
                      className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 bg-[#1E1E1C] hover:bg-[#33312D] text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
                    >
                      <span>Explore Incense</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  items.map((item) => (
                    <div key={item.id} className="py-3.5 sm:py-4 flex gap-3 sm:gap-3.5 items-start">
                      {/* Thumbnail */}
                      <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-lg overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-contain p-1"
                          sizes="72px"
                        />
                      </div>

                      {/* Info & Controls */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-1.5">
                          <h4 className="text-xs sm:text-sm font-bold text-stone-900 leading-snug line-clamp-2">
                            {item.name}
                          </h4>
                          <button
                            onClick={() => onRemoveItem(item.id)}
                            className="text-stone-400 hover:text-rose-600 transition-colors cursor-pointer p-1 shrink-0 -mr-1"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-xs font-bold text-[#c0881b] mt-1.5">
                          {formatAmount(item.price)}
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center justify-between mt-2.5">
                          <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden bg-stone-50">
                            <button
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              className="px-2 sm:px-2.5 py-1 text-stone-600 hover:bg-stone-200 transition-colors cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 sm:px-3 py-1 text-xs font-semibold text-stone-800 min-w-5 sm:min-w-6 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              className="px-2 sm:px-2.5 py-1 text-stone-600 hover:bg-stone-200 transition-colors cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-xs sm:text-sm font-semibold text-stone-900 shrink-0">
                            {formatAmount(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer Summary & Checkout */}
              {items.length > 0 && (
                <div className="border-t border-stone-200 p-4 sm:p-6 bg-stone-50/70 space-y-3 sm:space-y-4">
                  {/* Calculations */}
                  <div className="space-y-1.5 text-xs text-stone-600 pt-0.5">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-medium text-stone-900">{formatAmount(subtotal)}</span>
                    </div>

                    {appliedCoupon && (
                      <div className="flex justify-between text-[#7A5A28]">
                        <span>Discount (10%)</span>
                        <span className="font-semibold">-{formatAmount(discountAmount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <span>Sacred Shipping</span>
                      <span>
                        {isFreeShipping ? (
                          <span className="text-[#7A5A28] font-semibold">FREE</span>
                        ) : (
                          formatAmount(defaultShippingFee)
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm font-bold text-stone-900 pt-2 border-t border-stone-200">
                      <span>Total Amount</span>
                      <span className="text-[#c0881b]">{formatAmount(grandTotal)}</span>
                    </div>
                  </div>

                  {/* Checkout CTA */}
                  <button
                    onClick={handleProceedCheckout}
                    className="w-full py-3 px-4 bg-[#1E1E1C] hover:bg-[#33312D] text-white font-semibold text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                  >
                    <span>Proceed to Checkout</span>
                  </button>

                  <div className="flex items-center justify-center gap-3 sm:gap-4 text-[10.5px] text-stone-500 pt-0.5">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#7A5A28] shrink-0" />
                      100% Charcoal-Free
                    </span>
                    <span>•</span>
                    <span>Safe Temple Packaging</span>
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP 2: EXPRESS CHECKOUT FORM */}
          {checkoutStep === "checkout" && (
            <div className="flex-1 flex flex-col justify-between p-4 sm:p-6 overflow-y-auto" data-lenis-prevent>
              <form onSubmit={handlePlaceOrder} className="space-y-3.5 sm:space-y-4">
                <div>
                  <h3 className="text-sm font-serif font-bold text-stone-900 mb-0.5">
                    Shipping &amp; Delivery Information
                  </h3>
                  <p className="text-xs text-stone-500">
                    Enter your delivery address for fast doorstep dispatch.
                  </p>
                </div>

                <div className="space-y-2.5 sm:space-y-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingDetails.name}
                      onChange={(e) => setShippingDetails({ ...shippingDetails, name: e.target.value })}
                      placeholder="e.g. Aditi Sharma"
                      className="w-full text-xs px-3 py-2 sm:py-2.5 border border-stone-200 rounded-lg focus:border-[#c0881b] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Phone Number (For Delivery Updates) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={shippingDetails.phone}
                      onChange={(e) => setShippingDetails({ ...shippingDetails, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full text-xs px-3 py-2 sm:py-2.5 border border-stone-200 rounded-lg focus:border-[#c0881b] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Delivery Address *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={shippingDetails.address}
                      onChange={(e) => setShippingDetails({ ...shippingDetails, address: e.target.value })}
                      placeholder="House/Flat No., Apartment, Street, Landmark"
                      className="w-full text-xs px-3 py-2 border border-stone-200 rounded-lg focus:border-[#c0881b] focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        value={shippingDetails.city}
                        onChange={(e) => setShippingDetails({ ...shippingDetails, city: e.target.value })}
                        placeholder="e.g. Bengaluru"
                        className="w-full text-xs px-3 py-2 border border-stone-200 rounded-lg focus:border-[#c0881b] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Pincode
                      </label>
                      <input
                        type="text"
                        value={shippingDetails.pincode}
                        onChange={(e) => setShippingDetails({ ...shippingDetails, pincode: e.target.value })}
                        placeholder="560001"
                        className="w-full text-xs px-3 py-2 border border-stone-200 rounded-lg focus:border-[#c0881b] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className="pt-1.5">
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                      <label
                        className={`flex items-center gap-2 p-2.5 sm:p-3 border rounded-xl cursor-pointer text-xs transition-all ${
                          shippingDetails.paymentMethod === "cod"
                            ? "border-[#c0881b] bg-[#fbf6ea] font-bold text-stone-900 shadow-2xs"
                            : "border-stone-200 text-stone-600 hover:bg-stone-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={shippingDetails.paymentMethod === "cod"}
                          onChange={() => setShippingDetails({ ...shippingDetails, paymentMethod: "cod" })}
                          className="accent-[#c0881b]"
                        />
                        <span>Cash on Delivery</span>
                      </label>

                      <label
                        className={`flex items-center gap-2 p-2.5 sm:p-3 border rounded-xl cursor-pointer text-xs transition-all ${
                          shippingDetails.paymentMethod === "online"
                            ? "border-[#c0881b] bg-[#fbf6ea] font-bold text-stone-900 shadow-2xs"
                            : "border-stone-200 text-stone-600 hover:bg-stone-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={shippingDetails.paymentMethod === "online"}
                          onChange={() => setShippingDetails({ ...shippingDetails, paymentMethod: "online" })}
                          className="accent-[#c0881b]"
                        />
                        <span>UPI / Card / NetBanking</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 text-xs space-y-1 text-stone-700 mt-3">
                  <div className="flex justify-between font-bold text-stone-900">
                    <span>Payable Total</span>
                    <span className="text-[#c0881b]">{formatAmount(grandTotal)}</span>
                  </div>
                  <div className="text-[11px] text-stone-500">
                    Includes all taxes &amp; sacred fragile-proof gift packaging.
                  </div>
                </div>

                <div className="flex gap-2 sm:gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep("cart")}
                    className="px-3 sm:px-4 py-3 border border-stone-200 text-stone-600 rounded-xl text-xs font-semibold hover:bg-stone-50 transition-colors cursor-pointer shrink-0"
                  >
                    Back to Cart
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingOrder}
                    className="flex-1 py-3 px-3 sm:px-4 bg-[#1E1E1C] hover:bg-[#33312D] disabled:opacity-50 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer text-center"
                  >
                    {isSubmittingOrder ? "Confirming Sacred Order..." : `Place Sacred Order (${formatAmount(grandTotal)})`}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 3: ORDER SUCCESS CONFIRMATION */}
          {checkoutStep === "success" && (
            <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center space-y-4 overflow-y-auto">
              <div className="w-16 h-16 sm:w-18 sm:h-18 bg-[#fbf6ea] text-[#c0881b] rounded-full flex items-center justify-center mx-auto border-2 border-[#eed08e]">
                <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 stroke-[2]" />
              </div>

              <div>
                <span className="text-[11px] font-bold text-[#c0881b] uppercase tracking-widest block mb-1">
                  Order Placed Successfully
                </span>
                <h3 className="text-2xl font-serif font-bold text-stone-900">
                  Thank You, {shippingDetails.name}!
                </h3>
                <p className="text-xs text-stone-500 mt-2 max-w-xs mx-auto leading-relaxed">
                  Your order for {totalCount} sacred item(s) worth {formatAmount(grandTotal)} has been confirmed. We are packing your pure incense with delicate care.
                </p>
              </div>

              <div className="bg-[#fbf6ea] border border-[#eed08e] rounded-xl p-4 w-full text-left text-xs space-y-2 text-stone-800">
                <div className="flex justify-between">
                  <span className="text-stone-500">Order ID:</span>
                  <span className="font-mono font-bold text-stone-900">
                    {orderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Estimated Dispatch:</span>
                  <span className="font-semibold text-stone-900">Within 24 Hours</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Delivery To:</span>
                  <span className="font-medium text-stone-900 truncate max-w-[180px]">
                    {shippingDetails.address}, {shippingDetails.city || "India"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Payment:</span>
                  <span className="font-bold text-[#7A5A28] uppercase">
                    {shippingDetails.paymentMethod === "cod" ? "Cash on Delivery" : "Online Confirmed"}
                  </span>
                </div>
              </div>

              <button
                onClick={handleCloseAndReset}
                className="w-full py-3 bg-[#1E1E1C] hover:bg-[#33312D] text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
