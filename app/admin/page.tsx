"use client";

import { CUSTOMIZER_BOXES, CUSTOMIZER_GOODIES, CUSTOMIZER_IMAGE_PRESETS, normalizeCustomizerBoxes, getCustomizerGoodies } from "@/lib/customizer-catalog";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Home,
  Package,
  Inbox,
  UsersRound,
  BadgePercent,
  ChartNoAxesCombined,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Download,
  Upload,
  Search,
  SlidersHorizontal,
  MoreHorizontal,
  Plus,
  Trash2,
  Pencil,
  Check,
  CheckCircle2,
  Clock,
  Truck,
  CreditCard,
  ExternalLink,
  Copy,
  Tag,
  FolderTree,
  Boxes,
  Eye,
  X,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Menu,
  ShieldCheck,
  Gift,
  Award,
  Layers,
  ChevronLeft,
  Percent,
  RefreshCw,
  Loader2,
  LogOut,
  MapPin,
} from "lucide-react";
import { PRODUCTS, ProductSKU } from "@/lib/products";
import { notifyProductUpdated } from "@/lib/products-context";
import AdminAnalyticsDashboard from "@/components/admin/AdminAnalyticsDashboard";
import AdminDiscountsSection from "@/components/admin/AdminDiscountsSection";
import { useAdminAuth } from "@/components/admin/AdminAuthGuard";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ============================================================================
// DATA STRUCTURES & INTERFACES
// ============================================================================

export interface OrderItem {
  sku: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
  customizations?: Record<string, any> | null;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  date: string;
  boxTitle: string;
  boxImage: string;
  itemsCount: number;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: "UPI" | "Card" | "Net Banking" | "Cash on Delivery" | string;
  paymentStatus: "Paid" | "Pending" | "Refunded" | string;
  fulfillmentStatus:
  | "Unfulfilled"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled"
  | string;
  channel: "Kurma Sanctuary" | "Direct Atelier" | "Corporate Concierge" | string;
  courier: string;
  awb: string;
  estimatedDate?: string;
  notes?: string;
  personalization: {
    recipientName: string;
    senderName: string;
    giftNote: string;
    greetingCard: boolean;
    monogram?: string;
  };
  shippingAddress?: {
    name?: string;
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
    phone?: string;
    country?: string;
    [key: string]: any;
  } | any;
  isDraft?: boolean;
  isAbandoned?: boolean;
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  initials: string;
  location: string;
  ordersCount: number;
  amountSpent: number;
  subscription: "Subscribed" | "Not subscribed";
  tier: "Patron" | "Sovereign VIP" | "Heritage Circle";
  lastOrderDate: string;
}

export interface AdminDiscount {
  id: string;
  title: string;
  subtitle: string;
  status: "Active" | "Scheduled" | "Expired";
  method: "Code" | "Automatic";
  eligibility: "All customers" | "Specific patrons" | "VIP Tier" | "First-time patrons" | string;
  type: "Amount off product" | "Buy X get Y" | "Amount off order" | "Free shipping" | string;
  used: number;
  discountValue: string;
  minSpend?: number;
  startDate?: string | null;
  expiryDate?: string;
  maxUses?: number;
  productIds?: string[];
}

export interface AdminCategory {
  id: string;
  title: string;
  slug: string;
  parentId: string | null;
  productCount: number;
  visible: boolean;
  targetRevenue: number;
  salesProgress: number;
  description?: string;
  image?: string;
  badge?: string;
  channels?: string[];
}

export interface AdminCollection {
  id: string;
  title: string;
  slug: string;
  itemsCount: number;
  description: string;
  status: "Active" | "Draft";
  image: string;
}

// ============================================================================
// INITIAL DATA (Kurma Sacred Luxury Catalog & Store Records)
// ============================================================================

const INITIAL_ORDERS: AdminOrder[] = [
  {
    id: "ord-1048",
    orderNumber: "#KURMA-1048",
    customerName: "Priyesh Sharma",
    customerEmail: "priyesh.sharma@kurmaluxury.com",
    customerPhone: "+91 98201 44821",
    city: "Mumbai, MH",
    date: "Aug 04 at 4:55 pm",
    boxTitle: "The Celebration Box",
    boxImage: "/images/product/image.png",
    itemsCount: 4,
    items: [
      { sku: "mysore-chandan", name: "Royal Mysore Chandan Incense", quantity: 2, price: 650, image: "/images/product/image.png" },
      { sku: "brass-turtle", name: "Solid Brass Turtle Burner", quantity: 1, price: 1250, image: "/uploads/product-1796633164057-xr9qpp4.jpg" },
      { sku: "scent-water", name: "Water (Jal) Scent Sticks", quantity: 1, price: 550, image: "/images/product/image.png" },
    ],
    totalAmount: 3840,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    fulfillmentStatus: "Processing",
    channel: "Kurma Sanctuary",
    courier: "BlueDart Express",
    awb: "BLU-8842-MUM",
    personalization: {
      recipientName: "Riya & Dev",
      senderName: "The Sharma Family",
      giftNote: "May this Diwali bring boundless peace, prosperity, and divine radiance to your home sanctuary.",
      greetingCard: true,
      monogram: "Sharma Sanctum 2026",
    },
  },
  {
    id: "ord-1047",
    orderNumber: "#KURMA-1047",
    customerName: "Dr. Arvind Varma",
    customerEmail: "arvind.varma@heritagehealth.in",
    customerPhone: "+91 94120 77301",
    city: "Bengaluru, KA",
    date: "Aug 04 at 3:34 pm",
    boxTitle: "Elements in Harmony Marble Gift Box",
    boxImage: "/uploads/product-1796625730918-ex50rwp.png",
    itemsCount: 5,
    items: [
      { sku: "pancha-5-elements", name: "5 Elements Incense Suite", quantity: 1, price: 2890, image: "/uploads/product-1796625730918-ex50rwp.png" },
      { sku: "brass-turtle", name: "Handcrafted Solid Brass Turtle Stand", quantity: 1, price: 1250, image: "/uploads/product-1796633164057-xr9qpp4.jpg" },
      { sku: "temple-urn", name: "Sacred Moradabad Dhoop Urn", quantity: 1, price: 1750, image: "/uploads/product-1796626526892-93fe7oc.jpg" },
    ],
    totalAmount: 5890,
    paymentMethod: "Card",
    paymentStatus: "Paid",
    fulfillmentStatus: "Processing",
    channel: "Kurma Sanctuary",
    courier: "Delhivery Air",
    awb: "DEL-9912-BLR",
    personalization: {
      recipientName: "Aditya Varma",
      senderName: "Dr. Arvind Varma",
      giftNote: "For your new clinic and spiritual haven. May the sacred turtle grant grounded stability and longevity.",
      greetingCard: true,
      monogram: "Dr. Varma Clinic",
    },
  },
  {
    id: "ord-1046",
    orderNumber: "#KURMA-1046",
    customerName: "Sunita Singhania",
    customerEmail: "sunita@singhaniaestates.com",
    customerPhone: "+91 98110 55490",
    city: "New Delhi, DL",
    date: "Aug 03 at 2:15 pm",
    boxTitle: "Kurma MDF Keepsake Gift Box",
    boxImage: "/uploads/product-1796626526892-93fe7oc.jpg",
    itemsCount: 6,
    items: [
      { sku: "scent-space", name: "Space (Akash) Cosmic Incense", quantity: 2, price: 650, image: "/uploads/product-1796626526892-93fe7oc.jpg" },
      { sku: "scent-earth", name: "Earth (Prithvi) Pure Sandalwood", quantity: 2, price: 650, image: "/images/product/image.png" },
      { sku: "brass-turtle", name: "Cast Brass Turtle Burner", quantity: 2, price: 1250, image: "/uploads/product-1796633164057-xr9qpp4.jpg" },
    ],
    totalAmount: 7450,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    fulfillmentStatus: "Delivered",
    channel: "Corporate Concierge",
    courier: "BlueDart Express",
    awb: "BLU-5521-DEL",
    personalization: {
      recipientName: "Vikram Singhania",
      senderName: "Sunita",
      giftNote: "Celebrating 25 blissful years. Sacred fragrance to elevate each morning pooja.",
      greetingCard: true,
      monogram: "Singhania 25th",
    },
  },
  {
    id: "ord-1045",
    orderNumber: "#KURMA-1045",
    customerName: "Kavita Reddy",
    customerEmail: "kavita.reddy@hyderabadtech.org",
    customerPhone: "+91 97010 33811",
    city: "Hyderabad, TS",
    date: "Aug 03 at 11:20 am",
    boxTitle: "The Heritage Keepsake Box",
    boxImage: "/images/product/image.png",
    itemsCount: 3,
    items: [
      { sku: "scent-fire", name: "Fire (Agni) Spiced Clove Incense", quantity: 1, price: 550, image: "/images/product/image.png" },
      { sku: "temple-flora", name: "Temple Flora Agarbatti Suite", quantity: 2, price: 800, image: "/images/product/image.png" },
    ],
    totalAmount: 2150,
    paymentMethod: "Net Banking",
    paymentStatus: "Pending",
    fulfillmentStatus: "Unfulfilled",
    channel: "Kurma Sanctuary",
    courier: "DTDC Priority",
    awb: "DTD-3381-HYD",
    personalization: {
      recipientName: "Ananya Reddy",
      senderName: "Aunt Kavita",
      giftNote: "All our blessings on your housewarming ceremony in Jubilee Hills.",
      greetingCard: true,
      monogram: "Ananya Nest",
    },
  },
  {
    id: "ord-1044",
    orderNumber: "#KURMA-1044",
    customerName: "Mehul Parekh",
    customerEmail: "mehul.parekh@ahmedabadsilks.com",
    customerPhone: "+91 99040 11980",
    city: "Ahmedabad, GJ",
    date: "Aug 02 at 6:40 pm",
    boxTitle: "Kurma MDF Keepsake Gift Box",
    boxImage: "/uploads/product-1796626526892-93fe7oc.jpg",
    itemsCount: 4,
    items: [
      { sku: "scent-water", name: "Water (Jal) Scent Sticks", quantity: 2, price: 550, image: "/images/product/image.png" },
      { sku: "scent-air", name: "Air (Vayu) Camphor & Frankincense", quantity: 2, price: 650, image: "/images/product/image.png" },
    ],
    totalAmount: 2890,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Paid",
    fulfillmentStatus: "Delivered",
    channel: "Kurma Sanctuary",
    courier: "Delhivery Surface",
    awb: "DEL-7740-AMD",
    personalization: {
      recipientName: "Nirav Parekh",
      senderName: "Mehul Parekh",
      giftNote: "Heartiest congratulations on your promotion. Pure calm for your workspace.",
      greetingCard: true,
    },
  },
  // Draft orders
  {
    id: "ord-draft-1",
    orderNumber: "#DRAFT-201",
    customerName: "Maharaja Heritage Hotels",
    customerEmail: "concierge@maharajaheritage.in",
    customerPhone: "+91 98290 12099",
    city: "Jaipur, RJ",
    date: "Aug 04 at 1:10 pm",
    boxTitle: "Custom Marble Trunks (x20 Suites)",
    boxImage: "/uploads/product-1796625730918-ex50rwp.png",
    itemsCount: 20,
    items: [
      { sku: "marble-gift-box", name: "Elements in Harmony Marble Box", quantity: 20, price: 3499, image: "/uploads/product-1796625730918-ex50rwp.png" },
    ],
    totalAmount: 69980,
    paymentMethod: "Net Banking",
    paymentStatus: "Pending",
    fulfillmentStatus: "Unfulfilled",
    channel: "Corporate Concierge",
    courier: "White Glove Logistics",
    awb: "PENDING-QUOTE",
    personalization: {
      recipientName: "VIP Presidential Suite Guests",
      senderName: "General Manager",
      giftNote: "Welcome to the Pink City sanctuary.",
      greetingCard: true,
      monogram: "Maharaja Seal 2026",
    },
    isDraft: true,
  },
  {
    id: "ord-draft-2",
    orderNumber: "#DRAFT-202",
    customerName: "Nisha Singhal",
    customerEmail: "nisha.singhal@weddingcurations.co",
    customerPhone: "+91 99880 77112",
    city: "Udaipur, RJ",
    date: "Aug 03 at 5:00 pm",
    boxTitle: "Bespoke Bridal Keepsake Hampers",
    boxImage: "/images/product/image.png",
    itemsCount: 15,
    items: [
      { sku: "mdf-gift-box", name: "Kurma MDF Keepsake Box", quantity: 15, price: 1899, image: "/uploads/product-1796626526892-93fe7oc.jpg" },
    ],
    totalAmount: 28485,
    paymentMethod: "UPI",
    paymentStatus: "Pending",
    fulfillmentStatus: "Unfulfilled",
    channel: "Direct Atelier",
    courier: "BlueDart Express",
    awb: "PENDING-DEPOSIT",
    personalization: {
      recipientName: "Singhal & Kapoor Wedding Guests",
      senderName: "Singhal Family",
      giftNote: "With love and festive blessings.",
      greetingCard: true,
      monogram: "N & R 2026",
    },
    isDraft: true,
  },
  // Abandoned Checkouts
  {
    id: "ord-aband-1",
    orderNumber: "#CHECKOUT-981",
    customerName: "Rajeev Oberoi",
    customerEmail: "rajeev.oberoi@cloudtech.io",
    customerPhone: "+91 98450 66201",
    city: "Pune, MH",
    date: "Aug 04 at 10:14 am",
    boxTitle: "Elements in Harmony Marble Gift Box",
    boxImage: "/uploads/product-1796625730918-ex50rwp.png",
    itemsCount: 2,
    items: [
      { sku: "marble-gift-box", name: "Marble Keepsake Trunk", quantity: 1, price: 3499, image: "/uploads/product-1796625730918-ex50rwp.png" },
      { sku: "brass-turtle", name: "Solid Brass Turtle Burner", quantity: 1, price: 1250, image: "/uploads/product-1796633164057-xr9qpp4.jpg" },
    ],
    totalAmount: 4749,
    paymentMethod: "Card",
    paymentStatus: "Pending",
    fulfillmentStatus: "Unfulfilled",
    channel: "Kurma Sanctuary",
    courier: "Standard Air",
    awb: "ABANDONED-STEP3",
    personalization: {
      recipientName: "Rajeev Oberoi",
      senderName: "Self",
      giftNote: "Sanctuary pooja setup.",
      greetingCard: false,
    },
    isAbandoned: true,
  },
];

const INITIAL_CUSTOMERS: AdminCustomer[] = [
  {
    id: "cust-1",
    name: "Priyesh Sharma",
    email: "priyesh.sharma@kurmaluxury.com",
    initials: "PS",
    location: "Mumbai, MH",
    ordersCount: 8,
    amountSpent: 28450,
    subscription: "Subscribed",
    tier: "Sovereign VIP",
    lastOrderDate: "Aug 04, 2026",
  },
  {
    id: "cust-2",
    name: "Dr. Arvind Varma",
    email: "arvind.varma@heritagehealth.in",
    initials: "AV",
    location: "Bengaluru, KA",
    ordersCount: 6,
    amountSpent: 24890,
    subscription: "Subscribed",
    tier: "Sovereign VIP",
    lastOrderDate: "Aug 04, 2026",
  },
  {
    id: "cust-3",
    name: "Sunita Singhania",
    email: "sunita@singhaniaestates.com",
    initials: "SS",
    location: "New Delhi, DL",
    ordersCount: 5,
    amountSpent: 38900,
    subscription: "Subscribed",
    tier: "Heritage Circle",
    lastOrderDate: "Aug 03, 2026",
  },
  {
    id: "cust-4",
    name: "Kavita Reddy",
    email: "kavita.reddy@hyderabadtech.org",
    initials: "KR",
    location: "Hyderabad, TS",
    ordersCount: 3,
    amountSpent: 9450,
    subscription: "Subscribed",
    tier: "Patron",
    lastOrderDate: "Aug 03, 2026",
  },
  {
    id: "cust-5",
    name: "Mehul Parekh",
    email: "mehul.parekh@ahmedabadsilks.com",
    initials: "MP",
    location: "Ahmedabad, GJ",
    ordersCount: 4,
    amountSpent: 14200,
    subscription: "Not subscribed",
    tier: "Patron",
    lastOrderDate: "Aug 02, 2026",
  },
  {
    id: "cust-6",
    name: "Ananya Deshmukh",
    email: "ananya.d@mumbaiart.in",
    initials: "AD",
    location: "Pune, MH",
    ordersCount: 2,
    amountSpent: 6890,
    subscription: "Subscribed",
    tier: "Patron",
    lastOrderDate: "Jul 28, 2026",
  },
];

const INITIAL_DISCOUNTS: AdminDiscount[] = [];

const INITIAL_CATEGORIES: AdminCategory[] = [
  {
    id: "cat-1",
    title: "Luxury Gift Trunks & Boxes",
    slug: "gift-trunks",
    parentId: null,
    productCount: 2,
    visible: true,
    targetRevenue: 150000,
    salesProgress: 84,
    description: "Curated heirloom keepsake chests, gold-foil debossed trunks, and festive celebration caskets crafted for memorable gifting.",
    image: "/uploads/product-1796625730918-ex50rwp.png",
    badge: "Best Seller",
    channels: ["Online Storefront", "Corporate Concierge"],
  },
  {
    id: "cat-2",
    title: "Pancha Mahabhuta Incense",
    slug: "five-elements",
    parentId: null,
    productCount: 5,
    visible: true,
    targetRevenue: 90000,
    salesProgress: 68,
    description: "Sacred elemental aromatics honoring Earth (Prithvi), Water (Jal), Fire (Agni), Air (Vayu), and Space (Akasha) with natural flora extracts.",
    image: "/images/product/image.png",
    badge: "Heritage Series",
    channels: ["Online Storefront", "Private Atelier"],
  },
  {
    id: "cat-3",
    title: "Sacred Brass Heirlooms",
    slug: "sacred-accessories",
    parentId: null,
    productCount: 3,
    visible: true,
    targetRevenue: 65000,
    salesProgress: 72,
    description: "Authentic Moradabad solid brass ritual turtle burners, sacred bell chimers, and antique-finished dhoop accessories.",
    image: "/uploads/product-1796633164057-xr9qpp4.jpg",
    badge: "Artisan Heirloom",
    channels: ["Online Storefront", "Corporate Concierge", "Private Atelier"],
  },
  {
    id: "cat-4",
    title: "Royal Mysore Chandan",
    slug: "mysore-chandan",
    parentId: "cat-2",
    productCount: 2,
    visible: true,
    targetRevenue: 45000,
    salesProgress: 91,
    description: "Pure Karnataka sandalwood sticks infused with slow-burning organic resins and sacred temple extracts.",
    image: "/images/products/agarbatti-sandalwood.jpg",
    badge: "Temple Grade",
    channels: ["Online Storefront"],
  },
  {
    id: "cat-5",
    title: "Bespoke Personalization",
    slug: "personalization",
    parentId: null,
    productCount: 2,
    visible: true,
    targetRevenue: 30000,
    salesProgress: 56,
    description: "Custom engraved brass plaques, hand-lettered deckle-edge scrolls, and wax-sealed benedictions.",
    image: "/uploads/product-1796626526892-93fe7oc.jpg",
    badge: "Bespoke",
    channels: ["Online Storefront", "Corporate Concierge"],
  },
];

const INITIAL_COLLECTIONS: AdminCollection[] = [
  {
    id: "col-1",
    title: "Pancha Mahabhuta Elements Suite",
    slug: "five-elements",
    itemsCount: 5,
    description: "The cosmic alignment of Earth, Water, Fire, Air, and Space sacred incense.",
    status: "Active",
    image: "/images/product/image.png",
  },
  {
    id: "col-2",
    title: "The Royal Diwali Keepsake Suite",
    slug: "diwali-keepsake",
    itemsCount: 3,
    description: "Handcrafted marble trunks and gold foil brass burners for auspicious gifting.",
    status: "Active",
    image: "/uploads/product-1796625730918-ex50rwp.png",
  },
  {
    id: "col-3",
    title: "Moradabad Brass Masters Collection",
    slug: "moradabad-brass",
    itemsCount: 4,
    description: "Heavy solid sand-cast brass turtle burners and ritual dhoop urns.",
    status: "Active",
    image: "/uploads/product-1796633164057-xr9qpp4.jpg",
  },
  {
    id: "col-4",
    title: "Temple Serenity Poojas",
    slug: "temple-serenity",
    itemsCount: 3,
    description: "Bamboo-free organic flora and pure essential oils for morning pooja.",
    status: "Active",
    image: "/uploads/product-1796626526892-93fe7oc.jpg",
  },
];

