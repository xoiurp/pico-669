"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/storefront";
import { Bookmark, Close } from "@/components/icons";
import { useCart } from "@/context/CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [panelOpen, setPanelOpen] = useState(false);
  const [size, setSize] = useState<string | null>(null);

  const needsSize = product.sizes.length > 1;
  // Resolve the real Shopify variant: by chosen size when the product has sizes,
  // otherwise the sole variant. The cart/Yampi checkout keys off the real GID.
  const selectedVariant = needsSize
    ? product.variants.find((v) => v.size === size)
    : product.variants[0];
  const canAdd = !!selectedVariant && selectedVariant.available !== false;

  const openPanel = (e: React.MouseEvent) => {
    e.preventDefault();
    setPanelOpen(true);
  };
  const closePanel = () => {
    setPanelOpen(false);
    setSize(null);
  };
  const addToBag = () => {
    if (!selectedVariant) return;
    addToCart({
      id: selectedVariant.id,
      title: product.name,
      price: selectedVariant.priceAmount,
      currencyCode: selectedVariant.currency,
      quantity: 1,
      image: product.image,
      variantId: selectedVariant.id,
      productId: product.id,
      handle: product.handle,
      variantOptions: selectedVariant.selectedOptions,
      compareAtPrice: selectedVariant.compareAtPrice,
    });
    closePanel();
  };

  return (
    <div className="group relative" onMouseLeave={closePanel}>
      {/* image area */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-placeholder">
        <Link href={product.slug} className="absolute inset-0 block" aria-label={product.name}>
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-opacity duration-300 group-hover:opacity-0"
          />
          <Image
            src={product.hoverImage}
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        </Link>

        {/* badge */}
        {product.badge && (
          <span className="pointer-events-none absolute left-0 top-0 z-10 p-[5px] text-[12px] text-grey">
            {product.badge}
          </span>
        )}

        {/* wishlist */}
        <button
          aria-label="adicionar aos favoritos"
          className="absolute right-0 top-0 z-10 p-[7px] text-black/70 transition-colors hover:text-black"
          onClick={(e) => e.preventDefault()}
        >
          <Bookmark className="h-3.5 w-2.5" />
        </button>

        {/* quick-view trigger (hover) */}
        {!panelOpen && (
          <button
            aria-label="compra rápida"
            onClick={openPanel}
            className="absolute bottom-3 left-1/2 z-10 grid h-7 w-7 -translate-x-1/2 place-items-center rounded-full bg-white text-black opacity-100 shadow-sm transition-opacity duration-200 md:opacity-0 md:group-hover:opacity-100"
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M5.5 1v9M1 5.5h9" />
            </svg>
          </button>
        )}

        {/* backdrop — mobile bottom-sheet only */}
        {panelOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/30 md:hidden"
            onClick={closePanel}
            aria-hidden
          />
        )}

        {/* quick-view panel — bottom sheet on mobile, inline within card on desktop */}
        {panelOpen && (
          <div className="fixed inset-x-0 bottom-0 z-50 border-t border-nav-border bg-white md:absolute md:z-20 md:border-0 md:bg-white/95 md:backdrop-blur-sm">
            {/* top: thumb + name + view product */}
            <div className="relative flex gap-3 border-b border-nav-border p-3">
              <div className="relative h-[52px] w-[46px] shrink-0 bg-placeholder">
                <Image
                  src={product.image}
                  alt=""
                  aria-hidden
                  fill
                  sizes="46px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1 pr-6 text-[12px]">
                <p className="truncate font-moderat">{product.name}</p>
                {product.color && <p className="truncate text-grey">{product.color.name}</p>}
                <Link
                  href={product.slug}
                  className="mt-1 inline-flex items-center gap-1 text-grey transition-colors hover:text-black"
                >
                  ver produto <span aria-hidden>→</span>
                </Link>
              </div>
              <button
                aria-label="fechar"
                onClick={closePanel}
                className="absolute right-3 top-3 text-grey hover:text-black"
              >
                <Close className="h-3 w-3" />
              </button>
            </div>

            {/* size picker (only when the product has more than one size) */}
            {needsSize && (
              <div className="flex flex-wrap gap-1.5 px-3 pt-3 text-[12px]">
                {product.sizes.map((s) => (
                  <button
                    key={s.value}
                    disabled={!s.available}
                    onClick={() => setSize(s.value)}
                    className={
                      "h-8 min-w-8 border px-2 transition-colors " +
                      (size === s.value
                        ? "border-black bg-black text-white"
                        : s.available
                          ? "border-nav-border hover:border-black"
                          : "cursor-not-allowed border-nav-border text-grey line-through")
                    }
                  >
                    {s.value}
                  </button>
                ))}
              </div>
            )}

            {/* actions — full-width black bar, edge-to-edge on mobile */}
            <div className="flex gap-px pt-3 text-[12px] md:p-3 md:pt-3">
              <button
                onClick={addToBag}
                disabled={!canAdd}
                className={
                  "flex flex-1 items-center justify-between gap-3 px-4 text-white transition-colors " +
                  (canAdd ? "bg-black hover:opacity-80" : "cursor-not-allowed bg-black/40")
                }
                style={{ height: 44 }}
              >
                <span>{product.price}</span>
                <span>{needsSize && !size ? "escolha o tamanho" : "adicionar ao carrinho"}</span>
              </button>
              <Link
                href={product.slug}
                className="grid place-items-center whitespace-nowrap bg-black px-5 text-white transition-colors hover:opacity-80"
                style={{ height: 44 }}
              >
                comprar agora
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* meta — price stacked under the title (left-aligned) so it reads as one block */}
      <Link href={product.slug} className="block">
        <div className="flex flex-col pt-[5px] text-[12px]">
          <span className="truncate font-moderat text-black">{product.name}</span>
          <span className="mt-0.5 flex items-baseline gap-1.5">
            {product.compareAtPrice && (
              <span className="text-grey line-through">{product.compareAtPrice}</span>
            )}
            <span className="text-black">{product.price}</span>
          </span>
        </div>
        {product.color && (
          <span
            className="mt-1 inline-block h-2.5 w-2.5 rounded-full border border-black/10"
            style={{ backgroundColor: product.color.hex }}
            title={product.color.name}
          />
        )}
      </Link>
    </div>
  );
}
