"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { motion } from "motion/react";

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

interface ReviewsSectionProps {
  onExploreProducts?: () => void;
}

interface Review {
  id: string;
  name: string;
  location: string;
  reviewsCount: string;
  avatar: string;
  rating: number;
  quote: string;
}

const REVIEWS: Review[] = [
  {
    id: "rev-1",
    name: "Simran Kapoor",
    location: "Mumbai, MH",
    reviewsCount: "Corporate Patron",
    avatar: "/images/community/simran.jpg",
    rating: 5,
    quote:
      "The 5 Elements Suite transformed our evening rituals completely. 100% charcoal-free with pure natural aromas that linger gently without any harsh smoke or eye irritation.",
  },
  {
    id: "rev-2",
    name: "Rohan Varma",
    location: "Bengaluru, KA",
    reviewsCount: "Verified Connoisseur",
    avatar: "/images/community/rohan.jpg",
    rating: 5,
    quote:
      "The weight and craftsmanship of the solid cast brass turtle is extraordinary. It feels like a timeless temple heirloom sitting in my meditation room.",
  },
  {
    id: "rev-3",
    name: "Ananya Deshmukh",
    location: "Delhi, NCR",
    reviewsCount: "Design & Wellness",
    avatar: "/images/community/ananya.jpg",
    rating: 5,
    quote:
      "Earth and Water are my daily sanctuary staples. Pure sandalwood, vetiver, and lotus notes with zero synthetic after-smell.",
  },
  {
    id: "rev-4",
    name: "Siddharth Rao",
    location: "Jaipur, RJ",
    reviewsCount: "Luxury Gifting",
    avatar: "/images/community/siddharth.jpg",
    rating: 5,
    quote:
      "Gifted the green marble keepsake suite for a family wedding. Everyone was blown away by the presentation and the 55-minute slow burn.",
  },
  {
    id: "rev-5",
    name: "Tanvi Nair",
    location: "Mysuru, KA",
    reviewsCount: "Yoga & Meditation",
    avatar: "/images/community/tanvi.jpg",
    rating: 5,
    quote:
      "Hand-rolled in Mysore with genuine temple flora. You can immediately tell the difference from commercial charcoal sticks.",
  },
  {
    id: "rev-6",
    name: "Nikhil Joshi",
    location: "Pune, MH",
    reviewsCount: "Verified Buyer",
    avatar: "/images/community/nikhil.jpg",
    rating: 5,
    quote:
      "Pure botanical fragrance without any charcoal smoke. My morning meditation space feels completely transformed.",
  },
];

export function ReviewsSection({}: ReviewsSectionProps) {
  const marqueeItems = [...REVIEWS, ...REVIEWS];

  return (
    <section
      id="reviews"
      className="relative bg-[#092B20] py-16 sm:py-20 lg:py-28 overflow-hidden"
    >
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-16">
        {/* Display headline — thin serif */}
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="font-['Playfair_Display',Georgia,serif] font-normal text-[#E8D9AE] leading-[1.0] tracking-tight text-[clamp(28px,3.8vw,48px)] mb-14 sm:mb-20"
        >
          What Our <span className="text-[#C5A45B]">Patrons Say</span>
        </motion.h2>
      </div>

      {/* Marquee — 25px radius cards, card surface, no shadows (Redbrick) */}
      <div className="relative w-full overflow-hidden group">
        <div className="flex w-max gap-5 animate-[kurmaMarquee_42s_linear_infinite] group-hover:[animation-play-state:paused] px-6">
          {marqueeItems.map((rev, idx) => (
            <div
              key={`${rev.id}-${idx}`}
              className="w-[320px] sm:w-[380px] shrink-0 flex flex-col justify-between p-[30px] rounded-[25px] bg-[#0e3a2b]"
            >
              <div>
                {/* Stars */}
                <div className="flex items-center gap-1 mb-5">
                  {Array.from({ length: rev.rating }).map((_, sIdx) => (
                    <Star
                      key={sIdx}
                      className="w-3 h-3 fill-[#C5A45B] text-[#C5A45B]"
                    />
                  ))}
                </div>

                {/* Quote — tracked sans body */}
                <p className="text-[13px] sm:text-[15px] text-[#E8D9AE]/70 leading-[1.5] tracking-[0.013em] font-normal">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>

              {/* Author — separated by hairline */}
              <div className="flex items-center gap-3.5 mt-7 pt-5 border-t border-[#E8D9AE]/15">
                <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[#E0D8CC] shrink-0">
                  <Image
                    src={rev.avatar}
                    alt={rev.name}
                    fill
                    className="object-cover"
                    sizes="40px"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-normal text-[#E8D9AE] tracking-[0.013em] truncate">
                    {rev.name}
                  </p>
                  <p className="text-[10px] tracking-[0.06em] uppercase text-[#E8D9AE]/45 font-normal truncate">
                    {rev.reviewsCount}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes kurmaMarquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
}