export interface AdminCustomBox {
  id: string;
  title: string;
  size: string;
  capacity: number;
  price: number;
  image: string;
  description: string;
  active: boolean;
}

const INITIAL_CUSTOM_BOXES: AdminCustomBox[] = CUSTOMIZER_BOXES;

const BOX_IMAGE_PRESETS = CUSTOMIZER_IMAGE_PRESETS;

// Sparkline SVG coordinates for Overview metric cards (from admin-panel/components/AdminOverview.tsx)
const MINI_GRAPH_POINTS: Record<string, string> = {
  Sessions: "0,18 5,18 8,6 11,18 20,18 24,12 28,18 34,18 38,8 42,18 54,18",
  "Total sales": "0,18 4,18 7,6 10,18 22,18 27,14 31,18 54,18",
  Orders: "0,18 4,18 8,5 11,18 22,18 26,13 30,18 54,18",
  "Conversion rate": "0,18 6,18 9,9 13,18 24,18 29,14 33,18 54,18",
};

// Sales overview multi-point chart data
const SALES_CHART_DATA = [
  { date: "Jul 05", current: 8200, previous: 4100 },
  { date: "Jul 09", current: 14500, previous: 7300 },
  { date: "Jul 13", current: 11200, previous: 9800 },
  { date: "Jul 17", current: 19800, previous: 12400 },
  { date: "Jul 21", current: 28400, previous: 15600 },
  { date: "Jul 25", current: 24100, previous: 18200 },
  { date: "Jul 29", current: 36500, previous: 22100 },
  { date: "Aug 01", current: 42800, previous: 26400 },
  { date: "Aug 04", current: 51200, previous: 29800 },
];

// ============================================================================
// MAIN COMPONENT: ADMIN DASHBOARD
// ============================================================================

