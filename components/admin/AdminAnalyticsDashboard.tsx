"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import {
  TrendingUp,
  UsersRound,
  Flame,
  Boxes,
  Download,
  Search,
  BarChart3,
  Activity,
} from "lucide-react";
import { ProductSKU } from "@/lib/products";
import { AdminOrder, AdminCustomer, AdminCategory } from "@/app/admin/page";
import { AdminCustomBox } from "@/app/admin/customise/edit/page";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type AnalyticsTimeframe = "7d" | "30d" | "90d" | "ytd" | "all";
export type AnalyticsSubTab = "overview" | "sales" | "products" | "customers" | "inventory";
export type ChartMetric = "revenue" | "orders" | "aov";

export interface AnalyticsProps {
  orders: AdminOrder[];
  productsList: ProductSKU[];
  inventoryStock: Record<string, number>;
  customBoxes: AdminCustomBox[];
  categories: AdminCategory[];
  customers: AdminCustomer[];
  triggerNotification: (msg: string) => void;
  onNavigateToTab?: (tab: string, subView?: string) => void;
}

const TIMEFRAME_LABELS: Record<AnalyticsTimeframe, string> = {
  "7d": "Last 7 Days",
  "30d": "Last 30 Days",
  "90d": "Last 90 Days",
  ytd: "Year to Date",
  all: "All Time",
};

function formatINR(val: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(val || 0);
}

function isCodOrder(paymentMethod?: string | null): boolean {
  const method = (paymentMethod || "").trim().toLowerCase();
  return method === "cod" || method.includes("cash on delivery");
}

function parseOrderDate(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  const dmyMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }
  const parsed = new Date(trimmed);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function formatDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

