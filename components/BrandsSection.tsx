"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { api, getImageUrl } from "@/lib/api";

type BrandItem = { id?: number; name: string; logo: string };

// Default fallback logos in /public/brands/
const DEFAULT_BRANDS: BrandItem[] = [
  { name: "Hikvision", logo: "/brands/hikvision.png" },
  { name: "CP Plus", logo: "/brands/cp-plus.png" },
  { name: "TP-Link", logo: "/brands/tp-link.webp" },
  { name: "Dahua", logo: "/brands/dahua.jpg" },
  { name: "Panasonic", logo: "/brands/panasonic.jpg" },
  { name: "Toshiba", logo: "/brands/toshiba.png" },
  { name: "Western Digital", logo: "/brands/western-digital.png" },
  { name: "D-Link", logo: "/brands/d-link.png" },
  { name: "Hi Focus", logo: "/brands/hi-focus.webp" },
  { name: "eSSL", logo: "/brands/essl.png" },
];

function BrandCard({
  brand,
  flipped,
  instant,
}: {
  brand: BrandItem;
  flipped: boolean;
  instant: boolean;
}) {
  const [broken, setBroken] = useState(false);

  return (
    <div className="[perspective:1000px]">
      <motion.div
        className="relative aspect-[16/10] [transform-style:preserve-3d]"
        animate={{ rotateX: flipped ? 180 : 0 }}
        transition={{
          duration: instant ? 0 : 0.8,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {/* Front: logo */}
        <div className="absolute inset-0 rounded-2xl border border-blue-100 bg-white shadow-sm [backface-visibility:hidden]">
          {broken ? (
            <span className="grid h-full place-items-center px-3 text-center text-xl font-bold text-[#081F4D]">
              {brand.name}
            </span>
          ) : (
            <Image
              src={getImageUrl(brand.logo)}
              alt={brand.name}
              fill
              unoptimized
              sizes="(min-width: 768px) 18vw, 45vw"
              className="object-contain p-6 sm:p-8"
              onError={() => setBroken(true)}
            />
          )}
        </div>

        {/* Back: brand name */}
        <div className="absolute inset-0 grid place-items-center rounded-2xl bg-[#081F4D] text-lg font-bold text-white shadow-md [backface-visibility:hidden] [transform:rotateX(180deg)]">
          {brand.name}
        </div>
      </motion.div>
    </div>
  );
}

export default function BrandsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const reduce = useReducedMotion() ?? false;

  const [brands, setBrands] = useState<BrandItem[]>(DEFAULT_BRANDS);
  // Every card starts on its back face, then flips to the logo in sequence
  const [flipped, setFlipped] = useState<boolean[]>(() =>
    DEFAULT_BRANDS.map(() => true)
  );

  useEffect(() => {
    let active = true;
    api
      .getAllBrands()
      .then((list) => {
        if (!active || !Array.isArray(list) || list.length === 0) return;
        setBrands(list);
        setFlipped((prev) =>
          list.map((_, i) => (i < prev.length ? prev[i] : false))
        );
      })
      .catch(() => {
        // Keep fallback brands if backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!inView) return;
    const timers = brands.map((_, i) =>
      setTimeout(
        () => setFlipped((p) => p.map((v, j) => (j === i ? false : v))),
        reduce ? 0 : i * 100
      )
    );
    return () => timers.forEach(clearTimeout);
  }, [inView, reduce, brands.length]);

  // After the intro, keep flipping random cards to show the brand name
  useEffect(() => {
    if (!inView || reduce || brands.length === 0) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let interval: ReturnType<typeof setInterval> | undefined;

    const start = setTimeout(() => {
      interval = setInterval(() => {
        const i = Math.floor(Math.random() * brands.length);
        setFlipped((p) => p.map((v, j) => (j === i ? true : v)));
        timers.push(
          setTimeout(
            () => setFlipped((p) => p.map((v, j) => (j === i ? false : v))),
            1800
          )
        );
      }, 1400);
    }, 2600);

    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, [inView, reduce, brands.length]);

  return (
    <section className="bg-slate-50 px-6 py-28 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-100/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#081F4D]">
            Official Brand Portfolio
          </div>
          <h2 className="text-4xl font-bold tracking-tight text-[#081F4D] sm:text-5xl">
            All the major brands, one wholesale partner
          </h2>
          <p className="mt-6 text-lg text-slate-600">
            Hikvision, CP Plus, TP-Link, Toshiba, Western Digital and many more,
            all available through Hawkeye Vision.
          </p>
        </div>

        <div
          ref={ref}
          className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-5"
        >
          {brands.map((brand, i) => (
            <BrandCard
              key={brand.id ?? brand.name}
              brand={brand}
              flipped={flipped[i] ?? false}
              instant={reduce}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
