"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { RealisticSmoke } from "@/components/home/realistic-smoke";
import { useCart } from "@/lib/cart-context";
import TimelineBlock01 from "@/components/ui/timeline-01";

const TURTLE_TRADITIONS = [
  {
    title: "Hinduism",
    description:
      "Lord Vishnu's second avatar, Kurma, took the form of a turtle to support the mountain during the churning of the ocean. It symbolises stability, patience, strength and the support that sustains life's greater purpose.",
    image: "/turtle-india.jpeg",
  },
  {
    title: "Chinese Tradition & Feng Shui",
    description:
      "In Feng Shui, the turtle (Xuan Wu) is one of the four celestial guardians. It represents protection, wisdom, longevity and a steady flow of prosperity. Placing a turtle in the home or workspace is believed to bring stability, support and positive energy.",
    image: "/turtle-china.jpeg",
  },
  {
    title: "Native American Traditions",
    description:
      "The turtle is considered a symbol of Mother Earth, representing creation, endurance and a deep connection to nature. It teaches us to move through life with patience, wisdom and respect for all living beings.",
    image: "/turtle-native-american.jpeg",
  },
  {
    title: "Japanese Traditions",
    description:
      "The turtle is a sacred symbol of long life, good fortune and protection. It is often associated with endurance and the blessing of steady progress through life's journey.",
    image: "/turtle-japan.jpeg",
  },
];

