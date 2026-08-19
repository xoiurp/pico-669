"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Bookmark } from "lucide-react";
import ProductOptionsModal from "../product/ProductOptionsModal";

interface ProductVariant {
  id: string;
  title: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  compareAtPrice?: {
    amount: string;
    currencyCode: string;
  };
  availableForSale: boolean;
  quantityAvailable?: number;
  selectedOptions?: { name: string; value: string }[];
}

interface ProductOption {
  name: string;
  values: string[];
}

interface ShopProductCardProps {
  id: string;
  title: string;
  handle: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  compareAtPrice?: {
    amount: string;
    currencyCode: string;
  };
  image: {
    transformedSrc: string;
    altText: string | null;
  };
  images?: { transformedSrc: string }[];
  colors?: string[];
  availableForSale?: boolean;
  isPreOrder?: boolean;
  variants?: ProductVariant[];
  options?: ProductOption[];
}

const ShopProductCard: React.FC<ShopProductCardProps> = ({
  id,
  title,
  handle,
  price,
  compareAtPrice,
  image,
  images,
  colors,
  availableForSale = true,
  isPreOrder = false,
  variants = [],
  options = [],
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  // Format price
  const formatPrice = (amount: string, currencyCode: string = "BRL") => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: currencyCode,
    }).format(parseFloat(amount));
  };

  // Calculate discount percentage
  const discountPercent =
    compareAtPrice && parseFloat(compareAtPrice.amount) > parseFloat(price.amount)
      ? Math.round(
          ((parseFloat(compareAtPrice.amount) - parseFloat(price.amount)) /
            parseFloat(compareAtPrice.amount)) *
            100
        )
      : 0;

  // Parse colors from strings (they could be color names or hex values)
  const parseColor = (colorStr: string): string => {
    if (!colorStr || typeof colorStr !== 'string') return '#CCCCCC';

    // If it's already a hex color or rgb, return as is
    if (colorStr.startsWith("#") || colorStr.startsWith("rgb")) {
      return colorStr;
    }

    // Common color name to hex mapping
    const colorMap: Record<string, string> = {
      "bege": "#D4C4B0",
      "beige": "#D4C4B0",
      "preto": "#000000",
      "black": "#000000",
      "branco": "#FFFFFF",
      "white": "#FFFFFF",
      "cinza": "#808080",
      "gray": "#808080",
      "grey": "#808080",
      "marrom": "#8B4513",
      "brown": "#8B4513",
      "azul": "#0000FF",
      "blue": "#0000FF",
      "verde": "#008000",
      "green": "#008000",
      "vermelho": "#FF0000",
      "red": "#FF0000",
      "amarelo": "#FFFF00",
      "yellow": "#FFFF00",
      "rosa": "#FFC0CB",
      "pink": "#FFC0CB",
      "laranja": "#FFA500",
      "orange": "#FFA500",
      "roxo": "#800080",
      "purple": "#800080",
      "vinho": "#722F37",
      "burgundy": "#722F37",
      "nude": "#F5DEB3",
      "creme": "#FFFDD0",
      "cream": "#FFFDD0",
      "khaki": "#F0E68C",
      "caqui": "#F0E68C",
      "camel": "#C19A6B",
    };

    const lowerColor = colorStr.toLowerCase().trim();
    return colorMap[lowerColor] || colorStr;
  };

  const parsedColors = colors?.map(parseColor) || [];

  // Prepare product data for modal
  const productData = {
    id,
    title,
    handle,
    price,
    compareAtPrice,
    image: image.transformedSrc,
    images: images?.map((img) => img.transformedSrc) || [image.transformedSrc],
    variants: variants.length > 0 ? variants : [{
      id,
      title: "Default",
      price,
      availableForSale: availableForSale !== false, // Garante true se não for explicitamente false
      quantityAvailable: 99,
      selectedOptions: [],
    }],
    options: options.length > 0 ? options : undefined,
  };

  const handleOpenOptions = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (availableForSale) {
      setIsModalOpen(true);
    }
  };

  const hasSecondImage = !!(images && images.length > 1 && images[1]?.transformedSrc);
  const hasCompareAt =
    compareAtPrice && parseFloat(compareAtPrice.amount) > parseFloat(price.amount);

  return (
    <>
      <div
        className="group relative flex flex-col"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image area (about:blank: aspect-[3/4], bg-placeholder, cantos retos) */}
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-placeholder">
          <Link
            href={`/product/${handle}`}
            className="absolute inset-0 block"
            aria-label={title}
          >
            {image.transformedSrc ? (
              <>
                {/* Primary image */}
                <Image
                  src={image.transformedSrc}
                  alt={image.altText || title}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className={`object-cover transition-opacity duration-300 ${
                    isHovered && hasSecondImage ? "opacity-0" : "opacity-100"
                  }`}
                />
                {/* Secondary image - shown on hover */}
                {hasSecondImage && (
                  <Image
                    src={images![1].transformedSrc}
                    alt={`${title} - vista alternativa`}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className={`absolute inset-0 object-cover transition-opacity duration-300 ${
                      isHovered ? "opacity-100" : "opacity-0"
                    }`}
                  />
                )}
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-placeholder">
                <svg
                  className="h-12 w-12 text-nav-border"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
            )}
          </Link>

          {/* Badges (about:blank: lowercase, text-grey, no background, top-left) */}
          <div className="pointer-events-none absolute left-0 top-0 z-10 flex flex-col items-start gap-0.5 p-[5px] text-[12px] leading-tight text-grey">
            {discountPercent > 0 && <span>{discountPercent}% off</span>}
            {isPreOrder && <span>pré-venda</span>}
          </div>

          {/* Wishlist (about:blank: Bookmark top-right) */}
          <button
            aria-label="adicionar aos favoritos"
            onClick={(e) => e.preventDefault()}
            className="absolute right-0 top-0 z-10 p-[7px] text-black/50 transition-colors hover:text-black"
          >
            <Bookmark size={15} strokeWidth={1.25} />
          </button>

          {/* Quick-add trigger — opens ProductOptionsModal (handler preserved) */}
          <button
            onClick={handleOpenOptions}
            disabled={!availableForSale}
            className={`absolute bottom-3 left-1/2 z-10 grid h-8 w-8 -translate-x-1/2 place-items-center rounded-full bg-white text-black shadow-sm transition-opacity duration-200 ${
              isHovered && availableForSale
                ? "opacity-100"
                : "pointer-events-none opacity-0"
            } ${!availableForSale ? "cursor-not-allowed" : "hover:bg-black hover:text-white"}`}
            aria-label="Escolher opções"
          >
            <Plus size={15} strokeWidth={1.5} />
          </button>
        </div>

        {/* Meta (about:blank: name font-moderat lowercase + price on one line) */}
        <div className="flex flex-col pt-[5px] text-[12px]">
          <Link href={`/product/${handle}`} className="block">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="truncate font-moderat lowercase text-black transition-colors group-hover:text-grey">
                {title}
              </h3>
              <span className="flex shrink-0 items-baseline gap-1.5">
                {hasCompareAt && (
                  <span className="text-grey line-through">
                    {formatPrice(compareAtPrice!.amount, compareAtPrice!.currencyCode)}
                  </span>
                )}
                <span className="text-black">
                  {formatPrice(price.amount, price.currencyCode)}
                </span>
              </span>
            </div>
          </Link>

          {/* Color swatches */}
          {colors && colors.length > 0 && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {colors.slice(0, 4).map((color, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedColor(selectedColor === color ? null : color);
                  }}
                  aria-label={color}
                  title={color}
                  className={`h-4 w-4 rounded-full border transition-all duration-200 ${
                    selectedColor === color
                      ? "border-black ring-1 ring-black ring-offset-1"
                      : "border-black/15 hover:border-black/40"
                  }`}
                  style={{ backgroundColor: parsedColors[index] }}
                />
              ))}
              {colors.length > 4 && (
                <span className="text-[10px] text-grey">+{colors.length - 4}</span>
              )}
            </div>
          )}

          {/* Availability text */}
          {!availableForSale && (
            <span className="mt-1 text-[10px] lowercase text-grey">indisponível</span>
          )}
        </div>
      </div>

      {/* Product Options Modal */}
      <ProductOptionsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        product={productData}
      />
    </>
  );
};

export default ShopProductCard;
