"use client";

import { useEffect, useRef, useState } from "react";

const BRAND_MIN_MS = 1800;
const OPEN_MS = 900;
const DECODE_DELAY_MS = 400;
const DECODE_MS = 800;

const WORD_LINES = ["KURMA"];
const TAGLINE = "PREMIUM CORPORATE GIFTING";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ&•◆✦";

let introPlayed = false;

type Phase = "brand" | "open" | "done";

export function Preloader() {
  const [phase, setPhase] = useState<Phase>(() =>
    introPlayed || (typeof window !== "undefined" && window.location.hash)
      ? "done"
      : "brand"
  );
  const overlayRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const taglineRef = useRef<HTMLSpanElement>(null);
  const brandShownAt = useRef(0);

  // Beat 1: decode the brand name
  useEffect(() => {
    if (phase === "done") return;
    introPlayed = true;
    brandShownAt.current = performance.now();

    const root = document.documentElement;
    root.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now() + DECODE_DELAY_MS;

    const decode = () => {
      const t = (performance.now() - start) / DECODE_MS;
      WORD_LINES.forEach((word, li) => {
        const el = lineRefs.current[li];
        if (!el) return;
        if (reduce || t >= 1) {
          el.textContent = word;
          return;
        }
        if (t < 0) {
          el.textContent = "";
          return;
        }
        let text = "";
        for (let i = 0; i < word.length; i++) {
          const settleAt = (i + 1) / word.length;
          if (t >= settleAt) text += word[i];
          else if (t >= settleAt - 0.35)
            text += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          else text += " ";
        }
        el.textContent = text;
      });

      // Tagline fades in after decode
      if (taglineRef.current) {
        taglineRef.current.style.opacity = t > 0.8 ? "1" : "0";
      }

      if (!reduce && t < 1) raf = requestAnimationFrame(decode);
    };
    raf = requestAnimationFrame(decode);

    return () => cancelAnimationFrame(raf);
  }, []);

  // Beat 2: open the band reveal once brand has been seen
  useEffect(() => {
    if (phase !== "brand") return;
    const wait = Math.max(
      0,
      BRAND_MIN_MS - (performance.now() - brandShownAt.current)
    );
    const timer = window.setTimeout(() => setPhase("open"), wait);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "open") return;
    const overlay = overlayRef.current;
    if (!overlay) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const t = window.setTimeout(() => setPhase("done"), 200);
      return () => window.clearTimeout(t);
    }

    let raf = 0;
    const begin = performance.now();
    const tick = () => {
      const p = Math.min(1, (performance.now() - begin) / OPEN_MS);
      const W = overlay.clientWidth;
      const H = overlay.clientHeight;
      overlay.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z ${bandPath(W, H, easeInOutCubic(p))}")`;
      if (p < 1) raf = requestAnimationFrame(tick);
      else setPhase("done");
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // Beat 3: release
  useEffect(() => {
    if (phase !== "done") return;
    document.documentElement.style.overflow = "";
  }, [phase]);

  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
    },
    []
  );

  if (phase === "done") return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9999] bg-[#092B20]"
      style={{ animation: "preloader-failsafe 0s linear 8s forwards" }}
    >
      {/* Corner accent lines */}
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        fill="none"
        stroke="rgba(197,164,91,0.15)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M395 0V40Q395 80 355 80H130Q90 80 90 120V250Q90 290 50 290H0"
          className="animate-[lineIn_1s_ease-out_0.2s_both]"
        />
        <path
          vectorEffect="non-scaling-stroke"
          d="M600 0V90Q600 130 640 130H860Q900 130 900 170V230Q900 270 940 270H1000"
          className="animate-[lineIn_1s_ease-out_0.4s_both]"
        />
        <path
          vectorEffect="non-scaling-stroke"
          d="M0 470H150Q190 470 190 510V520L120 600"
          className="animate-[lineIn_1s_ease-out_0.3s_both]"
        />
        <path
          vectorEffect="non-scaling-stroke"
          d="M700 600V510Q700 470 740 470H930Q960 470 980 490L1000 510"
          className="animate-[lineIn_1s_ease-out_0.5s_both]"
        />
      </svg>

      {/* Brand content */}
      <div
        className="absolute inset-0 flex items-center justify-center transition-opacity duration-150 ease-out"
        style={{ opacity: phase === "open" ? 0 : 1 }}
      >
        <div className="flex flex-col items-center gap-5">
          {/* Logo mark */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-transparent.png"
            alt=""
            width={100}
            height={100}
            className="h-[70px] w-auto sm:h-[85px] brightness-0 invert animate-[markIn_0.5s_steps(5,end)_0.1s_both]"
          />

          {/* Decoded brand name */}
          <div className="flex flex-col items-center font-serif text-[32px] sm:text-[42px] font-normal uppercase leading-[1.1] tracking-[0.15em] text-[#C5A45B]">
            {WORD_LINES.map((word, i) => (
              <span
                key={word}
                ref={(el) => {
                  lineRefs.current[i] = el;
                }}
                className="block whitespace-pre"
              >
                {" "}
              </span>
            ))}
          </div>

          {/* Tagline */}
          <span
            ref={taglineRef}
            className="text-[#C5A45B]/60 text-[9px] sm:text-[11px] tracking-[0.4em] uppercase font-light transition-opacity duration-500"
            style={{ opacity: 0 }}
          >
            {TAGLINE}
          </span>

          {/* Gold divider line */}
          <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#C5A45B]/40 to-transparent animate-[fadeIn_0.8s_ease-out_0.6s_both]" />
        </div>
      </div>

      <style jsx>{`
        @keyframes preloader-failsafe {
          to {
            visibility: hidden;
          }
        }
        @keyframes markIn {
          from {
            clip-path: inset(100% 0 0 0);
          }
          to {
            clip-path: inset(0 0 0 0);
          }
        }
        @keyframes lineIn {
          from {
            stroke-dasharray: 2000;
            stroke-dashoffset: 2000;
          }
          to {
            stroke-dasharray: 2000;
            stroke-dashoffset: 0;
          }
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

function bandPath(W: number, H: number, e: number) {
  const cy = H / 2;
  const inner = e * (H + 200);
  const shoulder = Math.min(inner / 2, 70);
  const outer = Math.max(2, inner - shoulder * 2);
  const inset = W * (0.13 - 0.095 * Math.min(1, e * 2.5));
  const flare = Math.min(inset, Math.max(24, shoulder * 1.6));

  const yi = cy - inner / 2;
  const yo = cy - outer / 2;
  const ybi = cy + inner / 2;
  const ybo = cy + outer / 2;
  const l0 = inset - flare;
  const lc = inset - flare / 2;
  const r0 = W - inset + flare;
  const rc = W - inset + flare / 2;
  const n = (v: number) => v.toFixed(1);

  return [
    `M0 ${n(yo)}`,
    `L${n(l0)} ${n(yo)}`,
    `C${n(lc)} ${n(yo)} ${n(lc)} ${n(yi)} ${n(inset)} ${n(yi)}`,
    `L${n(W - inset)} ${n(yi)}`,
    `C${n(rc)} ${n(yi)} ${n(rc)} ${n(yo)} ${n(r0)} ${n(yo)}`,
    `L${W} ${n(yo)}`,
    `L${W} ${n(ybo)}`,
    `L${n(r0)} ${n(ybo)}`,
    `C${n(rc)} ${n(ybo)} ${n(rc)} ${n(ybi)} ${n(W - inset)} ${n(ybi)}`,
    `L${n(inset)} ${n(ybi)}`,
    `C${n(lc)} ${n(ybi)} ${n(lc)} ${n(ybo)} ${n(l0)} ${n(ybo)}`,
    `L0 ${n(ybo)}Z`,
  ].join("");
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