export default function AdminAnalyticsDashboard({
  orders,
  productsList,
  inventoryStock,
  customers,
  triggerNotification,
}: AnalyticsProps) {
  const [timeframe, setTimeframe] = useState<AnalyticsTimeframe>("30d");
  const [activeTab, setActiveTab] = useState<AnalyticsSubTab>("overview");
  const [chartMetric, setChartMetric] = useState<ChartMetric>("revenue");
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>("All");
  const [productSearch, setProductSearch] = useState<string>("");
  const [productSortBy, setProductSortBy] = useState<"revenue" | "units">("revenue");

  // Only real, non-draft, non-abandoned Paid or COD orders (matching the Orders dashboard)
  const validOrders = useMemo(() => {
    return orders.filter(
      (o) => !o.isDraft && !o.isAbandoned && (o.paymentStatus === "Paid" || isCodOrder(o.paymentMethod))
    );
  }, [orders]);

  // Filter by selected timeframe
  const timeframeOrders = useMemo(() => {
    if (timeframe === "all") return validOrders;
    const now = new Date();
    let cutoff: Date;
    if (timeframe === "7d") {
      cutoff = new Date(now);
      cutoff.setDate(now.getDate() - 7);
    } else if (timeframe === "30d") {
      cutoff = new Date(now);
      cutoff.setDate(now.getDate() - 30);
    } else if (timeframe === "90d") {
      cutoff = new Date(now);
      cutoff.setDate(now.getDate() - 90);
    } else {
      cutoff = new Date(now.getFullYear(), 0, 1);
    }
    cutoff.setHours(0, 0, 0, 0);

    return validOrders.filter((o) => {
      const parsed = parseOrderDate(o.date);
      return parsed ? parsed >= cutoff : false;
    });
  }, [validOrders, timeframe]);

  // Core KPI metrics (100% live)
  const metrics = useMemo(() => {
    const paidOrders = timeframeOrders.filter((o) => o.paymentStatus === "Paid");
    const totalSales = paidOrders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const totalOrders = timeframeOrders.length;
    const orderVolumeValue = timeframeOrders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const aov = totalOrders > 0 ? Math.round(orderVolumeValue / totalOrders) : 0;
    const codCount = timeframeOrders.filter((o) => isCodOrder(o.paymentMethod)).length;
    const paidCount = paidOrders.length;
    return {
      totalSales,
      totalOrders,
      orderVolumeValue,
      aov,
      codCount,
      paidCount,
      totalCustomers: customers.length,
    };
  }, [timeframeOrders, customers.length]);

  // Time series points grouped by actual order date
  const chartData = useMemo(() => {
    const grouped = new Map<string, { dateObj: Date; revenue: number; orders: number }>();
    for (const ord of timeframeOrders) {
      const parsed = parseOrderDate(ord.date);
      if (!parsed) continue;
      const key = formatDayKey(parsed);
      const prev = grouped.get(key) || { dateObj: parsed, revenue: 0, orders: 0 };
      prev.orders += 1;
      if (ord.paymentStatus === "Paid") {
        prev.revenue += Number(ord.totalAmount) || 0;
      }
      grouped.set(key, prev);
    }

    return Array.from(grouped.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, val]) => ({
        date: formatShortDate(val.dateObj),
        fullDate: val.dateObj.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        revenue: val.revenue,
        orders: val.orders,
        aov: val.orders > 0 ? Math.round(val.revenue / val.orders) : 0,
      }));
  }, [timeframeOrders]);

  const activePoint =
    hoveredPointIndex !== null && chartData[hoveredPointIndex]
      ? chartData[hoveredPointIndex]
      : chartData[chartData.length - 1] || null;

  // Map product id -> product info for category & stock lookups
  const productMap = useMemo(() => {
    const map = new Map<string, ProductSKU>();
    for (const p of productsList) {
      map.set(p.id, p);
    }
    return map;
  }, [productsList]);

  // Category sales computed from real order items
  const categorySales = useMemo(() => {
    const map = new Map<string, { name: string; revenue: number; units: number }>();
    for (const ord of timeframeOrders) {
      for (const item of ord.items || []) {
        const prod = productMap.get(item.sku);
        const category = prod?.category || "Other";
        const current = map.get(category) || { name: category, revenue: 0, units: 0 };
        current.revenue += (Number(item.price) || 0) * (Number(item.quantity) || 1);
        current.units += Number(item.quantity) || 1;
        map.set(category, current);
      }
    }
    const list = Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
    const total = list.reduce((sum, c) => sum + c.revenue, 0);
    return { list, total };
  }, [timeframeOrders, productMap]);

  // Payment method distribution (real)
  const paymentBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const ord of timeframeOrders) {
      const label = ord.paymentMethod || "Unknown";
      map.set(label, (map.get(label) || 0) + 1);
    }
    const total = timeframeOrders.length;
    return Array.from(map.entries())
      .map(([method, count]) => ({
        method,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [timeframeOrders]);

  // Top products computed from real order items
  const topProducts = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        category: string;
        image: string;
        price: number;
        unitsSold: number;
        revenue: number;
        stockCount: number;
      }
    >();

    for (const ord of timeframeOrders) {
      for (const item of ord.items || []) {
        const id = item.sku || item.name;
        const catalog = productMap.get(id);
        const existing = map.get(id) || {
          id,
          name: catalog?.name || item.name,
          category: catalog?.category || "Other",
          image: catalog?.image || item.image || "/images/product/image.png",
          price: Number(item.price) || catalog?.price || 0,
          unitsSold: 0,
          revenue: 0,
          stockCount: inventoryStock[id] ?? catalog?.stock ?? 0,
        };
        const qty = Number(item.quantity) || 1;
        existing.unitsSold += qty;
        existing.revenue += (Number(item.price) || 0) * qty;
        map.set(id, existing);
      }
    }

    return Array.from(map.values());
  }, [timeframeOrders, productMap, inventoryStock]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(topProducts.map((p) => p.category));
    return Array.from(set).sort();
  }, [topProducts]);

  const filteredProducts = useMemo(() => {
    return topProducts
      .filter((prod) => {
        if (productCategoryFilter !== "All" && prod.category !== productCategoryFilter) return false;
        if (
          productSearch.trim() &&
          !prod.name.toLowerCase().includes(productSearch.toLowerCase()) &&
          !prod.category.toLowerCase().includes(productSearch.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        productSortBy === "revenue" ? b.revenue - a.revenue : b.unitsSold - a.unitsSold
      );
  }, [topProducts, productCategoryFilter, productSearch, productSortBy]);

  // Customer returning vs first-time (real)
  const customerTypeStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ord of timeframeOrders) {
      const key = (ord.customerEmail || ord.customerPhone || ord.customerName || "").trim().toLowerCase();
      if (!key) continue;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const unique = counts.size;
    const returning = Array.from(counts.values()).filter((c) => c > 1).length;
    const firstTime = unique - returning;
    return {
      unique,
      returning,
      firstTime,
      returningPct: unique > 0 ? Math.round((returning / unique) * 100) : 0,
      firstTimePct: unique > 0 ? Math.round((firstTime / unique) * 100) : 0,
    };
  }, [timeframeOrders]);

  // Orders by location (real)
  const locationStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ord of timeframeOrders) {
      const city = (ord.city || "").trim();
      if (!city || city.toUpperCase() === "NA") continue;
      counts.set(city, (counts.get(city) || 0) + 1);
    }
    const total = Array.from(counts.values()).reduce((s, c) => s + c, 0);
    return Array.from(counts.entries())
      .map(([city, count]) => ({
        city,
        orders: count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 6);
  }, [timeframeOrders]);

  // Inventory alerts (real)
  const inventoryAlerts = useMemo(() => {
    let healthy = 0;
    let low = 0;
    let critical = 0;
    for (const p of productsList) {
      const qty = inventoryStock[p.id] ?? p.stock ?? 0;
      if (qty > 15) healthy += 1;
      else if (qty >= 6) low += 1;
      else critical += 1;
    }
    return { healthy, low, critical };
  }, [productsList, inventoryStock]);

  const formatYAxis = (v: number) => {
    if (chartMetric === "revenue" || chartMetric === "aov") {
      return v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`;
    }
    return v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`;
  };

  const handleExportCSV = () => {
    const lines: string[] = [
      "KURMA - LIVE ANALYTICS REPORT",
      `Generated on,${new Date().toISOString()}`,
      `Timeframe,${TIMEFRAME_LABELS[timeframe]}`,
      "",
      "SUMMARY",
      `Paid Sales (INR),${metrics.totalSales}`,
      `Total Orders (Paid + COD),${metrics.totalOrders}`,
      `Average Order Value (INR),${metrics.aov}`,
      `Registered Customers,${metrics.totalCustomers}`,
      "",
      "SALES OVER TIME",
      "Date,Paid Revenue (INR),Orders,AOV (INR)",
      ...chartData.map((p) => `${p.fullDate},${p.revenue},${p.orders},${p.aov}`),
      "",
      "TOP PRODUCTS",
      "Product,Category,Units Sold,Revenue (INR),Stock",
      ...filteredProducts.map(
        (p) => `"${p.name}","${p.category}",${p.unitsSold},${p.revenue},${p.stockCount}`
      ),
    ];

    const csv = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(lines.join("\n"));
    const link = document.createElement("a");
    link.href = csv;
    link.download = `kurma_analytics_${timeframe}_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerNotification(`Exported live analytics (${TIMEFRAME_LABELS[timeframe]})`);
  };

  const barColors = ["#08a7f5", "#55c5f7", "#6b7280", "#10b981", "#f59e0b"];

  return (
    <main className="min-h-full flex-1 bg-[#f5f5f5] p-4 text-black sm:p-5 space-y-4">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-lg font-semibold text-black">
          <BarChart3 className="size-4" />
          Analytics
        </h1>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center p-0.5 bg-black/[0.05] rounded-lg text-xs font-medium">
            {(["7d", "30d", "90d", "ytd", "all"] as AnalyticsTimeframe[]).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  timeframe === tf
                    ? "bg-white text-black shadow-2xs font-semibold"
                    : "text-black/60 hover:text-black"
                }`}
              >
                {tf === "all" ? "All" : tf.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/[0.06] px-3 text-xs font-medium hover:bg-black/10 text-black transition cursor-pointer"
          >
            <Download className="size-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* SUB-TABS */}
      <div className="flex items-center gap-1 p-1 bg-black/[0.04] rounded-lg text-xs font-medium w-fit max-w-full overflow-x-auto">
        {[
          { id: "overview" as const, label: "Overview", icon: Activity },
          { id: "sales" as const, label: "Sales & Revenue", icon: TrendingUp },
          { id: "products" as const, label: "Products", icon: Flame },
          { id: "customers" as const, label: "Customers", icon: UsersRound },
          { id: "inventory" as const, label: "Inventory", icon: Boxes },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition whitespace-nowrap cursor-pointer ${
              activeTab === id
                ? "bg-white text-black shadow-2xs font-semibold"
                : "text-black/60 hover:text-black"
            }`}
          >
            <Icon className="size-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* KPI CARDS (REAL DATA ONLY) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
          <p className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
            Paid sales
          </p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-black">
            {formatINR(metrics.totalSales)}
          </p>
          <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
          <p className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
            Total orders
          </p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-black">
            {metrics.totalOrders.toLocaleString()}{" "}
            <span className="text-xs font-normal text-black/45">
              ({metrics.paidCount} paid · {metrics.codCount} COD)
            </span>
          </p>
          <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
          <p className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
            Average order value
          </p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-black">
            {formatINR(metrics.aov)}
          </p>
          <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
          <p className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
            Registered customers
          </p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-black">
            {metrics.totalCustomers.toLocaleString()}
          </p>
          <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
        </div>
      </div>

      {/* SALES OVER TIME CHART */}
      {(activeTab === "overview" || activeTab === "sales" || activeTab === "products" || activeTab === "customers") && (
        <section className="bg-white rounded-xl border border-black/10 shadow-sm p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-3">
            <div>
              <h2 className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
                Sales over time
              </h2>
              <p className="text-xs text-black/50 mt-1">
                Live orders ({TIMEFRAME_LABELS[timeframe]})
              </p>
            </div>

            <div className="flex items-center gap-1 p-0.5 bg-black/[0.04] rounded-lg text-xs">
              {(["revenue", "orders", "aov"] as ChartMetric[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setChartMetric(m)}
                  className={`px-2.5 py-1 rounded-md transition cursor-pointer capitalize ${
                    chartMetric === m
                      ? "bg-white text-black shadow-2xs font-semibold"
                      : "text-black/60 hover:text-black"
                  }`}
                >
                  {m === "aov" ? "AOV" : m}
                </button>
              ))}
            </div>
          </div>

          {chartData.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-black/45">
              No completed or COD orders recorded for {TIMEFRAME_LABELS[timeframe].toLowerCase()}.
            </div>
          ) : (
            <>
              {activePoint && (
                <div className="flex flex-wrap items-center gap-4 text-xs text-black/70">
                  <span className="font-semibold text-black">{activePoint.fullDate}:</span>
                  <span>Paid revenue: <strong className="text-black">{formatINR(activePoint.revenue)}</strong></span>
                  <span>Orders: <strong className="text-black">{activePoint.orders}</strong></span>
                  <span>AOV: <strong className="text-black">{formatINR(activePoint.aov)}</strong></span>
                </div>
              )}

              <div className="mt-4 h-[240px] sm:h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                    onMouseMove={(state: any) => {
                      if (state && typeof state.activeTooltipIndex === "number") {
                        setHoveredPointIndex(state.activeTooltipIndex);
                      }
                    }}
                    onMouseLeave={() => setHoveredPointIndex(null)}
                  >
                    <CartesianGrid stroke="#e5e5e5" vertical={false} />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#737373", fontSize: 11 }}
                      dy={8}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#737373", fontSize: 11 }}
                      width={48}
                      tickFormatter={formatYAxis}
                      domain={[0, "auto"]}
                    />
                    <Tooltip
                      cursor={{ stroke: "#d4d4d4", strokeDasharray: "3 3" }}
                      contentStyle={{
                        borderRadius: 8,
                        border: "1px solid #e5e5e5",
                        fontSize: 12,
                        backgroundColor: "#ffffff",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                      }}
                      formatter={(val: any) => {
                        const num = Number(val) || 0;
                        return [
                          chartMetric === "orders" ? `${num} orders` : formatINR(num),
                          chartMetric === "aov" ? "AOV" : chartMetric === "orders" ? "Orders" : "Revenue",
                        ];
                      }}
                      labelFormatter={(label, items) => items?.[0]?.payload?.fullDate || label}
                    />
                    <Line
                      type="monotone"
                      dataKey={chartMetric}
                      stroke="#08a7f5"
                      strokeWidth={1.8}
                      dot={{ r: 2.5, fill: "#08a7f5" }}
                      activeDot={{ r: 4, stroke: "#08a7f5", strokeWidth: 2, fill: "#ffffff" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </section>
      )}

      {/* SALES BY CATEGORY & PAYMENT METHODS */}
      {(activeTab === "overview" || activeTab === "sales") && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="bg-white rounded-xl border border-black/10 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-black/10">
              <h2 className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
                Sales by category
              </h2>
              <span className="text-xs font-semibold text-black">{formatINR(categorySales.total)}</span>
            </div>

            {categorySales.list.length === 0 ? (
              <p className="text-xs text-black/45 py-6 text-center">No category sales yet.</p>
            ) : (
              <>
                <div className="h-2.5 rounded-full overflow-hidden flex bg-black/5">
                  {categorySales.list.map((c, idx) => {
                    const pct = categorySales.total > 0 ? (c.revenue / categorySales.total) * 100 : 0;
                    return (
                      <div
                        key={c.name}
                        className="h-full"
                        style={{ width: `${pct}%`, backgroundColor: barColors[idx % barColors.length] }}
                        title={`${c.name}: ${Math.round(pct)}%`}
                      />
                    );
                  })}
                </div>

                <div className="space-y-2">
                  {categorySales.list.map((c, idx) => {
                    const pct = categorySales.total > 0 ? Math.round((c.revenue / categorySales.total) * 100) : 0;
                    return (
                      <div key={c.name} className="flex items-center justify-between py-2 border-b border-black/5 last:border-none text-xs">
                        <div className="flex items-center gap-2">
                          <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: barColors[idx % barColors.length] }} />
                          <span className="font-medium text-black">{c.name}</span>
                          <span className="text-[11px] text-black/45">({c.units} sold)</span>
                        </div>
                        <div className="text-right">
                          <span className="font-semibold text-black">{formatINR(c.revenue)}</span>
                          <span className="text-[11px] text-black/50 ml-1.5">({pct}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          <section className="bg-white rounded-xl border border-black/10 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-black/10">
              <h2 className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
                Payment methods
              </h2>
              <span className="text-xs text-black/50">{metrics.totalOrders} orders</span>
            </div>

            {paymentBreakdown.length === 0 ? (
              <p className="text-xs text-black/45 py-6 text-center">No payment data yet.</p>
            ) : (
              <div className="space-y-2.5 pt-1">
                {paymentBreakdown.map((p) => (
                  <div key={p.method} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-black/75">{p.method}</span>
                      <span className="font-medium text-black">{p.count} ({p.pct}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-black/5 overflow-hidden">
                      <div className="h-full bg-[#08a7f5] rounded-full" style={{ width: `${p.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TOP PRODUCTS TABLE */}
      {(activeTab === "overview" || activeTab === "products" || activeTab === "inventory") && (
        <section className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-black/10 flex flex-wrap items-center justify-between gap-3">
            <h2 className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
              Top products
            </h2>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-black/40" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="pl-8 pr-3 py-1 text-xs rounded-lg border border-black/10 bg-[#fafafa] outline-none focus:border-black w-36 sm:w-44"
                />
              </div>

              <select
                value={productCategoryFilter}
                onChange={(e) => setProductCategoryFilter(e.target.value)}
                className="h-7 px-2 text-xs rounded-lg border border-black/10 bg-white text-black/70 outline-none"
              >
                <option value="All">All categories</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={productSortBy}
                onChange={(e) => setProductSortBy(e.target.value as "revenue" | "units")}
                className="h-7 px-2 text-xs rounded-lg border border-black/10 bg-white text-black/70 outline-none"
              >
                <option value="revenue">Highest revenue</option>
                <option value="units">Most units</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[640px]">
              <thead className="bg-black/[0.025] text-black/65 font-medium">
                <tr>
                  <th className="border-b border-black/10 px-3 py-2.5">Product</th>
                  <th className="border-b border-black/10 px-3 py-2.5">Category</th>
                  <th className="border-b border-black/10 px-3 py-2.5 text-right">Price</th>
                  <th className="border-b border-black/10 px-3 py-2.5 text-right">Units sold</th>
                  <th className="border-b border-black/10 px-3 py-2.5 text-right">Revenue</th>
                  <th className="border-b border-black/10 px-3 py-2.5">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-black/45">
                      No product sales found for {TIMEFRAME_LABELS[timeframe].toLowerCase()}.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((prod) => (
                    <tr key={prod.id} className="hover:bg-black/[0.02] transition">
                      <td className="border-b border-black/10 px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="relative size-8 rounded-md overflow-hidden border border-black/10 bg-[#fafafa] shrink-0">
                            <Image src={prod.image} alt={prod.name} fill className="object-contain" unoptimized />
                          </div>
                          <span className="font-medium text-black truncate max-w-xs">{prod.name}</span>
                        </div>
                      </td>
                      <td className="border-b border-black/10 px-3 py-2.5 text-black/70">{prod.category}</td>
                      <td className="border-b border-black/10 px-3 py-2.5 text-right text-black/70">{formatINR(prod.price)}</td>
                      <td className="border-b border-black/10 px-3 py-2.5 text-right font-medium text-black">{prod.unitsSold}</td>
                      <td className="border-b border-black/10 px-3 py-2.5 text-right font-medium text-black">{formatINR(prod.revenue)}</td>
                      <td className="border-b border-black/10 px-3 py-2.5">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium ${
                            prod.stockCount > 15
                              ? "rounded-full bg-emerald-200 text-emerald-900"
                              : prod.stockCount >= 6
                              ? "rounded-md bg-amber-200 text-amber-900"
                              : "rounded-md bg-red-100 text-red-800"
                          }`}
                        >
                          {prod.stockCount} in stock
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* CUSTOMER TYPE, LOCATION & INVENTORY ALERTS */}
      {(activeTab === "overview" || activeTab === "customers" || activeTab === "inventory") && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <section className="bg-white rounded-xl border border-black/10 shadow-sm p-4 space-y-3">
            <h2 className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
              Orders by customer type
            </h2>
            {customerTypeStats.unique === 0 ? (
              <p className="text-xs text-black/45 py-4">No customer orders yet.</p>
            ) : (
              <div className="space-y-3 pt-1">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-black/70">Returning customers ({customerTypeStats.returning})</span>
                    <span className="font-semibold text-black">{customerTypeStats.returningPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-black/5 overflow-hidden">
                    <div className="h-full bg-[#08a7f5] rounded-full" style={{ width: `${customerTypeStats.returningPct}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-black/70">First-time customers ({customerTypeStats.firstTime})</span>
                    <span className="font-semibold text-black">{customerTypeStats.firstTimePct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-black/5 overflow-hidden">
                    <div className="h-full bg-[#55c5f7] rounded-full" style={{ width: `${customerTypeStats.firstTimePct}%` }} />
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="bg-white rounded-xl border border-black/10 shadow-sm p-4 space-y-2">
            <h2 className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
              Orders by location
            </h2>
            {locationStats.length === 0 ? (
              <p className="text-xs text-black/45 py-4">No location data yet.</p>
            ) : (
              <div className="space-y-2 text-xs pt-1">
                {locationStats.map((c) => (
                  <div key={c.city} className="flex items-center justify-between py-1 border-b border-black/5 last:border-none">
                    <span className="text-black/75 truncate pr-2">{c.city}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-black/45 text-[11px]">{c.pct}%</span>
                      <span className="font-medium text-black">{c.orders}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white rounded-xl border border-black/10 shadow-sm p-4 space-y-2">
            <h2 className="w-fit border-b border-dotted border-black/55 text-xs font-medium text-black/75">
              Inventory alerts
            </h2>
            <div className="space-y-2 pt-1 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                <span className="font-medium text-emerald-900">Adequate stock (&gt;15 units)</span>
                <span className="font-semibold text-emerald-800">{inventoryAlerts.healthy} SKUs</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50 border border-amber-200">
                <span className="font-medium text-amber-900">Low stock (6–15 units)</span>
                <span className="font-semibold text-amber-800">{inventoryAlerts.low} SKUs</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-red-50 border border-red-200">
                <span className="font-medium text-red-900">Reorder needed (&lt;6 units)</span>
                <span className="font-semibold text-red-800">{inventoryAlerts.critical} SKUs</span>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
