"use client";

import { useRef } from "react";
import type { Product } from "@/types/storefront";
import { ProductCard } from "@/components/ab/ProductCard";

// Faixa de produtos da home: 2 por vez no mobile (arrastar), 4 no desktop (setas ‹ ›).
export function ProductRail({ products }: { products: Product[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth, behavior: "smooth" });
  const arrow =
    "btn-plain absolute top-[calc(50%-40px)] z-10 hidden h-10 w-10 place-items-center bg-white/80 text-[18px] opacity-0 transition-opacity group-hover:opacity-100 md:grid";
  return (
    <section className="group relative w-full pb-s pt-[15px] lg:pt-gutter">
      <div ref={ref} className="scrollbar-hide flex snap-x snap-mandatory scroll-px-2 gap-x-card-gap overflow-x-auto px-2">
        {products.map((p) => (
          <div
            key={p.slug}
            className="w-[calc((100%-var(--spacing-card-gap))/2)] shrink-0 snap-start md:w-[calc((100%-var(--spacing-card-gap)*3)/4)]"
          >
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      {products.length > 4 && (
        <>
          <button aria-label="anteriores" onClick={() => scroll(-1)} className={`${arrow} left-2`}>
            ‹
          </button>
          <button aria-label="próximos" onClick={() => scroll(1)} className={`${arrow} right-2`}>
            ›
          </button>
        </>
      )}
    </section>
  );
}
