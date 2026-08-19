"use client";

import React, { useRef } from "react";
import { ProductCard } from "@/components/ab/ProductCard";
import { toCardProduct } from "@/lib/card-product";
import { Product } from "@/lib/shopify";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface RelatedProductsProps {
  products: Product[];
  title?: string;
}

const RelatedProducts: React.FC<RelatedProductsProps> = ({
  products,
  title = "Combine com",
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!products || products.length === 0) return null;

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const cardWidth = scrollRef.current.querySelector("div")?.offsetWidth || 300;
    const scrollAmount = cardWidth + 16; // card width + gap
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <div className="w-full border-t border-nav-border">
      <div className="px-4 sm:px-6 lg:px-8 py-12">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-moderat lowercase text-[14px] text-black">
              {title}
            </h2>

            {/* Navigation arrows - only on desktop when more than 4 items */}
            {products.length > 4 && (
              <div className="hidden md:flex items-center gap-2">
                <button
                  onClick={() => scroll("left")}
                  className="w-11 h-11 flex items-center justify-center border border-nav-border text-black hover:bg-black hover:text-white hover:border-black transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => scroll("right")}
                  className="w-11 h-11 flex items-center justify-center border border-nav-border text-black hover:bg-black hover:text-white hover:border-black transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Products carousel */}
          <div
            ref={scrollRef}
            className="flex gap-card-gap overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-2"
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="flex-shrink-0 w-[220px] sm:w-[250px] md:w-[calc(25%-12px)] snap-start"
              >
                <ProductCard product={toCardProduct(product)} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RelatedProducts;
