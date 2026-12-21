"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type RegionCode = "IN" | "US";

interface CurrencyContextType {
  region: RegionCode;
  currencySymbol: "₹" | "$";
  setRegion: (region: RegionCode) => void;
  getUnitPrice: (
    inrPrice: number,
    productId?: string,
    productName?: string
  ) => number;
  getOriginalPrice: (
    inrOriginalPrice: number | undefined,
    productId?: string,
    productName?: string
  ) => number | undefined;
  formatPrice: (
    inrPrice: number,
    productId?: string,
    productName?: string
  ) => string;
  formatAmount: (amount: number) => string;
}

const US_PRICE_BY_ID: Record<string, number> = {
  "fragrance-earth": 18,
  "fragrance-water": 18,
  "fragrance-fire": 18,
  "fragrance-air": 18,
  "fragrance-space": 18,
  "kurma-brass-turtle": 27,
  "incense-stick-holder": 27,
  "kurma-baggage-tag": 16.2,
  "kurma-brass-bookmark": 12.6,
  "kurma-pashmina-pocket-square": 27,
  "kurma-mdf-box": 144,
  "marble-gift-box": 279,
  "5-elements-suite": 49,
};

function resolveUsPrice(
  inrPrice: number,
  productId?: string,
  productName?: string
): number {
  if (productId && US_PRICE_BY_ID[productId] !== undefined) {
    return US_PRICE_BY_ID[productId];
  }

  const lower = (productName || "").toLowerCase();
  if (lower.includes("marble")) return 279;
  if (lower.includes("mdf")) return 144;
  if (lower.includes("pashmina") || lower.includes("pocket square")) return 27;
  if (lower.includes("baggage")) return 16.2;
  if (lower.includes("bookmark")) return 12.6;
  if (lower.includes("turtle") || lower.includes("holder")) return 27;
  if (
    lower.includes("luxury incense") ||
    lower.includes("single incense") ||
    /\b(earth|water|fire|air|space|sandalwood|oudh)(?:\s+\([^)]*\))?\s+incense\b/.test(lower)
  ) {
    return 18;
  }

  return Math.max(1, Math.round(inrPrice / 36));
}

export function formatRegionAmount(amount: number, region: RegionCode): string {
  if (region === "US") {
    const formatted = Number.isInteger(amount)
      ? amount.toLocaleString("en-US")
      : amount.toFixed(2);
    return `$${formatted}`;
  }
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(
  undefined
);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [region, setRegionState] = useState<RegionCode>("IN");

  useEffect(() => {
    let cancelled = false;

    async function detectRegion() {
      // Allow explicit query override for testing (?region=US or ?region=IN)
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const qp = params.get("region")?.toUpperCase();
        if (qp === "US" || qp === "IN") {
          if (!cancelled) setRegionState(qp);
          return;
        }
      }

      try {
        const res = await fetch("/api/geo", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data?.country === "IN" || data?.country === "US") {
            if (!cancelled) setRegionState(data.country);
            return;
          }
        }
      } catch {
        // Fallback to timezone below
      }

      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        const isIndia =
          tz === "Asia/Kolkata" || tz === "Asia/Calcutta" || tz.includes("Kolkata");
        if (!cancelled) setRegionState(isIndia ? "IN" : "US");
      } catch {
        if (!cancelled) setRegionState("IN");
      }
    }

    detectRegion();
    return () => {
      cancelled = true;
    };
  }, []);

  const setRegion = (next: RegionCode) => {
    setRegionState(next);
  };

  const getUnitPrice = (
    inrPrice: number,
    productId?: string,
    productName?: string
  ) => {
    if (region === "IN") return inrPrice;
    return resolveUsPrice(inrPrice, productId, productName);
  };

  const getOriginalPrice = (
    inrOriginalPrice: number | undefined,
    productId?: string,
    productName?: string
  ) => {
    if (!inrOriginalPrice) return undefined;
    if (region === "IN") return inrOriginalPrice;
    const baseUs = resolveUsPrice(inrOriginalPrice, productId, productName);
    return Math.round(baseUs * 1.2);
  };

  const formatPrice = (
    inrPrice: number,
    productId?: string,
    productName?: string
  ) => {
    const val = getUnitPrice(inrPrice, productId, productName);
    return formatRegionAmount(val, region);
  };

  const formatAmount = (amount: number) => {
    return formatRegionAmount(amount, region);
  };

  return (
    <CurrencyContext.Provider
      value={{
        region,
        currencySymbol: region === "US" ? "$" : "₹",
        setRegion,
        getUnitPrice,
        getOriginalPrice,
        formatPrice,
        formatAmount,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return ctx;
}
