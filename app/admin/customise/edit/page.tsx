"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Upload,
  Check,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  Package,
  ExternalLink,
  Save,
  RotateCcw,
  Menu,
  Loader2,
  AlertCircle,
} from "lucide-react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { CUSTOMIZER_BOXES, normalizeCustomizerBoxes } from "@/lib/customizer-catalog";

export interface AdminCustomBox {
  id: string;
  title: string;
  size: string;
  capacity: number;
  price: number;
  image: string;
  description: string;
  active: boolean;
  features?: string[];
  allowMonogram?: boolean;
}

const LEGACY_BOX_IDS = new Set([
  "celebration",
  "wood-small",
  "wood-large",
  "rustic-basket",
  "jute-natural",
  "jute-cross",
  "cardboard-printed",
  "jute-yellow",
  "jute-premium",
  "pink-small",
  "pink-large",
]);

function BoxEditorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const boxId = searchParams.get("id") || "";
  const isNew = boxId.toLowerCase() === "new";

  // Live database boxes state (no static fallback)
  const [boxes, setBoxes] = useState<AdminCustomBox[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("");
  const [size, setSize] = useState("");
  const [capacity, setCapacity] = useState<string>("5");
  const [price, setPrice] = useState<string>("");
  const [usdPrice, setUsdPrice] = useState<string>("");
  const [image, setImage] = useState<string>("");
  const [description, setDescription] = useState("");
  const [active, setActive] = useState<boolean>(true);
  const [features, setFeatures] = useState<string[]>([]);
  const [newFeatureInput, setNewFeatureInput] = useState("");
  const [allowMonogram, setAllowMonogram] = useState<boolean>(true);

  const [isDragOver, setIsDragOver] = useState(false);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const populateForm = useCallback((target: AdminCustomBox) => {
    setTitle(target.title || "");
    setSize(target.size || "");
    setCapacity(target.capacity !== undefined && target.capacity !== null ? String(target.capacity) : "");
    setPrice(target.price !== undefined && target.price !== null ? String(target.price) : "");
    setImage(target.image || "");
    setDescription(target.description || "");
    setActive(target.active !== false);
    setFeatures(Array.isArray(target.features) ? target.features : []);
    setAllowMonogram(target.allowMonogram ?? true);
  }, []);

  const fetchLiveBoxes = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/admin/custom-boxes", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success || !Array.isArray(data.customBoxes)) {
        throw new Error(data.error || "Could not load custom boxes from database.");
      }

      const liveBoxes: AdminCustomBox[] = normalizeCustomizerBoxes(data.customBoxes).filter(
        (b: AdminCustomBox) => b && !LEGACY_BOX_IDS.has(b.id)
      );
      setBoxes(liveBoxes);

      if (isNew) {
        setTitle("");
        setSize("");
        setCapacity("");
        setPrice("");
        setImage("");
        setDescription("");
        setActive(true);
        setFeatures([]);
        setAllowMonogram(true);
        return;
      }

      const target = boxId
        ? liveBoxes.find((b) => b.id.toLowerCase() === boxId.toLowerCase()) ||
          data.customBoxes.find((b: AdminCustomBox) => b.id.toLowerCase() === boxId.toLowerCase()) ||
          CUSTOMIZER_BOXES.find((b) => b.id.toLowerCase() === boxId.toLowerCase())
        : liveBoxes[0];

      if (target) {
        populateForm(target);
      } else {
        setLoadError(`Custom box "${boxId}" was not found in the database.`);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load live box data.");
    } finally {
      setIsLoading(false);
    }
  }, [boxId, isNew, populateForm]);

  useEffect(() => {
    fetchLiveBoxes();
  }, [fetchLiveBoxes]);

  // Handle Image File Upload (converts to base64 data URL)
  const handleImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      triggerToast("Please upload a valid image file (PNG, JPG, WebP).");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
      triggerToast("Packaging image updated from file upload.");
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleRemoveFeature = (idx: number) => {
    setFeatures(features.filter((_, i) => i !== idx));
  };

  // Reload saved values directly from database
  const handleResetToSaved = async () => {
    await fetchLiveBoxes();
    triggerToast("Reloaded saved box data from database.");
  };

  // Delete box from database
  const handleDeleteBox = async () => {
    if (isNew || !boxId || isDeleting) return;
    if (!confirm(`Are you sure you want to permanently delete "${title || boxId}"?`)) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/custom-boxes?id=${encodeURIComponent(boxId)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        triggerToast(data.error || "Failed to delete box.");
        setIsDeleting(false);
        return;
      }
      const updated = boxes.filter((b) => b.id.toLowerCase() !== boxId.toLowerCase());
      setBoxes(updated);
      try {
        localStorage.setItem("kurma_custom_boxes", JSON.stringify(updated));
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new CustomEvent("kurma_custom_boxes_updated"));
      } catch {}
      triggerToast(`Deleted "${title || boxId}".`);
      router.push("/admin?route=products&sub=customise");
    } catch {
      triggerToast("Failed to delete box. Please try again.");
      setIsDeleting(false);
    }
  };

  // Save changes directly to backend API & notify storefront
  const handleSaveBox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      triggerToast("Box title is required.");
      return;
    }
    setIsSaving(true);

    const effectiveId = isNew
      ? title
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || `box-${Date.now()}`
      : boxId;

    const payload: AdminCustomBox = {
      id: effectiveId,
      title: title.trim(),
      size: size.trim(),
      capacity: Number(capacity) || 5,
      price: Number(price) || 0,
      image: image.trim(),
      description: description.trim(),
      active,
      features,
      allowMonogram,
    };

    try {
      const res = await fetch("/api/admin/custom-boxes", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.customBox) {
        throw new Error(data.error || "Failed to save box to database.");
      }

      const saved: AdminCustomBox = {
        ...data.customBox,
        features,
        allowMonogram,
      };
      const updatedList = isNew
        ? [...boxes, saved]
        : boxes.map((b) => (b.id.toLowerCase() === saved.id.toLowerCase() ? saved : b));

      setBoxes(updatedList);
      try {
        localStorage.setItem("kurma_custom_boxes", JSON.stringify(updatedList));
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new CustomEvent("kurma_custom_boxes_updated"));
      } catch {}

      triggerToast(`Saved "${saved.title}" to database.`);
      if (isNew) {
        router.push(`/admin/customise/edit?id=${encodeURIComponent(saved.id)}`);
      }
    } catch (err) {
      triggerToast(err instanceof Error ? err.message : "Failed to save box changes.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <Loader2 className="size-8 animate-spin text-[#28513B] mx-auto" />
          <p className="font-serif text-sm font-semibold text-[#072515]">
            Loading live box data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col lg:flex-row antialiased font-sans selection:bg-[#eed08e]/30 selection:text-[#072515]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#28513B] text-white rounded-xl shadow-2xl text-xs font-medium border border-white/20 animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="size-4 shrink-0 text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Dashboard Sidebar Navigation */}
      <AdminSidebar
        currentRoute="products"
        currentSubView="customise"
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-24">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-black/10 px-4 sm:px-8 py-3.5 shadow-2xs">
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
                href="/admin?route=products&sub=customise"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/15 bg-white hover:bg-black/5 text-xs font-semibold text-black/80 transition"
              >
                <ArrowLeft className="size-3.5" />
                <span>Back to Customise</span>
              </Link>

              <span className="text-black/30">|</span>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif font-bold text-base sm:text-lg text-[#072515]">
                    {isNew ? "Add Customise Box" : "Edit Customise Box"}
                  </span>
                </div>
                <p className="text-[11px] text-black/55 font-mono">
                  Box ID: {isNew ? "new" : boxId || "—"} • Step 1 Customer Packaging
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-end sm:self-auto flex-wrap">
              {!isNew && boxId && (
                <a
                  href={`/elements?box=${encodeURIComponent(boxId)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/15 bg-white hover:bg-black/5 text-xs font-semibold text-[#072515] transition shadow-2xs"
                >
                  <span>Preview Live (/elements)</span>
                  <ExternalLink className="size-3 text-[#c89e43]" />
                </a>
              )}

              {!isNew && (
                <button
                  type="button"
                  onClick={handleResetToSaved}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-black/15 bg-white hover:bg-black/5 text-xs font-semibold text-stone-700 transition cursor-pointer"
                  title="Reload saved values from database"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Reload</span>
                </button>
              )}

              {!isNew && boxId && (
                <button
                  type="button"
                  onClick={handleDeleteBox}
                  disabled={isDeleting || isSaving}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                  title="Delete this box"
                >
                  <Trash2 className="size-3.5" />
                  <span>{isDeleting ? "Deleting..." : "Delete"}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSaveBox}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#28513B] text-white text-xs font-bold hover:bg-[#28513B]/90 transition shadow-sm cursor-pointer disabled:opacity-50"
              >
                <Save className="size-3.5 text-white" />
                <span>{isSaving ? "Saving Changes..." : "Save Box Changes"}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Container */}
        <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 w-full flex-1">
          {loadError && !isNew && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-center gap-3 text-xs text-amber-900">
              <AlertCircle className="size-4 shrink-0" />
              <span>{loadError}</span>
            </div>
          )}

          <form onSubmit={handleSaveBox} className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* LEFT 2 COLUMNS: CORE BOX SPECIFICATIONS & MEDIA */}
            <div className="lg:col-span-2 space-y-6">
              {/* CARD 1: GENERAL INFORMATION */}
              <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="size-7 rounded-lg bg-[#072515]/5 border border-black/10 flex items-center justify-center text-[#072515]">
                      <Package className="size-4" />
                    </div>
                    <div>
                      <h2 className="font-serif font-bold text-sm text-[#072515]">Packaging Information</h2>
                      <p className="text-[11px] text-black/50">Live details shown in Step 1 of the customer customizer</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-black/45">Atelier ID: {isNew ? "new" : boxId}</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#072515] mb-1.5">
                    Trunk / Box Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter box title"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 outline-none text-xs font-medium focus:border-[#072515] focus:ring-1 focus:ring-[#072515] bg-[#FAF8F5]/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#072515] mb-1.5">
                    Artisan Editorial Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the materials, lining, woodwork, and sensory presentation..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/20 outline-none text-xs leading-relaxed focus:border-[#072515] focus:ring-1 focus:ring-[#072515] resize-none bg-[#FAF8F5]/30"
                  />
                </div>

                {/* Handcrafted Features List */}
                <div className="space-y-2 pt-2 border-t border-black/5">
                  <label className="block text-xs font-bold text-[#072515]">
                    Craftsmanship Highlights &amp; Features
                  </label>
                  {features.length > 0 && (
                    <div className="space-y-1.5">
                      {features.map((feat, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-[#c89e43]" />
                            <span className="text-stone-800">{feat}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveFeature(idx)}
                            className="text-stone-400 hover:text-red-600 transition p-1 cursor-pointer"
                            title="Remove highlight"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={newFeatureInput}
                      onChange={(e) => setNewFeatureInput(e.target.value)}
                      placeholder="Add a craftsmanship highlight..."
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 text-xs outline-none focus:border-[#072515]"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (newFeatureInput.trim()) {
                            setFeatures([...features, newFeatureInput.trim()]);
                            setNewFeatureInput("");
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newFeatureInput.trim()) {
                          setFeatures([...features, newFeatureInput.trim()]);
                          setNewFeatureInput("");
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-300 text-xs font-semibold text-stone-800 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* CARD 2: DIMENSIONS & PRICING */}
              <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <div className="border-b border-black/10 pb-3">
                  <h2 className="font-serif font-bold text-sm text-[#072515]">Dimensions &amp; Pricing</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#072515] mb-1">
                      Outer Dimensions <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      placeholder="e.g. 8 x 8 x 4 cm"
                      className="w-full px-3 py-2 rounded-xl border border-black/20 outline-none text-xs font-mono focus:border-[#072515]"
                    />
                    <span className="text-[10px] text-black/45 mt-1 block">Width x Length x Height</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#072515] mb-1">
                      Base Price (₹ INR) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      required
                      value={price}
                      placeholder="Enter base price"
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-black/20 outline-none text-xs font-bold placeholder:font-normal placeholder:text-black/35 focus:border-[#072515]"
                    />
                    <span className="text-[10px] text-black/45 mt-1 block">Packaging fee before goodies</span>
                  </div>
                </div>
              </div>

              {/* CARD 2B: PRICING (USD) */}
              <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <div className="border-b border-black/10 pb-3">
                  <h2 className="font-serif font-bold text-sm text-[#072515]">Pricing (USD)</h2>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#072515] mb-1">
                    Base Price ($ USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={usdPrice}
                    placeholder="Enter USD base price"
                    onChange={(e) => setUsdPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-black/20 outline-none text-xs font-bold placeholder:font-normal placeholder:text-black/35 focus:border-[#072515]"
                  />
                  <span className="text-[10px] text-black/45 mt-1 block">Packaging fee before goodies (USD)</span>
                </div>
              </div>

              {/* CARD 3: ATELIER MEDIA & IMAGE MANAGEMENT */}
              <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-black/10 pb-3">
                  <div className="size-7 rounded-lg bg-[#072515]/5 border border-black/10 flex items-center justify-center text-[#072515]">
                    <ImageIcon className="size-4" />
                  </div>
                  <div>
                    <h2 className="font-serif font-bold text-sm text-[#072515]">Packaging Imagery &amp; Visuals</h2>
                    <p className="text-[11px] text-black/50">Upload a box image or enter an image URL</p>
                  </div>
                </div>

                {/* Drag and Drop Upload Area */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
                    isDragOver
                      ? "border-[#072515] bg-[#072515]/5 scale-[1.005]"
                      : "border-black/15 bg-stone-50/50 hover:border-black/30"
                  }`}
                >
                  <div className="max-w-md mx-auto flex flex-col items-center">
                    <div className="relative size-20 rounded-xl overflow-hidden bg-white border border-black/10 shadow-xs mb-3 flex items-center justify-center">
                      {image ? (
                        <Image src={image} alt={title || "Box image"} fill className="object-contain p-1" unoptimized />
                      ) : (
                        <ImageIcon className="size-6 text-black/30" />
                      )}
                    </div>

                    <p className="text-xs font-semibold text-[#072515]">
                      Drag and drop your high-resolution box image here
                    </p>
                    <p className="text-[11px] text-black/50 mt-0.5">
                      Supports PNG, JPG, or WebP (transparent background recommended)
                    </p>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#28513B] text-white text-xs font-bold hover:bg-[#28513B]/90 transition shadow-2xs cursor-pointer"
                      >
                        <Upload className="size-3.5 text-white" />
                        <span>Upload Image File</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileInputChange}
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>

                {/* Manual URL Input */}
                <div className="pt-2">
                  <label className="block text-xs font-bold text-[#072515] mb-1">
                    Or enter Image Path / URL
                  </label>
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://... or /uploads/..."
                    className="w-full px-3 py-2 rounded-xl border border-black/20 outline-none text-xs font-mono focus:border-[#072515] bg-[#FAF8F5]/30"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: PREVIEW, VISIBILITY & DYNAMIC SWITCHER */}
            <div className="space-y-6">
              {/* CARD 4: STOREFRONT VISIBILITY */}
              <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-xs space-y-4">
                <h3 className="font-serif font-bold text-sm text-[#072515]">Storefront Visibility</h3>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                  <div>
                    <span className="font-semibold text-xs text-[#072515] block">
                      Active on /elements Storefront
                    </span>
                    <span className="text-[11px] text-stone-500">
                      Patrons can view and customize this packaging in Step 1
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={(e) => setActive(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#28513B]"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                  <div>
                    <span className="font-semibold text-xs text-[#072515] block">
                      Gift Personalization
                    </span>
                    <span className="text-[11px] text-stone-500">
                      Supports gold plaque engraving in Step 3 (+₹350)
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={allowMonogram}
                      onChange={(e) => setAllowMonogram(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#28513B]"></div>
                  </label>
                </div>
              </div>

              {/* CARD 5: LIVE STEP 1 PATRON CARD PREVIEW */}
              <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-sm text-[#072515]">
                    Live Storefront Preview
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#c89e43]">
                    Step 1 Card
                  </span>
                </div>
                <p className="text-[11px] text-stone-500">
                  This shows the exact interactive card rendered for patrons on `/elements`:
                </p>

                <div className="rounded-2xl p-4 border-2 border-[#8C281F] bg-[#FAF5F5]/40 shadow-sm flex items-center gap-3.5 select-none">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#f5f3ec] shrink-0 border border-stone-200/80 p-1 flex items-center justify-center">
                    {image ? (
                      <Image src={image} alt={title || "Box"} fill className="object-contain p-1" unoptimized />
                    ) : (
                      <ImageIcon className="size-6 text-black/30" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h4 className="font-serif text-sm font-semibold text-[#0B2B1B] truncate">
                      {title || "Untitled Box"}
                    </h4>
                    <div className="text-[11px] text-stone-500 space-y-0.5 font-sans">
                      <p>Size : {size || "Not set"}</p>
                    </div>
                    <div className="font-serif text-sm font-bold text-[#8C281F] pt-0.5">
                      {formatINR(Number(price) || 0)}
                    </div>
                  </div>

                  <div className="shrink-0">
                    <div className="w-5 h-5 rounded-full border-2 border-[#8C281F] bg-[#8C281F] text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 6: LIVE DATABASE BOX SWITCHER */}
              <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-xs space-y-3">
                <h3 className="font-serif font-bold text-sm text-[#072515]">
                  Switch to Edit Another Box ({boxes.length})
                </h3>
                <p className="text-[11px] text-stone-500">
                  Live boxes loaded directly from the database:
                </p>

                {boxes.length === 0 ? (
                  <p className="text-xs text-stone-500 italic py-2">
                    No active custom boxes found in database.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                    {boxes.map((b) => {
                      const isCurrent = b.id.toLowerCase() === boxId.toLowerCase();
                      return (
                        <button
                          type="button"
                          key={b.id}
                          onClick={() => router.push(`/admin/customise/edit?id=${encodeURIComponent(b.id)}`)}
                          className={`w-full p-2 rounded-xl border flex items-center justify-between text-left transition cursor-pointer ${
                            isCurrent
                              ? "bg-[#28513B] text-white border-[#28513B] font-bold"
                              : "bg-stone-50/70 hover:bg-stone-100 border-black/5 text-stone-800"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative size-8 rounded-lg overflow-hidden bg-white border border-black/10 shrink-0">
                              <Image src={b.image} alt={b.title} fill className="object-contain p-0.5" unoptimized />
                            </div>
                            <span className="text-xs truncate">{b.title}</span>
                          </div>
                          <span className="text-[11px] font-mono shrink-0 ml-2">
                            {formatINR(b.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}

export default function BoxEditorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-8">
          <div className="text-center space-y-3">
            <div className="size-10 border-2 border-[#072515] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="font-serif text-sm font-semibold text-[#072515]">
              Loading Bespoke Box Configuration...
            </p>
          </div>
        </div>
      }
    >
      <BoxEditorInner />
    </Suspense>
  );
}
