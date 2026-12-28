"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PRODUCTS, ProductSKU } from "@/lib/products";
import { CUSTOMIZER_GOODIES } from "@/lib/customizer-catalog";
import { notifyProductUpdated } from "@/lib/products-context";
import {
  ArrowLeft,
  Upload,
  Check,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  Package,
  Layers,
  Plus,
  X,
  ExternalLink,
  Save,
  RefreshCw,
  AlertCircle,
  Eye,
  GripVertical,
  Menu,
  Loader2,
} from "lucide-react";
import AdminSidebar from "@/components/admin/AdminSidebar";

export interface AtelierPresetImage {
  id: string;
  label: string;
  path: string;
}

const DEFAULT_PRESET_IMAGES: AtelierPresetImage[] = [
  { id: "preset-mdf", label: "MDF Keepsake", path: "/uploads/product-1796626526892-93fe7oc.jpg" },
  { id: "preset-marble", label: "Marble Trunk", path: "/uploads/product-1796625730918-ex50rwp.png" },
  { id: "preset-celebration", label: "Celebration Box", path: "/images/product/image.png" },
  { id: "preset-turtle", label: "Turtle Burner", path: "/uploads/product-1796633164057-xr9qpp4.jpg" },
  { id: "preset-temple", label: "Temple Agarbatti", path: "/images/products/agarbatti-brass-burner.jpg" },
  { id: "preset-hamper", label: "Gift Hamper Suite", path: "/images/products/agarbatti-gift-hamper.jpg" },
];

function ProductEditorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const productId = searchParams.get("id") || "mdf-gift-box";
  const fromView = searchParams.get("from");
  const backHref = fromView === "customise" ? "/admin?route=products&sub=customise" : "/admin?route=products";
  const backLabel = fromView === "customise" ? "Back to Customise" : "Back to Products";

  // Catalog products and inventory
  const [allProducts, setAllProducts] = useState<ProductSKU[]>([]);
  const [inventoryStock, setInventoryStock] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState<"Gift Boxes" | "Fragrances" | "Sacred Accessories" | string>("Gift Boxes");
  const [status, setStatus] = useState<"Active" | "Draft" | "Archived">("Active");

  // Drag and Drop Preset Images State
  const [presetList, setPresetList] = useState<AtelierPresetImage[]>(DEFAULT_PRESET_IMAGES);
  const [draggedPresetIndex, setDraggedPresetIndex] = useState<number | null>(null);
  const [dragOverPresetIndex, setDragOverPresetIndex] = useState<number | null>(null);
  const [isThumbnailDragOver, setIsThumbnailDragOver] = useState(false);
  const [price, setPrice] = useState<string>("");
  const [originalPrice, setOriginalPrice] = useState<string>("");
  const [stock, setStock] = useState<string>("");
  const [lowStockThreshold, setLowStockThreshold] = useState<string>("10");
  const [image, setImage] = useState<string>("/uploads/product-1796626526892-93fe7oc.jpg");
  const [gallery, setGallery] = useState<string[]>([]);
  const [draggedGalleryIndex, setDraggedGalleryIndex] = useState<number | null>(null);
  const [dragOverGalleryIndex, setDragOverGalleryIndex] = useState<number | null>(null);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const galleryFileInputRef = useRef<HTMLInputElement>(null);
  const [description, setDescription] = useState("");
  const [details, setDetails] = useState<string[]>([
    "Ethically sourced sacred ingredients",
    "Hand-finished sacred artisan craftsmanship",
    "Complimentary deckle-edge calligraphy blessing",
  ]);
  const [newDetailInput, setNewDetailInput] = useState("");

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Load product from backend API or localStorage / PRODUCTS fallback
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/admin/products");
        const data = await res.json();
        if (data.success && Array.isArray(data.products) && data.products.length > 0 && isMounted) {
          const catalog: ProductSKU[] = data.products.map((p: any) => ({
            id: p.id,
            name: p.name,
            subtitle: p.subtitle || "Handcrafted Luxury • Sacred Kurma Atelier",
            category: p.category || "Gift Boxes",
            price: p.price,
            originalPrice: p.originalPrice || Math.round(p.price * 1.25),
            image: p.image,
            gallery: Array.isArray(p.gallery) ? p.gallery : [],
            description: p.description || "",
            details: p.details || [
              "Ethically sourced sacred ingredients",
              "Hand-finished sacred artisan craftsmanship",
              "Complimentary deckle-edge calligraphy blessing",
            ],
            customizationFields: [],
          }));
          setAllProducts(catalog);
          if (data.inventoryStock) setInventoryStock(data.inventoryStock);

          const dbMatch = catalog.find((p) => p.id === productId);
          const customizerGoody = !dbMatch ? CUSTOMIZER_GOODIES.find((g) => g.id === productId) : undefined;
          const current = dbMatch || (customizerGoody ? {
            id: customizerGoody.id,
            name: customizerGoody.name,
            subtitle: "Handcrafted Luxury • Sacred Kurma Atelier",
            category: customizerGoody.category === "Fragrances" ? "Fragrances" : "Sacred Accessories",
            price: customizerGoody.price,
            originalPrice: Math.round(customizerGoody.price * 1.25),
            image: customizerGoody.image,
            gallery: [],
            description: customizerGoody.description,
            details: ["Handcrafted Kurma atelier creation"],
            customizationFields: [],
          } : catalog[0]);
          if (current) {
            setName(current.name);
            setSubtitle(current.subtitle || "Handcrafted Luxury • Sacred Kurma Atelier");
            setCategory(current.category);
            setPrice(current.price !== undefined && current.price !== null ? String(current.price) : "");
            setOriginalPrice(current.originalPrice ? String(current.originalPrice) : "");
            const nextStock = data.inventoryStock?.[current.id] ?? customizerGoody?.stock;
            setStock(nextStock !== undefined && nextStock !== null ? String(nextStock) : "");
            setImage(current.image || "/images/product/image.png");
            setGallery(Array.isArray(current.gallery) ? current.gallery : []);
            setDescription(current.description || "");
            if (current.details && current.details.length > 0) {
              setDetails(current.details);
            }
          }
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.warn("Could not fetch product from backend API, using local fallback", err);
      }

      try {
        let catalog: ProductSKU[] = PRODUCTS;
        const stored = localStorage.getItem("kurma_admin_products");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            catalog = parsed;
          }
        }
        if (isMounted) setAllProducts(catalog);

        let stockMap: Record<string, number> = {
          "mdf-gift-box": 12,
          "marble-gift-box": 8,
          "brass-turtle-holder": 19,
          "fragrance-earth": 6,
          "fragrance-water": 42,
          "fragrance-fire": 31,
          "fragrance-air": 55,
          "fragrance-space": 24,
        };
        const storedStock = localStorage.getItem("kurma_inventory_stock");
        if (storedStock) {
          stockMap = { ...stockMap, ...JSON.parse(storedStock) };
        }
        if (isMounted) setInventoryStock(stockMap);

        // Load saved atelier preset image order if present
        const storedPresets = localStorage.getItem("kurma_atelier_presets");
        if (storedPresets) {
          const parsed = JSON.parse(storedPresets);
          if (Array.isArray(parsed) && parsed.length > 0 && isMounted) {
            setPresetList(parsed);
          }
        }

        // Find current product
        const current = catalog.find((p) => p.id === productId) || catalog[0];
        if (current && isMounted) {
          setName(current.name);
          setSubtitle(current.subtitle || "Handcrafted Luxury • Sacred Kurma Atelier");
          setCategory(current.category);
          setPrice(current.price !== undefined && current.price !== null ? String(current.price) : "");
          setOriginalPrice(current.originalPrice ? String(current.originalPrice) : "");
          setStock(stockMap[current.id] !== undefined ? String(stockMap[current.id]) : "");
          setImage(current.image || "/images/product/image.png");
          setDescription(current.description || "");
          if (current.details && current.details.length > 0) {
            setDetails(current.details);
          }
        }
      } catch {} finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, [productId]);

  // Handle Image File Upload (Stored in public/uploads with data URL fallback)
  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      triggerToast("Please select a valid image file (PNG, JPG, WEBP).");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        setImage(data.url);
        triggerToast("Image uploaded and stored successfully!");
      } else {
        throw new Error(data.error || "Upload failed");
      }
    } catch {
      // Fallback to client data URL
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setImage(reader.result);
          triggerToast("Image loaded preview!");
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setIsUploading(false);
    }
  };

  // Drag and drop reordering handlers for atelier presets
  const handlePresetDragStart = (e: React.DragEvent, index: number) => {
    setDraggedPresetIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handlePresetDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverPresetIndex !== index) {
      setDragOverPresetIndex(index);
    }
  };

  const handlePresetDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();

    // If external file dropped directly onto a preset slot
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            const newPreset: AtelierPresetImage = {
              id: `custom-${Date.now()}`,
              label: file.name.replace(/\.[^/.]+$/, "").slice(0, 16),
              path: reader.result,
            };
            const updated = [...presetList];
            updated.splice(targetIndex, 0, newPreset);
            setPresetList(updated);
            setImage(reader.result);
            try {
              localStorage.setItem("kurma_atelier_presets", JSON.stringify(updated));
            } catch {}
            triggerToast(`Added and moved "${newPreset.label}" to position ${targetIndex + 1}!`);
          }
        };
        reader.readAsDataURL(file);
      }
      setDraggedPresetIndex(null);
      setDragOverPresetIndex(null);
      return;
    }

    // Normal internal drag and drop reordering
    if (draggedPresetIndex === null || draggedPresetIndex === targetIndex) {
      setDraggedPresetIndex(null);
      setDragOverPresetIndex(null);
      return;
    }

    const updated = [...presetList];
    const [movedItem] = updated.splice(draggedPresetIndex, 1);
    updated.splice(targetIndex, 0, movedItem);

    setPresetList(updated);
    setDraggedPresetIndex(null);
    setDragOverPresetIndex(null);

    try {
      localStorage.setItem("kurma_atelier_presets", JSON.stringify(updated));
    } catch {}

    triggerToast(`Moved "${movedItem.label}" to position ${targetIndex + 1}!`);
  };

  const handlePresetDragEnd = () => {
    setDraggedPresetIndex(null);
    setDragOverPresetIndex(null);
  };

  // Drag and drop onto main product thumbnail
  const handleThumbnailDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsThumbnailDragOver(false);

    // If file dragged from computer
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        setIsUploading(true);
        try {
          const formData = new FormData();
          formData.append("file", file);
          const res = await fetch("/api/admin/upload", {
            method: "POST",
            body: formData,
          });
          const data = await res.json();
          if (res.ok && data.success && data.url) {
            setImage(data.url);
            triggerToast("Thumbnail uploaded and saved to uploads!");
          } else {
            throw new Error(data.error || "Upload failed");
          }
        } catch {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === "string") {
              setImage(reader.result);
              triggerToast("Thumbnail updated from dropped image file!");
            }
          };
          reader.readAsDataURL(file);
        } finally {
          setIsUploading(false);
        }
      }
      return;
    }

    // If preset dragged and dropped onto thumbnail
    if (draggedPresetIndex !== null && presetList[draggedPresetIndex]) {
      const droppedPreset = presetList[draggedPresetIndex];
      setImage(droppedPreset.path);
      triggerToast(`Set "${droppedPreset.label}" as current product thumbnail!`);
      setDraggedPresetIndex(null);
      setDragOverPresetIndex(null);
    }
  };

  // Add bullet point
  const handleAddDetail = () => {
    if (!newDetailInput.trim()) return;
    setDetails([...details, newDetailInput.trim()]);
    setNewDetailInput("");
  };

  // Remove bullet point
  const handleRemoveDetail = (index: number) => {
    setDetails(details.filter((_, i) => i !== index));
  };

  // Save changes to backend API and database
  const handleSaveProduct = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      triggerToast("Product title cannot be empty.");
      return;
    }

    setIsSaving(true);
    try {
      const updatedCatalog = allProducts.map((p) =>
        p.id === productId
          ? {
              ...p,
              name: name.trim(),
              subtitle: subtitle.trim(),
              category: category as any,
              price: Number(price) || p.price,
              originalPrice: Number(originalPrice) || p.originalPrice,
              image: image || p.image,
              gallery,
              description: description.trim() || p.description,
              details: details.length > 0 ? details : p.details,
            }
          : p
      );

      const updatedStockMap = {
        ...inventoryStock,
        [productId]: Number(stock) || 0,
      };

      setAllProducts(updatedCatalog);
      setInventoryStock(updatedStockMap);

      localStorage.setItem("kurma_admin_products", JSON.stringify(updatedCatalog));
      localStorage.setItem("kurma_inventory_stock", JSON.stringify(updatedStockMap));

      // Call backend API to persist in Neon DB
      let savedToDb = false;
      try {
        const res = await fetch("/api/admin/products", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: productId,
            name: name.trim(),
            subtitle: subtitle.trim(),
            category,
            price: Number(price),
            originalPrice: Number(originalPrice),
            stock: Number(stock),
            image,
            gallery,
            description: description.trim(),
            details: details.length > 0 ? details : undefined,
          }),
        });
        const resData = await res.json();
        if (res.ok && resData.success) {
          savedToDb = true;
        } else {
          console.warn("Backend API warning:", resData.error);
        }
      } catch (apiErr) {
        console.warn("Failed to update product in Neon DB, saved locally", apiErr);
      }

      notifyProductUpdated();
      triggerToast(
        savedToDb
          ? `Saved "${name}" successfully to database & synced!`
          : `Saved "${name}" successfully!`
      );
      setIsSaving(false);
    } catch {
      setIsSaving(false);
      triggerToast("Error saving product changes.");
    }
  };

  const currentProduct = allProducts.find((p) => p.id === productId) || allProducts[0];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F6F5F1] text-stone-900 font-sans flex flex-col lg:flex-row antialiased">
        <AdminSidebar
          currentRoute="products"
          currentSubView={fromView === "customise" ? "customise" : "all"}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center space-y-3">
            <Loader2 className="size-8 animate-spin text-[#28513B] mx-auto" />
            <p className="font-serif text-sm font-semibold text-[#072515]">
              Loading product details...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-stone-900 font-sans selection:bg-[#eed08e] selection:text-[#072515] flex flex-col lg:flex-row antialiased">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#28513B] text-white text-xs font-semibold shadow-2xl border border-white/20 animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="size-4 text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Dashboard Sidebar Navigation */}
      <AdminSidebar
        currentRoute="products"
        currentSubView={fromView === "customise" ? "customise" : "all"}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-24">
        {/* Top Sticky Command Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-black/10 px-4 sm:px-8 py-3.5">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-black/15 bg-white text-black hover:bg-black/5 transition"
                aria-label="Open Sidebar Menu"
              >
                <Menu className="size-4" />
              </button>

              <Link
                href={backHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/15 bg-white hover:bg-black/5 text-xs font-semibold text-black/80 transition"
              >
                <ArrowLeft className="size-3.5" />
                <span>{backLabel}</span>
              </Link>
            </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            {/* Switch Product Selector Dropdown */}
            <select
              value={productId}
              onChange={(e) =>
                router.push(
                  `/admin/products/edit?id=${encodeURIComponent(e.target.value)}${fromView === "customise" ? "&from=customise" : ""}`
                )
              }
              className="px-2.5 py-1.5 rounded-lg border border-black/20 bg-white text-xs outline-none text-black/75 hidden md:block"
            >
              {allProducts.map((prod) => (
                <option key={prod.id} value={prod.id}>
                  Switch SKU: {prod.name.slice(0, 28)}...
                </option>
              ))}
            </select>

            <Link
              href={backHref}
              className="px-3 py-1.5 rounded-lg border border-black/20 text-xs font-medium hover:bg-black/5 transition"
            >
              Discard
            </Link>

            <button
              type="button"
              onClick={() => handleSaveProduct()}
              disabled={isSaving}
              className="px-4 py-1.5 rounded-lg bg-[#28513B] text-white text-xs font-semibold hover:bg-[#28513B]/90 transition shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="size-3.5 text-white" />
              <span>{isSaving ? "Saving Creation..." : "Save Product Changes"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Form Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-6">
        <form onSubmit={handleSaveProduct} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ================================================================= */}
          {/* LEFT 8 COLUMNS: MAIN CONTENT & IMAGE UPLOAD                       */}
          {/* ================================================================= */}
          <div className="lg:col-span-8 space-y-6">
            {/* Card 1: Title & Description */}
            <section className="bg-white rounded-2xl border border-black/10 shadow-xs p-5 sm:p-6 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#072515] pb-2 border-b border-black/5">
                Product Title & Craftsmanship
              </h2>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1.5">
                  Product Name / Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Royal Moradabad Lotus Dhoop Burner"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 focus:border-[#072515] focus:ring-1 focus:ring-[#072515] text-sm outline-none bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1.5">
                  Artisanal Subtitle & Heritage Tagline
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Pure Fragrance • Higher Consciousness"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 focus:border-[#072515] focus:ring-1 focus:ring-[#072515] text-xs outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1.5">
                  Artisanal Description & Sacred Heritage
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed artisanal backstory, spiritual significance, and craftsmanship techniques..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 focus:border-[#072515] focus:ring-1 focus:ring-[#072515] text-xs outline-none resize-y bg-white"
                />
              </div>
            </section>

            {/* Card 2: Image Upload Feature (Dedicated Section) */}
            <section className="bg-white rounded-2xl border border-black/10 shadow-xs p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between pb-2 border-b border-black/5">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#072515]">
                    Product Media &amp; Image Upload
                  </h2>
                  <p className="text-[11px] text-black/55 mt-0.5">
                    Upload high-resolution photography or select from Kurma atelier library.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-black/40">PNG, JPG, WEBP</span>
              </div>

              {/* Main Image Upload Drop Zone */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                {/* Active Image Preview Box with Drop Support */}
                <div className="sm:col-span-5 flex flex-col items-center">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "copy";
                      setIsThumbnailDragOver(true);
                    }}
                    onDragLeave={() => setIsThumbnailDragOver(false)}
                    onDrop={handleThumbnailDrop}
                    className={`relative w-full aspect-square rounded-2xl overflow-hidden border-2 transition-all duration-200 ${
                      isThumbnailDragOver
                        ? "border-[#072515] ring-4 ring-[#072515]/20 scale-[1.02] bg-[#eed08e]/20"
                        : "border-black/10 bg-[#FAF8F5] shadow-xs"
                    } group`}
                  >
                    <Image
                      src={image}
                      alt={name || "Product image"}
                      fill
                      unoptimized={image.startsWith("data:")}
                      className="object-cover"
                    />
                    {isThumbnailDragOver && (
                      <div className="absolute inset-0 bg-[#072515]/80 backdrop-blur-xs flex flex-col items-center justify-center text-[#eed08e] p-4 text-center z-20 animate-in fade-in">
                        <Upload className="size-8 mb-2" />
                        <p className="text-xs font-bold">Drop to Set as Primary Thumbnail</p>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 z-10">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-white text-black text-xs font-semibold hover:bg-white/90 shadow-sm"
                      >
                        Replace Image
                      </button>
                    </div>
                  </div>
                  <span className="text-[10px] text-black/50 mt-1.5 font-medium">
                    Current Product Thumbnail
                  </span>
                </div>

                {/* Upload Action Area */}
                <div className="sm:col-span-7 space-y-4">
                  {/* Hidden File Input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileUpload}
                    className="hidden"
                  />

                  {/* Drag & Click Dropzone */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-black/20 hover:border-[#072515] bg-[#FAF8F5]/60 hover:bg-[#FAF8F5] p-6 rounded-2xl text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 group"
                  >
                    <div className="size-11 rounded-xl bg-[#28513B] text-white flex items-center justify-center transition shadow-2xs">
                      <Upload className="size-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-black/85">
                        {isUploading ? "Processing Image..." : "Click to Upload New Image"}
                      </p>
                      <p className="text-[11px] text-black/50 mt-0.5">
                        or drag and drop your photo directly from computer
                      </p>
                    </div>
                    <span className="inline-flex px-2.5 py-1 rounded-md text-[10px] font-semibold bg-[#28513B] text-white border border-[#28513B] shadow-2xs">
                      Browse Files
                    </span>
                  </div>

                  {/* Custom URL Input */}
                  <div>
                    <label className="block text-[11px] font-semibold text-black/70 mb-1">
                      Or specify image asset path / URL:
                    </label>
                    <input
                      type="text"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="Upload a product photo or enter its image URL"
                      className="w-full px-3 py-2 rounded-xl border border-black/20 text-xs font-mono outline-none focus:border-[#072515] bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Product Gallery Images (Add, Update, Set Primary, Remove) */}
              <div className="pt-4 border-t border-black/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-[#072515]">
                      Additional Product Gallery Images ({gallery.length})
                    </h3>
                    <p className="text-[11px] text-black/50">
                      Add more angles or lifestyle photos, set any as primary, or remove existing ones.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      ref={galleryFileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length === 0) return;
                        setIsUploading(true);
                        const uploadedUrls: string[] = [];
                        for (const file of files) {
                          try {
                            const formData = new FormData();
                            formData.append("file", file);
                            const res = await fetch("/api/admin/upload", {
                              method: "POST",
                              body: formData,
                            });
                            const data = await res.json();
                            if (res.ok && data.url) {
                              uploadedUrls.push(data.url);
                            }
                          } catch (err) {
                            console.warn("Gallery upload failed for file:", file.name, err);
                          }
                        }
                        if (uploadedUrls.length > 0) {
                          setGallery((prev) => [...prev, ...uploadedUrls]);
                          triggerToast(`Added ${uploadedUrls.length} gallery image(s)!`);
                        }
                        setIsUploading(false);
                        e.target.value = "";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => galleryFileInputRef.current?.click()}
                      disabled={isUploading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#28513B] text-white text-xs font-semibold hover:bg-[#1e3e2d] transition cursor-pointer disabled:opacity-50"
                    >
                      <Plus className="size-3.5" />
                      <span>{isUploading ? "Uploading..." : "Add More Images"}</span>
                    </button>
                  </div>
                </div>

                {/* Add Gallery Image by URL */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="Or paste image URL / path (e.g. /uploads/product-....jpg)"
                    className="flex-1 px-3 py-2 rounded-xl border border-black/15 text-xs font-mono outline-none focus:border-[#28513B] bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newGalleryUrl.trim();
                      if (!trimmed) return;
                      setGallery((prev) => [...prev, trimmed]);
                      setNewGalleryUrl("");
                      triggerToast("Gallery image URL added!");
                    }}
                    className="px-3.5 py-2 rounded-xl border border-black/15 bg-[#FAF8F5] hover:bg-black/5 text-xs font-semibold text-[#072515] transition cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {/* Existing Gallery Images Grid */}
                {gallery.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {gallery.map((imgUrl, idx) => {
                      const isDragging = draggedGalleryIndex === idx;
                      const isDragOver = dragOverGalleryIndex === idx;

                      return (
                      <div
                        key={`${imgUrl}-${idx}`}
                        draggable={true}
                        onDragStart={(e) => {
                          setDraggedGalleryIndex(idx);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", String(idx));
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "move";
                          if (draggedGalleryIndex !== null && draggedGalleryIndex !== idx) {
                            setDragOverGalleryIndex(idx);
                          }
                        }}
                        onDragLeave={() => {
                          if (dragOverGalleryIndex === idx) setDragOverGalleryIndex(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (draggedGalleryIndex === null || draggedGalleryIndex === idx) {
                            setDraggedGalleryIndex(null);
                            setDragOverGalleryIndex(null);
                            return;
                          }
                          setGallery((prev) => {
                            const updated = [...prev];
                            const [moved] = updated.splice(draggedGalleryIndex, 1);
                            updated.splice(idx, 0, moved);
                            return updated;
                          });
                          setDraggedGalleryIndex(null);
                          setDragOverGalleryIndex(null);
                        }}
                        onDragEnd={() => {
                          setDraggedGalleryIndex(null);
                          setDragOverGalleryIndex(null);
                        }}
                        className={`group relative rounded-xl border bg-[#FAF8F5] overflow-hidden p-1.5 space-y-1.5 transition-all cursor-grab active:cursor-grabbing select-none ${
                          isDragging
                            ? "opacity-40 scale-95 border-dashed border-[#28513B]"
                            : isDragOver
                            ? "border-[#28513B] ring-2 ring-[#28513B] scale-[1.02] shadow-md"
                            : "border-black/10 hover:border-black/25"
                        }`}
                        title="Drag and drop to reorder"
                      >
                        <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-black/65 text-[10px] font-mono text-white pointer-events-none">
                          <GripVertical className="size-2.5 opacity-80" />
                          <span>{idx + 1}</span>
                        </div>
                        <div className="relative aspect-square rounded-lg overflow-hidden bg-white border border-black/5">
                          <Image
                            src={imgUrl}
                            alt={`Gallery image ${idx + 1}`}
                            fill
                            unoptimized
                            className="object-cover pointer-events-none"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              const prevPrimary = image;
                              setImage(imgUrl);
                              setGallery((prev) => {
                                const filtered = prev.filter((_, i) => i !== idx);
                                return prevPrimary && prevPrimary !== imgUrl
                                  ? [prevPrimary, ...filtered]
                                  : filtered;
                              });
                              triggerToast("Updated primary product thumbnail!");
                            }}
                            className="flex-1 py-1 px-2 rounded-md bg-white border border-black/10 hover:border-[#28513B] text-[10px] font-semibold text-[#072515] transition cursor-pointer truncate"
                            title="Set as Primary Thumbnail"
                          >
                            Set Primary
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setGallery((prev) => prev.filter((_, i) => i !== idx));
                              triggerToast("Removed image from gallery.");
                            }}
                            className="p-1 rounded-md border border-red-200 text-red-600 hover:bg-red-50 transition cursor-pointer"
                            title="Remove image"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[11px] text-black/45 italic">
                    No additional gallery images added yet. Click &quot;Add More Images&quot; to upload.
                  </p>
                )}
              </div>

            </section>

            {/* Card 3: Key Specifications & Craftsmanship Details */}
            <section className="bg-white rounded-2xl border border-black/10 shadow-xs p-5 sm:p-6 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#072515] pb-2 border-b border-black/5">
                Key Craftsmanship Highlights (Bullet Points)
              </h2>

              <div className="space-y-2">
                {details.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-[#072515] shrink-0" />
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => {
                        const next = [...details];
                        next[idx] = e.target.value;
                        setDetails(next);
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 text-xs outline-none focus:border-[#072515]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveDetail(idx)}
                      className="p-1.5 text-black/40 hover:text-red-600 transition"
                      title="Remove highlight"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New Highlight Row */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  placeholder="e.g. Dimensions: 34cm x 24cm x 8cm with magnetic closure"
                  value={newDetailInput}
                  onChange={(e) => setNewDetailInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddDetail();
                    }
                  }}
                  className="flex-1 px-3 py-2 rounded-lg border border-black/20 text-xs outline-none focus:border-[#072515]"
                />
                <button
                  type="button"
                  onClick={handleAddDetail}
                  className="px-3 py-2 rounded-lg bg-black/5 hover:bg-black/10 text-xs font-semibold text-black/80 transition flex items-center gap-1"
                >
                  <Plus className="size-3" /> Add Highlight
                </button>
              </div>
            </section>
          </div>

          {/* ================================================================= */}
          {/* RIGHT 4 COLUMNS: PRICING, INVENTORY, & CATEGORY                   */}
          {/* ================================================================= */}
          <div className="lg:col-span-4 space-y-6">
            {/* Card 4: Pricing */}
            <section className="bg-white rounded-2xl border border-black/10 shadow-xs p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#072515] pb-2 border-b border-black/5">
                Pricing (INR ₹)
              </h3>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1">
                  Selling Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-black/40">₹</span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={price}
                    placeholder="Enter selling price"
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 rounded-xl border border-black/20 text-sm font-bold text-[#072515] placeholder:font-normal placeholder:text-black/35 outline-none focus:border-[#072515]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1">
                  Compare-at MRP Price (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-black/40">₹</span>
                  <input
                    type="number"
                    min={0}
                    value={originalPrice}
                    placeholder="Enter MRP price"
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 rounded-xl border border-black/20 text-xs text-black/70 placeholder:text-black/35 outline-none focus:border-[#072515]"
                  />
                </div>
                {price !== "" && originalPrice !== "" && Number(originalPrice) > Number(price) && Number(originalPrice) > 0 && (
                  <p className="text-[10px] text-emerald-700 font-medium mt-1">
                    Customer saves ₹{Number(originalPrice) - Number(price)} ({Math.round(((Number(originalPrice) - Number(price)) / Number(originalPrice)) * 100)}% off)
                  </p>
                )}
              </div>
            </section>

            {/* Card 5: Inventory Stock */}
            <section className="bg-white rounded-2xl border border-black/10 shadow-xs p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#072515] pb-2 border-b border-black/5">
                Live Inventory &amp; Stock
              </h3>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1">
                  Current In-Stock Units <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    required
                    value={stock}
                    placeholder="Enter stock count"
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-black/20 text-sm font-bold text-[#072515] placeholder:font-normal placeholder:text-black/35 outline-none focus:border-[#072515]"
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setStock(String(Math.max(0, (Number(stock) || 0) - 1)))}
                      className="size-8 rounded-lg border border-black/15 hover:bg-black/5 font-bold flex items-center justify-center text-xs"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() => setStock(String((Number(stock) || 0) + 1))}
                      className="size-8 rounded-lg border border-black/15 hover:bg-black/5 font-bold flex items-center justify-center text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1">
                  Low Stock Warning Threshold
                </label>
                <input
                  type="number"
                  min={0}
                  value={lowStockThreshold}
                  placeholder="e.g. 10"
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-black/20 text-xs placeholder:text-black/35 outline-none focus:border-[#072515]"
                />
                <p className="text-[10px] text-black/50 mt-1">
                  Alert badge appears when stock drops below {lowStockThreshold || 0} units.
                </p>
              </div>

              <div className="pt-2 border-t border-black/5 text-[11px] text-black/60 space-y-1">
                <div className="flex justify-between">
                  <span>Warehouse:</span>
                  <span className="font-semibold text-black/80">Delhi Central Atelier</span>
                </div>
                <div className="flex justify-between">
                  <span>Foundry:</span>
                  <span className="font-semibold text-black/80">Moradabad Brassworks</span>
                </div>
              </div>
            </section>

            {/* Card 6: Organization & Status */}
            <section className="bg-white rounded-2xl border border-black/10 shadow-xs p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#072515] pb-2 border-b border-black/5">
                Organization &amp; Visibility
              </h3>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1">
                  Collection Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-black/20 text-xs outline-none bg-white font-medium"
                >
                  <option value="Gift Boxes">Gift Boxes</option>
                  <option value="Fragrances">Fragrances</option>
                  <option value="Sacred Accessories">Sacred Accessories</option>
                  <option value="Royal Mysore Chandan">Royal Mysore Chandan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1">
                  Publication Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-black/20 text-xs outline-none bg-white font-medium"
                >
                  <option value="Active">Active (Live in Store)</option>
                  <option value="Draft">Draft (Hidden)</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              <div className="pt-2 border-t border-black/5 text-xs text-black/60">
                <p className="text-[11px] font-semibold text-black/75 mb-1">Sales Channel</p>
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <span>Kurma Online Sanctuary</span>
                </div>
              </div>
            </section>


          </div>
        </form>
      </main>
      </div>
    </div>
  );
}

export default function AdminEditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F5F1] flex items-center justify-center text-xs font-medium text-black/60">
          Loading Atelier Product Editor...
        </div>
      }
    >
      <ProductEditorInner />
    </Suspense>
  );
}
