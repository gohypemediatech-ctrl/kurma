"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useCart } from "@/lib/cart-context";
import { loadRazorpay, type RazorpayPayment } from "@/lib/razorpay-client";
import {
  ShieldCheck,
  CheckCircle2,
  Truck,
  Tag,
  CreditCard,
  Banknote,
  QrCode,
  Clock,
  Heart,
  Calendar,
  Phone,
  Mail,
  User,
  MapPin,
  Check,
} from "lucide-react";

interface SavedHamper {
  box: {
    id: string;
    title: string;
    size: string;
    capacity: number;
    price: number;
    image: string;
    description?: string;
  };
  goodies: Array<{
    id: string;
    name: string;
    category?: string;
    price: number;
    image: string;
    description?: string;
    quantity: number;
  }>;
  personalization: {
    recipientName?: string;
    senderName?: string;
    giftNote?: string;
    brassPlaqueText?: string;
  };
  grandTotal: number;
  boxPrice: number;
  goodiesPriceTotal: number;
}

function CheckoutGiftContent() {
  const router = useRouter();
  const { cartCount, setIsCartOpen } = useCart();

  const [hamper, setHamper] = useState<SavedHamper | null>(null);
  const [loading, setLoading] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [availableDiscounts, setAvailableDiscounts] = useState<Array<{
    id: string;
    title: string;
    subtitle: string;
    type: string;
    discountValue: string;
    minSpend: number | null;
    expiryDate: string | null;
  }>>([]);

  useEffect(() => {
    fetch("/api/discounts", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.discounts)) setAvailableDiscounts(d.discounts);
      })
      .catch(() => {});
  }, []);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState("KRM-GIFT-782914");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "cod" | "card">("upi");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");

  // Shipping details state
  const [shippingDetails, setShippingDetails] = useState({
    recipientName: "",
    recipientPhone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    deliveryDate: "immediate",
    senderName: "",
    senderEmail: "",
    senderPhone: "",
    giftInstructions: "Please do not include pricing invoice in gift box",
  });

  // Load hamper from localStorage or fallback
  useEffect(() => {
    try {
      const stored = localStorage.getItem("kurma_custom_hamper");
      if (stored) {
        const parsed = JSON.parse(stored) as SavedHamper;
        if (parsed?.box) {
          setHamper(parsed);
          if (parsed.personalization?.recipientName) {
            setShippingDetails((prev) => ({
              ...prev,
              recipientName: parsed.personalization.recipientName || "",
              senderName: parsed.personalization.senderName || "",
            }));
          }
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.error(err);
    }

    setHamper(null);
    setLoading(false);
  }, []);

  const subtotal = useMemo(() => {
    if (!hamper) return 0;
    const goodiesSum = (hamper.goodies || []).reduce(
      (sum, g) => sum + (Number(g.price) || 0) * (Number(g.quantity) || 1),
      0
    );
    return (Number(hamper.box.price) || 0) + goodiesSum;
  }, [hamper]);

  const isFreeShipping = true;
  const shippingFee = 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const applyCouponCode = async (rawCode: string) => {
    setCouponError("");
    if (!rawCode.trim() || !hamper || isApplyingCoupon) return;

    const clean = rawCode.trim().toUpperCase();
    setCouponCode(clean);
    setIsApplyingCoupon(true);
    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: clean,
          subtotal,
          items: [
            {
              productId: hamper.box.id,
              skuId: hamper.box.id,
              name: hamper.box.title,
              price: hamper.box.price,
              quantity: 1,
            },
            ...(hamper.goodies || []).map((g) => ({
              productId: g.id,
              skuId: g.id,
              name: g.name,
              price: g.price,
              quantity: g.quantity || 1,
            })),
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setCouponError(data.error || "Invalid coupon code.");
        return;
      }
      setAppliedCoupon(data.code || clean);
      setDiscountAmount(Number(data.discountAmount) || 0);
      setCouponCode("");
    } catch {
      setCouponError("Could not validate coupon. Please try again.");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    await applyCouponCode(couponCode);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setOrderError("");

    if (!hamper) {
      setOrderError("Your custom hamper is empty. Please build your box first.");
      return;
    }
    if (
      !shippingDetails.recipientName.trim() ||
      !shippingDetails.recipientPhone.trim() ||
      !shippingDetails.address.trim() ||
      !shippingDetails.city.trim() ||
      !shippingDetails.state.trim() ||
      !shippingDetails.pincode.trim()
    ) {
      setOrderError("Please fill in recipient name, phone, street address, city, state, and PIN code.");
      return;
    }

    const resolvedPaymentMethod =
      paymentMethod === "cod" ? "Cash on Delivery" : "Debit / Credit / UPI";
    const fullAddress = `${shippingDetails.address.trim()}, ${shippingDetails.city.trim()}, ${shippingDetails.state.trim()} - ${shippingDetails.pincode.trim()}`;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: shippingDetails.recipientName.trim(),
          customerPhone: shippingDetails.recipientPhone.trim(),
          customerEmail: shippingDetails.senderEmail.trim() || null,
          city: `${shippingDetails.city.trim()}, ${shippingDetails.state.trim()}`,
          boxTitle: `Custom Hamper: ${hamper.box.title}`,
          boxImage: hamper.box.image,
          paymentMethod: resolvedPaymentMethod,
          couponCode: appliedCoupon || null,
          totalAmount: finalTotal,
          channel: "Custom Hamper Builder",
          personalization: {
            recipientName: shippingDetails.recipientName.trim() || hamper.personalization?.recipientName || "",
            senderName: shippingDetails.senderName.trim() || hamper.personalization?.senderName || "",
            giftNote: hamper.personalization?.giftNote || "",
            greetingCard: Boolean(hamper.personalization?.giftNote),
          },
          shippingAddress: {
            fullName: shippingDetails.recipientName.trim(),
            phone: shippingDetails.recipientPhone.trim(),
            street: shippingDetails.address.trim(),
            city: shippingDetails.city.trim(),
            state: shippingDetails.state.trim(),
            pincode: shippingDetails.pincode.trim(),
            country: "India",
            fullAddress,
          },
          notes: hamper.personalization?.giftNote || shippingDetails.giftInstructions || "Custom gift hamper order",
          items: [
            {
              productId: hamper.box.id,
              sku: hamper.box.id,
              name: hamper.box.title,
              price: hamper.box.price,
              quantity: 1,
              image: hamper.box.image,
              customizations: {
                Type: "Gift Box",
                Recipient: shippingDetails.recipientName.trim() || hamper.personalization?.recipientName || "",
                Sender: shippingDetails.senderName.trim() || hamper.personalization?.senderName || "",
                Note: hamper.personalization?.giftNote || "",
              },
            },
            ...(hamper.goodies || []).map((g) => ({
              productId: g.id,
              sku: g.id,
              name: g.name,
              price: g.price,
              quantity: g.quantity || 1,
              image: g.image,
              customizations: {
                Type: g.category === "Fragrances" ? "Fragrance" : "Keepsake",
              },
            })),
          ],
        }),
      });

      let data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not place order. Please try again.");
      }

      if (paymentMethod !== "cod") {
        await loadRazorpay();
        const gatewayResponse = await fetch("/api/razorpay/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: data.order.id }),
        });
        const gateway = await gatewayResponse.json();
        if (!gatewayResponse.ok) {
          throw new Error(gateway.error || "Could not start online payment.");
        }
        data = await new Promise<{ success: boolean; order: { orderNumber: string; totalAmount: number } }>((resolve, reject) => {
          const checkout = new window.Razorpay({
            key: gateway.keyId,
            order_id: gateway.order.id,
            amount: gateway.order.amount,
            currency: "INR",
            name: "Kurma Luxury",
            prefill: {
              name: shippingDetails.senderName || shippingDetails.recipientName,
              email: shippingDetails.senderEmail || "",
              contact: shippingDetails.senderPhone || shippingDetails.recipientPhone,
            },
            theme: { color: "#28513B" },
            modal: {
              ondismiss: () => reject(new Error("Payment cancelled. Your custom hamper has been kept.")),
            },
            handler: async (payment: RazorpayPayment) => {
              try {
                const verifyRes = await fetch("/api/razorpay/verify", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(payment),
                });
                const verified = await verifyRes.json();
                if (!verifyRes.ok) {
                  throw new Error(verified.error || "Payment verification failed. Please contact support before paying again.");
                }
                resolve(verified);
              } catch (err) {
                reject(err);
              }
            },
          });
          checkout.open();
        });
      }

      setOrderId(data.order.orderNumber);
      setOrderPlaced(true);

      try {
        localStorage.removeItem("kurma_custom_hamper");
      } catch {
        // ignore
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : "Could not complete order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-kurma-cream flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-[#1E1E1C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!orderPlaced && !hamper) {
    return (
      <div className="min-h-screen flex flex-col bg-kurma-cream text-stone-900">
        <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />
        <main className="flex-1 max-w-xl w-full mx-auto px-4 py-20 text-center space-y-5">
          <h1 className="font-serif text-3xl text-[#1C1B18]">No Custom Hamper Selected</h1>
          <p className="text-sm text-stone-600">
            Build your personalized gift box with five fragrances and keepsakes before checking out.
          </p>
          <Link
            href="/elements"
            className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#1E1E1C] hover:bg-[#33312D] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md"
          >
            Customize Your Box
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  // SUCCESS SCREEN
  if (orderPlaced) {
    return (
      <div className="min-h-screen flex flex-col bg-kurma-cream text-stone-900">
        <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />
        <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xl p-6 sm:p-10 text-center space-y-6 animate-in fade-in duration-300">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-9 h-9 sm:w-11 sm:h-11" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-[#8b5f10] uppercase tracking-[0.25em]">
                GIFT HAMPER CONFIRMED
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1B18] font-normal">
                Sacred Blessings Dispatched
              </h1>
              <p className="text-sm text-stone-600 max-w-md mx-auto">
                Your bespoke gift hamper is safely confirmed and scheduled for hand-wrapping with luxury seal &amp; gold zari ribbon.
              </p>
            </div>

            <div className="inline-block bg-[#FAF8F5] rounded-2xl border border-[#eed08e]/50 px-6 py-3 font-mono text-sm text-stone-800">
              Order ID: <strong className="text-[#1C1B18]">{orderId}</strong>
            </div>

            {/* Hamper details recap */}
            <div className="bg-[#FAF5E9] rounded-2xl p-5 text-left space-y-3 border border-stone-200/80">
              <div className="flex items-center justify-between text-xs text-stone-600 border-b border-stone-200/60 pb-2">
                <span>Gift Box:</span>
                <strong className="text-stone-900 font-serif">{hamper?.box.title}</strong>
              </div>
              {hamper && hamper.goodies.length > 0 && (
                <div className="border-b border-stone-200/60 pb-2 space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block">
                    Included Items ({hamper.goodies.reduce((sum, g) => sum + (g.quantity || 1), 0)})
                  </span>
                  {hamper.goodies.map((g) => (
                    <div key={g.id} className="flex items-center justify-between text-xs text-stone-700">
                      <span>{g.name} × {g.quantity || 1}</span>
                      <span className="font-medium">₹{(g.price * (g.quantity || 1)).toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between text-xs text-stone-600 border-b border-stone-200/60 pb-2">
                <span>Recipient:</span>
                <strong className="text-stone-900">{shippingDetails.recipientName || hamper?.personalization.recipientName || "Valued Recipient"}</strong>
              </div>
              <div className="flex items-center justify-between text-xs text-stone-600 border-b border-stone-200/60 pb-2">
                <span>Delivery Address:</span>
                <span className="text-stone-900 text-right truncate max-w-xs">{shippingDetails.address || "Doorstep Delivery"}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-stone-600 pt-1">
                <span>Total Amount Paid:</span>
                <strong className="text-base font-serif text-[#1C1B18]">₹{finalTotal.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/elements"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#1E1E1C] hover:bg-[#33312D] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md"
              >
                Create Another Gift
              </Link>
              <Link
                href="/"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs font-semibold uppercase tracking-wider transition-all"
              >
                Return to Sanctuary
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-kurma-cream text-stone-900 selection:bg-[#eed08e] selection:text-[#1C1B18]">
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Page Title */}
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#1C1B18] font-normal tracking-tight">
            Complete Your Gift Hamper
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 font-sans">
            Personalized hand-wrapping, handwritten note, and doorstep delivery included.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: CHECKOUT FORMS (8 Cols) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            <form onSubmit={handlePlaceOrder} id="checkout-gift-form" className="space-y-6">
              {/* CARD 1: RECIPIENT & DELIVERY DETAILS */}
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-stone-200/90 p-4 sm:p-7 shadow-xs space-y-5">
                <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
                  <div className="w-8 h-8 rounded-full bg-[#1E1E1C] text-white flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <div>
                    <h2 className="font-serif text-base sm:text-lg font-semibold text-stone-900 leading-tight">
                      Recipient &amp; Delivery Address
                    </h2>
                  </div>
                </div>

                <div className="space-y-4 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Recipient Full Name *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="text"
                          required
                          value={shippingDetails.recipientName}
                          onChange={(e) => setShippingDetails({ ...shippingDetails, recipientName: e.target.value })}
                          placeholder="e.g. Radhika Sharma"
                          className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F5] border border-stone-200 rounded-xl text-xs sm:text-sm focus:border-[#8b5f10] focus:outline-hidden font-sans"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Recipient Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          type="tel"
                          required
                          value={shippingDetails.recipientPhone}
                          onChange={(e) => setShippingDetails({ ...shippingDetails, recipientPhone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F5] border border-stone-200 rounded-xl text-xs sm:text-sm focus:border-[#8b5f10] focus:outline-hidden font-sans"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Delivery Street Address *
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-3 pointer-events-none" />
                      <textarea
                        required
                        rows={2}
                        value={shippingDetails.address}
                        onChange={(e) => setShippingDetails({ ...shippingDetails, address: e.target.value })}
                        placeholder="Flat/House No., Building, Street, Landmark"
                        className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F5] border border-stone-200 rounded-xl text-xs sm:text-sm focus:border-[#8b5f10] focus:outline-hidden font-sans resize-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingDetails.city}
                        onChange={(e) => setShippingDetails({ ...shippingDetails, city: e.target.value })}
                        placeholder="e.g. Bengaluru"
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-stone-200 rounded-xl text-xs sm:text-sm focus:border-[#8b5f10] focus:outline-hidden font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingDetails.state}
                        onChange={(e) => setShippingDetails({ ...shippingDetails, state: e.target.value })}
                        placeholder="e.g. Karnataka"
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-stone-200 rounded-xl text-xs sm:text-sm focus:border-[#8b5f10] focus:outline-hidden font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        PIN Code *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingDetails.pincode}
                        onChange={(e) => setShippingDetails({ ...shippingDetails, pincode: e.target.value })}
                        placeholder="560001"
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-stone-200 rounded-xl text-xs sm:text-sm focus:border-[#8b5f10] focus:outline-hidden font-sans"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 2: SENDER DETAILS */}
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-stone-200/90 p-4 sm:p-7 shadow-xs space-y-5">
                <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
                  <div className="w-8 h-8 rounded-full bg-[#1E1E1C] text-white flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <div>
                    <h2 className="font-serif text-base sm:text-lg font-semibold text-stone-900 leading-tight">
                      Sender Contact Information
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Sender Name
                    </label>
                    <input
                      type="text"
                      value={shippingDetails.senderName}
                      onChange={(e) => setShippingDetails({ ...shippingDetails, senderName: e.target.value })}
                      placeholder="Your Name"
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-stone-200 rounded-xl text-xs sm:text-sm focus:border-[#8b5f10] focus:outline-hidden font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Sender Email *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3 pointer-events-none" />
                      <input
                        type="email"
                        required
                        value={shippingDetails.senderEmail}
                        onChange={(e) => setShippingDetails({ ...shippingDetails, senderEmail: e.target.value })}
                        placeholder="you@email.com"
                        className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF8F5] border border-stone-200 rounded-xl text-xs sm:text-sm focus:border-[#8b5f10] focus:outline-hidden font-sans"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Sender Phone Number
                    </label>
                    <input
                      type="tel"
                      value={shippingDetails.senderPhone}
                      onChange={(e) => setShippingDetails({ ...shippingDetails, senderPhone: e.target.value })}
                      placeholder="+91..."
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-stone-200 rounded-xl text-xs sm:text-sm focus:border-[#8b5f10] focus:outline-hidden font-sans"
                    />
                  </div>
                </div>
              </div>

              {/* CARD 3: HANDWRITTEN NOTE */}
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-stone-200/90 p-4 sm:p-7 shadow-xs space-y-5">
                <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
                  <div className="w-8 h-8 rounded-full bg-[#1E1E1C] text-white flex items-center justify-center font-bold text-xs">
                    3
                  </div>
                  <div className="flex-1">
                    <h2 className="font-serif text-base sm:text-lg font-semibold text-stone-900 leading-tight">
                      Handwritten Note
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Free</span>
                </div>

                <div className="space-y-4 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Personal Message
                    </label>
                    <textarea
                      rows={3}
                      value={hamper?.personalization.giftNote || ""}
                      onChange={(e) => {
                        if (hamper) {
                          setHamper({
                            ...hamper,
                            personalization: { ...hamper.personalization, giftNote: e.target.value },
                          });
                        }
                      }}
                      placeholder="Write a few warm words for the recipient..."
                      className="w-full px-4 py-3 bg-[#FAF8F5] border border-stone-200 rounded-xl text-sm focus:border-[#8b5f10] focus:outline-hidden font-sans resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* CARD 4: PAYMENT METHOD SELECTION */}
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-stone-200/90 p-4 sm:p-7 shadow-xs space-y-5">
                <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
                  <div className="w-8 h-8 rounded-full bg-[#1E1E1C] text-white flex items-center justify-center font-bold text-xs">
                    4
                  </div>
                  <div>
                    <h2 className="font-serif text-base sm:text-lg font-semibold text-stone-900 leading-tight">
                      Sacred Payment Method
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  {/* UPI */}
                  <div
                    onClick={() => setPaymentMethod("upi")}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                      paymentMethod === "upi"
                        ? "border-[#1E1E1C] bg-[#FAF5E9]/60 shadow-xs"
                        : "border-stone-200 hover:border-stone-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <QrCode className="w-5 h-5 text-[#8b5f10]" />
                      {paymentMethod === "upi" && (
                        <div className="w-4 h-4 rounded-full bg-[#1E1E1C] text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="mt-3">
                      <h4 className="text-xs font-bold text-stone-900">Instant UPI</h4>
                      <p className="text-[10px] text-stone-500 mt-0.5">GPay, PhonePe, Paytm</p>
                    </div>
                  </div>

                  {/* Cards */}
                  <div
                    onClick={() => setPaymentMethod("card")}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                      paymentMethod === "card"
                        ? "border-[#1E1E1C] bg-[#FAF5E9]/60 shadow-xs"
                        : "border-stone-200 hover:border-stone-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <CreditCard className="w-5 h-5 text-[#8b5f10]" />
                      {paymentMethod === "card" && (
                        <div className="w-4 h-4 rounded-full bg-[#1E1E1C] text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="mt-3">
                      <h4 className="text-xs font-bold text-stone-900">Cards / Netbanking</h4>
                      <p className="text-[10px] text-stone-500 mt-0.5">Visa, Mastercard, RuPay</p>
                    </div>
                  </div>

                  {/* COD */}
                  <div
                    onClick={() => setPaymentMethod("cod")}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                      paymentMethod === "cod"
                        ? "border-[#1E1E1C] bg-[#FAF5E9]/60 shadow-xs"
                        : "border-stone-200 hover:border-stone-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Banknote className="w-5 h-5 text-[#8b5f10]" />
                      {paymentMethod === "cod" && (
                        <div className="w-4 h-4 rounded-full bg-[#1E1E1C] text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="mt-3">
                      <h4 className="text-xs font-bold text-stone-900">Cash on Delivery</h4>
                      <p className="text-[10px] text-stone-500 mt-0.5">Pay upon safe receipt</p>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* RIGHT COLUMN: ORDER SUMMARY (Sticky Sidebar) */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="lg:sticky lg:top-24 space-y-4">
              <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-sm">
                <h3 className="font-serif text-lg font-semibold text-[#1C1B18] pb-4 border-b border-stone-100">
                  Your Order
                </h3>

                {/* Box */}
                {hamper && (
                  <div className="flex items-center gap-4 py-4 border-b border-stone-100">
                    <div className="relative w-20 h-20 rounded-xl bg-[#f5f3ee] overflow-hidden shrink-0">
                      <Image
                        src={hamper.box.image}
                        alt={hamper.box.title}
                        fill
                        unoptimized
                        className="object-contain p-2"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-serif text-sm font-semibold text-stone-900">
                        {hamper.box.title}
                      </h4>
                      <p className="text-xs text-stone-500 mt-0.5">Size: {hamper.box.size}</p>
                      <p className="text-sm font-semibold text-[#1C1B18] mt-1">
                        ₹{hamper.box.price.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                )}

                {/* Items */}
                {hamper && hamper.goodies.length > 0 && (
                  <div className="py-4 border-b border-stone-100">
                    <span className="text-[10px] uppercase tracking-widest text-stone-400 font-medium block mb-3">
                      Items ({hamper.goodies.reduce((s, g) => s + g.quantity, 0)})
                    </span>
                    <div className="space-y-3">
                      {hamper.goodies.map((goody) => (
                        <div key={goody.id} className="flex items-center gap-3">
                          <div className="relative w-14 h-14 rounded-lg bg-[#f5f3ee] overflow-hidden shrink-0">
                            <Image src={goody.image} alt={goody.name} fill unoptimized className="object-contain p-1.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h5 className="text-sm font-medium text-stone-900 truncate">{goody.name}</h5>
                            <span className="text-xs text-stone-500">Qty: {goody.quantity}</span>
                          </div>
                          <span className="text-sm font-semibold text-stone-900 shrink-0">
                            ₹{(goody.price * goody.quantity).toLocaleString("en-IN")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gift Note */}
                {hamper?.personalization.giftNote && (
                  <div className="py-4 border-b border-stone-100">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-stone-400 font-medium mb-2">
                      <span>Gift Note</span>
                      <span className="text-emerald-600 font-semibold">FREE</span>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed line-clamp-3 italic">
                      &ldquo;{hamper.personalization.giftNote}&rdquo;
                    </p>
                    {hamper.personalization.recipientName && (
                      <p className="text-[10px] text-stone-400 mt-1">
                        To: {hamper.personalization.recipientName}
                        {hamper.personalization.senderName && ` · From: ${hamper.personalization.senderName}`}
                      </p>
                    )}
                  </div>
                )}

                {/* Coupon */}
                <form onSubmit={handleApplyCoupon} className="py-4 border-b border-stone-100 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Coupon code"
                      className="flex-1 text-sm px-4 py-2.5 border border-stone-200 rounded-lg bg-white uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal focus:border-stone-400 focus:outline-hidden"
                    />
                    <button
                      type="submit"
                      disabled={isApplyingCoupon}
                      className="px-5 py-2.5 bg-[#1C1B18] hover:bg-[#333] text-white text-sm font-medium rounded-lg cursor-pointer transition-colors disabled:opacity-60"
                    >
                      {isApplyingCoupon ? "..." : "Apply"}
                    </button>
                  </div>
                  {appliedCoupon && (
                    <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">
                      <span>
                        <strong>{appliedCoupon}</strong> applied
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setDiscountAmount(0);
                        }}
                        className="text-stone-400 hover:text-stone-700 cursor-pointer text-xs ml-2"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                  {couponError && <p className="text-xs text-rose-600">{couponError}</p>}

                  {availableDiscounts.length > 0 && (
                    <div className="pt-3 border-t border-stone-100 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                        <Tag className="w-3 h-3 text-[#8b5f10]" />
                        Available Offers ({availableDiscounts.length})
                      </p>
                      <div className="space-y-2">
                        {availableDiscounts.map((offer) => {
                          const isApplied = appliedCoupon?.toUpperCase() === offer.title.toUpperCase();
                          const minNeeded = offer.minSpend ? Math.max(0, offer.minSpend - subtotal) : 0;
                          const isLocked = minNeeded > 0;
                          return (
                            <div
                              key={offer.id}
                              className={`rounded-xl border p-3 flex items-start justify-between gap-2.5 ${
                                isApplied
                                  ? "border-emerald-300 bg-emerald-50/70"
                                  : "border-dashed border-stone-300 bg-stone-50/60"
                              }`}
                            >
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono text-xs font-bold text-[#1C1B18]">
                                    {offer.title}
                                  </span>
                                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#eed08e]/40 text-[#1C1B18]">
                                    {offer.discountValue || offer.type}
                                  </span>
                                </div>
                                <p className="text-[11px] text-stone-600 leading-snug">{offer.subtitle}</p>
                                {isLocked && (
                                  <p className="text-[10px] font-medium text-amber-700">
                                    Add ₹{minNeeded.toLocaleString("en-IN")} more to unlock
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                disabled={isApplyingCoupon || isApplied || isLocked}
                                onClick={() => applyCouponCode(offer.title)}
                                className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer disabled:cursor-not-allowed ${
                                  isApplied
                                    ? "bg-emerald-700 text-white"
                                    : isLocked
                                    ? "bg-stone-200 text-stone-500"
                                    : "bg-[#1C1B18] hover:bg-[#333] text-white"
                                }`}
                              >
                                {isApplied ? "Applied" : "Apply"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </form>

                {/* Totals */}
                <div className="pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Shipping</span>
                    <span className={isFreeShipping ? "text-emerald-600 font-medium" : ""}>
                      {isFreeShipping ? "FREE" : `₹${shippingFee}`}
                    </span>
                  </div>
                  {appliedCoupon && discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Discount</span>
                      <span>−₹{discountAmount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-3 border-t border-stone-200 text-lg font-semibold text-[#1C1B18]">
                    <span>Total</span>
                    <span>₹{finalTotal.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {orderError && (
                  <p className="mt-4 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                    {orderError}
                  </p>
                )}

                {/* Place Order */}
                <button
                  type="submit"
                  form="checkout-gift-form"
                  disabled={isSubmitting}
                  className="w-full mt-5 py-4 bg-[#1C1B18] hover:bg-[#333] text-white text-sm font-semibold uppercase tracking-wider rounded-lg shadow-md transition-colors cursor-pointer active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "PROCESSING..." : "PLACE ORDER"}
                </button>

                <p className="text-center text-[10px] text-stone-400 mt-3 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  100% Quality Assured · Free Doorstep Delivery
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function CheckoutGiftPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-kurma-cream flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#1E1E1C] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CheckoutGiftContent />
    </Suspense>
  );
}
