"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqRow {
  id: string;
  speed?: string;
  direction?: "left" | "right";
  faqItems: FaqItem[];
}

export interface FaqSectionData {
  mainTitle: string;
  mainSubtitle: string;
  rows: FaqRow[];
}

const FAQ_CATEGORIES = [
  {
    id: "purity",
    label: "PURITY & CRAFT",
    items: [
      {
        id: "q1",
        question: "What makes Kurma incense 100% charcoal-free?",
        answer:
          "Every Kurma stick is hand-rolled in Mysore using pure botanical resins, sacred wood powders, and natural essential oils—with zero charcoal, synthetic dips, or toxic black smoke.",
      },
      {
        id: "q2",
        question: "How long does each incense stick burn?",
        answer:
          "Each handcrafted stick burns slowly and evenly for 55 to 65 minutes, filling your space with a clean, lingering aroma.",
      },
      {
        id: "q3",
        question: "Are Kurma fragrances safe for daily indoor rituals?",
        answer:
          "Yes. Crafted from natural temple flora and pure resins, they are gentle for daily meditation, yoga, and indoor living.",
      },
    ],
  },
  {
    id: "elements",
    label: "THE 5 ELEMENTS",
    items: [
      {
        id: "q4",
        question: "What are the 5 Elements in Kurma's collection?",
        answer:
          "Inspired by the five sacred elements: Earth (woody sandalwood & vetiver), Water (floral lotus), Fire (spiced saffron & amber), Air (camphor & morning dew), and Space (meditative oudh & frankincense).",
      },
      {
        id: "q5",
        question: "Can I buy a single element incense box?",
        answer:
          "Yes. Each of the five elements—Earth, Water, Fire, Air, and Space—is available individually as a single incense box.",
      },
    ],
  },
  {
    id: "brassware",
    label: "BRASSWARE",
    items: [
      {
        id: "q6",
        question: "What is the solid brass turtle burner made of?",
        answer:
          "Our signature Kurma turtle burner is solid cast brass crafted by master artisans in Moradabad with an antique hand patina.",
      },
      {
        id: "q7",
        question: "How do I care for my Kurma brassware?",
        answer:
          "Simply wipe gently with a soft dry cloth after ash cools. Avoid harsh chemical cleaners to preserve its natural antique patina.",
      },
    ],
  },
  {
    id: "gifting",
    label: "GIFTING & ORDERS",
    items: [
      {
        id: "q8",
        question: "Can I customize a Kurma gift box for events?",
        answer:
          "Yes. You can customize our MDF keepsake trunks and marble boxes with custom monogram engraving and curated element selections.",
      },
      {
        id: "q9",
        question: "Do you ship across India and the US?",
        answer:
          "Yes, we ship both within India and internationally to the US with fragile-proof sacred gift packaging.",
      },
    ],
  },
];

const FaqSection = ({ data }: { data: FaqSectionData }) => {
  const [activeCategory, setActiveCategory] = useState<string>(
    FAQ_CATEGORIES[0].id
  );
  const [openId, setOpenId] = useState<string | null>(
    FAQ_CATEGORIES[0].items[0].id
  );

  const currentCategory =
    FAQ_CATEGORIES.find((c) => c.id === activeCategory) || FAQ_CATEGORIES[0];

  const handleCategoryChange = (catId: string) => {
    setActiveCategory(catId);
    const nextCat = FAQ_CATEGORIES.find((c) => c.id === catId);
    setOpenId(nextCat?.items[0]?.id || null);
  };

  return (
    <div className="w-full bg-white border-t border-[#EAE3D5] py-24 sm:py-32 px-4 sm:px-8 lg:px-14">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Column: Sticky Heading + Subtitle */}
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-3">
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#1C1B18] tracking-tight">
            FAQs
          </h2>
          <p className="text-sm sm:text-base text-stone-500 leading-relaxed max-w-xs">
            {data.mainSubtitle ||
              "Here are the most common questions guests ask before beginning their ritual with Kurma."}
          </p>
        </div>

        {/* Right Column: Tabs + Accordion */}
        <div className="lg:col-span-8">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 pb-6 border-b border-stone-200/80">
            {FAQ_CATEGORIES.map((cat) => {
              const isActive = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3.5 py-2 rounded-md text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#123D2D] text-white border border-[#123D2D] shadow-sm"
                      : "bg-white text-stone-600 border border-stone-200 hover:bg-[#123D2D] hover:text-white hover:border-[#123D2D]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Accordion List */}
          <div className="divide-y divide-stone-200/80">
            {currentCategory.items.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="py-6 sm:py-7">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                    aria-expanded={isOpen}
                  >
                    <span className="text-lg sm:text-xl font-medium text-[#1C1B18] group-hover:text-[#092B20] transition-colors">
                      {item.question}
                    </span>
                    <span className="text-stone-400 group-hover:text-stone-700 shrink-0 transition-colors">
                      {isOpen ? (
                        <X className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <p className="mt-3.5 text-sm sm:text-base text-stone-600 leading-relaxed pr-8">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaqSection;
