"use client";

import { useEffect, useRef, useState } from "react";
import { SHOP_ORBIT_TILES, type Product } from "@/config/shop";
import { withBase } from "@/lib/base-path";

/* product photos come from the shop's own site, already at 300 px, as in the prototype */
/* eslint-disable @next/next/no-img-element */

/**
 * One large circle of product tiles turning slowly above the heading; only its upper arc shows, the rest
 * fades out. Tiles keep the same size on every screen, only the circle's radius changes.
 *
 * The section is at the bottom of the home page, so its photos are asked for only once it is about two
 * screens away, all of them together. Not `loading="lazy"` on each photo: the ring is cropped, and a
 * cropped photo would only load at the moment it turns into view, as an empty tile filling in.
 */
export function ShopOrbit({ products }: { products: Product[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "200% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const tiles = Array.from({ length: SHOP_ORBIT_TILES }, (_, i) => products[i % products.length]);
  return (
    <div ref={box} aria-hidden="true" className="shop-orbit pointer-events-none absolute inset-0 overflow-hidden">
      <div className="shop-ring absolute top-[var(--orbit-top)] left-1/2 size-[calc(var(--r)*2)]">
        {tiles.map((p, i) => (
          <span key={i} className="shop-tile absolute top-1/2 left-1/2" style={{ transform: `rotate(${(i / SHOP_ORBIT_TILES) * 360}deg) translateY(calc(var(--r) * -1)) rotate(${i % 2 ? 9 : -7}deg)` }}>
            <img src={near ? withBase(p.image) : undefined} alt="" decoding="async" className="h-full w-full object-contain" />
          </span>
        ))}
      </div>
    </div>
  );
}
