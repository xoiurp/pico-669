"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { Product } from "@/lib/shopify";
import { Minus, Plus, Ruler } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import ShippingCalculator from "@/components/shipping/ShippingCalculator";

interface ColorOption {
  name: string;
  hex: string;
  image?: string;
}

interface VariantNode {
  id: string;
  title: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  compareAtPrice?: {
    amount: string;
    currencyCode: string;
  } | null;
  quantityAvailable?: number;
  availableForSale: boolean;
  selectedOptions: {
    name: string;
    value: string;
  }[];
  image?: {
    transformedSrc: string;
  };
}

type SizeChartData =
  | { type: "json"; headers: string[]; rows: string[][] }
  | { type: "html"; html: string }
  | null;

interface NewProductDetailsProps {
  product: Product;
  variants: VariantNode[];
  uniqueColors: ColorOption[];
  images: { transformedSrc: string; altText: string | null }[];
  sizeChartData?: SizeChartData;
}

const formatPrice = (amount: string | number, currencyCode: string = "BRL") => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currencyCode,
  }).format(typeof amount === "string" ? parseFloat(amount) : amount);
};

const NewProductDetails: React.FC<NewProductDetailsProps> = ({
  product,
  variants,
  uniqueColors,
  images,
  sizeChartData,
}) => {
  const { addToCart, setCartSheetOpen } = useCart();
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  // UI-only: qual acordeão está aberto (não afeta lógica de compra)
  const [openPanel, setOpenPanel] = useState<string | null>("entrega e frete"); // começa com "entrega e frete" aberta

  // Get available sizes from variants
  const availableSizes = useMemo(() => {
    const sizes = new Set<string>();
    variants.forEach((variant) => {
      if (!variant.selectedOptions) return;
      const sizeOption = variant.selectedOptions.find(
        (opt) => opt.name.toLowerCase() === "tamanho" || opt.name.toLowerCase() === "size"
      );
      if (sizeOption) {
        sizes.add(sizeOption.value);
      }
    });
    return Array.from(sizes);
  }, [variants]);

  // Find selected variant based on color and size
  const selectedVariant = useMemo(() => {
    if (!selectedColor) return null;
    
    // Se o produto tem tamanhos mas nenhum está selecionado, não pode adicionar
    const hasSizes = availableSizes.length > 0;
    if (hasSizes && !selectedSize) return null;
    
    return variants.find((variant) => {
      if (!variant.selectedOptions) return false;
      
      const colorMatch = variant.selectedOptions.find(
        (opt) =>
          (opt.name.toLowerCase() === "cor" || opt.name.toLowerCase() === "color") &&
          opt.value === selectedColor
      );
      
      if (!colorMatch) return false;
      
      if (selectedSize) {
        const sizeMatch = variant.selectedOptions.find(
          (opt) =>
            (opt.name.toLowerCase() === "tamanho" || opt.name.toLowerCase() === "size") &&
            opt.value === selectedSize
        );
        if (!sizeMatch) return false;
      }
      
      return true;
    });
  }, [variants, selectedColor, selectedSize, availableSizes]);

  // Calculate discount percentage
  const discountPercentage = useMemo(() => {
    if (selectedVariant?.compareAtPrice) {
      const original = parseFloat(selectedVariant.compareAtPrice.amount);
      const current = parseFloat(selectedVariant.price.amount);
      if (original > current) {
        return Math.round(((original - current) / original) * 100);
      }
    }
    const minVariant = product.variants?.edges[0]?.node;
    if (minVariant?.compareAtPrice) {
      const original = parseFloat(minVariant.compareAtPrice.amount);
      const current = parseFloat(minVariant.price.amount);
      if (original > current) {
        return Math.round(((original - current) / original) * 100);
      }
    }
    return 0;
  }, [selectedVariant, product]);

  // Get current price
  const currentPrice = useMemo(() => {
    if (selectedVariant) {
      return formatPrice(selectedVariant.price.amount, selectedVariant.price.currencyCode);
    }
    return formatPrice(
      product.priceRange.minVariantPrice.amount,
      product.priceRange.minVariantPrice.currencyCode
    );
  }, [selectedVariant, product]);

  // Get current numeric price for installment calculation
  const currentNumericPrice = useMemo(() => {
    if (selectedVariant) {
      return parseFloat(selectedVariant.price.amount);
    }
    return parseFloat(product.priceRange.minVariantPrice.amount);
  }, [selectedVariant, product]);

  // PIX discount price (5% off, consistent with checkout)
  const pixPrice = useMemo(() => {
    return currentNumericPrice * 0.95;
  }, [currentNumericPrice]);

  // Installment calculation (up to 6x, no interest)
  const installment = useMemo(() => {
    const maxInstallments = 6;
    const installmentValue = currentNumericPrice / maxInstallments;
    return { count: maxInstallments, value: installmentValue };
  }, [currentNumericPrice]);

  // Get compare at price
  const compareAtPrice = useMemo(() => {
    if (selectedVariant?.compareAtPrice) {
      const original = parseFloat(selectedVariant.compareAtPrice.amount);
      const current = parseFloat(selectedVariant.price.amount);
      if (original > current) {
        return formatPrice(selectedVariant.compareAtPrice.amount, selectedVariant.compareAtPrice.currencyCode);
      }
    }
    return null;
  }, [selectedVariant]);

  // Get stock quantity
  const stockQuantity = selectedVariant?.quantityAvailable ?? 0;
  const isLowStock = stockQuantity > 0 && stockQuantity <= 5;
  
  // IMPORTANTE: Verifica se pode adicionar ao carrinho
  const canAddToCart = Boolean(selectedVariant && stockQuantity > 0);

  // Initialize selected color
  useEffect(() => {
    if (uniqueColors.length > 0 && !selectedColor) {
      const firstAvailable = uniqueColors.find((color) => {
        return variants.some((variant) => {
          if (!variant.selectedOptions) return false;
          const colorMatch = variant.selectedOptions.find(
            (opt) =>
              (opt.name.toLowerCase() === "cor" || opt.name.toLowerCase() === "color") &&
              opt.value === color.name
          );
          return colorMatch && (variant.quantityAvailable ?? 0) > 0;
        });
      });
      setSelectedColor(firstAvailable?.name || uniqueColors[0]?.name || null);
    }
  }, [uniqueColors, variants, selectedColor]);

  // Initialize selected size - só roda quando temos cor selecionada
  useEffect(() => {
    if (availableSizes.length > 0 && !selectedSize && selectedColor) {
      // Encontra o primeiro tamanho disponível para a cor selecionada
      const firstAvailableSize = availableSizes.find((size) => {
        return variants.some((variant) => {
          if (!variant.selectedOptions) return false;
          
          const colorMatch = variant.selectedOptions.find(
            (opt) =>
              (opt.name.toLowerCase() === "cor" || opt.name.toLowerCase() === "color") &&
              opt.value === selectedColor
          );
          const sizeMatch = variant.selectedOptions.find(
            (opt) =>
              (opt.name.toLowerCase() === "tamanho" || opt.name.toLowerCase() === "size") &&
              opt.value === size
          );
          return colorMatch && sizeMatch && (variant.quantityAvailable ?? 0) > 0;
        });
      });
      setSelectedSize(firstAvailableSize || availableSizes[0]);
    }
  }, [availableSizes, variants, selectedColor, selectedSize]);

  const handleQuantityChange = useCallback((delta: number) => {
    setQuantity((prev) => Math.max(1, Math.min(prev + delta, stockQuantity || 99)));
  }, [stockQuantity]);

  const handleAddToCart = useCallback(() => {
    if (!selectedVariant) {
      console.error("Cannot add to cart: no variant selected");
      return;
    }

    const cartItem = {
      id: selectedVariant.id,
      title: product.title,
      price: parseFloat(selectedVariant.price.amount),
      currencyCode: selectedVariant.price.currencyCode,
      quantity: quantity,
      image: images[0]?.transformedSrc || "",
      variantId: selectedVariant.id,
      productId: product.id,
      category: product.productType,
      variantOptions: selectedVariant.selectedOptions?.map((opt) => ({
        name: opt.name,
        value: opt.value,
      })),
      compareAtPrice: selectedVariant.compareAtPrice,
      tags: product.tags,
      handle: product.handle,
    };

    addToCart(cartItem);
    setCartSheetOpen(true);
  }, [selectedVariant, product, quantity, images, addToCart, setCartSheetOpen]);

  const [buyNowLoading, setBuyNowLoading] = useState(false);

  const handleBuyNow = useCallback(async () => {
    if (!selectedVariant) return;

    setBuyNowLoading(true);
    try {
      const items = [
        {
          variantId: selectedVariant.id,
          quantity: quantity,
        },
      ];

      const res = await fetch("/api/checkout/yampi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      const data = await res.json();

      const redirectUrl =
        data.checkout_direct_url ||
        data.checkout_url ||
        data.redirect_url ||
        data.url ||
        data.data?.checkout_direct_url ||
        data.data?.checkout_url ||
        data.data?.url;

      if (redirectUrl) {
        window.location.href = redirectUrl;
      } else {
        console.error("[BuyNow] No redirect URL returned", data);
        // Fallback: add to cart and open drawer
        handleAddToCart();
      }
    } catch (error) {
      console.error("[BuyNow] Error:", error);
      handleAddToCart();
    } finally {
      setBuyNowLoading(false);
    }
  }, [selectedVariant, quantity, handleAddToCart]);

  // Get color image for swatch
  const getColorImage = (colorName: string) => {
    const variantWithColor = variants.find((v) => {
      if (!v.selectedOptions) return false;
      return v.selectedOptions.find(
        (opt) =>
          (opt.name.toLowerCase() === "cor" || opt.name.toLowerCase() === "color") &&
          opt.value === colorName
      );
    });
    return variantWithColor?.image?.transformedSrc;
  };

  // Check if color is available
  const isColorAvailable = (colorName: string) => {
    return variants.some((variant) => {
      if (!variant.selectedOptions) return false;
      const colorMatch = variant.selectedOptions.find(
        (opt) =>
          (opt.name.toLowerCase() === "cor" || opt.name.toLowerCase() === "color") &&
          opt.value === colorName
      );
      return colorMatch && (variant.quantityAvailable ?? 0) > 0;
    });
  };

  // Check if size is available for selected color
  const isSizeAvailable = (size: string) => {
    if (!selectedColor) return true;
    return variants.some((variant) => {
      if (!variant.selectedOptions) return false;
      const colorMatch = variant.selectedOptions.find(
        (opt) =>
          (opt.name.toLowerCase() === "cor" || opt.name.toLowerCase() === "color") &&
          opt.value === selectedColor
      );
      const sizeMatch = variant.selectedOptions.find(
        (opt) =>
          (opt.name.toLowerCase() === "tamanho" || opt.name.toLowerCase() === "size") &&
          opt.value === size
      );
      return colorMatch && sizeMatch && (variant.quantityAvailable ?? 0) > 0;
    });
  };

  // Conteúdo visual dos acordeões (about:blank). Textos em pt-BR.
  const panels = [
    { key: "detalhes", body: "informações de composição e cuidados no rótulo do produto." },
    { key: "tamanho & caimento", body: "veste no tamanho. em caso de dúvida entre dois tamanhos, escolha o maior." },
    { key: "entrega e frete", body: "frete grátis a partir de R$499. pagamento online seguro. trocas e devoluções em até 7 dias. retirada disponível na loja." },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Stock Badge (about:blank: lowercase, thin, sem fundo) */}
      {isLowStock && (
        <span className="w-fit text-[11px] lowercase tracking-wide text-grey">
          últimas unidades
        </span>
      )}

      {/* Title + Price (about:blank: font-moderat, baseline row) */}
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="font-moderat lowercase text-[16px] leading-snug text-black">
          {product.title}
        </h1>
        {/* preço em destaque junto ao título (a barra sticky mobile também o repete) */}
        <div className="flex shrink-0 items-baseline gap-2">
          {compareAtPrice && (
            <span className="text-[13px] text-grey line-through">{compareAtPrice}</span>
          )}
          <span className="font-moderat text-[18px] font-medium text-black">{currentPrice}</span>
        </div>
      </div>

      {/* Price details (about:blank: tipografia fina) */}
      <div className="-mt-2 flex flex-col gap-1 text-[12px] text-grey">
        <span>
          {formatPrice(pixPrice)}{" "}
          <span className="lowercase text-black">com 5% de desconto no pix</span>
        </span>
        <span>
          ou {currentPrice} em até {installment.count}x de{" "}
          <span className="text-black">{formatPrice(installment.value)}</span> sem juros
        </span>
      </div>

      {/* Size Selector (about:blank: cantos retos, divide-x) */}
      {availableSizes.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] lowercase text-grey">
              tamanho{selectedSize ? `: ${selectedSize}` : ""}
            </span>
            {sizeChartData && (
              <button
                onClick={() => setSizeChartOpen(true)}
                className="flex items-center gap-1.5 text-[12px] lowercase text-grey hover:text-black"
              >
                <Ruler className="h-3 w-3" />
                guia de tamanhos
              </button>
            )}
          </div>
          <div className="flex flex-wrap divide-x divide-nav-border border border-nav-border">
            {availableSizes.map((size) => {
              const isAvailable = isSizeAvailable(size);
              return (
                <button
                  key={size}
                  onClick={() => isAvailable && setSelectedSize(size)}
                  disabled={!isAvailable}
                  className={cn(
                    "h-12 min-w-[44px] flex-1 text-[12px] transition-colors",
                    selectedSize === size ? "bg-black text-white" : "hover:bg-placeholder",
                    !isAvailable && "cursor-not-allowed text-grey line-through",
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Color Selector (about:blank: swatches retos) */}
      {uniqueColors.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-[12px] lowercase text-grey">
            cor{selectedColor ? `: ${selectedColor}` : ""}
          </span>
          <div className="flex flex-wrap gap-2">
            {uniqueColors.map((color) => {
              const isAvailable = isColorAvailable(color.name);
              const colorImg = getColorImage(color.name);
              return (
                <button
                  key={color.name}
                  onClick={() => {
                    if (isAvailable) {
                      setSelectedColor(color.name);
                      // Reset size to find best match for new color
                      if (availableSizes.length > 0) {
                        const firstAvailableSize = availableSizes.find((size) => {
                          return variants.some((variant) => {
                            if (!variant.selectedOptions) return false;
                            const colorMatch = variant.selectedOptions.find(
                              (opt) =>
                                (opt.name.toLowerCase() === "cor" || opt.name.toLowerCase() === "color") &&
                                opt.value === color.name
                            );
                            const sizeMatch = variant.selectedOptions.find(
                              (opt) =>
                                (opt.name.toLowerCase() === "tamanho" || opt.name.toLowerCase() === "size") &&
                                opt.value === size
                            );
                            return colorMatch && sizeMatch && (variant.quantityAvailable ?? 0) > 0;
                          });
                        });
                        setSelectedSize(firstAvailableSize || availableSizes[0]);
                      }
                    }
                  }}
                  disabled={!isAvailable}
                  className={cn(
                    "relative h-14 w-[42px] overflow-hidden border transition-colors",
                    selectedColor === color.name
                      ? "border-black ring-1 ring-black"
                      : "border-nav-border hover:border-black",
                    !isAvailable && "cursor-not-allowed opacity-40",
                  )}
                  title={color.name}
                >
                  {colorImg ? (
                    <img
                      src={colorImg}
                      alt={color.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="h-full w-full"
                      style={{ backgroundColor: color.hex }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity + Add to Cart (about:blank: cantos retos) — desktop; o mobile usa a barra sticky */}
      <div className="hidden gap-2 lg:flex">
        {/* Quantity Selector */}
        <div className="flex h-[58px] items-center border border-nav-border">
          <button
            onClick={() => handleQuantityChange(-1)}
            disabled={quantity <= 1}
            className="flex h-full w-11 items-center justify-center text-grey transition-colors hover:bg-placeholder disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center text-[13px]">{quantity}</span>
          <button
            onClick={() => handleQuantityChange(1)}
            disabled={quantity >= (stockQuantity || 99)}
            className="flex h-full w-11 items-center justify-center text-grey transition-colors hover:bg-placeholder disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Add to Cart Button (about:blank: preto) */}
        <Button
          onClick={handleAddToCart}
          disabled={!canAddToCart}
          className="h-[58px] flex-1 rounded-none border border-black bg-black text-[14px] lowercase text-white transition-colors hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          {canAddToCart ? "adicionar ao carrinho" : "selecione as opções"}
        </Button>
      </div>

      {/* Buy It Now Button (about:blank: contorno) */}
      <Button
        onClick={handleBuyNow}
        disabled={!canAddToCart || buyNowLoading}
        variant="outline"
        className="inline-flex h-[58px] w-full rounded-none border border-black bg-white text-[14px] lowercase text-black transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {buyNowLoading ? "redirecionando..." : "comprar agora"}
      </Button>

      {/* Stock Alert */}
      {stockQuantity <= 0 && selectedVariant && (
        <div className="text-[12px] lowercase text-red-600">esgotado</div>
      )}

      {/* Accordions (about:blank: toggle row com +) */}
      <div className="border-t border-nav-border pt-4 text-[12px]">
        {/* 3 abas sempre lado a lado: sem quebra, fonte acompanha a largura da tela (mín. 9px em 320px) */}
        <div className="flex items-center justify-between gap-1 whitespace-nowrap text-[clamp(9px,2.8vw,12px)] lg:justify-start lg:gap-x-8 lg:text-[12px]">
          {panels.map((p) => (
            <button
              key={p.key}
              onClick={() => setOpenPanel(openPanel === p.key ? null : p.key)}
              className="flex items-center gap-0.5 lowercase transition-opacity hover:opacity-60"
            >
              <span className={cn("text-grey transition-transform", openPanel === p.key && "rotate-45")}>+</span>
              {p.key}
            </button>
          ))}
        </div>
        {openPanel && (
          <div className="pt-3 text-grey">
            {/* "detalhes" mostra a descrição completa do produto; sem descrição, cai no texto padrão */}
            {openPanel === "detalhes" && product.descriptionHtml ? (
              <div
                className="prose prose-sm max-w-none text-[12px] leading-relaxed text-grey [&_p]:my-1.5"
                dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
              />
            ) : (
              <p className="leading-relaxed">{panels.find((p) => p.key === openPanel)?.body}</p>
            )}
            {openPanel === "entrega e frete" && (
              <div className="pt-4 text-black">
                <ShippingCalculator />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Barra de compra sticky (mobile) — preço + cta sempre visíveis, como na referência */}
      <div className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 lg:hidden">
        <button
          onClick={handleAddToCart}
          disabled={!canAddToCart}
          className="flex h-[54px] w-full items-center justify-between border border-black bg-black px-4 text-[14px] text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="flex items-baseline gap-2">
            {compareAtPrice && (
              <span className="text-[12px] text-white/60 line-through">{compareAtPrice}</span>
            )}
            {currentPrice}
          </span>
          <span className="lowercase">{canAddToCart ? "adicionar ao carrinho" : "selecione as opções"}</span>
        </button>
      </div>
      {/* respiro para o conteúdo não terminar escondido atrás da barra */}
      <div className="h-14 lg:hidden" />

      {/* Size Chart Modal */}
      {sizeChartData && (
        <Dialog open={sizeChartOpen} onOpenChange={setSizeChartOpen}>
          <DialogContent className="w-[calc(100%-32px)] sm:max-w-[600px] max-h-[80vh] overflow-y-auto rounded-xl sm:rounded-xl border border-brand-border p-0">
            <DialogHeader className="px-4 sm:px-6 pt-5 sm:pt-6 pb-3 sm:pb-4 border-b border-brand-border">
              <DialogTitle className="text-sm sm:text-lg font-semibold text-brand-dark uppercase tracking-wider flex items-center gap-2">
                <Ruler className="w-4 h-4 sm:w-5 sm:h-5" />
                Guia de Tamanhos
              </DialogTitle>
              <DialogDescription className="text-[11px] sm:text-xs text-brand-text mt-1">
                Confira as medidas para escolher o tamanho ideal
              </DialogDescription>
            </DialogHeader>
            <div className="px-4 sm:px-6 py-4 sm:py-6">
              {sizeChartData.type === "json" ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] sm:text-sm">
                    <thead>
                      <tr>
                        {sizeChartData.headers.map((header, i) => (
                          <th
                            key={i}
                            className="px-2 sm:px-4 py-2 sm:py-3 text-left text-[10px] sm:text-xs uppercase tracking-wider font-medium text-brand-text bg-brand-bg-subtle border-b border-brand-border"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sizeChartData.rows.map((row, rowIndex) => (
                        <tr
                          key={rowIndex}
                          className={rowIndex % 2 === 0 ? "bg-white" : "bg-brand-bg-subtle"}
                        >
                          {row.map((cell, cellIndex) => (
                            <td
                              key={cellIndex}
                              className="px-2 sm:px-4 py-2 sm:py-3 text-brand-dark border-b border-brand-border text-[11px] sm:text-sm"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div
                  className="overflow-x-auto prose prose-gray max-w-none text-[11px] sm:text-sm text-brand-dark [&_table]:w-full [&_table]:border-collapse [&_th]:px-2 [&_th]:sm:px-4 [&_th]:py-2 [&_th]:sm:py-3 [&_th]:text-left [&_th]:text-[10px] [&_th]:sm:text-xs [&_th]:uppercase [&_th]:tracking-wider [&_th]:font-medium [&_th]:text-brand-text [&_th]:bg-brand-bg-subtle [&_th]:border-b [&_th]:border-brand-border [&_td]:px-2 [&_td]:sm:px-4 [&_td]:py-2 [&_td]:sm:py-3 [&_td]:border-b [&_td]:border-brand-border [&_tr:nth-child(even)]:bg-brand-bg-subtle"
                  dangerouslySetInnerHTML={{ __html: sizeChartData.html }}
                />
              )}

              {/* How to measure tip */}
              <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-brand-bg-subtle border border-brand-border rounded-lg">
                <p className="text-[11px] sm:text-xs text-brand-text leading-relaxed">
                  <span className="font-medium text-brand-dark uppercase tracking-wider">Como medir:</span>{" "}
                  Use uma fita métrica flexível. Meça rente ao corpo, sem apertar. Em caso de dúvida entre dois tamanhos, escolha o maior.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default NewProductDetails;