function WavyLines({ className = "text-white/80" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 36"
      fill="none"
      className={`w-20 sm:w-24 h-8 pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M2 7C10 2 18 2 26 7C34 12 42 12 50 7C58 2 66 2 74 7C82 12 88 12 94 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M2 18C10 13 18 13 26 18C34 23 42 23 50 18C58 13 66 13 74 18C82 23 88 23 94 18"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M2 29C10 24 18 24 26 29C34 34 42 34 50 29C58 24 66 24 74 29C82 34 88 34 94 29"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AboutPage() {
  const { cartCount, setIsCartOpen } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-kurma-cream text-[#1C1B18] selection:bg-[#C5A45B] selection:text-[#092B20] font-serif">
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1 w-full overflow-x-hidden">
        {/* ================================================================= */}
        {/* 1. HERO BANNER                                                    */}
        {/* ================================================================= */}
        <section className="bg-kurma-cream pt-3.5 px-[clamp(12px,3.5vw,56px)]">
          <div className="relative max-w-[1800px] mx-auto h-[clamp(420px,46vw,680px)] overflow-hidden rounded-[clamp(22px,2.5vw,38px)] bg-[#382317]">
            <Image
              src="/kurma-images/about-hero-banner-v2-clean.jpg"
              alt="Kurma Luxury Charcoal-Free Incense Collection"
              fill
              priority
              className="object-cover object-center"
            />
            <RealisticSmoke preset="about" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent pointer-events-none" />

            <div className="absolute z-10 bottom-[clamp(34px,4.5vw,72px)] left-[clamp(26px,3.3vw,54px)] max-w-[46%]">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="space-y-4"
              >
                <h1 className="font-serif text-[clamp(28px,3.8vw,48px)] font-normal leading-[1.08] tracking-[-0.025em] text-[#fffaf3] uppercase" style={{ textShadow: '0 2px 18px rgba(0,0,0,.2)' }}>
                  More Than Fragrance.<br />A Way of Life.
                </h1>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-md">
                  Kurma is inspired by the timeless wisdom of nature, the balance
                  within the universe, and humanity&apos;s deep connection to the
                  elements.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. CHAPTER 01: THE ESSENCE OF KURMA                               */}
        {/* ================================================================= */}
        <section className="relative z-10 bg-[#FDF0E9] text-[#1C1B18] py-16 sm:py-24 px-6 sm:px-10 lg:px-14 overflow-hidden">
          <WavyLines className="text-[#EE6A95] absolute top-10 right-6 sm:right-12" />

          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl shadow-md bg-[#E8DDD4]">
                <Image
                  src="/kurma-images/about/story.jpg"
                  alt="The Essence of Kurma — Sacred Keepsake Chest"
                  fill
                  className="object-cover"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-7 space-y-4 lg:pl-6"
            >
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-normal leading-[1.12] text-[#3A555C]">
                The Essence of Kurma
              </h2>
              <div className="space-y-3.5 text-sm sm:text-base text-[#3D3935] leading-relaxed">
                <p>
                  The turtle, or Kurma, is the second avatar of Lord Vishnu in
                  Indian philosophy — a symbol of stability, patience and
                  support. Just as the Kurma holds the mountain during the
                  churning of the ocean, our fragrances are crafted to ground
                  you amidst life&apos;s chaos, and to remind you to pause,
                  breathe and reconnect.
                </p>
                <p>
                  At Kurma, we believe fragrance is more than a pleasant scent.
                  It is a bridge between the outer world and your inner self,
                  between nature and consciousness, between the everyday and the
                  eternal.
                </p>
                <p>
                  Each incense stick is a handcrafted expression of this belief,
                  blending the finest natural ingredients, ancient traditions
                  and modern craftsmanship to create an experience that
                  transcends time and place. Kurma is an invitation to slow
                  down, to be present, and to rediscover the harmony that
                  already exists within and around you.
                </p>
              </div>
              <blockquote className="pt-3 border-t border-[#3A555C]/20 italic text-base sm:text-lg text-[#092B20]">
                &ldquo;Rooted in nature. Guided by tradition. Created for a
                more conscious tomorrow.&rdquo;
              </blockquote>
            </motion.div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. CHAPTER 02: THE TURTLE ACROSS CULTURES & BELIEFS               */}
        {/* ================================================================= */}
        {/* ================================================================= */}
        {/* 4. THE 5 ELEMENTS INCENSE TIMELINE                                */}
        {/* ================================================================= */}
        <TimelineBlock01 />

        {/* ================================================================= */}
        {/* 6. OUR CRAFT & THANK YOU                                          */}
        {/* ================================================================= */}
        <section className="relative z-50 -mt-6 rounded-t-[28px] bg-[#FDF0E9] text-[#1C1B18] py-16 sm:py-24 px-6 sm:px-10 lg:px-14 overflow-hidden">
          <WavyLines className="text-[#EE6A95] absolute top-10 left-6 sm:left-12" />

          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-2xl shadow-md bg-[#E8DDD4]">
                <Image
                  src="/kurma-images/about/craft.jpg"
                  alt="Kurma Solid Brassware and Luxury Gifting Craftsmanship"
                  fill
                  className="object-cover"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-6 space-y-5 lg:pl-6"
            >
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-normal leading-[1.12] text-[#3A555C]">
                Originality at the Heart of Every Box
              </h2>
              <p className="text-sm sm:text-base text-[#3D3935] leading-relaxed max-w-lg">
                At Kurma, every offering begins with intention, not imitation. We
                pair hand-rolled Mysore botanical incense with solid cast brass
                turtle burners crafted in Moradabad and heirloom keepsake trunks.
              </p>
              <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-[#8B5F10] pt-1">
                Thank you for being a part of a more beautiful tomorrow.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* THE TURTLE ACROSS CULTURES & BELIEFS (LAST SECTION)               */}
        {/* ================================================================= */}
        <section
          className="relative z-[60] -mt-6 rounded-t-[28px] bg-cover bg-center bg-no-repeat text-[#1C1B18] py-16 sm:py-24 px-6 sm:px-10 lg:px-14 overflow-hidden"
          style={{ backgroundImage: "url('/images/scroll-showcase-bg.jpg')" }}
        >
          <WavyLines className="text-[#092B20]/40 absolute top-10 left-6 sm:left-12" />

          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto space-y-3 mb-12 sm:mb-14">
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-normal tracking-tight text-[#092B20]">
                The Turtle Across Cultures &amp; Beliefs
              </h2>
              <p className="text-sm sm:text-base text-[#3D3935] leading-relaxed">
                Across cultures and ancient traditions, the turtle has been
                revered as a sacred symbol. It represents stability, longevity,
                protection and the harmonious balance between the earthly and
                the divine.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {TURTLE_TRADITIONS.map((tradition, idx) => (
                <motion.div
                  key={tradition.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="flex flex-col gap-4"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl">
                    <Image
                      src={tradition.image}
                      alt={tradition.title}
                      fill
                      className="object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base sm:text-lg font-semibold uppercase tracking-wide text-[#092B20]">
                      {tradition.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#3D3935] leading-relaxed">
                      {tradition.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