export default function AdminDashboardPage() {
  const { adminUser, logout } = useAdminAuth();

  // Navigation State mirroring reference routes.ts:
  // "home" (overview) | "orders" | "products" | "customers" | "discounts" | "analytics"
  const [activeRoute, setActiveRoute] = useState<
    "home" | "orders" | "products" | "customers" | "discounts" | "analytics"
  >("home");

  // Sub-routes mirroring routes.ts
  const [ordersSubView, setOrdersSubView] = useState<"all" | "tracking" | "drafts" | "abandoned">("all");
  const [productsSubView, setProductsSubView] = useState<"all" | "customise" | "inventory" | "categories">("all");
  const [analyticsSubView, setAnalyticsSubView] = useState<"overview" | "reports">("overview");
  const [urlReady, setUrlReady] = useState(false);

  // Collapsible sidebar accordion states
  const [ordersExpanded, setOrdersExpanded] = useState(true);
  const [productsExpanded, setProductsExpanded] = useState(true);
  const [analyticsExpanded, setAnalyticsExpanded] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Overview states (matching AdminOverview.tsx)
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState<"Sessions" | "Total sales" | "Orders" | "Conversion rate">("Total sales");
  const [dateRangeLabel, setDateRangeLabel] = useState("Last 30 days");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  // Interactive Data States
  const [orders, setOrders] = useState<AdminOrder[]>(INITIAL_ORDERS);
  const [customers, setCustomers] = useState<AdminCustomer[]>(INITIAL_CUSTOMERS);
  const [categories, setCategories] = useState<AdminCategory[]>(INITIAL_CATEGORIES);
  const [collections, setCollections] = useState<AdminCollection[]>(INITIAL_COLLECTIONS);
  const [discounts, setDiscounts] = useState<AdminDiscount[]>(INITIAL_DISCOUNTS);
  const [productsList, setProductsList] = useState<ProductSKU[]>(PRODUCTS);
  const router = useRouter();

  // Customise Boxes State (Managed exclusively by Admin)
  const [customBoxes, setCustomBoxes] = useState<AdminCustomBox[]>(INITIAL_CUSTOM_BOXES);
  const [editingCustomBox, setEditingCustomBox] = useState<AdminCustomBox | null>(null);
  const [isAddCustomBoxOpen, setIsAddCustomBoxOpen] = useState(false);
  const [customBoxSearch, setCustomBoxSearch] = useState("");
  const [customBoxCurrency, setCustomBoxCurrency] = useState<"INR" | "USD">("INR");
  const [newCustomBox, setNewCustomBox] = useState<Partial<AdminCustomBox>>({
    title: "",
    size: "8 x 8 x 4 cm",
    capacity: 4,
    price: 650,
    image: "/uploads/product-1796626526892-93fe7oc.jpg",
    description: "Royal debossed Kurma emblem rigid wooden box with plush velvet lining.",
    active: true,
  });

  // Stock inventory tracking for Kurma SKUs
  const [inventoryStock, setInventoryStock] = useState<Record<string, number>>({
    "mdf-gift-box": 12,
    "marble-gift-box": 8,
    "brass-turtle-holder": 19,
    "fragrance-earth": 6,
    "fragrance-water": 42,
    "fragrance-fire": 31,
    "fragrance-air": 55,
    "fragrance-space": 24,
  });

  // Dynamic Neon Backend Synchronization State
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isDbConnected, setIsDbConnected] = useState(true);
  const [overviewData, setOverviewData] = useState<{
    metrics: { sessions: number; totalSales: number; ordersCount: number; conversionRate: string };
    tasks: { ordersToFulfill: number; paymentsToCapture: number; monogramsToChisel: number };
    recentOrders: AdminOrder[];
    topProducts: Array<{ id: string; name: string; image: string; soldCount: number; revenue: number }>;
    salesChartData: Array<{ date: string; current: number; previous: number }>;
  } | null>(null);

  // Function to dynamically fetch all data from backend API routes
  const fetchAdminData = async (isManual = false) => {
    setIsSyncing(true);
    try {
      const [
        overviewRes,
        ordersRes,
        productsRes,
        categoriesRes,
        boxesRes,
        customersRes,
        discountsRes,
      ] = await Promise.allSettled([
        fetch("/api/admin/overview"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/custom-boxes"),
        fetch("/api/admin/customers", { credentials: "include", cache: "no-store" }),
        fetch("/api/admin/discounts"),
      ]);

      let hasSuccess = false;

      // 1. Overview metrics & chart
      if (overviewRes.status === "fulfilled" && overviewRes.value.ok) {
        const data = await overviewRes.value.json();
        if (data.metrics) {
          setOverviewData(data);
          hasSuccess = true;
        }
      }

      // 2. Orders
      if (ordersRes.status === "fulfilled" && ordersRes.value.ok) {
        const data = await ordersRes.value.json();
        if (Array.isArray(data.orders)) {
          setOrders(data.orders);
          try {
            localStorage.setItem("kurma_admin_orders", JSON.stringify(data.orders));
          } catch { }
          hasSuccess = true;
        }
      }

      // 3. Products & Live Inventory
      if (productsRes.status === "fulfilled" && productsRes.value.ok) {
        const data = await productsRes.value.json();
        if (Array.isArray(data.products) && data.products.length > 0) {
          const mapped: ProductSKU[] = data.products.map((p: any) => ({
            id: p.id,
            name: p.name,
            subtitle: p.subtitle || "Handcrafted Luxury • Sacred Kurma Atelier",
            category: p.category || "Gift Boxes",
            price: p.price,
            originalPrice: p.originalPrice || Math.round(p.price * 1.25),
            image: p.image || "/images/product/image.png",
            description: p.description || "",
            stock: typeof p.stock === "number" ? p.stock : undefined,
            details: p.details || [
              "Ethically sourced sacred ingredients",
              "Hand-finished sacred artisan craftsmanship",
              "Complimentary deckle-edge calligraphy blessing",
            ],
            customizationFields: [],
          }));
          setProductsList(mapped);
          try {
            localStorage.setItem("kurma_admin_products", JSON.stringify(mapped));
          } catch { }
          if (data.inventoryStock) {
            setInventoryStock(data.inventoryStock);
            try {
              localStorage.setItem("kurma_inventory_stock", JSON.stringify(data.inventoryStock));
            } catch { }
          }
          hasSuccess = true;
        }
      }

      // 4. Categories
      if (categoriesRes.status === "fulfilled" && categoriesRes.value.ok) {
        const data = await categoriesRes.value.json();
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
          try {
            localStorage.setItem("kurma_admin_categories", JSON.stringify(data.categories));
          } catch { }
          hasSuccess = true;
        }
      }

      // 5. Custom Boxes
      if (boxesRes.status === "fulfilled" && boxesRes.value.ok) {
        const data = await boxesRes.value.json();
        if (Array.isArray(data.customBoxes) && data.customBoxes.length > 0) {
          setCustomBoxes(normalizeCustomizerBoxes(data.customBoxes));
          try {
            localStorage.setItem("kurma_custom_boxes", JSON.stringify(normalizeCustomizerBoxes(data.customBoxes)));
          } catch { }
          hasSuccess = true;
        }
      }

      // 6. Patrons & Customers
      if (customersRes.status === "fulfilled" && customersRes.value.ok) {
        const data = await customersRes.value.json();
        if (Array.isArray(data.customers) && data.customers.length > 0) {
          setCustomers(data.customers);
          hasSuccess = true;
        }
      }

      // 7. Discounts & Festive Vouchers
      if (discountsRes.status === "fulfilled" && discountsRes.value.ok) {
        const data = await discountsRes.value.json();
        if (Array.isArray(data.discounts) && data.discounts.length > 0) {
          setDiscounts(data.discounts);
          try {
            localStorage.setItem("kurma_admin_discounts", JSON.stringify(data.discounts));
          } catch { }
          hasSuccess = true;
        }
      }

      setIsDbConnected(hasSuccess);
      if (isManual) {
        triggerNotification("Neon DB synchronized: All metrics, orders & creations are live!");
      }
    } catch (err) {
      console.warn("Could not sync with Neon DB, fallback active", err);
      setIsDbConnected(false);
      if (isManual) {
        triggerNotification("Working with cached local sanctuary records.");
      }
    } finally {
      setIsLoadingData(false);
      setIsSyncing(false);
    }
  };

  // Load persisted products & inventory & categories on mount, then trigger live fetch
  useEffect(() => {
    try {
      const stored = localStorage.getItem("kurma_admin_products");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) setProductsList(parsed);
      }

      const storedCats = localStorage.getItem("kurma_admin_categories");
      if (storedCats) {
        const parsed = JSON.parse(storedCats);
        if (Array.isArray(parsed) && parsed.length > 0) setCategories(parsed);
      }

      const storedStock = localStorage.getItem("kurma_inventory_stock");
      if (storedStock) {
        setInventoryStock(JSON.parse(storedStock));
      }

      const storedBoxes = localStorage.getItem("kurma_custom_boxes");
      if (storedBoxes) {
        const parsed = JSON.parse(storedBoxes);
        if (Array.isArray(parsed) && parsed.length > 0) setCustomBoxes(normalizeCustomizerBoxes(parsed));
      }

      const storedDiscounts = localStorage.getItem("kurma_admin_discounts");
      if (storedDiscounts) {
        const parsed = JSON.parse(storedDiscounts);
        if (Array.isArray(parsed) && parsed.length > 0) setDiscounts(parsed);
      }

      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === "kurma_custom_boxes" && e.newValue) {
          try {
            const parsed = JSON.parse(e.newValue);
            if (Array.isArray(parsed) && parsed.length > 0) setCustomBoxes(normalizeCustomizerBoxes(parsed));
          } catch { }
        }
        if (e.key === "kurma_admin_discounts" && e.newValue) {
          try {
            const parsed = JSON.parse(e.newValue);
            if (Array.isArray(parsed) && parsed.length > 0) setDiscounts(parsed);
          } catch { }
        }
      };
      window.addEventListener("storage", handleStorageChange);
      const handleCustomUpdate = () => {
        try {
          const storedB = localStorage.getItem("kurma_custom_boxes");
          if (storedB) {
            const parsed = JSON.parse(storedB);
            if (Array.isArray(parsed) && parsed.length > 0) setCustomBoxes(normalizeCustomizerBoxes(parsed));
          }
        } catch { }
      };
      window.addEventListener("kurma_custom_boxes_updated", handleCustomUpdate);
      const handleDiscountsUpdate = () => {
        try {
          const storedD = localStorage.getItem("kurma_admin_discounts");
          if (storedD) {
            const parsed = JSON.parse(storedD);
            if (Array.isArray(parsed) && parsed.length > 0) setDiscounts(parsed);
          }
        } catch { }
      };
      window.addEventListener("kurma_discounts_updated", handleDiscountsUpdate);

      // Check query parameters to activate specific sub-views (e.g. ?route=products&sub=categories)
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const r = params.get("route");
        const sub = params.get("sub") || params.get("subview");
        if (r === "products") {
          setActiveRoute("products");
          if (sub === "customise" || sub === "inventory" || sub === "categories") {
            setProductsSubView(sub as any);
          } else {
            setProductsSubView("all");
          }
        } else if (r && ["home", "orders", "customers", "discounts", "analytics"].includes(r)) {
          setActiveRoute(r as any);
          if (r === "orders") {
            if (sub && ["all", "tracking", "drafts", "abandoned"].includes(sub)) {
              setOrdersSubView(sub as any);
            } else {
              setOrdersSubView("all");
            }
          }
        } else {
          setActiveRoute("home");
        }
        setUrlReady(true);
      }
    } catch {
      // ignore
    }

    try {
      const cached = localStorage.getItem("kurma_admin_orders");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setOrders(parsed);
        }
      }
    } catch { }

    // Initiate real-time data fetch from Neon
    fetchAdminData();
  }, []);

  // Keep URL query params synced with the active admin tab/subview so Back returns to the last view
  useEffect(() => {
    if (!urlReady || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (activeRoute !== "home") {
      params.set("route", activeRoute);
      if (activeRoute === "orders" && ordersSubView !== "all") {
        params.set("sub", ordersSubView);
      } else if (activeRoute === "products" && productsSubView !== "all") {
        params.set("sub", productsSubView);
      }
    }
    const qs = params.toString();
    const nextUrl = qs ? `/admin?${qs}` : "/admin";
    const currentUrl = window.location.pathname + window.location.search;
    if (currentUrl !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [urlReady, activeRoute, ordersSubView, productsSubView]);

  // Restore active admin tab/subview on browser back/forward navigation
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const r = params.get("route");
      const sub = params.get("sub") || params.get("subview");
      if (r === "products") {
        setActiveRoute("products");
        setProductsSubView(
          sub === "customise" || sub === "inventory" || sub === "categories"
            ? (sub as any)
            : "all"
        );
      } else if (r && ["home", "orders", "customers", "discounts", "analytics"].includes(r)) {
        setActiveRoute(r as any);
        if (r === "orders") {
          setOrdersSubView(
            sub && ["all", "tracking", "drafts", "abandoned"].includes(sub)
              ? (sub as any)
              : "all"
          );
        }
      } else {
        setActiveRoute("home");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Automatically refresh orders when navigating to the Orders section
  useEffect(() => {
    if (activeRoute === "orders") {
      fetchAdminData();
    }
  }, [activeRoute, ordersSubView]);

  // Search & Filter queries
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [categorySearchQuery, setCategorySearchQuery] = useState("");
  const [customerSearchQuery, setCustomerSearchQuery] = useState("");
  const [discountSearchQuery, setDiscountSearchQuery] = useState("");

  // Modals & Consignment Tracking State
  const [inspectOrder, setInspectOrder] = useState<AdminOrder | null>(null);
  const [trackingForm, setTrackingForm] = useState({
    fulfillmentStatus: "Processing",
    paymentStatus: "Paid",
    courier: "BlueDart Express",
    awb: "",
    estimatedDate: "",
    notes: "",
  });
  const [copiedAwb, setCopiedAwb] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedAwb(id);
      setTimeout(() => setCopiedAwb(null), 2000);
      triggerNotification(`Copied AWB "${text}" to clipboard`);
    }
  };

  const openInspectOrder = (ord: AdminOrder) => {
    router.push(`/admin/orders/${encodeURIComponent(ord.id || ord.orderNumber)}`);
  };

  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isCreateDiscountOpen, setIsCreateDiscountOpen] = useState(false);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);

  // New Creation Form Data
  const [newProductData, setNewProductData] = useState({
    name: "",
    subtitle: "Handcrafted Luxury • Sacred Kurma Atelier",
    category: "Gift Boxes",
    price: 1899,
    originalPrice: 2499,
    priceCurrency: "INR" as "INR" | "USD",
    stock: 25,
    image: "/images/product/image.png",
    description: "",
  });

  // Create Order Form State
  const [createOrderForm, setCreateOrderForm] = useState({
    customerName: "",
    customerEmail: "",
    boxTitle: "Elements in Harmony Marble Gift Box (₹3,499)",
    giftNote: "May this festive light illuminate your home sanctuary with boundless peace.",
    recipientName: "Dev & Riya Sharma",
    senderName: "The Sharma Family",
    paymentMethod: "UPI" as "UPI" | "Card" | "Net Banking" | "Cash on Delivery",
    amount: 3499,
  });

  // Handler to add a new product to catalog (Synced to Neon DB)
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductData.name.trim()) return;

    const newId =
      newProductData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") ||
      `sku-${Date.now()}`;

    const rawPrice = Number(newProductData.price) || 1899;
    const rawOriginal = Number(newProductData.originalPrice) || rawPrice * 1.25;
    const multiplier = newProductData.priceCurrency === "USD" ? 36 : 1;

    const newProduct: ProductSKU = {
      id: newId,
      name: newProductData.name.trim(),
      subtitle: newProductData.subtitle.trim() || "Handcrafted Luxury • Sacred Kurma Atelier",
      category: (newProductData.category as any) || "Gift Boxes",
      price: Math.round(rawPrice * multiplier),
      originalPrice: Math.round(rawOriginal * multiplier),
      image: newProductData.image || "/images/product/image.png",
      description:
        newProductData.description.trim() ||
        "Artisanal sacred creation handcrafted with organic essences and master craftsmanship.",
      details: [
        "Ethically sourced organic ingredients",
        "Hand-finished sacred artisan craftsmanship",
        "Complimentary deckle-edge calligraphy blessing",
      ],
      customizationFields: [],
    };

    const updatedList = [newProduct, ...productsList];
    setProductsList(updatedList);
    const updatedStock = { ...inventoryStock, [newId]: Number(newProductData.stock) || 20 };
    setInventoryStock(updatedStock);

    try {
      localStorage.setItem("kurma_admin_products", JSON.stringify(updatedList));
      localStorage.setItem("kurma_inventory_stock", JSON.stringify(updatedStock));

      await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProductData,
          id: newId,
        }),
      });
    } catch (err) {
      console.warn("Failed to persist product to Neon DB", err);
    }

    notifyProductUpdated();

    setCategories((prev) =>
      prev.map((cat) =>
        cat.title.toLowerCase().includes(newProductData.category.toLowerCase()) ||
          cat.slug.toLowerCase().includes(newProductData.category.toLowerCase())
          ? { ...cat, productCount: cat.productCount + 1 }
          : cat
      )
    );

    // Reset form
    setNewProductData({
      name: "",
      subtitle: "Handcrafted Luxury • Sacred Kurma Atelier",
      category: "Gift Boxes",
      price: 1899,
      originalPrice: 2499,
      priceCurrency: "INR" as "INR" | "USD",
      stock: 25,
      image: "/images/product/image.png",
      description: "",
    });

    setIsAddProductOpen(false);
    setActiveRoute("products");
    setProductsSubView("all");
    triggerNotification(`Creation "${newProduct.name}" added to Kurma catalog!`);
  };

  const deleteProduct = async (id: string, name: string) => {
    const updatedList = productsList.filter((p) => p.id !== id);
    setProductsList(updatedList);
    try {
      localStorage.setItem("kurma_admin_products", JSON.stringify(updatedList));
      await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch (err) {
      console.warn("Failed to delete product in Neon DB", err);
    }
    notifyProductUpdated();
    triggerNotification(`Product "${name}" removed from catalog.`);
  };

  const [newDiscountData, setNewDiscountData] = useState({
    code: "",
    type: "Amount off order" as AdminDiscount["type"],
    discountValue: "10%",
    method: "Code" as AdminDiscount["method"],
    subtitle: "10% off entire festive purchase",
    minSpend: 2500,
  });

  const [newCategoryData, setNewCategoryData] = useState({
    title: "",
    slug: "",
    targetRevenue: 50000,
  });

  const [newCustomerData, setNewCustomerData] = useState({
    name: "",
    email: "",
    location: "Mumbai, MH",
    tier: "Patron" as AdminCustomer["tier"],
  });

  // Notification Toast
  const [notification, setNotification] = useState<string | null>(null);
  const triggerNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Dynamic greeting based on current hour
  const currentHour = new Date().getHours();
  const greetingText =
    currentHour < 12 ? "Good Morning" : currentHour < 17 ? "Good Afternoon" : "Good Evening";

  // Helper: only show completed (Paid) orders or Cash on Delivery (COD) orders in main Orders/Tracking views
  const isCodOrder = (paymentMethod?: string | null) => {
    const method = (paymentMethod || "").trim().toLowerCase();
    return method === "cod" || method.includes("cash on delivery");
  };
  const isConfirmedOrCodOrder = (ord: { paymentStatus?: string | null; paymentMethod?: string | null }) =>
    ord.paymentStatus === "Paid" || isCodOrder(ord.paymentMethod);

  const visibleOrders = useMemo(
    () => orders.filter((ord) => !ord.isDraft && !ord.isAbandoned && isConfirmedOrCodOrder(ord)),
    [orders]
  );

  // Filtered Orders List
  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      // Sub-view filtering
      if (ordersSubView === "drafts" && !ord.isDraft) return false;
      if (ordersSubView === "abandoned" && !ord.isAbandoned) return false;
      if (ordersSubView === "tracking" && (ord.isDraft || ord.isAbandoned || !isConfirmedOrCodOrder(ord))) return false;
      if (ordersSubView === "all" && (ord.isDraft || ord.isAbandoned || !isConfirmedOrCodOrder(ord))) return false;

      // Status filtering
      if (orderStatusFilter !== "All") {
        if (orderStatusFilter === "Paid" && ord.paymentStatus !== "Paid") return false;
        if (orderStatusFilter === "Pending" && ord.paymentStatus !== "Pending") return false;
        if (orderStatusFilter === "Processing" && ord.fulfillmentStatus !== "Processing") return false;
        if (orderStatusFilter === "Shipped" && ord.fulfillmentStatus !== "Shipped") return false;
        if (orderStatusFilter === "Delivered" && ord.fulfillmentStatus !== "Delivered") return false;
      }

      // Search filtering
      if (orderSearchQuery.trim()) {
        const q = orderSearchQuery.toLowerCase();
        const matchesNumber = ord.orderNumber.toLowerCase().includes(q);
        const matchesCustomer = ord.customerName.toLowerCase().includes(q);
        const matchesCity = ord.city.toLowerCase().includes(q);
        const matchesCourier = ord.courier?.toLowerCase().includes(q) ?? false;
        const matchesAwb = ord.awb?.toLowerCase().includes(q) ?? false;
        return matchesNumber || matchesCustomer || matchesCity || matchesCourier || matchesAwb;
      }

      return true;
    });
  }, [orders, ordersSubView, orderStatusFilter, orderSearchQuery]);

  // Update Consignment Tracking (Status, Carrier, AWB, ETA, Transit Notes)
  const updateOrderTracking = async (
    orderId: string,
    updates: {
      fulfillmentStatus?: string;
      paymentStatus?: string;
      courier?: string;
      carrier?: string;
      awb?: string;
      trackingNumber?: string;
      estimatedDate?: string;
      notes?: string;
    }
  ) => {
    const courierVal = updates.courier || updates.carrier;
    const awbVal = updates.awb || updates.trackingNumber;
    const mergedUpdates: Partial<AdminOrder> = {
      ...(updates.fulfillmentStatus ? { fulfillmentStatus: updates.fulfillmentStatus as any } : {}),
      ...(updates.paymentStatus ? { paymentStatus: updates.paymentStatus as any } : {}),
      ...(courierVal ? { courier: courierVal } : {}),
      ...(awbVal ? { awb: awbVal } : {}),
      ...(updates.estimatedDate !== undefined ? { estimatedDate: updates.estimatedDate } : {}),
      ...(updates.notes !== undefined ? { notes: updates.notes } : {}),
    };

    setOrders((prev) => {
      const updated = prev.map((o) => (o.id === orderId ? { ...o, ...mergedUpdates } : o));
      try {
        localStorage.setItem("kurma_admin_orders", JSON.stringify(updated));
      } catch { }
      return updated;
    });

    if (inspectOrder?.id === orderId) {
      setInspectOrder((prev) => (prev ? { ...prev, ...mergedUpdates } : null));
    }

    try {
      await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, ...updates }),
      });
      fetch("/api/admin/overview")
        .then((r) => r.json())
        .then((d) => {
          if (d.metrics) setOverviewData(d);
        })
        .catch(() => { });
    } catch (err) {
      console.warn("Failed to sync tracking updates with server", err);
    }
    triggerNotification("Consignment tracking updated and live across storefront!");
  };

  // Update Order Status (Fulfillment)
  const updateOrderStatus = async (orderId: string, nextStatus: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, fulfillmentStatus: nextStatus as any } : o))
    );
    if (inspectOrder?.id === orderId) {
      setInspectOrder((prev) => (prev ? { ...prev, fulfillmentStatus: nextStatus as any } : null));
    }
    try {
      await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, fulfillmentStatus: nextStatus }),
      });
      fetch("/api/admin/overview")
        .then((r) => r.json())
        .then((d) => {
          if (d.metrics) setOverviewData(d);
        })
        .catch(() => { });
    } catch (err) {
      console.warn("Failed to update order status on server", err);
    }
    triggerNotification(`Order status updated to "${nextStatus}"`);
  };

  // Update Order Payment Status
  const updatePaymentStatus = async (orderId: string, nextStatus: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: nextStatus as any } : o))
    );
    if (inspectOrder?.id === orderId) {
      setInspectOrder((prev) => (prev ? { ...prev, paymentStatus: nextStatus as any } : null));
    }
    try {
      await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, paymentStatus: nextStatus }),
      });
      fetch("/api/admin/overview")
        .then((r) => r.json())
        .then((d) => {
          if (d.metrics) setOverviewData(d);
        })
        .catch(() => { });
    } catch (err) {
      console.warn("Failed to update payment status on server", err);
    }
    triggerNotification(`Order payment marked as "${nextStatus}"`);
  };

  // Delete Order
  const deleteOrder = async (orderId: string) => {
    if (!confirm("Are you sure you want to delete this order from records?")) return;
    try {
      if (!orderId.startsWith("ord-")) {
        const res = await fetch(`/api/admin/orders?id=${encodeURIComponent(orderId)}`, { method: "DELETE" });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          triggerNotification(data.error || "Failed to delete order. Please try again.");
          return;
        }
      }
      setOrders((prev) => {
        const updated = prev.filter((o) => o.id !== orderId);
        try {
          localStorage.setItem("kurma_admin_orders", JSON.stringify(updated));
        } catch { }
        return updated;
      });
      if (inspectOrder?.id === orderId) setInspectOrder(null);
      fetch("/api/admin/overview")
        .then((r) => r.json())
        .then((d) => {
          if (d.metrics) setOverviewData(d);
        })
        .catch(() => { });
      triggerNotification("Order deleted from records.");
    } catch (err) {
      console.warn("Failed to delete order on server", err);
      triggerNotification("Failed to delete order. Please try again.");
    }
  };

  // Handle Create Order (Synced to Neon DB)
  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const patronName = createOrderForm.customerName || (customers[0]?.name ?? "Patron");
    const patronEmail = createOrderForm.customerEmail || (customers[0]?.email ?? "patron@kurmaluxury.com");

    const payload = {
      customerName: patronName,
      customerEmail: patronEmail,
      city: "Mumbai, MH",
      boxTitle: createOrderForm.boxTitle,
      totalAmount: createOrderForm.amount,
      paymentMethod: createOrderForm.paymentMethod,
      paymentStatus: "Paid",
      fulfillmentStatus: "Processing",
      channel: "Direct Atelier",
      courier: "BlueDart Express",
      personalization: {
        recipientName: createOrderForm.recipientName,
        senderName: createOrderForm.senderName,
        giftNote: createOrderForm.giftNote,
        greetingCard: true,
      },
      items: [
        {
          sku: "pancha-5-elements",
          name: createOrderForm.boxTitle,
          price: createOrderForm.amount,
          quantity: 1,
          image: "/uploads/product-1796625730918-ex50rwp.png",
        },
      ],
    };

    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.order) {
        const newOrd: AdminOrder = {
          id: data.order.id,
          orderNumber: data.order.orderNumber,
          customerName: data.order.customerName,
          customerEmail: data.order.customerEmail,
          customerPhone: data.order.customerPhone || "+91 98200 00000",
          city: data.order.city,
          date: "Just now",
          boxTitle: data.order.boxTitle,
          boxImage: data.order.boxImage,
          itemsCount: 1,
          items: data.order.items || [],
          totalAmount: data.order.totalAmount,
          paymentMethod: data.order.paymentMethod,
          paymentStatus: data.order.paymentStatus,
          fulfillmentStatus: data.order.fulfillmentStatus,
          channel: data.order.channel,
          courier: data.order.carrier || "BlueDart Express",
          awb: data.order.trackingNumber || "BLU-9912",
          personalization: data.order.personalization || payload.personalization,
        };
        setOrders((prev) => [newOrd, ...prev]);
        fetch("/api/admin/overview")
          .then((r) => r.json())
          .then((d) => {
            if (d.metrics) setOverviewData(d);
          })
          .catch(() => { });
      }
    } catch (err) {
      console.warn("Failed to create order on server", err);
    }

    setIsCreateOrderOpen(false);
    triggerNotification("New order created and added to fulfillment queue.");
  };

  // Adjust stock counter (Synced to Neon DB)
  const updateStock = async (sku: string, delta: number) => {
    const current = inventoryStock[sku] ?? 10;
    const next = Math.max(0, current + delta);
    const updated = { ...inventoryStock, [sku]: next };
    setInventoryStock(updated);
    try {
      localStorage.setItem("kurma_inventory_stock", JSON.stringify(updated));
      await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: sku, stock: next }),
      });
    } catch (err) {
      console.warn("Failed to update stock in Neon DB", err);
    }
    notifyProductUpdated();
    triggerNotification(`Inventory updated for SKU ${sku} (${next} units)`);
  };

  // Add Category (Synced to Neon DB)
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryData.title.trim()) return;

    const newCat: AdminCategory = {
      id: `cat-${Date.now()}`,
      title: newCategoryData.title.trim(),
      slug: newCategoryData.slug.trim() || newCategoryData.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      parentId: null,
      productCount: 0,
      visible: true,
      targetRevenue: Number(newCategoryData.targetRevenue) || 50000,
      salesProgress: 0,
    };

    const updated = [...categories, newCat];
    setCategories(updated);
    try {
      localStorage.setItem("kurma_admin_categories", JSON.stringify(updated));
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCat),
      });
      const data = await res.json();
      if (data.category) {
        setCategories((prev) => prev.map((c) => (c.id === newCat.id ? data.category : c)));
      }
    } catch (err) {
      console.warn("Failed to create category on server", err);
    }

    setNewCategoryData({ title: "", slug: "", targetRevenue: 50000 });
    setIsAddCategoryOpen(false);
    triggerNotification(`Category "${newCat.title}" created.`);
  };

  // Toggle Category Visibility (Synced to Neon DB)
  const toggleCategoryVisibility = async (id: string) => {
    const target = categories.find((c) => c.id === id);
    const nextVis = target ? !target.visible : true;
    const updated = categories.map((cat) => (cat.id === id ? { ...cat, visible: nextVis } : cat));
    setCategories(updated);
    try {
      localStorage.setItem("kurma_admin_categories", JSON.stringify(updated));
      await fetch("/api/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, visible: nextVis }),
      });
    } catch (err) {
      console.warn("Failed to update category visibility on server", err);
    }
    triggerNotification("Category visibility updated in sanctuary catalog");
  };

  // Delete Category
  const deleteCategory = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to remove category "${title}"?`)) return;
    const updated = categories.filter((c) => c.id !== id);
    setCategories(updated);
    try {
      localStorage.setItem("kurma_admin_categories", JSON.stringify(updated));
      await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch (err) {
      console.warn("Failed to delete category on server", err);
    }
    triggerNotification(`Category "${title}" removed.`);
  };

  // Add Customer (Synced to Neon DB)
  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerData.name.trim()) return;

    const initials = newCustomerData.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    const newPatron: AdminCustomer = {
      id: `cust-${Date.now()}`,
      name: newCustomerData.name.trim(),
      email: newCustomerData.email.trim(),
      initials: initials || "KP",
      location: newCustomerData.location.trim() || "Mumbai, MH",
      ordersCount: 0,
      amountSpent: 0,
      subscription: "Subscribed",
      tier: newCustomerData.tier,
      lastOrderDate: "New Patron",
    };

    setCustomers((prev) => [newPatron, ...prev]);

    try {
      await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCustomerData.name.trim(),
          email: newCustomerData.email.trim(),
          password: "TempPatronPassword123!",
          city: newCustomerData.location.trim(),
          tier: newCustomerData.tier,
        }),
      });
      const res = await fetch("/api/admin/customers", { credentials: "include", cache: "no-store" });
      const data = await res.json();
      if (data.customers) setCustomers(data.customers);
    } catch (err) {
      console.warn("Could not register patron on server, stored locally", err);
    }

    setIsAddCustomerOpen(false);
    setNewCustomerData({
      name: "",
      email: "",
      location: "Mumbai, MH",
      tier: "Patron",
    });
    triggerNotification(`Patron "${newPatron.name}" enrolled.`);
  };

  // Format INR Currency
  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Filtered Customise Boxes
  const filteredCustomBoxes = useMemo(() => {
    if (!customBoxSearch.trim()) return customBoxes;
    const q = customBoxSearch.toLowerCase().trim();
    return customBoxes.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.size.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q)
    );
  }, [customBoxes, customBoxSearch]);

  // Handle Box Image File Upload
  const handleCustomBoxImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isNew: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      if (isNew) {
        setNewCustomBox((prev) => ({ ...prev, image: base64 }));
      } else if (editingCustomBox) {
        setEditingCustomBox({ ...editingCustomBox, image: base64 });
      }
    };
    reader.readAsDataURL(file);
  };

  // Save edited customise box (Synced to Neon DB)
  const handleSaveCustomBox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomBox) return;

    const updated = customBoxes.map((b) => (b.id === editingCustomBox.id ? editingCustomBox : b));
    setCustomBoxes(updated);
    try {
      localStorage.setItem("kurma_custom_boxes", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("kurma_custom_boxes_updated"));
      await fetch("/api/admin/custom-boxes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingCustomBox),
      });
    } catch (err) {
      console.warn("Failed to persist custom box to Neon DB", err);
    }
    setEditingCustomBox(null);
    triggerNotification(`Saved changes to "${editingCustomBox.title}"! Changes are live on /elements.`);
  };

  // Add new customise box (Synced to Neon DB)
  const handleAddCustomBox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomBox.title) return;

    const created: AdminCustomBox = {
      id: `box-${Date.now()}`,
      title: newCustomBox.title,
      size: newCustomBox.size || "10 x 8 x 3 cm",
      capacity: Number(newCustomBox.capacity) || 4,
      price: customBoxCurrency === "USD" ? Math.round((Number(newCustomBox.price) || 18) * 36) : (Number(newCustomBox.price) || 650),
      image: newCustomBox.image || "/uploads/product-1796626526892-93fe7oc.jpg",
      description: newCustomBox.description || "Handcrafted bespoke Kurma luxury presentation keepsake.",
      active: newCustomBox.active ?? true,
    };

    const updated = [...customBoxes, created];
    setCustomBoxes(updated);
    try {
      localStorage.setItem("kurma_custom_boxes", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("kurma_custom_boxes_updated"));
      const res = await fetch("/api/admin/custom-boxes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(created),
      });
      const data = await res.json();
      if (data.customBox) {
        setCustomBoxes((prev) => prev.map((b) => (b.id === created.id ? data.customBox : b)));
      }
    } catch (err) {
      console.warn("Failed to create custom box in Neon DB", err);
    }

    setIsAddCustomBoxOpen(false);
    setNewCustomBox({
      title: "",
      size: "8 x 8 x 4 cm",
      capacity: 4,
      price: 650,
      image: "/uploads/product-1796626526892-93fe7oc.jpg",
      description: "Royal debossed Kurma emblem rigid wooden box with plush velvet lining.",
      active: true,
    });
    triggerNotification(`Created new bespoke box "${created.title}"!`);
  };

  // Toggle Custom Box Visibility (Synced to Neon DB)
  const handleToggleCustomBoxActive = async (boxId: string) => {
    const box = customBoxes.find((b) => b.id === boxId);
    const nextActive = box ? !box.active : false;
    const updated = customBoxes.map((b) => (b.id === boxId ? { ...b, active: nextActive } : b));
    setCustomBoxes(updated);
    try {
      localStorage.setItem("kurma_custom_boxes", JSON.stringify(updated));
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("kurma_custom_boxes_updated"));
      await fetch("/api/admin/custom-boxes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: boxId, active: nextActive }),
      });
    } catch (err) {
      console.warn("Failed to update box active state in Neon DB", err);
    }
    triggerNotification("Box visibility updated on storefront customizer!");
  };

  // Delete Custom Box
  const handleDeleteCustomBox = async (boxId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete bespoke box "${title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/custom-boxes?id=${encodeURIComponent(boxId)}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        triggerNotification(data.error || `Failed to delete "${title}".`);
        return;
      }
      const updated = customBoxes.filter((b) => b.id !== boxId);
      setCustomBoxes(updated);
      try {
        localStorage.setItem("kurma_custom_boxes", JSON.stringify(updated));
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new CustomEvent("kurma_custom_boxes_updated"));
      } catch { }
      triggerNotification(`Bespoke box "${title}" deleted.`);
    } catch (err) {
      console.warn("Failed to delete custom box in Neon DB", err);
      triggerNotification(`Failed to delete "${title}". Please try again.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1A18] font-sans antialiased flex flex-col selection:bg-[#eed08e]/30 selection:text-[#072515]">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#072515] text-[#eed08e] px-4 py-3 rounded-xl shadow-2xl border border-[#eed08e]/30 animate-fade-in text-xs font-medium">
          <CheckCircle2 className="size-4 text-[#eed08e]" />
          <span>{notification}</span>
        </div>
      )}

      {/* Main Container: Desktop Side-by-Side without gaps */}
      <div className="flex-1 flex flex-col lg:flex-row w-full min-h-screen">
        {/* Mobile Backdrop Overlay */}
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-35 lg:hidden transition-opacity duration-200"
            aria-hidden="true"
          />
        )}

        {/* ==================================================================== */}
        {/* SIDEBAR NAVIGATION (Matching admin-panel/components/app-sidebar.tsx) */}
        {/* ==================================================================== */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-40 w-72 bg-white text-[#11110f] flex flex-col border-r border-black/10
            transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:sticky lg:top-0 lg:h-screen lg:shrink-0
            ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          `}
        >
          {/* Brand Header */}
          <div className="h-20 px-4 border-b border-black/10 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3.5 rounded-lg group" aria-label="Admin Dashboard">
              <div className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0 flex items-center justify-center">
                <Image
                  src="/images/logo-transparent.png"
                  alt="Kurma Logo"
                  width={80}
                  height={80}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105 pointer-events-none"
                  priority
                />
              </div>
              <div className="min-w-0 flex-1 text-left">
                <span className="font-semibold text-base sm:text-lg text-[#11110f] tracking-tight block whitespace-nowrap">
                  Admin Dashboard
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-md text-black/50 hover:text-black hover:bg-black/5"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Navigation Links (Mirrors routes.ts and nav-main.tsx with SVG branch connector) */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 text-xs">
            {/* 1. Home / Overview */}
            <button
              type="button"
              onClick={() => {
                setActiveRoute("home");
                setMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${activeRoute === "home"
                ? "bg-black/[0.08] text-black font-semibold shadow-2xs"
                : "text-black/70 hover:text-black hover:bg-black/[0.04]"
                }`}
            >
              <Home className={`size-4 ${activeRoute === "home" ? "text-black" : "text-black/55"}`} />
              <span className="flex-1 text-left">Home</span>
            </button>

            {/* 2. Orders Group (with collapsible children & SVG guide) */}
            <div className="pt-1">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute("orders");
                    setOrdersSubView("all");
                    setMobileSidebarOpen(false);
                  }}
                  className={`flex-1 flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${activeRoute === "orders" && ordersSubView === "all"
                    ? "bg-black/[0.08] text-black font-semibold shadow-2xs"
                    : "text-black/70 hover:text-black hover:bg-black/[0.04]"
                    }`}
                >
                  <Inbox className={`size-4 ${activeRoute === "orders" && ordersSubView === "all" ? "text-black" : "text-black/55"}`} />
                  <span className="text-left">Orders</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOrdersExpanded(!ordersExpanded)}
                  className="p-2 text-black/45 hover:text-black"
                >
                  <ChevronRight className={`size-3.5 transition-transform duration-200 ${ordersExpanded ? "rotate-90" : ""}`} />
                </button>
              </div>

              {ordersExpanded && (
                <div className="relative ml-5 pl-4 mt-1 space-y-0.5">
                  {/* Real SVG Tree Connector Line matching nav-main.tsx */}
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 overflow-visible text-black/25"
                    width="16"
                    height="42"
                    viewBox="0 0 16 42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M1 0 V22" />
                    <path d="M1 18 Q1 22 5 22 H12" />
                    <path d="M10 19 L13 22 L10 25" />
                  </svg>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveRoute("orders");
                      setOrdersSubView("abandoned");
                      setMobileSidebarOpen(false);
                      fetch("/api/admin/orders?subview=abandoned")
                        .then((r) => r.json())
                        .then((d) => {
                          if (Array.isArray(d.orders) && d.orders.length > 0) {
                            setOrders((prev) => {
                              const map = new Map(prev.map((o) => [o.id, o]));
                              d.orders.forEach((o: AdminOrder) => map.set(o.id, o));
                              return Array.from(map.values());
                            });
                          }
                        })
                        .catch(() => {});
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${activeRoute === "orders" && ordersSubView === "abandoned"
                      ? "text-black font-semibold bg-black/5"
                      : "text-black/65 hover:text-black hover:bg-black/5"
                      }`}
                  >
                    <span>Abandoned checkouts</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-100 text-amber-800 font-medium">
                      {orders.filter((o) => o.isAbandoned).length}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* 3. Products Group (with collapsible children & SVG guide) */}
            <div className="pt-1">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute("products");
                    setProductsSubView("all");
                    setMobileSidebarOpen(false);
                  }}
                  className={`flex-1 flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${activeRoute === "products" && productsSubView === "all"
                    ? "bg-black/[0.08] text-black font-semibold shadow-2xs"
                    : "text-black/70 hover:text-black hover:bg-black/[0.04]"
                    }`}
                >
                  <Package className={`size-4 ${activeRoute === "products" && productsSubView === "all" ? "text-black" : "text-black/55"}`} />
                  <span className="text-left">Products</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProductsExpanded(!productsExpanded)}
                  className="p-2 text-black/45 hover:text-black"
                >
                  <ChevronRight className={`size-3.5 transition-transform duration-200 ${productsExpanded ? "rotate-90" : ""}`} />
                </button>
              </div>

              {productsExpanded && (
                <div className="relative ml-5 pl-4 mt-1 space-y-0.5">
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 overflow-visible text-black/25"
                    width="16"
                    height="42"
                    viewBox="0 0 16 42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M1 0 V22" />
                    <path d="M1 18 Q1 22 5 22 H12" />
                    <path d="M10 19 L13 22 L10 25" />
                  </svg>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveRoute("products");
                      setProductsSubView("customise");
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${activeRoute === "products" && productsSubView === "customise"
                      ? "text-black font-semibold bg-black/5"
                      : "text-black/65 hover:text-black hover:bg-black/5"
                      }`}
                  >
                    <span>Customise</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#072515]/10 text-[#072515] font-semibold">Bespoke</span>
                  </button>
                </div>
              )}
            </div>

            {/* 4. Customers */}
            <button
              type="button"
              onClick={() => {
                setActiveRoute("customers");
                setMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${activeRoute === "customers"
                ? "bg-black/[0.08] text-black font-semibold shadow-2xs"
                : "text-black/70 hover:text-black hover:bg-black/[0.04]"
                }`}
            >
              <UsersRound className={`size-4 ${activeRoute === "customers" ? "text-black" : "text-black/55"}`} />
              <span className="flex-1 text-left">Customers</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-black/5 text-black/70 font-medium">
                {customers.length}
              </span>
            </button>

            {/* 5. Discounts */}
            <button
              type="button"
              onClick={() => {
                setActiveRoute("discounts");
                setMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${activeRoute === "discounts"
                ? "bg-black/[0.08] text-black font-semibold shadow-2xs"
                : "text-black/70 hover:text-black hover:bg-black/[0.04]"
                }`}
            >
              <BadgePercent className={`size-4 ${activeRoute === "discounts" ? "text-black" : "text-black/55"}`} />
              <span className="flex-1 text-left">Discounts</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-black/5 text-black/70 font-medium">
                {discounts.length}
              </span>
            </button>

            {/* 6. Analytics */}
            <button
              type="button"
              onClick={() => {
                setActiveRoute("analytics");
                setAnalyticsSubView("overview");
                setMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${activeRoute === "analytics"
                ? "bg-black/[0.08] text-black font-semibold shadow-2xs"
                : "text-black/70 hover:text-black hover:bg-black/[0.04]"
                }`}
            >
              <ChartNoAxesCombined className={`size-4 ${activeRoute === "analytics" ? "text-black" : "text-black/55"}`} />
              <span className="flex-1 text-left">Analytics</span>
            </button>
          </nav>

          {/* User Profile Footer (Matching nav-user.tsx) */}
          <div className="p-3 border-t border-black/10 bg-[#fafafa]">
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-black/10 shadow-xs hover:bg-black/[0.02] transition-colors">
              <div className="size-8 rounded-lg bg-black text-white flex items-center justify-center font-semibold text-xs shrink-0">
                {adminUser?.name ? adminUser.name.charAt(0).toUpperCase() : "A"}
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="text-xs font-semibold text-black truncate">{adminUser?.name || "Admin"}</p>
                <p className="text-[11px] text-black/50 truncate">{adminUser?.email || "admin@kurmaluxury.com"}</p>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Sign Out"
                className="p-1.5 rounded-md text-black/45 hover:text-black hover:bg-black/5 transition-colors cursor-pointer"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* ==================================================================== */}
        {/* MAIN CONTENT AREA */}
        {/* ==================================================================== */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Top Bar Navigation */}
          <header className="sticky top-0 z-30 h-20 bg-white border-b border-black/10 px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg text-black/70 hover:bg-black/5"
              >
                <Menu className="size-5" />
              </button>

              <div className="hidden sm:flex items-center gap-2 text-xs text-black/50 bg-[#fafafa] px-3 py-1.5 rounded-lg border border-black/10 w-64 lg:w-80">
                <Search className="size-3.5 text-black/40" />
                <input
                  type="text"
                  placeholder="Search and filter..."
                  className="bg-transparent outline-none w-full text-xs text-black placeholder:text-black/40"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Live status badge */}
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border bg-white shadow-2xs border-emerald-600/20 text-emerald-800">
                <span className={`size-2 rounded-full ${isDbConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                <span>{isDbConnected ? "Live Connected" : "Offline Cache"}</span>
              </div>

              {/* Sync Button */}
              <button
                type="button"
                onClick={() => fetchAdminData(true)}
                disabled={isSyncing}
                className="inline-flex h-8 items-center gap-1.5 px-3 rounded-lg border border-black/15 bg-white text-xs font-medium text-black hover:bg-black/5 transition-colors disabled:opacity-50"
                title="Refresh and sync data from Neon DB"
              >
                <RefreshCw className={`size-3 text-black ${isSyncing ? "animate-spin" : ""}`} />
                <span className="hidden md:inline">Sync DB</span>
              </button>

              <Link
                href="/"
                target="_blank"
                className="inline-flex h-8 items-center gap-1.5 px-3 rounded-lg border border-black/15 bg-white text-xs font-medium text-black hover:bg-black/5 transition-colors"
              >
                <span>View store</span>
                <ExternalLink className="size-3 text-black/50" />
              </Link>

              <button
                type="button"
                onClick={() => triggerNotification("No new unread alerts.")}
                className="relative p-2 rounded-lg text-black/70 hover:bg-black/5 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="size-4" />
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#08a7f5] ring-2 ring-white" />
              </button>
            </div>
          </header>

          {/* ================================================================== */}
          {/* ROUTE 1: HOME (OVERVIEW) — Faithful Re-creation of AdminOverview.tsx */}
          {/* ================================================================== */}
          {activeRoute === "home" && (
            <main className="min-h-full flex-1 bg-[#f5f5f5] p-4 text-black sm:p-5 space-y-4">
              {/* Top Greeting & Date Range Picker */}
              <div className="relative flex items-center justify-between gap-4">
                <div>
                  <h1 className="mt-1 text-lg font-semibold tracking-tight text-black">
                    {greetingText}, {adminUser?.name ? adminUser.name.split(" ")[0] : "Admin"}
                  </h1>
                  <p className="mt-0.5 text-xs text-black/55">
                    Here&apos;s what&apos;s happening with your store today.
                  </p>
                </div>

                <div className="relative">
                  <button
                    type="button"
                    aria-expanded={isDatePickerOpen}
                    onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/25 bg-white px-2.5 text-xs font-medium text-black/75 shadow-sm transition-colors hover:bg-black/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25"
                  >
                    <CalendarDays className="size-3.5 text-black/65" />
                    <span>{dateRangeLabel}</span>
                    <ChevronDown className="size-3.5 text-black/55" />
                  </button>

                  {/* Date Picker Popover */}
                  {isDatePickerOpen && (
                    <div className="absolute right-0 top-10 z-30 flex w-[min(680px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-black/15 bg-white shadow-xl animate-fade-in">
                      <div className="hidden w-40 shrink-0 border-r border-black/10 bg-[#fafafa] p-2 sm:block">
                        {["Today", "Yesterday", "Last 7 days", "Last 30 days", "Quarter to date", "Custom range"].map(
                          (opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setDateRangeLabel(opt);
                                setIsDatePickerOpen(false);
                                triggerNotification(`Date range set to ${opt}`);
                              }}
                              className={`w-full rounded-md px-2 py-2 text-left text-xs transition-colors hover:bg-black/5 ${opt === dateRangeLabel ? "bg-black/10 font-medium text-black" : "text-black/70"
                                }`}
                            >
                              {opt}
                            </button>
                          )
                        )}
                      </div>
                      <div className="min-w-0 flex-1 p-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-black/70">Last</span>
                          <input
                            aria-label="Number of days"
                            defaultValue="30"
                            className="h-8 w-20 rounded-md border border-black/20 px-2 outline-none focus:border-black/50 text-xs"
                          />
                          <select
                            aria-label="Date unit"
                            defaultValue="Days"
                            className="h-8 rounded-md border border-black/20 bg-white px-2 outline-none focus:border-black/50 text-xs"
                          >
                            <option>Days</option>
                            <option>Weeks</option>
                            <option>Months</option>
                          </select>
                          <label className="inline-flex items-center gap-1.5 text-black/70">
                            <input type="checkbox" defaultChecked className="accent-black" /> Include today
                          </label>
                        </div>
                        <div className="mt-5 grid grid-cols-2 gap-6 text-xs text-black/75">
                          {["June 2026", "July 2026"].map((month) => (
                            <div key={month}>
                              <p className="mb-3 text-center font-semibold text-black">{month}</p>
                              <div className="grid grid-cols-7 gap-y-2 text-center text-black/60">
                                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                                  <span key={day} className="text-[10px]">
                                    {day}
                                  </span>
                                ))}
                                {Array.from({ length: 35 }, (_, index) => {
                                  const day = index - (month === "June 2026" ? 0 : 1);
                                  return (
                                    <span
                                      key={index}
                                      className={
                                        day === 15 ? "rounded bg-black px-1 py-0.5 text-white" : "px-1 py-0.5"
                                      }
                                    >
                                      {day > 0 && day < 31 ? day : ""}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-5 flex justify-end gap-2 border-t border-black/10 pt-3">
                          <button
                            type="button"
                            onClick={() => setIsDatePickerOpen(false)}
                            className="rounded-md border border-black/20 px-3 py-1.5 text-xs text-black hover:bg-black/5"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsDatePickerOpen(false)}
                            className="rounded-md bg-black px-3 py-1.5 text-xs text-white hover:bg-black/80"
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Interactive 4 Metric Cards + Expandable Sales Chart (Exact from AdminOverview.tsx) */}
              <section className="relative rounded-xl border border-black/10 bg-white p-2 shadow-sm sm:p-3">
                <button
                  type="button"
                  aria-label={isOverviewExpanded ? "Collapse overview" : "Expand overview"}
                  aria-expanded={isOverviewExpanded}
                  onClick={() => setIsOverviewExpanded(!isOverviewExpanded)}
                  className="absolute right-3 top-3 z-10 inline-flex size-7 items-center justify-center rounded-md text-black/50 transition-colors hover:bg-black/5 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30"
                >
                  {isOverviewExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                </button>

                {/* 4 Metric Cards */}
                <div className="grid grid-cols-2 gap-2 pr-8 sm:grid-cols-4">
                  {[
                    {
                      label: "Sessions",
                      value: overviewData?.metrics.sessions ? overviewData.metrics.sessions.toLocaleString("en-IN") : "1,842",
                      change: "↘ 9%",
                    },
                    {
                      label: "Total sales",
                      value: formatINR(
                        overviewData?.metrics.totalSales ??
                        orders.filter((o) => o.paymentStatus === "Paid").reduce((acc, o) => acc + o.totalAmount, 0)
                      ),
                      change: "—",
                    },
                    {
                      label: "Orders",
                      value: overviewData?.metrics.ordersCount !== undefined ? overviewData.metrics.ordersCount.toString() : orders.length.toString(),
                      change: "—",
                    },
                    {
                      label: "Conversion rate",
                      value: `${overviewData?.metrics.conversionRate || "3.44"}%`,
                      change: "—",
                    },
                  ].map((m) => {
                    const isSelected = selectedMetric === m.label;
                    return (
                      <button
                        key={m.label}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedMetric(m.label as any)}
                        className={`relative min-h-14 rounded-lg px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25 ${isSelected ? "bg-[#f0f0f0]" : "bg-white hover:bg-black/[0.03]"
                          }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-medium text-black/75">{m.label}</p>
                          {isSelected ? <span className="text-sm text-black/45">↗</span> : null}
                        </div>
                        <p className="mt-1 text-sm font-semibold text-black">
                          {m.value} <span className="font-normal text-black/55">{m.change}</span>
                        </p>
                        {/* Mini Sparkline when collapsed */}
                        {!isOverviewExpanded && (
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 54 20"
                            className="pointer-events-none absolute bottom-2 right-3 h-5 w-14"
                            preserveAspectRatio="none"
                          >
                            <polyline
                              points={MINI_GRAPH_POINTS[m.label] || "0,18 25,10 54,4"}
                              fill="none"
                              stroke="#08a7f5"
                              strokeWidth="1.2"
                              vectorEffect="non-scaling-stroke"
                            />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Expanded Multi-Point Line Chart (Recharts) */}
                {isOverviewExpanded && (
                  <div className="mt-4 h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={
                          overviewData?.salesChartData && overviewData.salesChartData.length > 0
                            ? overviewData.salesChartData
                            : SALES_CHART_DATA
                        }
                        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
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
                          domain={[0, 60000]}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#737373", fontSize: 11 }}
                          width={48}
                          tickFormatter={(v) => (v >= 1000 ? `₹${v / 1000}k` : `₹${v}`)}
                        />
                        <Tooltip
                          cursor={{ stroke: "#d4d4d4", strokeDasharray: "3 3" }}
                          contentStyle={{
                            borderRadius: 8,
                            border: "1px solid #e5e5e5",
                            fontSize: 12,
                          }}
                          formatter={(val: any) => [formatINR(Number(val) || 0), ""]}
                        />
                        <Line
                          type="monotone"
                          dataKey="previous"
                          stroke="#8bd4f5"
                          strokeWidth={1.5}
                          strokeDasharray="4 4"
                          dot={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="current"
                          stroke="#08a7f5"
                          strokeWidth={1.8}
                          dot={false}
                          activeDot={{ r: 3 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {isOverviewExpanded && (
                  <div className="flex justify-center gap-5 pt-2 text-[11px] text-black/55">
                    <span className="inline-flex items-center gap-2">
                      <span className="size-2 rounded-full bg-[#08a7f5]" /> Jul 05–Aug 04, 2026
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="size-2 rounded-full bg-[#8bd4f5]" /> Jun 05–Jul 04, 2026
                    </span>
                  </div>
                )}
              </section>

              {/* Tasks Action Badges (from AdminOverview.tsx) */}
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute("orders");
                    setOrderStatusFilter("Processing");
                  }}
                  className="flex items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-medium hover:bg-black/[0.02] text-left transition-colors cursor-pointer"
                >
                  <span aria-hidden>▣</span>{" "}
                  <span>
                    {overviewData?.tasks?.ordersToFulfill ??
                      orders.filter((o) => o.fulfillmentStatus === "Processing").length}{" "}
                    orders to fulfil
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute("orders");
                    setOrderStatusFilter("Pending");
                  }}
                  className="flex items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-medium hover:bg-black/[0.02] text-left transition-colors cursor-pointer"
                >
                  <span aria-hidden>▱</span>{" "}
                  <span>
                    {overviewData?.tasks?.paymentsToCapture ??
                      visibleOrders.filter((o) => o.paymentStatus === "Pending").length}{" "}
                    payment to capture
                  </span>
                </button>
              </div>

              {/* 3-Column Middle Section (Exact from AdminOverview.tsx) */}
              <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr_1fr]">
                {/* Column 1: Recent Orders */}
                <section className="rounded-xl border border-black/10 bg-white p-4 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-black">Recent orders</h2>
                      <button
                        type="button"
                        onClick={() => setActiveRoute("orders")}
                        className="text-xs text-black/55 underline underline-offset-2 hover:text-black cursor-pointer"
                      >
                        View all
                      </button>
                    </div>

                    <div className="mt-3 divide-y divide-black/10">
                      {(overviewData?.recentOrders && overviewData.recentOrders.length > 0
                        ? overviewData.recentOrders
                        : orders
                      )
                        .slice(0, 3)
                        .map((ord, index) => (
                          <button
                            key={ord.id}
                            type="button"
                            onClick={() => openInspectOrder(ord)}
                            className="flex w-full items-center justify-between gap-3 py-3 text-left text-xs hover:bg-black/[0.02] transition-colors cursor-pointer"
                          >
                            <span className="font-medium text-black">{ord.orderNumber}</span>
                            <span className="text-black/55">
                              {ord.fulfillmentStatus || (index === 0 ? "Processing" : "Delivered")}
                            </span>
                            <span className="font-medium text-black">{formatINR(ord.totalAmount)}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                </section>

                {/* Column 2: Top Products */}
                <section className="rounded-xl border border-black/10 bg-white p-4 shadow-sm flex flex-col justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-black">Top products</h2>
                    <div className="mt-3 space-y-3">
                      {(overviewData?.topProducts && overviewData.topProducts.length > 0
                        ? overviewData.topProducts.map((p) => ({
                          name: p.name,
                          sales: `${p.soldCount} sold`,
                        }))
                        : [
                          { name: "Elements in Harmony Marble Box", sales: "24 sold" },
                          { name: "Solid Brass Turtle Burner", sales: "18 sold" },
                          { name: "Royal Mysore Chandan Agarbatti", sales: "12 sold" },
                        ]
                      ).map((item) => (
                        <div key={item.name} className="flex items-center justify-between gap-3 text-xs">
                          <span className="truncate text-black/70">{item.name}</span>
                          <span className="shrink-0 font-medium text-black">{item.sales}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Column 3: Quick Actions */}
                <section className="rounded-xl border border-black/10 bg-white p-4 shadow-sm flex flex-col justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-black">Quick actions</h2>
                    <div className="mt-3 grid gap-2">
                      <button
                        type="button"
                        onClick={() => router.push("/admin/products/new")}
                        className="rounded-md border border-black/15 px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-black hover:text-white cursor-pointer"
                      >
                        Add product
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveRoute("products");
                          setProductsSubView("customise");
                        }}
                        className="rounded-md border border-black/15 px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-black hover:text-white cursor-pointer"
                      >
                        Manage collection
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveRoute("customers")}
                        className="rounded-md border border-black/15 px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-black hover:text-white cursor-pointer"
                      >
                        View customers
                      </button>
                    </div>
                  </div>
                </section>
              </div>

              {/* 4 Bottom Snapshot Cards (Exact from AdminOverview.tsx) */}
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {/* 1. Store health */}
                <section className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-black">Store health</h2>
                    <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <p className="mt-3 text-2xl font-semibold text-black">98%</p>
                  <p className="mt-1 text-xs text-black/55">All systems operational</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/10">
                    <div className="h-full w-[98%] rounded-full bg-emerald-500" />
                  </div>
                </section>

                {/* 2. Traffic sources */}
                <section className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
                  <h2 className="text-sm font-semibold text-black">Traffic sources</h2>
                  <div className="mt-3 space-y-2.5 text-xs">
                    {[
                      ["Direct", "46%"],
                      ["Instagram", "32%"],
                      ["Search", "22%"],
                    ].map(([source, value]) => (
                      <div key={source}>
                        <div className="flex justify-between text-black/70">
                          <span>{source}</span>
                          <span className="font-medium text-black">{value}</span>
                        </div>
                        <div className="mt-1 h-1 rounded-full bg-black/10">
                          <div className="h-full rounded-full bg-[#08a7f5]" style={{ width: value }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 3. Inventory alerts */}
                <section className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
                  <h2 className="text-sm font-semibold text-black">Inventory alerts</h2>
                  <div className="mt-3 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-black/70">Low stock</span>
                      <span className="rounded-full bg-amber-100 px-2 py-1 font-medium text-amber-800">
                        {Object.values(inventoryStock).filter((s) => s < 10).length || 3} items
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-black/70">Out of stock</span>
                      <span className="rounded-full bg-red-100 px-2 py-1 font-medium text-red-800">
                        {Object.values(inventoryStock).filter((s) => s === 0).length} items
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRoute("products");
                        setProductsSubView("inventory");
                      }}
                      className="pt-1 text-black/55 underline underline-offset-2 hover:text-black block text-left cursor-pointer"
                    >
                      Review inventory
                    </button>
                  </div>
                </section>

                {/* 4. Customer snapshot */}
                <section className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
                  <h2 className="text-sm font-semibold text-black">Customer snapshot</h2>
                  <p className="mt-3 text-2xl font-semibold text-black">
                    {customers.length ? customers.length.toLocaleString() : "1,284"}
                  </p>
                  <p className="mt-1 text-xs text-black/55">Total customers</p>
                  <p className="mt-3 text-xs font-medium text-emerald-700">↗ 12.4% this period</p>
                </section>
              </div>
            </main>
          )}

          {/* ================================================================== */}
          {/* ROUTE 2: ORDERS (All Orders, Drafts, Abandoned Checkouts)           */}
          {/* ================================================================== */}
          {activeRoute === "orders" && (
            <main className="min-h-full flex-1 bg-[#f5f5f5] p-4 text-black sm:p-5 space-y-4">
              {/* Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h1 className="flex items-center gap-2 text-lg font-semibold text-black">
                    <Package className="size-4" />
                    <span>
                      {ordersSubView === "all"
                        ? "Orders"
                        : ordersSubView === "tracking"
                          ? "Order Tracking"
                          : ordersSubView === "drafts"
                            ? "Draft Orders"
                            : "Abandoned Checkouts"}
                    </span>
                  </h1>
                  <div className="flex items-center rounded-lg bg-black/5 p-0.5 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setOrdersSubView("all")}
                      className={`px-2.5 py-1 rounded-md transition ${ordersSubView === "all" ? "bg-white text-black shadow-xs font-semibold" : "text-black/60 hover:text-black"}`}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrdersSubView("tracking")}
                      className={`px-2.5 py-1 rounded-md transition flex items-center gap-1.5 ${ordersSubView === "tracking" ? "bg-white text-black shadow-xs font-semibold" : "text-black/60 hover:text-black"}`}
                    >
                      <Truck className="size-3 text-black/65" />
                      Tracking
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrdersSubView("drafts")}
                      className={`px-2.5 py-1 rounded-md transition ${ordersSubView === "drafts" ? "bg-white text-black shadow-xs font-semibold" : "text-black/60 hover:text-black"}`}
                    >
                      Drafts
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOrdersSubView("abandoned");
                        fetch("/api/admin/orders?subview=abandoned")
                          .then((r) => r.json())
                          .then((d) => {
                            if (Array.isArray(d.orders) && d.orders.length > 0) {
                              setOrders((prev) => {
                                const map = new Map(prev.map((o) => [o.id, o]));
                                d.orders.forEach((o: AdminOrder) => map.set(o.id, o));
                                return Array.from(map.values());
                              });
                            }
                          })
                          .catch(() => {});
                      }}
                      className={`px-2.5 py-1 rounded-md transition ${ordersSubView === "abandoned" ? "bg-white text-black shadow-xs font-semibold" : "text-black/60 hover:text-black"}`}
                    >
                      Abandoned
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => triggerNotification("Exported orders CSV successfully.")}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/5 px-3 text-xs font-medium text-black hover:bg-black/10 transition-colors"
                  >
                    <Download className="size-3.5" /> Export
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/5 px-3 text-xs font-medium text-black hover:bg-black/10 transition-colors"
                  >
                    More actions <ChevronDown className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* DEDICATED TRACKING SUBVIEW */}
              {ordersSubView === "tracking" ? (
                <div className="space-y-4">
                  {/* Tracking KPI Metric Cards */}
                  <section className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                    <div className="grid grid-cols-2 divide-x divide-y divide-black/10 sm:grid-cols-4 sm:divide-y-0">
                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">Total In Flight</p>
                        <p className="mt-1 text-sm font-semibold text-black">
                          {orders.filter((o) => !o.isDraft && !o.isAbandoned && o.fulfillmentStatus !== "Cancelled").length}{" "}
                          <span className="font-normal text-black/45">—</span>
                        </p>
                        <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
                      </div>
                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">In Transit</p>
                        <p className="mt-1 text-sm font-semibold text-black">
                          {orders.filter((o) => o.fulfillmentStatus === "Shipped" || o.fulfillmentStatus === "In Transit").length}{" "}
                          <span className="font-normal text-black/45">—</span>
                        </p>
                        <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
                      </div>
                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">Out for Delivery</p>
                        <p className="mt-1 text-sm font-semibold text-black">
                          {orders.filter((o) => o.fulfillmentStatus === "Out for Delivery").length}{" "}
                          <span className="font-normal text-black/45">—</span>
                        </p>
                        <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
                      </div>
                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">Delivered</p>
                        <p className="mt-1 text-sm font-semibold text-black">
                          {orders.filter((o) => o.fulfillmentStatus === "Delivered").length}{" "}
                          <span className="font-normal text-black/45">—</span>
                        </p>
                        <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
                      </div>
                    </div>
                  </section>

                  {/* Consignment Tracking Table */}
                  <section className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center gap-3 border-b border-black/10 px-4 py-3">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-black/75">
                        <select
                          value={orderStatusFilter}
                          onChange={(e) => setOrderStatusFilter(e.target.value)}
                          className="bg-transparent border border-black/15 rounded-md px-2 py-1 text-xs outline-none"
                        >
                          <option value="All">All statuses</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped / In Transit</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </div>

                      <div className="flex min-w-52 flex-1 items-center gap-2 text-xs text-black/50">
                        <Search className="size-3.5 text-black/40" />
                        <input
                          value={orderSearchQuery}
                          onChange={(e) => setOrderSearchQuery(e.target.value)}
                          placeholder="Search order #, customer, city, carrier, or AWB tracking #..."
                          className="w-full bg-transparent outline-none placeholder:text-black/40 text-black text-xs"
                        />
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1060px] border-collapse text-left text-xs">
                        <thead className="bg-black/[0.025] text-black/65">
                          <tr>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Order & Date</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Customer & Destination</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Carrier & Waybill (AWB)</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Fulfillment Status</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Estimated Delivery</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Latest Update</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium text-center">Tracking Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                          {filteredOrders.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="px-4 py-12 text-center text-black/50">
                                No consignments found matching your tracking search criteria.
                              </td>
                            </tr>
                          ) : (
                            filteredOrders.map((ord) => (
                              <tr key={ord.id} className="hover:bg-black/[0.02] transition-colors">
                                <td className="px-3 py-2.5">
                                  <div className="font-semibold text-black">{ord.orderNumber}</div>
                                  <div className="text-[11px] text-black/50">{ord.date}</div>
                                </td>
                                <td className="px-3 py-2.5 font-medium">
                                  <div className="text-black font-medium">{ord.customerName}</div>
                                  <div className="text-[11px] text-black/50">{ord.city}</div>
                                </td>
                                <td className="px-3 py-2.5">
                                  <div className="font-medium text-black/80">{ord.courier || "BlueDart Express"}</div>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="font-mono text-[11px] text-black/60 bg-black/5 px-1.5 py-0.5 rounded">
                                      {ord.awb || "Pending AWB"}
                                    </span>
                                    {ord.awb && (
                                      <button
                                        type="button"
                                        onClick={() => copyToClipboard(ord.awb, ord.id)}
                                        className="text-black/40 hover:text-black p-0.5"
                                        title="Copy AWB Number"
                                      >
                                        {copiedAwb === ord.id ? (
                                          <Check className="size-3 text-emerald-600" />
                                        ) : (
                                          <Copy className="size-3" />
                                        )}
                                      </button>
                                    )}
                                  </div>
                                </td>
                                <td className="px-3 py-2.5">
                                  <select
                                    value={ord.fulfillmentStatus}
                                    onChange={(e) =>
                                      updateOrderTracking(ord.id, { fulfillmentStatus: e.target.value })
                                    }
                                    className={`px-2 py-1 rounded-md text-xs font-semibold border outline-none transition cursor-pointer ${ord.fulfillmentStatus === "Delivered"
                                      ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                                      : ord.fulfillmentStatus === "Shipped" || ord.fulfillmentStatus === "In Transit"
                                        ? "bg-blue-50 border-blue-300 text-blue-800"
                                        : ord.fulfillmentStatus === "Out for Delivery"
                                          ? "bg-purple-50 border-purple-300 text-purple-800"
                                          : ord.fulfillmentStatus === "Processing"
                                            ? "bg-amber-50 border-amber-300 text-amber-800"
                                            : "bg-gray-50 border-gray-300 text-gray-800"
                                      }`}
                                  >
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Processing">Processing</option>
                                    <option value="Shipped">Shipped</option>
                                    <option value="Out for Delivery">Out for Delivery</option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Cancelled">Cancelled</option>
                                  </select>
                                </td>
                                <td className="px-3 py-2.5 text-black/70">
                                  <div className="text-[11px]">{ord.estimatedDate || "Within 2-3 business days"}</div>
                                </td>
                                <td className="px-3 py-2.5 text-black/60 max-w-xs truncate text-[11px]">
                                  {ord.notes || (
                                    ord.fulfillmentStatus === "Delivered"
                                      ? "Handed over to recipient."
                                      : ord.fulfillmentStatus === "Shipped"
                                        ? "In transit via courier hub."
                                        : "Order confirmed, preparing in store."
                                  )}
                                </td>
                                <td className="px-3 py-2.5 text-center">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => openInspectOrder(ord)}
                                      className="px-2.5 py-1 rounded bg-black/5 hover:bg-black/10 text-black font-medium text-[11px] transition"
                                    >
                                      Manage
                                    </button>
                                    <Link
                                      href={`/track-order?orderNumber=${encodeURIComponent(ord.orderNumber)}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-1 rounded bg-black/5 hover:bg-black/10 text-black/70 hover:text-black transition"
                                      title="Open Customer Tracking Page"
                                    >
                                      <ExternalLink className="size-3.5" />
                                    </Link>
                                    <button
                                      type="button"
                                      onClick={() => deleteOrder(ord.id)}
                                      className="p-1 rounded text-black/45 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                      title={`Delete ${ord.orderNumber}`}
                                      aria-label={`Delete ${ord.orderNumber}`}
                                    >
                                      <Trash2 className="size-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              ) : (
                /* STANDARD ORDERS SUBVIEW */
                <div className="space-y-4">
                  {/* Summary Strip (from admin-panel/screens/orders/page.tsx) */}
                  <section className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                    <div className="grid grid-cols-2 divide-x divide-y divide-black/10 sm:grid-cols-3 lg:grid-cols-7 lg:divide-y-0">
                      <div className="flex items-center gap-2 px-4 py-4 text-xs font-medium text-black">
                        <CalendarDays className="size-4 text-black/65" /> Today
                      </div>
                      {[
                        ["Orders", String(visibleOrders.length)],
                        ["Items ordered", String(visibleOrders.reduce((acc, o) => acc + (o.itemsCount || 1), 0))],
                        ["Returns", "₹0"],
                        ["Orders fulfilled", String(visibleOrders.filter((o) => o.fulfillmentStatus === "Shipped" || o.fulfillmentStatus === "Delivered").length)],
                        ["Orders delivered", String(visibleOrders.filter((o) => o.fulfillmentStatus === "Delivered").length)],
                        ["Order to fulfillment time", "1.4 days"],
                      ].map(([label, val]) => (
                        <div key={label} className="px-4 py-3">
                          <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">{label}</p>
                          <p className="mt-1 text-sm font-semibold text-black">{val} <span className="font-normal text-black/45">—</span></p>
                          <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Filter & Search Bar */}
                  <section className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center gap-3 border-b border-black/10 px-4 py-3">
                      <div className="flex items-center gap-1 text-xs font-medium text-black/80">
                        <select
                          value={orderStatusFilter}
                          onChange={(e) => setOrderStatusFilter(e.target.value)}
                          className="bg-transparent border-none outline-none font-medium cursor-pointer text-xs"
                        >
                          <option value="All">All statuses</option>
                          <option value="Paid">Paid</option>
                          <option value="Pending">Payment pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </div>

                      <div className="flex min-w-52 flex-1 items-center gap-2 text-sm text-black/50">
                        <Search className="size-4 text-black/45" />
                        <input
                          value={orderSearchQuery}
                          onChange={(e) => setOrderSearchQuery(e.target.value)}
                          aria-label="Search and filter orders"
                          placeholder="Search and filter"
                          className="w-full bg-transparent outline-none placeholder:text-black/45 text-black text-xs"
                        />
                      </div>
                      <button type="button" aria-label="Filter orders" className="rounded-md p-1.5 text-black/55 hover:bg-black/5">
                        <SlidersHorizontal className="size-4" />
                      </button>
                      <button type="button" aria-label="More order options" className="rounded-md p-1.5 text-black/55 hover:bg-black/5">
                        <MoreHorizontal className="size-4" />
                      </button>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[750px] border-collapse text-left text-xs">
                        <thead className="bg-black/[0.025] text-black/65">
                          <tr>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium"><input type="checkbox" aria-label="Select all orders" /></th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Order</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Date</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Customer</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium text-right">Total</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium whitespace-nowrap">Payment status</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium whitespace-nowrap">Fulfillment status</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Items</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium text-right whitespace-nowrap">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredOrders.length === 0 ? (
                            <tr>
                              <td colSpan={9} className="px-4 py-12 text-center text-black/50">
                                No orders found matching the criteria.
                              </td>
                            </tr>
                          ) : (
                            filteredOrders.map((ord) => (
                              <tr key={ord.id} className="hover:bg-black/[0.02] transition-colors">
                                <td className="border-b border-black/10 px-3 py-2.5"><input type="checkbox" aria-label={`Select ${ord.orderNumber}`} /></td>
                                <td className="border-b border-black/10 px-3 py-2.5 font-medium text-black">
                                  <Link
                                    href={`/admin/orders/${encodeURIComponent(ord.id || ord.orderNumber)}`}
                                    className="font-medium hover:underline text-left cursor-pointer inline-block"
                                    title="Click to view order details"
                                  >
                                    {ord.orderNumber}
                                  </Link>
                                </td>
                                <td className="border-b border-black/10 px-3 py-2.5 text-black/70">{ord.date}</td>
                                <td className="border-b border-black/10 px-3 py-2.5 font-medium text-black">
                                  <div>{ord.customerName}</div>
                                  <div className="text-[10px] text-black/45">{ord.city}</div>
                                </td>
                                <td className="border-b border-black/10 px-3 py-2.5 text-right font-medium text-black">{formatINR(ord.totalAmount)}</td>
                                <td className="border-b border-black/10 px-3 py-2.5 whitespace-nowrap">
                                  <span
                                    className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium ${ord.paymentStatus === "Paid"
                                      ? "bg-black/10 text-black"
                                      : "bg-amber-200 text-amber-900"
                                      }`}
                                  >
                                    {ord.paymentStatus === "Paid" ? "Paid" : "Payment pending"}
                                  </span>
                                  {ord.paymentMethod && (
                                    <div className="text-[10px] text-black/45 mt-0.5">{ord.paymentMethod}</div>
                                  )}
                                </td>
                                <td className="border-b border-black/10 px-3 py-2.5 whitespace-nowrap">
                                  <span
                                    className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium ${ord.fulfillmentStatus === "Delivered"
                                      ? "bg-emerald-200 text-emerald-900"
                                      : ord.fulfillmentStatus === "Shipped" || ord.fulfillmentStatus === "In Transit"
                                        ? "bg-blue-100 text-blue-900"
                                        : "bg-yellow-200 text-yellow-900"
                                      }`}
                                  >
                                    {ord.fulfillmentStatus || "Unfulfilled"}
                                  </span>
                                </td>
                                <td className="border-b border-black/10 px-3 py-2.5 text-black/70">{ord.itemsCount || 1} items</td>
                                <td className="border-b border-black/10 px-3 py-2.5 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => deleteOrder(ord.id)}
                                    className="inline-flex items-center justify-center p-1.5 rounded-md text-black/45 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                    title={`Delete ${ord.orderNumber}`}
                                    aria-label={`Delete ${ord.orderNumber}`}
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              )}
            </main>
          )}

          {/* ================================================================== */}
          {/* ROUTE 3: PRODUCTS (All Products, Collections, Categories, Inventory) */}
          {/* ================================================================== */}
          {activeRoute === "products" && (
            <main className="min-h-full flex-1 bg-[#f5f5f5] p-4 text-black sm:p-5 space-y-4">
              {/* Top Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h1 className="flex items-center gap-2 text-lg font-semibold text-black">
                    <Tag className="size-4" />
                    <span>
                      {productsSubView === "all"
                        ? "Products"
                        : productsSubView === "customise"
                          ? "Customise Studio"
                          : productsSubView === "inventory"
                            ? "Inventory"
                            : "Categories"}
                    </span>
                  </h1>

                  <div className="flex items-center rounded-lg bg-black/5 p-0.5 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setProductsSubView("all")}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${productsSubView === "all" ? "bg-white text-black shadow-xs font-semibold" : "text-black/60 hover:text-black"}`}
                    >
                      Products
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductsSubView("customise")}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${productsSubView === "customise" ? "bg-white text-black shadow-xs font-semibold" : "text-black/60 hover:text-black"}`}
                    >
                      Customise
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductsSubView("inventory")}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${productsSubView === "inventory" ? "bg-white text-black shadow-xs font-semibold" : "text-black/60 hover:text-black"}`}
                    >
                      Inventory
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductsSubView("categories")}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${productsSubView === "categories" ? "bg-white text-black shadow-xs font-semibold" : "text-black/60 hover:text-black"}`}
                    >
                      Categories
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/[0.06] px-3 text-xs font-medium hover:bg-black/10 transition-colors">
                    <Download className="size-3.5" /> Export
                  </button>
                  <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/[0.06] px-3 text-xs font-medium hover:bg-black/10 transition-colors">
                    <Upload className="size-3.5" /> Import
                  </button>
                  <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/[0.06] px-3 text-xs font-medium hover:bg-black/10 transition-colors">
                    More actions <ChevronDown className="size-3.5" />
                  </button>
                  {productsSubView === "all" && (
                    <button
                      type="button"
                      onClick={() => router.push("/admin/products/new")}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black px-3 text-xs font-medium text-white hover:bg-black/80 transition-colors shadow-2xs cursor-pointer"
                    >
                      <Plus className="size-3.5" /> Add product
                    </button>
                  )}
                  {productsSubView === "categories" && (
                    <button
                      type="button"
                      onClick={() => setIsAddCategoryOpen(true)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black px-3 text-xs font-medium text-white hover:bg-black/80 transition-colors shadow-2xs"
                    >
                      <Plus className="size-3.5" /> Add category
                    </button>
                  )}
                  {productsSubView === "customise" && (
                    <button
                      type="button"
                      onClick={() => router.push("/admin/customise")}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black px-3 text-xs font-medium text-white hover:bg-black/80 transition-colors shadow-2xs cursor-pointer"
                    >
                      <SlidersHorizontal className="size-3.5" /> Open Full Studio
                    </button>
                  )}
                </div>
              </div>

              {/* VIEW 3A: ALL PRODUCTS */}
              {productsSubView === "all" && (
                <>
                  {/* Summary Bar */}
                  <section className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                    <div className="grid grid-cols-2 divide-x divide-y divide-black/10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0">
                      <div className="flex items-center gap-2 px-4 py-4 text-xs font-medium text-black">
                        <CalendarDays className="size-4 text-black/65" /> 30 days
                      </div>
                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">Average sell-through rate</p>
                        <p className="mt-1 text-sm font-semibold text-black">0.08% <span className="font-normal text-black/45">—</span></p>
                        <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
                      </div>
                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">Products by days of inventory remaining</p>
                        <p className="mt-1 text-sm text-black/55">42 days avg</p>
                      </div>
                      <div className="px-4 py-3">
                        <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">ABC product analysis</p>
                        <p className="mt-1 text-sm font-semibold text-black">₹1,84,200 <span className="font-normal text-black/55">A</span></p>
                        <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
                      </div>
                    </div>
                  </section>

                  {/* Products Table */}
                  <section className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center gap-3 border-b border-black/10 px-4 py-3">
                      <button type="button" className="inline-flex items-center gap-1 text-xs font-medium text-black/80">
                        All <ChevronDown className="size-3.5" />
                      </button>
                      <div className="flex min-w-52 flex-1 items-center gap-2 text-sm text-black/50">
                        <Search className="size-4 text-black/45" />
                        <input
                          value={productSearchQuery}
                          onChange={(e) => setProductSearchQuery(e.target.value)}
                          aria-label="Search and filter products"
                          placeholder="Search and filter"
                          className="w-full bg-transparent outline-none placeholder:text-black/45 text-xs text-black"
                        />
                      </div>
                      <button type="button" aria-label="Filter products" className="rounded-md p-1.5 text-black/55 hover:bg-black/5">
                        <SlidersHorizontal className="size-4" />
                      </button>
                      <button type="button" aria-label="More product options" className="rounded-md p-1.5 text-black/55 hover:bg-black/5">
                        <MoreHorizontal className="size-4" />
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1100px] border-collapse text-left text-xs">
                        <thead className="bg-black/[0.025] text-black/65">
                          <tr>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium"><input type="checkbox" aria-label="Select all products" /></th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Product</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Status</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Inventory</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Category</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium">Channels</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium text-right">Price</th>
                            <th className="border-b border-black/10 px-3 py-2.5 font-medium text-center">Stock & Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {productsList
                            .filter((p) => p.name.toLowerCase().includes(productSearchQuery.toLowerCase()))
                            .map((prod) => {
                              const stockCount = inventoryStock[prod.id] ?? 12;
                              return (
                                <tr key={prod.id} className="hover:bg-black/[0.02] transition-colors">
                                  <td className="border-b border-black/10 px-3 py-2.5"><input type="checkbox" aria-label={`Select ${prod.name}`} /></td>
                                  <td className="border-b border-black/10 px-3 py-2.5">
                                    <div className="flex items-center gap-3 font-medium">
                                      <Image
                                        src={prod.image}
                                        alt={prod.name}
                                        width={40}
                                        height={40}
                                        className="size-10 rounded-md border border-black/10 object-cover"
                                      />
                                      <div>
                                        <button
                                          type="button"
                                          onClick={() => router.push(`/admin/products/edit?id=${encodeURIComponent(prod.id)}`)}
                                          className="font-medium text-black hover:underline text-left block"
                                          title="Click to edit product on dedicated page"
                                        >
                                          {prod.name}
                                        </button>
                                        <p className="text-[10px] text-black/50">{prod.subtitle || prod.id}</p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="border-b border-black/10 px-3 py-2.5">
                                    <span className="rounded-full bg-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-900">
                                      Active
                                    </span>
                                  </td>
                                  <td className="border-b border-black/10 px-3 py-2.5 font-medium text-black/80">
                                    {stockCount} in stock
                                  </td>
                                  <td className="border-b border-black/10 px-3 py-2.5 text-black/70">{prod.category}</td>
                                  <td className="border-b border-black/10 px-3 py-2.5 text-black/70">1</td>
                                  <td className="border-b border-black/10 px-3 py-2.5 text-right font-medium text-black">{formatINR(prod.price)}</td>
                                  <td className="border-b border-black/10 px-3 py-2.5 text-center">
                                    <div className="flex items-center justify-center gap-1.5">
                                      <div className="inline-flex items-center gap-1 border border-black/15 rounded-md px-1.5 py-0.5 bg-white">
                                        <button
                                          type="button"
                                          onClick={() => updateStock(prod.id, -1)}
                                          className="size-5 rounded hover:bg-black/10 flex items-center justify-center font-bold text-xs"
                                          title="Decrease stock"
                                        >
                                          -
                                        </button>
                                        <span className="w-6 text-center font-semibold text-xs">{stockCount}</span>
                                        <button
                                          type="button"
                                          onClick={() => updateStock(prod.id, 1)}
                                          className="size-5 rounded hover:bg-black/10 flex items-center justify-center font-bold text-xs"
                                          title="Increase stock"
                                        >
                                          +
                                        </button>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => router.push(`/admin/products/edit?id=${encodeURIComponent(prod.id)}`)}
                                        className="p-1.5 rounded-md text-black/50 hover:text-black hover:bg-black/5 transition"
                                        title="Edit product on dedicated page"
                                      >
                                        <Pencil className="size-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => deleteProduct(prod.id, prod.name)}
                                        className="p-1.5 rounded-md text-black/40 hover:text-red-600 hover:bg-red-50 transition"
                                        title="Delete product"
                                      >
                                        <Trash2 className="size-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex items-center gap-1 border-t border-black/10 px-3 py-2 text-xs text-black/60">
                      <button type="button" aria-label="Previous page" className="rounded-md bg-black/5 p-1 hover:bg-black/10"><ChevronLeft className="size-4" /></button>
                      <button type="button" aria-label="Next page" className="rounded-md bg-black/5 p-1 hover:bg-black/10"><ChevronRight className="size-4" /></button>
                      <span className="ml-1">1–{productsList.length} of {productsList.length}</span>
                    </div>
                  </section>
                </>
              )}

              {/* VIEW 3B: CUSTOMISE STUDIO (Bespoke Hampers & Packaging from /elements) */}
              {productsSubView === "customise" && (
                <section className="space-y-4">
                  {/* Hero Banner linking to full dedicated page */}
                  <div className="overflow-hidden rounded-xl border border-black/10 bg-white p-5 shadow-sm sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="space-y-1">
                      <h2 className="text-base font-semibold text-black">
                        Customise Gift Studio &amp; Keepsake Packaging
                      </h2>
                      <p className="text-xs text-black/60 max-w-xl">
                        Only administrators can edit packaging boxes, update base prices, and manage storefront catalog visibility.
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                      <a
                        href="/elements"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 px-3 rounded-lg border border-black/15 bg-white hover:bg-black/5 text-xs font-medium text-black transition-colors"
                      >
                        <span>Preview Live (/elements)</span>
                        <ExternalLink className="size-3 text-black/50" />
                      </a>
                      <button
                        type="button"
                        onClick={() => router.push("/admin/customise/edit?id=new")}
                        className="inline-flex h-8 items-center gap-1.5 px-3 rounded-lg bg-black/5 hover:bg-black/10 text-black text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Plus className="size-3.5" />
                        <span>Add Box</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => router.push("/admin/customise")}
                        className="inline-flex h-8 items-center gap-1.5 px-3.5 rounded-lg bg-black text-white text-xs font-medium hover:bg-black/80 transition-colors shadow-2xs cursor-pointer"
                      >
                        <SlidersHorizontal className="size-3.5" />
                        <span>Launch Full Studio</span>
                      </button>
                    </div>
                  </div>

                  {/* 4 Studio Metric Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="p-4 rounded-xl bg-white border border-black/10 shadow-sm">
                      <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">
                        Bespoke Trunks &amp; Boxes
                      </p>
                      <p className="mt-1 text-sm font-semibold text-black">
                        {customBoxes.length} Trunks ({customBoxes.filter((b) => b.active !== false).length} Active)
                      </p>
                      <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
                    </div>

                    <div className="p-4 rounded-xl bg-white border border-black/10 shadow-sm">
                      <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">
                        Curated Goodies Library
                      </p>
                      <p className="mt-1 text-sm font-semibold text-black">{CUSTOMIZER_GOODIES.length} Items</p>
                      <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
                    </div>

                    <div className="p-4 rounded-xl bg-white border border-black/10 shadow-sm">
                      <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">
                        Gift Personalization
                      </p>
                      <p className="mt-1 text-sm font-semibold text-black">Active (+₹350)</p>
                      <div className="mt-2 h-0.5 w-11 bg-[#55c5f7]" />
                    </div>

                    <div className="p-4 rounded-xl bg-white border border-black/10 shadow-sm">
                      <p className="text-xs font-medium text-black/65 underline decoration-dotted underline-offset-4">
                        Storefront Status
                      </p>
                      <p className="mt-1 text-sm font-semibold text-emerald-700">Live on /elements</p>
                      <div className="mt-2 h-0.5 w-11 bg-emerald-500" />
                    </div>
                  </div>

                  {/* Table of Customise Boxes with Edit Feature */}
                  <div className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                    <div className="p-4 border-b border-black/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <h3 className="text-xs font-semibold text-black">
                          Customise Gift Trunks &amp; Packaging ({filteredCustomBoxes.length})
                        </h3>
                        <p className="text-[11px] text-black/55 mt-0.5">
                          Click &quot;Edit Box&quot; to change prices, title, dimensions, or upload images.
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="relative">
                          <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-black/40" />
                          <input
                            type="text"
                            placeholder="Search boxes..."
                            value={customBoxSearch}
                            onChange={(e) => setCustomBoxSearch(e.target.value)}
                            className="pl-8 pr-3 py-1.5 rounded-lg border border-black/15 text-xs outline-none focus:border-black w-36 sm:w-48 bg-transparent"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => router.push("/admin/customise/edit?id=new")}
                          className="inline-flex h-8 items-center gap-1.5 px-3 rounded-lg bg-black text-white text-xs font-medium hover:bg-black/80 transition-colors shadow-2xs cursor-pointer"
                        >
                          <Plus className="size-3.5" />
                          <span>Add Box</span>
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-black/[0.025] text-black/65 border-b border-black/10">
                          <tr>
                            <th className="px-4 py-2.5 font-medium">Trunk / Box</th>
                            <th className="px-3 py-2.5 font-medium">Dimensions</th>
                            <th className="px-3 py-2.5 font-medium">Base Price</th>
                            <th className="px-3 py-2.5 font-medium">Store Visibility</th>
                            <th className="px-3 py-2.5 font-medium text-center">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                          {filteredCustomBoxes.map((b) => (
                            <tr key={b.id} className="hover:bg-black/[0.02] transition-colors">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <div className="relative size-11 rounded-lg overflow-hidden border border-black/10 bg-[#FAF8F5] shrink-0">
                                    <Image src={b.image} alt={b.title} fill className="object-contain p-0.5" unoptimized />
                                  </div>
                                  <div className="min-w-0 max-w-xs">
                                    <span className="font-medium text-black block truncate">{b.title}</span>
                                    <span className="text-[11px] text-black/50 line-clamp-1 block">{b.description}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="px-3 py-3 text-black/60 font-mono text-[11px] whitespace-nowrap">{b.size}</td>
                              <td className="px-3 py-3 font-medium text-black whitespace-nowrap">{formatINR(b.price)}</td>
                              <td className="px-3 py-3 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => handleToggleCustomBoxActive(b.id)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium transition cursor-pointer ${b.active !== false
                                    ? "bg-emerald-200 text-emerald-900 hover:bg-emerald-300"
                                    : "bg-black/10 text-black/70 hover:bg-black/15"
                                    }`}
                                  title="Click to toggle storefront visibility"
                                >
                                  <span className={`size-1.5 rounded-full ${b.active !== false ? "bg-emerald-600" : "bg-black/40"}`} />
                                  <span>{b.active !== false ? "Active" : "Hidden"}</span>
                                </button>
                              </td>
                              <td className="px-3 py-3 text-center whitespace-nowrap">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => router.push(`/admin/customise/edit?id=${b.id}`)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-black/5 hover:bg-black/10 text-black text-xs font-medium transition-colors cursor-pointer"
                                    title={`Edit ${b.title} on dedicated page`}
                                  >
                                    <Pencil className="size-3" />
                                    <span>Edit Box</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => router.push(`/admin/customise/edit?id=${b.id}`)}
                                    className="p-1.5 rounded-md hover:bg-black/5 text-black/40 hover:text-black transition-colors cursor-pointer"
                                    title="Open Dedicated Edit Box Page"
                                  >
                                    <ExternalLink className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCustomBox(b.id, b.title)}
                                    className="p-1.5 rounded-md text-black/45 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                    title={`Delete ${b.title}`}
                                    aria-label={`Delete ${b.title}`}
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Curated Goodies & Fragrances Library (live DB prices) */}
                  <div className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                    <div className="p-4 border-b border-black/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-semibold text-black">
                          Curated Goodies &amp; Fragrances Library ({CUSTOMIZER_GOODIES.length})
                        </h3>
                        <p className="text-[11px] text-black/55 mt-0.5">
                          Live prices synced with the catalog and shown to patrons in Step 2 of /elements.
                        </p>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-black/[0.025] text-black/65 border-b border-black/10">
                          <tr>
                            <th className="px-4 py-2.5 font-medium">Item</th>
                            <th className="px-3 py-2.5 font-medium">Category</th>
                            <th className="px-3 py-2.5 font-medium">SKU / ID</th>
                            <th className="px-3 py-2.5 font-medium text-right">Live Price</th>
                            <th className="px-3 py-2.5 font-medium text-right">Stock</th>
                            <th className="px-3 py-2.5 font-medium text-center">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                          {getCustomizerGoodies(productsList).map((g) => {
                            const liveStock = inventoryStock[g.id] ?? g.stock;
                            return (
                              <tr key={g.id} className="hover:bg-black/[0.02] transition-colors">
                                <td className="px-4 py-2.5">
                                  <div className="flex items-center gap-3">
                                    <div className="relative size-10 rounded-lg overflow-hidden border border-black/10 bg-[#FAF8F5] shrink-0">
                                      <Image src={g.image} alt={g.name} fill className="object-contain p-0.5" unoptimized />
                                    </div>
                                    <div className="min-w-0 max-w-xs">
                                      <span className="font-medium text-black block truncate">{g.name}</span>
                                      <span className="text-[11px] text-black/50 line-clamp-1 block">{g.description}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-3 py-2.5 whitespace-nowrap">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                      g.category === "Fragrances"
                                        ? "bg-amber-100 text-amber-900"
                                        : "bg-black/5 text-black/75"
                                    }`}
                                  >
                                    {g.category}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 text-black/55 font-mono text-[11px] whitespace-nowrap">{g.id}</td>
                                <td className="px-3 py-2.5 text-right font-medium text-black whitespace-nowrap">{formatINR(g.price)}</td>
                                <td className="px-3 py-2.5 text-right text-black/70 whitespace-nowrap">{liveStock}</td>
                                <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => router.push(`/admin/products/edit?id=${encodeURIComponent(g.id)}&from=customise`)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-black/5 hover:bg-black/10 text-black text-xs font-medium transition-colors cursor-pointer"
                                    title={`Edit ${g.name} in Products`}
                                  >
                                    <Pencil className="size-3" />
                                    <span>Edit Product</span>
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              )}

              {/* VIEW 3D: INVENTORY MATRIX */}
              {productsSubView === "inventory" && (
                <section className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-black">Live Inventory Matrix</h2>
                      <p className="text-xs text-black/55">Real-time stock quantities across ateliers and fulfillment centers.</p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {productsList.map((prod) => {
                      const stockCount = inventoryStock[prod.id] ?? 12;
                      const isLow = stockCount < 10;
                      return (
                        <div
                          key={prod.id}
                          className="p-3.5 rounded-xl border border-black/10 bg-white shadow-xs flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-mono text-black/50">{prod.id}</span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-medium ${isLow ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                                  }`}
                              >
                                {isLow ? "Low Stock" : "Healthy"}
                              </span>
                            </div>
                            <h4 className="mt-1 font-medium text-xs text-black line-clamp-1">{prod.name}</h4>
                            <p className="text-[11px] text-black/50">{prod.category}</p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-black/5 flex items-center justify-between">
                            <span className="text-xs font-semibold text-black">{stockCount} units</span>
                            <div className="inline-flex items-center gap-1 border border-black/15 rounded-md px-1.5 py-0.5 bg-white">
                              <button
                                type="button"
                                onClick={() => updateStock(prod.id, -1)}
                                className="size-5 rounded hover:bg-black/10 flex items-center justify-center font-bold text-xs text-black"
                              >
                                -
                              </button>
                              <span className="w-5 text-center text-xs font-semibold text-black">{stockCount}</span>
                              <button
                                type="button"
                                onClick={() => updateStock(prod.id, 1)}
                                className="size-5 rounded hover:bg-black/10 flex items-center justify-center font-bold text-xs text-black"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* VIEW 3E: CATEGORIES DIRECTORY */}
              {productsSubView === "categories" && (
                <section className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-4 py-3">
                    <div className="flex flex-1 min-w-52 items-center gap-2 text-xs text-black/50">
                      <Search className="size-3.5 text-black/40" />
                      <input
                        value={categorySearchQuery}
                        onChange={(e) => setCategorySearchQuery(e.target.value)}
                        placeholder="Search categories by title or slug..."
                        className="w-full bg-transparent outline-none text-xs text-black placeholder:text-black/40"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddCategoryOpen(true)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black px-3 text-xs font-medium text-white hover:bg-black/80 transition shadow-2xs"
                    >
                      <Plus className="size-3.5" /> Add category
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                      <thead className="bg-black/[0.025] text-black/65">
                        <tr>
                          <th className="border-b border-black/10 px-4 py-2.5 font-medium">Category</th>
                          <th className="border-b border-black/10 px-3 py-2.5 font-medium">Slug</th>
                          <th className="border-b border-black/10 px-3 py-2.5 font-medium text-center">Products</th>
                          <th className="border-b border-black/10 px-3 py-2.5 font-medium text-right">Target Revenue</th>
                          <th className="border-b border-black/10 px-3 py-2.5 font-medium text-center">Visibility</th>
                          <th className="border-b border-black/10 px-3 py-2.5 font-medium text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/5">
                        {categories
                          .filter((c) =>
                            c.title.toLowerCase().includes(categorySearchQuery.toLowerCase()) ||
                            c.slug.toLowerCase().includes(categorySearchQuery.toLowerCase())
                          )
                          .map((cat) => (
                            <tr key={cat.id} className="hover:bg-black/[0.02] transition-colors">
                              <td className="px-4 py-3 font-medium text-black">
                                <div className="flex items-center gap-2">
                                  <FolderTree className="size-4 text-black/55" />
                                  <span>{cat.title}</span>
                                </div>
                              </td>
                              <td className="px-3 py-3 font-mono text-black/60">{cat.slug}</td>
                              <td className="px-3 py-3 text-center text-black/70">
                                {productsList.filter((p) => p.category?.toLowerCase() === cat.title.toLowerCase() || p.category?.toLowerCase().includes(cat.slug.toLowerCase())).length || cat.productCount} items
                              </td>
                              <td className="px-3 py-3 text-right font-medium text-black">
                                {formatINR(cat.targetRevenue || 50000)}
                              </td>
                              <td className="px-3 py-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => toggleCategoryVisibility(cat.id)}
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition ${cat.visible !== false
                                    ? "bg-emerald-200 text-emerald-900 hover:bg-emerald-300"
                                    : "bg-black/10 text-black/70 hover:bg-black/15"
                                    }`}
                                >
                                  {cat.visible !== false ? "Visible" : "Hidden"}
                                </button>
                              </td>
                              <td className="px-3 py-3 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <Link
                                    href={`/admin/categories/edit?id=${cat.id}`}
                                    className="p-1 rounded hover:bg-black/5 text-black/60 hover:text-black"
                                    title="Edit Category"
                                  >
                                    <Pencil className="size-3.5" />
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => deleteCategory(cat.id, cat.title)}
                                    className="p-1 rounded hover:bg-red-50 text-red-500 hover:text-red-700"
                                    title="Delete Category"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </main>
          )}

          {/* ================================================================== */}
          {/* ROUTE 4: CUSTOMERS (Patrons Directory)                            */}
          {/* ================================================================== */}
          {activeRoute === "customers" && (
            <main className="min-h-full flex-1 bg-[#f5f5f5] p-4 text-black sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="flex items-center gap-2 text-lg font-semibold text-black">
                  <UsersRound className="size-4" />
                  <span>Customers</span>
                </h1>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => triggerNotification("Exported customer directory.")}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/[0.06] px-3 text-xs font-medium text-black hover:bg-black/10 transition-colors"
                  >
                    <Download className="size-3.5" /> Export
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/[0.06] px-3 text-xs font-medium text-black hover:bg-black/10 transition-colors"
                  >
                    <Upload className="size-3.5" /> Import
                  </button>
                </div>
              </div>

              <section className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
                <div className="flex flex-wrap items-center gap-3 border-b border-black/10 px-4 py-3">
                  <div className="flex min-w-52 flex-1 items-center gap-2 text-sm text-black/50">
                    <Search className="size-4 text-black/45" />
                    <input
                      value={customerSearchQuery}
                      onChange={(e) => setCustomerSearchQuery(e.target.value)}
                      aria-label="Search customers"
                      placeholder="Search customers"
                      className="w-full bg-transparent outline-none placeholder:text-black/45 text-xs text-black"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Adjust customer filters"
                    className="rounded-md p-1.5 text-black/55 hover:bg-black/5"
                  >
                    <SlidersHorizontal className="size-4" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px] border-collapse text-left text-xs">
                    <thead className="bg-black/[0.025] text-black/65">
                      <tr>
                        <th className="border-b border-black/10 px-3 py-2.5 font-medium"><input type="checkbox" aria-label="Select all customers" /></th>
                        <th className="border-b border-black/10 px-3 py-2.5 font-medium">Customer name</th>
                        <th className="border-b border-black/10 px-3 py-2.5 font-medium">Email subscription</th>
                        <th className="border-b border-black/10 px-3 py-2.5 font-medium">Location</th>
                        <th className="border-b border-black/10 px-3 py-2.5 font-medium text-center">Orders</th>
                        <th className="border-b border-black/10 px-3 py-2.5 font-medium text-right">Amount spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {customers
                        .filter(
                          (c) =>
                            c.name.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
                            c.email.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
                            c.location.toLowerCase().includes(customerSearchQuery.toLowerCase())
                        )
                        .map((c) => (
                          <tr
                            key={c.id}
                            onClick={() => router.push(`/admin/customers/${encodeURIComponent(c.id)}`)}
                            className="hover:bg-black/[0.03] transition-colors cursor-pointer group"
                            title="Click to view customer details and order history"
                          >
                            <td className="border-b border-black/10 px-3 py-3" onClick={(e) => e.stopPropagation()}>
                              <input type="checkbox" aria-label={`Select ${c.name}`} />
                            </td>
                            <td className="border-b border-black/10 px-3 py-3">
                              <Link
                                href={`/admin/customers/${encodeURIComponent(c.id)}`}
                                className="flex items-center gap-2.5 text-left group-hover:opacity-95"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="size-7 rounded-full bg-black/5 text-black font-semibold flex items-center justify-center text-xs group-hover:bg-[#28513B] group-hover:text-white transition-colors">
                                  {c.initials}
                                </div>
                                <div>
                                  <p className="font-medium text-black group-hover:text-[#072515] group-hover:underline transition-colors">
                                    {c.name}
                                  </p>
                                  <p className="text-[11px] text-black/50">{c.email}</p>
                                </div>
                              </Link>
                            </td>
                            <td className="border-b border-black/10 px-3 py-3">
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800 border border-emerald-200">
                                {c.subscription}
                              </span>
                            </td>
                            <td className="border-b border-black/10 px-3 py-3 text-black/70">{c.location}</td>
                            <td className="border-b border-black/10 px-3 py-3 text-center text-black/80 font-medium">{c.ordersCount} orders</td>
                            <td className="border-b border-black/10 px-3 py-3 text-right font-medium text-black">{formatINR(c.amountSpent)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </main>
          )}

          {/* ================================================================== */}
          {/* ROUTE 5: DISCOUNTS & FESTIVE VOUCHERS                              */}
          {/* ================================================================== */}
          {activeRoute === "discounts" && (
            <AdminDiscountsSection
              discounts={discounts}
              setDiscounts={setDiscounts}
              triggerNotification={triggerNotification}
            />
          )}

          {/* ================================================================== */}
          {/* ROUTE 6: ANALYTICS & REPORTS (Comprehensive Interactive Intelligence) */}
          {/* ================================================================== */}
          {activeRoute === "analytics" && (
            <AdminAnalyticsDashboard
              orders={orders}
              productsList={productsList}
              inventoryStock={inventoryStock}
              customBoxes={customBoxes}
              categories={categories}
              customers={customers}
              triggerNotification={triggerNotification}
              onNavigateToTab={(route, subView) => {
                setActiveRoute(route as any);
                if (subView && route === "products") setProductsSubView(subView as any);
                if (subView && route === "orders") setOrdersSubView(subView as any);
              }}
            />
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODAL 1: INSPECT ORDER & CONSIGNMENT TRACKING MANAGEMENT             */}
      {/* ==================================================================== */}
      {inspectOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 animate-fade-in">
          <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-[#eed08e]/40 flex flex-col max-h-[92vh]">
            {/* Header */}
            <div className="p-4 bg-[#072515] text-[#FAF8F5] flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#eed08e] bg-[#eed08e]/10 px-2 py-0.5 rounded border border-[#eed08e]/30">
                    {inspectOrder.orderNumber}
                  </span>
                  <span className="text-[11px] text-white/60">
                    {inspectOrder.customerName} • {inspectOrder.city}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-base text-white mt-1">{inspectOrder.boxTitle}</h3>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/track-order?orderNumber=${encodeURIComponent(inspectOrder.orderNumber)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#eed08e] text-[#072515] hover:bg-white text-xs font-semibold transition shadow-xs"
                >
                  <ExternalLink className="size-3.5" /> View Customer Tracking
                </Link>
                <button
                  type="button"
                  onClick={() => setInspectOrder(null)}
                  className="p-1 rounded-md text-white/70 hover:text-white"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Abandoned Checkout Notice */}
              {inspectOrder.isAbandoned && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-900">
                  <div className="size-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 font-bold text-xs">
                    !
                  </div>
                  <div className="space-y-0.5 text-xs">
                    <p className="font-bold">Customer Abandoned Checkout</p>
                    <p className="text-amber-800 text-[11px] leading-relaxed">
                      This customer added {inspectOrder.itemsCount} product(s) to their cart and initiated checkout, but left without completing payment. Customer contact details, cart items, and delivery address are captured below.
                    </p>
                  </div>
                </div>
              )}

              {/* Visual 5-Stage Tracking Stepper */}
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#c89e43]/30">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold text-[#072515] uppercase tracking-wider flex items-center gap-1.5">
                    <Truck className="size-3.5 text-[#c89e43]" />
                    Live Milestone Progress
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${inspectOrder.fulfillmentStatus === "Delivered"
                      ? "bg-emerald-100 text-emerald-800"
                      : inspectOrder.fulfillmentStatus === "Shipped" || inspectOrder.fulfillmentStatus === "In Transit"
                        ? "bg-blue-100 text-blue-800"
                        : inspectOrder.fulfillmentStatus === "Out for Delivery"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                  >
                    Current: {inspectOrder.fulfillmentStatus}
                  </span>
                </div>

                {/* Stepper Dots & Connector Line */}
                <div className="grid grid-cols-5 gap-1 relative text-center">
                  {[
                    { key: "Confirmed", label: "Confirmed" },
                    { key: "Processing", label: "Atelier Craft" },
                    { key: "Shipped", label: "In Transit" },
                    { key: "Out for Delivery", label: "Out for Delivery" },
                    { key: "Delivered", label: "Delivered" },
                  ].map((step, idx) => {
                    const statusOrder = ["Confirmed", "Processing", "Shipped", "Out for Delivery", "Delivered"];
                    const currentIdx = Math.max(0, statusOrder.indexOf(inspectOrder.fulfillmentStatus));
                    const isDone = idx < currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <div key={step.key} className="flex flex-col items-center">
                        <div
                          className={`size-7 rounded-full flex items-center justify-center font-bold text-[10px] transition-all shadow-xs ${isDone
                            ? "bg-emerald-700 text-white"
                            : isCurrent
                              ? "bg-[#072515] text-[#eed08e] ring-2 ring-[#c89e43] ring-offset-2 ring-offset-[#FAF8F5]"
                              : "bg-black/10 text-black/40"
                            }`}
                        >
                          {isDone ? <Check className="size-3.5" /> : idx + 1}
                        </div>
                        <span
                          className={`mt-1.5 text-[10px] font-medium leading-tight ${isCurrent ? "font-bold text-[#072515]" : isDone ? "text-emerald-800" : "text-black/40"
                            }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Tracking & Logistics Console Form */}
              <div className="p-4 rounded-xl bg-white border border-black/10 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-black/10">
                  <span className="font-semibold text-xs text-[#072515] flex items-center gap-1.5">
                    <SlidersHorizontal className="size-3.5 text-[#c89e43]" />
                    Consignment Tracking Controls (Real-Time Backend Sync)
                  </span>
                  <span className="text-[10px] text-black/50">Changes reflect on customer track page</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {/* Fulfillment Status */}
                  <div>
                    <label className="text-[10px] font-semibold text-black/70 block mb-1">
                      Tracking / Fulfillment Status
                    </label>
                    <select
                      value={trackingForm.fulfillmentStatus}
                      onChange={(e) => setTrackingForm({ ...trackingForm, fulfillmentStatus: e.target.value })}
                      className="w-full bg-[#FAF8F5] border border-black/15 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#072515] outline-none"
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Processing">Processing / Crafting in Atelier</option>
                      <option value="Shipped">Shipped / In Transit</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered & Sealed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  {/* Payment Status */}
                  <div>
                    <label className="text-[10px] font-semibold text-black/70 block mb-1">Payment Status</label>
                    <select
                      value={trackingForm.paymentStatus}
                      onChange={(e) => setTrackingForm({ ...trackingForm, paymentStatus: e.target.value })}
                      className="w-full bg-[#FAF8F5] border border-black/15 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#072515] outline-none"
                    >
                      <option value="Paid">Paid (Confirmed)</option>
                      <option value="Pending">Payment Pending</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                  </div>

                  {/* Logistics Carrier */}
                  <div>
                    <label className="text-[10px] font-semibold text-black/70 block mb-1">Logistics Courier</label>
                    <select
                      value={trackingForm.courier}
                      onChange={(e) => setTrackingForm({ ...trackingForm, courier: e.target.value })}
                      className="w-full bg-[#FAF8F5] border border-black/15 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#072515] outline-none"
                    >
                      <option value="BlueDart Express">BlueDart Express (Air Priority)</option>
                      <option value="Delhivery Air">Delhivery Air (Express 24-48h)</option>
                      <option value="DTDC Priority">DTDC Priority (Pan-India)</option>
                      <option value="FedEx Luxury">FedEx Luxury Logistics</option>
                      <option value="India Post Speed">India Post Speed Post</option>
                    </select>
                  </div>

                  {/* Waybill (AWB) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-semibold text-black/70">AWB / Waybill Number</label>
                      <button
                        type="button"
                        onClick={() => {
                          const prefix = trackingForm.courier.startsWith("Delhivery")
                            ? "DEL"
                            : trackingForm.courier.startsWith("DTDC")
                              ? "DTD"
                              : "BLU";
                          const rand = Math.floor(1000 + Math.random() * 9000);
                          const cityCode = inspectOrder.city.slice(0, 3).toUpperCase() || "IND";
                          setTrackingForm({ ...trackingForm, awb: `${prefix}-${rand}-${cityCode}` });
                        }}
                        className="text-[9px] text-[#c89e43] font-bold hover:underline"
                      >
                        Auto-Generate
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={trackingForm.awb}
                        onChange={(e) => setTrackingForm({ ...trackingForm, awb: e.target.value })}
                        placeholder="e.g. BLU-8842-MUM"
                        className="w-full bg-[#FAF8F5] border border-black/15 rounded-lg pl-2.5 pr-8 py-1.5 text-xs font-mono font-medium text-[#072515] outline-none"
                      />
                      {trackingForm.awb && (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(trackingForm.awb, "modal")}
                          className="absolute right-2 text-black/40 hover:text-black"
                          title="Copy AWB"
                        >
                          {copiedAwb === "modal" ? (
                            <Check className="size-3 text-emerald-600" />
                          ) : (
                            <Copy className="size-3" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Estimated Delivery Date */}
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-semibold text-black/70 block mb-1">
                      Estimated Delivery Date
                    </label>
                    <input
                      type="text"
                      value={trackingForm.estimatedDate}
                      onChange={(e) => setTrackingForm({ ...trackingForm, estimatedDate: e.target.value })}
                      placeholder="e.g. Aug 08, 2026 or Tomorrow by 5:00 PM"
                      className="w-full bg-[#FAF8F5] border border-black/15 rounded-lg px-2.5 py-1.5 text-xs text-[#072515] outline-none"
                    />
                  </div>
                </div>

                {/* Transit Notes */}
                <div>
                  <label className="text-[10px] font-semibold text-black/70 block mb-1">
                    Transit Milestone Notes (Visible to Customer on /track-order)
                  </label>
                  <input
                    type="text"
                    value={trackingForm.notes}
                    onChange={(e) => setTrackingForm({ ...trackingForm, notes: e.target.value })}
                    placeholder="e.g. Consignment cleared Mumbai hub; dispatched via BlueDart Flight BD-402."
                    className="w-full bg-[#FAF8F5] border border-black/15 rounded-lg px-2.5 py-1.5 text-xs text-[#072515] outline-none"
                  />
                </div>

                {/* Save Tracking Action Button */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/5">
                  <div className="flex items-center gap-1.5 text-[11px] text-black/50">
                    <Clock className="size-3 text-[#c89e43]" />
                    <span>Order Placed: {inspectOrder.date}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateOrderTracking(inspectOrder.id, {
                        fulfillmentStatus: trackingForm.fulfillmentStatus,
                        paymentStatus: trackingForm.paymentStatus,
                        courier: trackingForm.courier,
                        awb: trackingForm.awb,
                        estimatedDate: trackingForm.estimatedDate,
                        notes: trackingForm.notes,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#072515] text-[#eed08e] text-xs font-semibold hover:bg-[#072515]/90 transition shadow-2xs"
                  >
                    <Check className="size-3.5" /> Save Tracking Updates
                  </button>
                </div>
              </div>

              {/* Personalization Card Styling */}
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#c89e43]/30">
                <span className="text-[10px] font-bold text-[#c89e43] uppercase tracking-wider block mb-1">
                  Deckle-Edge Gift Card Message
                </span>
                <p className="text-sm text-[#072515]">
                  &ldquo;{inspectOrder.personalization.giftNote}&rdquo;
                </p>
                <div className="mt-3 flex justify-between text-xs text-black/60 pt-2 border-t border-black/10">
                  <span>To: <strong>{inspectOrder.personalization.recipientName}</strong></span>
                  <span>From: <strong>{inspectOrder.personalization.senderName}</strong></span>
                </div>
                {inspectOrder.personalization.monogram && (
                  <div className="mt-2 text-xs font-semibold text-[#072515]">
                    Laser Monogram: &ldquo;{inspectOrder.personalization.monogram}&rdquo;
                  </div>
                )}
              </div>

              {/* Items List */}
              <div>
                <h4 className="font-semibold text-xs text-[#072515] mb-2">Curated Items Included:</h4>
                <div className="divide-y divide-black/5 border border-black/10 rounded-xl overflow-hidden bg-white">
                  {inspectOrder.items.map((item, idx) => (
                    <div key={idx} className="p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="relative size-9 rounded overflow-hidden border border-black/10 bg-[#FAF8F5]">
                          <Image src={item.image} alt={item.name} fill className="object-cover" />
                        </div>
                        <div>
                          <p className="font-semibold text-xs text-black/80">{item.name}</p>
                          <p className="text-[10px] text-black/45">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-bold text-[#072515]">{formatINR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Patron & Destination Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-black/[0.02] rounded-xl border border-black/10">
                <div>
                  <span className="text-[10px] text-black/50 block uppercase tracking-wider font-semibold">Customer / Consignee:</span>
                  <span className="font-semibold text-sm text-[#072515] block">{inspectOrder.customerName}</span>
                  <span className="block text-[11px] text-black/60">{inspectOrder.customerEmail}</span>
                  <span className="block text-[11px] text-black/60">{inspectOrder.customerPhone}</span>
                </div>
                <div className="sm:text-right">
                  <span className="text-[10px] text-black/50 block uppercase tracking-wider font-semibold">Payment Details:</span>
                  <span className="font-semibold text-sm text-[#072515] block">{inspectOrder.paymentMethod}</span>
                  <span className="inline-block text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 mt-0.5">{inspectOrder.paymentStatus}</span>
                  <span className="block text-[11px] text-black/50 mt-1">Channel: {inspectOrder.channel}</span>
                </div>
              </div>

              {/* Shipping & Delivery Address Card */}
              {inspectOrder.shippingAddress && (
                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#c89e43]/30 text-xs">
                  <div className="flex items-center gap-1.5 mb-1.5 text-[#072515] font-semibold text-[11px] uppercase tracking-wider">
                    <MapPin className="size-3.5 text-[#c89e43]" />
                    <span>Shipping & Delivery Address</span>
                  </div>
                  {typeof inspectOrder.shippingAddress === "string" ? (
                    <p className="text-black/80">{inspectOrder.shippingAddress}</p>
                  ) : (
                    <div className="space-y-0.5 text-black/75">
                      {inspectOrder.shippingAddress.name && (
                        <p className="font-semibold text-[#072515]">{inspectOrder.shippingAddress.name}</p>
                      )}
                      {inspectOrder.shippingAddress.street && (
                        <p>{inspectOrder.shippingAddress.street}</p>
                      )}
                      <p>
                        {[
                          inspectOrder.shippingAddress.city,
                          inspectOrder.shippingAddress.state,
                          inspectOrder.shippingAddress.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      {inspectOrder.shippingAddress.country && (
                        <p className="text-black/50">{inspectOrder.shippingAddress.country}</p>
                      )}
                      {inspectOrder.shippingAddress.phone && (
                        <p className="text-[11px] text-black/60 mt-1 font-medium">
                          Contact: {inspectOrder.shippingAddress.phone}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Bottom Bar */}
            <div className="p-4 bg-[#FAF8F5] border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
              <span className="font-bold text-sm text-[#072515]">Total: {formatINR(inspectOrder.totalAmount)}</span>
              <div className="flex flex-wrap items-center gap-2">
                {inspectOrder.paymentStatus === "Pending" && (
                  <button
                    type="button"
                    onClick={() => updatePaymentStatus(inspectOrder.id, "Paid")}
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition shadow-2xs"
                  >
                    Capture Payment
                  </button>
                )}
                {inspectOrder.fulfillmentStatus !== "Shipped" && inspectOrder.fulfillmentStatus !== "In Transit" && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(inspectOrder.id, "Shipped")}
                    className="px-3 py-1.5 rounded-lg bg-[#072515] text-[#eed08e] text-xs font-semibold hover:bg-[#072515]/90 transition shadow-2xs"
                  >
                    Mark as Shipped
                  </button>
                )}
                {inspectOrder.fulfillmentStatus !== "Delivered" && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(inspectOrder.id, "Delivered")}
                    className="px-3 py-1.5 rounded-lg bg-emerald-800 text-[#eed08e] text-xs font-semibold hover:bg-emerald-900 transition shadow-2xs"
                  >
                    Mark as Delivered
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteOrder(inspectOrder.id)}
                  className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium transition"
                  title="Delete Order"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: ADD PRODUCT MODAL                                           */}
      {/* ==================================================================== */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-black/15 flex flex-col max-h-[92vh]">
            <div className="p-4 bg-[#072515] text-[#FAF8F5] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#eed08e]">Atelier Product Composer</span>
                <h3 className="font-serif font-bold text-base text-white">Add Sacred Creation to Catalog</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddProductOpen(false)}
                className="p-1 rounded-md text-white/70 hover:text-white"
              >
                <X className="size-5" />
              </button>
            </div>
            <form
              onSubmit={handleAddProduct}
              className="p-5 overflow-y-auto space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-black/75 mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Moradabad Lotus Dhoop Burner"
                  value={newProductData.name}
                  onChange={(e) => setNewProductData({ ...newProductData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-black/75 mb-1">Subtitle / Craftsmanship Tagline</label>
                <input
                  type="text"
                  placeholder="e.g. Hand-Cast Brass • Moradabad Heritage Craft"
                  value={newProductData.subtitle}
                  onChange={(e) => setNewProductData({ ...newProductData, subtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515] text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black/75 mb-1">Category</label>
                  <select
                    value={newProductData.category}
                    onChange={(e) => setNewProductData({ ...newProductData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none bg-white text-xs"
                  >
                    <option value="Gift Boxes">Gift Boxes</option>
                    <option value="Fragrances">Fragrances</option>
                    <option value="Sacred Accessories">Sacred Accessories</option>
                    <option value="Royal Mysore Chandan">Royal Mysore Chandan</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-black/75 mb-1">
                    Price ({newProductData.priceCurrency === "USD" ? "$" : "₹"}) *
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={newProductData.priceCurrency}
                      onChange={(e) => setNewProductData({ ...newProductData, priceCurrency: e.target.value as "INR" | "USD" })}
                      className="px-2.5 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515] text-xs bg-white font-medium"
                    >
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                    </select>
                    <input
                      type="number"
                      required
                      value={newProductData.price}
                      onChange={(e) => setNewProductData({ ...newProductData, price: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515] text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black/75 mb-1">
                    Compare-at MRP Price ({newProductData.priceCurrency === "USD" ? "$" : "₹"})
                  </label>
                  <input
                    type="number"
                    value={newProductData.originalPrice}
                    onChange={(e) => setNewProductData({ ...newProductData, originalPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515] text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black/75 mb-1">Initial Stock Units *</label>
                  <input
                    type="number"
                    required
                    value={newProductData.stock}
                    onChange={(e) => setNewProductData({ ...newProductData, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515] text-xs"
                  />
                </div>
              </div>

              {/* Product Image Visual Selector */}
              <div>
                <label className="block font-semibold text-black/75 mb-1.5">Select Atelier Image Thumbnail</label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {[
                    { label: "Celebration Box", path: "/images/product/image.png" },
                    { label: "Marble Trunk", path: "/uploads/product-1796625730918-ex50rwp.png" },
                    { label: "Turtle Burner", path: "/uploads/product-1796633164057-xr9qpp4.jpg" },
                    { label: "MDF Keepsake", path: "/uploads/product-1796626526892-93fe7oc.jpg" },
                  ].map((imgItem) => (
                    <button
                      key={imgItem.path}
                      type="button"
                      onClick={() => setNewProductData({ ...newProductData, image: imgItem.path })}
                      className={`relative p-1 rounded-xl border flex flex-col items-center gap-1 transition ${newProductData.image === imgItem.path
                        ? "border-[#072515] ring-2 ring-[#072515]/20 bg-[#FAF8F5]"
                        : "border-black/10 hover:border-black/30 bg-white"
                        }`}
                    >
                      <div className="relative size-12 rounded-lg overflow-hidden border border-black/10 bg-[#FAF8F5]">
                        <Image src={imgItem.path} alt={imgItem.label} fill className="object-cover" unoptimized />
                      </div>
                      <span className="text-[10px] font-medium text-black/70 truncate w-full text-center">
                        {imgItem.label}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter image URL/path or click Upload..."
                    value={newProductData.image}
                    onChange={(e) => setNewProductData({ ...newProductData, image: e.target.value })}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-black/20 outline-none focus:border-[#072515] text-xs"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-black/20 hover:border-black/40 text-xs font-semibold text-stone-700 bg-stone-50 hover:bg-stone-100 transition shrink-0">
                    <Upload className="size-3.5" /> Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const formData = new FormData();
                          formData.append("file", file);
                          const res = await fetch("/api/admin/upload", {
                            method: "POST",
                            body: formData,
                          });
                          const data = await res.json();
                          if (res.ok && data.success && data.url) {
                            setNewProductData((prev) => ({ ...prev, image: data.url }));
                            triggerNotification("Image uploaded and stored successfully!");
                          }
                        } catch {
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === "string") {
                              setNewProductData((prev) => ({ ...prev, image: reader.result as string }));
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-black/75 mb-1">Fragrance Notes & Materials</label>
                <textarea
                  rows={2}
                  placeholder="Hand-poured pure mysore sandalwood, natural temple resins, heavy sand-cast brass..."
                  value={newProductData.description}
                  onChange={(e) => setNewProductData({ ...newProductData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515] resize-none text-xs"
                />
              </div>

              <div className="pt-3 border-t border-black/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-black/20 text-xs font-medium hover:bg-black/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#072515] text-[#eed08e] text-xs font-semibold hover:bg-[#072515]/90 transition-colors shadow-sm flex items-center gap-1.5"
                >
                  <Plus className="size-3.5" /> Save Creation & Add to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* ==================================================================== */}
      {/* MODAL 4: ADD CATEGORY MODAL                                          */}
      {/* ==================================================================== */}
      {isAddCategoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-black/15">
            <div className="p-4 bg-[#072515] text-[#FAF8F5] flex items-center justify-between">
              <h3 className="font-serif font-bold text-sm text-[#eed08e]">Add Sanctuary Category</h3>
              <button type="button" onClick={() => setIsAddCategoryOpen(false)} className="text-white/60 hover:text-white">
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={handleAddCategory}
              className="p-5 space-y-3.5 text-xs"
            >
              <div>
                <label className="block font-semibold text-black/75 mb-1">Category Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sacred Ritual Dhoop"
                  value={newCategoryData.title}
                  onChange={(e) => setNewCategoryData({ ...newCategoryData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black/75 mb-1">Target Revenue (₹)</label>
                <input
                  type="number"
                  required
                  value={newCategoryData.targetRevenue}
                  onChange={(e) => setNewCategoryData({ ...newCategoryData, targetRevenue: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none"
                />
              </div>

              <div className="pt-3 border-t border-black/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddCategoryOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-black/20 text-xs font-medium hover:bg-black/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#072515] text-[#eed08e] text-xs font-semibold hover:bg-[#072515]/90"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 5: ADD PATRON CUSTOMER MODAL                                   */}
      {/* ==================================================================== */}
      {isAddCustomerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-black/15">
            <div className="p-4 bg-[#072515] text-[#FAF8F5] flex items-center justify-between">
              <h3 className="font-serif font-bold text-sm text-[#eed08e]">Enroll New Sanctuary Patron</h3>
              <button type="button" onClick={() => setIsAddCustomerOpen(false)} className="text-white/60 hover:text-white">
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={handleAddCustomer}
              className="p-5 space-y-3.5 text-xs"
            >
              <div>
                <label className="block font-semibold text-black/75 mb-1">Patron Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajesh Khurana"
                  value={newCustomerData.name}
                  onChange={(e) => setNewCustomerData({ ...newCustomerData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-black/75 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. rajesh.khurana@luxury.in"
                  value={newCustomerData.email}
                  onChange={(e) => setNewCustomerData({ ...newCustomerData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black/75 mb-1">City / State</label>
                  <input
                    type="text"
                    required
                    value={newCustomerData.location}
                    onChange={(e) => setNewCustomerData({ ...newCustomerData, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black/75 mb-1">Patron Tier</label>
                  <select
                    value={newCustomerData.tier}
                    onChange={(e) => setNewCustomerData({ ...newCustomerData, tier: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none bg-white"
                  >
                    <option>Patron</option>
                    <option>Sovereign VIP</option>
                    <option>Heritage Circle</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-black/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddCustomerOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-black/20 text-xs font-medium hover:bg-black/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#072515] text-[#eed08e] text-xs font-semibold hover:bg-[#072515]/90"
                >
                  Enroll Patron
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 6: CREATE ORDER MODAL                                          */}
      {/* ==================================================================== */}
      {isCreateOrderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-black/15">
            <div className="p-4 bg-[#072515] text-[#FAF8F5] flex items-center justify-between">
              <h3 className="font-serif font-bold text-sm text-[#eed08e]">Compose Custom Atelier Order</h3>
              <button type="button" onClick={() => setIsCreateOrderOpen(false)} className="text-white/60 hover:text-white">
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={handleCreateOrder}
              className="p-5 space-y-3.5 text-xs"
            >
              <div>
                <label className="block font-semibold text-black/75 mb-1">Select Patron</label>
                <select
                  value={createOrderForm.customerName}
                  onChange={(e) => {
                    const selected = customers.find((c) => c.name === e.target.value);
                    setCreateOrderForm({
                      ...createOrderForm,
                      customerName: e.target.value,
                      customerEmail: selected?.email || createOrderForm.customerEmail,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none bg-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-black/75 mb-1">Select Gift Suite</label>
                <select
                  value={createOrderForm.boxTitle}
                  onChange={(e) => {
                    let price = 3499;
                    if (e.target.value.includes("1,899")) price = 1899;
                    if (e.target.value.includes("1,250")) price = 1250;
                    setCreateOrderForm({
                      ...createOrderForm,
                      boxTitle: e.target.value,
                      amount: price,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none bg-white"
                >
                  <option>Elements in Harmony Marble Gift Box (₹3,499)</option>
                  <option>The Celebration Box (₹1,899)</option>
                  <option>Kurma MDF Keepsake Box (₹1,899)</option>
                  <option>Handcrafted Solid Brass Turtle Burner (₹1,250)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-black/75 mb-1">Custom Deckle-Edge Card Message</label>
                <textarea
                  rows={2}
                  value={createOrderForm.giftNote}
                  onChange={(e) => setCreateOrderForm({ ...createOrderForm, giftNote: e.target.value })}
                  placeholder="May this festive light illuminate your home sanctuary..."
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black/75 mb-1">Recipient Name</label>
                  <input
                    type="text"
                    required
                    value={createOrderForm.recipientName}
                    onChange={(e) => setCreateOrderForm({ ...createOrderForm, recipientName: e.target.value })}
                    placeholder="Recipient"
                    className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black/75 mb-1">Payment Method</label>
                  <select
                    value={createOrderForm.paymentMethod}
                    onChange={(e) => setCreateOrderForm({ ...createOrderForm, paymentMethod: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none bg-white"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Net Banking">Net Banking</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-black/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOrderOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-black/20 text-xs font-medium hover:bg-black/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#072515] text-[#eed08e] text-xs font-semibold hover:bg-[#072515]/90"
                >
                  Confirm & Create Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* EDIT CUSTOMISE BOX MODAL (ONLY ADMIN CAN EDIT) */}
      {editingCustomBox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-black/10 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-4 bg-[#072515] text-[#FAF8F5] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="size-7 rounded-lg bg-[#eed08e]/20 border border-[#eed08e]/30 flex items-center justify-center text-[#eed08e]">
                  <Pencil className="size-3.5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-sm text-[#eed08e]">Edit Customise Box</h3>
                  <p className="text-[10px] text-white/60">ID: {editingCustomBox.id} • Admin Only Configuration</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCustomBox(null)}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveCustomBox} className="p-5 space-y-4 text-xs overflow-y-auto">
              {/* Customer Step 1 Preview Card */}
              <div className="bg-[#FAF8F5] rounded-xl p-3 border border-black/10 flex items-center gap-3">
                <div className="relative size-16 rounded-lg overflow-hidden bg-white border border-black/10 shrink-0">
                  <Image src={editingCustomBox.image} alt={editingCustomBox.title} fill className="object-contain p-1" unoptimized />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] uppercase font-bold text-[#c89e43] tracking-wider block">Customer Step 1 Preview</span>
                  <h4 className="font-serif font-bold text-sm text-[#072515] truncate">{editingCustomBox.title}</h4>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-black/60">
                    <span>Size: {editingCustomBox.size}</span>
                    <span>•</span>
                    <span className="font-bold text-[#072515]">{formatINR(editingCustomBox.price)}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-black/80 mb-1">Trunk / Box Title</label>
                <input
                  type="text"
                  required
                  value={editingCustomBox.title}
                  onChange={(e) => setEditingCustomBox({ ...editingCustomBox, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black/80 mb-1">Dimensions</label>
                  <input
                    type="text"
                    value={editingCustomBox.size}
                    onChange={(e) => setEditingCustomBox({ ...editingCustomBox, size: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black/80 mb-1">Base Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={editingCustomBox.price}
                    onChange={(e) => setEditingCustomBox({ ...editingCustomBox, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515]"
                  />
                  <span className="text-[10px] text-black/45 mt-0.5 block">Empty box price</span>
                </div>
              </div>

              {/* Box Image Upload & Presets */}
              <div className="space-y-2">
                <label className="block font-semibold text-black/80">Box Image</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editingCustomBox.image}
                    onChange={(e) => setEditingCustomBox({ ...editingCustomBox, image: e.target.value })}
                    placeholder="/uploads/product-1796626526892-93fe7oc.jpg or data URL"
                    className="flex-1 px-3 py-2 rounded-lg border border-black/20 outline-none text-[11px] font-mono focus:border-[#072515]"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 font-semibold cursor-pointer shrink-0">
                    <Upload className="size-3.5" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleCustomBoxImageUpload(e, false)}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Preset Chips */}
                <div>
                  <span className="text-[10px] text-black/50 block mb-1">Or choose an atelier packaging preset:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {BOX_IMAGE_PRESETS.map((p) => (
                      <button
                        type="button"
                        key={p.url}
                        onClick={() => setEditingCustomBox({ ...editingCustomBox, image: p.url })}
                        className={`px-2 py-1 rounded-md text-[10px] border transition cursor-pointer ${editingCustomBox.image === p.url
                          ? "bg-[#072515] text-[#eed08e] border-[#072515] font-bold"
                          : "bg-white text-black/70 border-black/15 hover:border-black/40"
                          }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-black/80 mb-1">Editorial Description</label>
                <textarea
                  rows={2}
                  value={editingCustomBox.description}
                  onChange={(e) => setEditingCustomBox({ ...editingCustomBox, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none resize-none focus:border-[#072515]"
                />
              </div>

              {/* Storefront Active Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
                <div>
                  <span className="font-semibold text-[#072515] block">Storefront Visibility</span>
                  <span className="text-[11px] text-stone-500">Patrons on /elements can view &amp; customize this packaging</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingCustomBox.active !== false}
                    onChange={(e) => setEditingCustomBox({ ...editingCustomBox, active: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#072515]"></div>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-black/10">
                <button
                  type="button"
                  onClick={() => setEditingCustomBox(null)}
                  className="px-3.5 py-2 rounded-lg border border-black/15 font-medium hover:bg-black/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#072515] text-[#eed08e] font-semibold hover:bg-[#072515]/90 transition shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="size-3.5" />
                  <span>Save Box Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD CUSTOMISE BOX MODAL (ADMIN ONLY) */}
      {isAddCustomBoxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-black/10 max-h-[90vh] flex flex-col">
            <div className="p-4 bg-[#072515] text-[#FAF8F5] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="size-7 rounded-lg bg-[#eed08e]/20 border border-[#eed08e]/30 flex items-center justify-center text-[#eed08e]">
                  <Plus className="size-4" />
                </div>
                <h3 className="font-serif font-bold text-sm text-[#eed08e]">Add New Bespoke Trunk</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddCustomBoxOpen(false)}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleAddCustomBox} className="p-5 space-y-4 text-xs overflow-y-auto">
              <div>
                <label className="block font-semibold text-black/80 mb-1">Trunk / Box Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Mysore Teakwood Casket"
                  value={newCustomBox.title}
                  onChange={(e) => setNewCustomBox({ ...newCustomBox, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-black/80 mb-1">Dimensions</label>
                  <input
                    type="text"
                    placeholder="12 x 10 x 4 cm"
                    value={newCustomBox.size}
                    onChange={(e) => setNewCustomBox({ ...newCustomBox, size: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-black/80 mb-1">
                    Price ({customBoxCurrency === "USD" ? "$" : "₹"})
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={customBoxCurrency}
                      onChange={(e) => setCustomBoxCurrency(e.target.value as "INR" | "USD")}
                      className="px-2.5 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515] text-xs bg-white font-medium"
                    >
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                    </select>
                    <input
                      type="number"
                      min={0}
                      step={customBoxCurrency === "USD" ? 1 : 50}
                      value={newCustomBox.price}
                      onChange={(e) => setNewCustomBox({ ...newCustomBox, price: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none focus:border-[#072515]"
                    />
                  </div>
                </div>
              </div>

              {/* Image Selection & Upload */}
              <div className="space-y-2">
                <label className="block font-semibold text-black/80">Box Image</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCustomBox.image}
                    onChange={(e) => setNewCustomBox({ ...newCustomBox, image: e.target.value })}
                    placeholder="/uploads/product-1796626526892-93fe7oc.jpg or data URL"
                    className="flex-1 px-3 py-2 rounded-lg border border-black/20 outline-none text-[11px] font-mono focus:border-[#072515]"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 font-semibold cursor-pointer shrink-0">
                    <Upload className="size-3.5" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleCustomBoxImageUpload(e, true)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {BOX_IMAGE_PRESETS.map((p) => (
                    <button
                      type="button"
                      key={p.url}
                      onClick={() => setNewCustomBox({ ...newCustomBox, image: p.url })}
                      className={`px-2 py-1 rounded-md text-[10px] border transition cursor-pointer ${newCustomBox.image === p.url
                        ? "bg-[#072515] text-[#eed08e] border-[#072515] font-bold"
                        : "bg-white text-black/70 border-black/15 hover:border-black/40"
                        }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-black/80 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe the artisan wood craftsmanship, velvet bedding, or brass accents..."
                  value={newCustomBox.description}
                  onChange={(e) => setNewCustomBox({ ...newCustomBox, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-black/20 outline-none resize-none focus:border-[#072515]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-black/10">
                <button
                  type="button"
                  onClick={() => setIsAddCustomBoxOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-black/15 font-medium hover:bg-black/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#072515] text-[#eed08e] font-semibold hover:bg-[#072515]/90 transition shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="size-3.5" />
                  <span>Create Bespoke Trunk</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
