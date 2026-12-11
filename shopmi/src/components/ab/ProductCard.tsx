"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/storefront";
import { CartPlus, Close } from "@/components/icons";
import { useCart } from "@/context/CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [panelOpen, setPanelOpen] = useState(false);
  const [size, setSize] = useState<string | null>(null);
  const [slide, setSlide] = useState(0);
  // Desktop: no hover da foto as imagens trocam sozinhas (fade, 1,5s cada, em loop)
  const [hovering, setHovering] = useState(false);
  const [hoverSlide, setHoverSlide] = useState(0);
  const [hoverMounted, setHoverMounted] = useState(false); // só carrega as fotos extras após o 1º hover
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (panelRef.current) panelRef.current.inert = !panelOpen;
  }, [panelOpen]);
  const photos = product.images.length ? product.images : [product.image];

  // Carrossel nativo (scroll-snap) para swipe no celular; no desktop, troca automática no hover.
  useEffect(() => {
    if (!hovering || photos.length < 2) return;
    setHoverSlide(1);
    const id = setInterval(() => setHoverSlide((i) => (i + 1) % photos.length), 1500);
    return () => clearInterval(id);
  }, [hovering, photos.length]);
  const startHover = () => {
    if (photos.length < 2 || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setHoverMounted(true);
    setHovering(true);
  };
  const stopHover = () => {
    setHovering(false);
    setHoverSlide(0);
  };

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
      <div
        className="relative aspect-[3/4] w-full overflow-hidden bg-placeholder"
        onMouseEnter={startHover}
        onMouseLeave={stopHover}
      >
        <div
          onScroll={(e) =>
            setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
          }
          className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {photos.map((src, i) => (
            <Link prefetch={false}
              key={src}
              href={product.slug}
              aria-label={i === 0 ? product.name : undefined}
              tabIndex={i === 0 ? undefined : -1}
              className="relative h-full w-full shrink-0 snap-start"
            >
              <Image
                src={src}
                alt={i === 0 ? product.name : ""}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </Link>
          ))}
        </div>

        {/* camada de fade do hover (desktop); cliques passam para o link de baixo */}
        {hoverMounted && (
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            {photos.map((src, i) => (
              <Image
                key={src}
                src={src}
                alt=""
                fill
                sizes="25vw"
                className={`object-cover transition-opacity duration-[350ms] ease-in-out ${hovering && i === hoverSlide ? "opacity-100" : "opacity-0"}`}
              />
            ))}
          </div>
        )}

        {/* selo da tag Shopify (new / restocked), no canto onde ficava o "salvar" decorativo */}
        {product.badge && (
          <span className="pointer-events-none absolute right-0 top-0 z-10 p-[7px] text-[11px] uppercase tracking-[0.04em] text-black">
            {product.badge}
          </span>
        )}

        {/* quick-view trigger: centralizado, sutil; em telas com mouse aparece no hover */}
        <button
          aria-label="compra rápida"
          onClick={openPanel}
          tabIndex={panelOpen ? -1 : undefined}
          className={
            "absolute bottom-2 left-1/2 z-10 -translate-x-1/2 transition-[opacity,translate] duration-300 ease-out " +
            (panelOpen
              ? "pointer-events-none opacity-0"
              : "[@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100")
          }
        >
          <svg width="21" height="20" viewBox="0 0 21 20" fill="none" aria-hidden>
            <rect width="20" height="20" x=".75" fill="#fff" fillOpacity=".6" rx="10" />
            <path fill="#000" fillRule="evenodd" d="M10.25 14.5h1v-4h4v-1h-4v-4h-1v4h-4v1h4z" clipRule="evenodd" />
          </svg>
        </button>

        {/* backdrop — mobile bottom-sheet only */}
        <div
          className={
            "fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 md:hidden " +
            (panelOpen ? "opacity-100" : "pointer-events-none opacity-0")
          }
          onClick={closePanel}
          aria-hidden
        />

        {/* quick-view panel — bottom sheet on mobile, inline within card on desktop */}
        <div
          ref={panelRef}
          className={
            "fixed inset-x-0 bottom-0 z-50 border-t border-nav-border bg-white transition-transform duration-300 ease-out md:absolute md:z-20 md:border-0 md:bg-white/80 md:backdrop-blur-sm " +
            (panelOpen ? "translate-y-0" : "pointer-events-none translate-y-full")
          }
        >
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
                <Link prefetch={false}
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
                aria-label="adicionar ao carrinho"
              >
                <span>{product.price}</span>
                <CartPlus aria-hidden className="h-5 w-5 shrink-0" />
              </button>
              <Link prefetch={false}
                href={product.slug}
                className="btn grid place-items-center whitespace-nowrap bg-black px-5 text-white transition-colors hover:opacity-80"
                style={{ height: 44 }}
              >
                comprar agora
              </Link>
            </div>
          </div>
      </div>

      {/* dots do carrossel — abaixo da foto, para não disputar espaço com o "+" */}
      {photos.length > 1 && (
        <div className="flex justify-center gap-1 pt-1.5" aria-hidden>
          {photos.map((src, i) => (
            <span
              key={src}
              className={`h-1 w-1 rounded-full transition-colors duration-300 ${i === (hovering ? hoverSlide : slide) ? "bg-black/70" : "bg-black/20"}`}
            />
          ))}
        </div>
      )}

      {/* meta — price stacked under the title (left-aligned) so it reads as one block */}
      <Link prefetch={false} href={product.slug} className="block">
        <div className="flex flex-col pt-[5px] text-[12px]">
          <span className="font-moderat text-black">{product.name}</span>
          <span className="mt-0.5 flex items-baseline gap-1.5">
            {product.compareAtPrice && (
              <span className="text-grey line-through">{product.compareAtPrice}</span>
            )}
            <span className="text-black">{product.price}</span>
          </span>
          {/* tamanhos direto no card; esgotados em cinza claro */}
          {product.sizes.length > 0 && (
            <span className="mt-1 flex flex-wrap gap-x-1 text-[11px] tracking-[0.04em]">
              {product.sizes.map((s, i) => (
                <span key={s.value} className="contents">
                  {i > 0 && <span className="text-grey/60" aria-hidden>/</span>}
                  <span
                    className={s.available ? "text-black" : "text-grey/60"}
                    aria-label={s.available ? s.value : `${s.value} esgotado`}
                  >
                    {s.value}
                  </span>
                </span>
              ))}
            </span>
          )}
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
