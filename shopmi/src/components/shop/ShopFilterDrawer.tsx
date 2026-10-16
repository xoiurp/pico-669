"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Collection, ShopifyCollectionFilter } from "@/lib/shopify";
import { colorHex } from "@/lib/card-product";
import { PRICE_RANGES } from "@/lib/filter-constants";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { SlidersHorizontal } from "lucide-react";

interface ShopFilterDrawerProps {
  collections: Collection[];
  currentCategoryHandle?: string;
  currentPriceRange?: string;
  categoryTags?: string[];
  optionFilters?: ShopifyCollectionFilter[]; // tamanho, cor… (ids "filter.v.option.*")
  totalProducts: number;
}

const isColorFilter = (f: ShopifyCollectionFilter) => /cor|colou?r/i.test(f.id);

// Tamanhos: letras na ordem da grade, depois números em ordem crescente.
// Letras fora da lista vão ao fim das letras, em ordem alfabética.
const LETTER_SIZES = ["PP", "P", "M", "G", "GG", "XG", "XGG", "EG", "EGG", "XS", "S", "L", "XL", "XXL", "U", "ÚNICO"];
function sizeOrder(a: string, b: string) {
  const na = Number(a.replace(",", ".")), nb = Number(b.replace(",", "."));
  const numA = a.trim() !== "" && !isNaN(na), numB = b.trim() !== "" && !isNaN(nb);
  if (numA !== numB) return numA ? 1 : -1;
  if (numA) return na - nb;
  const ia = LETTER_SIZES.indexOf(a.toUpperCase()), ib = LETTER_SIZES.indexOf(b.toUpperCase());
  if (ia !== ib) return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib);
  return a.localeCompare(b, "pt-BR");
}

// Lê do URL os valores marcados de cada filtro de opção (chave = id do filtro).
const readOptionParams = (sp: URLSearchParams, filters: ShopifyCollectionFilter[]) =>
  Object.fromEntries(filters.map((f) => [f.id, sp.getAll(f.id)]));

const ShopFilterDrawer: React.FC<ShopFilterDrawerProps> = ({
  collections,
  currentCategoryHandle,
  currentPriceRange,
  categoryTags,
  optionFilters = [],
  totalProducts,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);

  // Batch mode: local pending state
  const [pendingTags, setPendingTags] = useState<string[]>([]);
  const [pendingPriceRange, setPendingPriceRange] = useState<string>("any");
  const [pendingOptions, setPendingOptions] = useState<Record<string, string[]>>({});

  const tagsList = categoryTags || [];

  // Active filter count from URL (for badge on trigger button)
  const activeTagCount = searchParams.getAll("tag").length;
  const activePriceActive =
    searchParams.get("priceRange") &&
    searchParams.get("priceRange") !== "any"
      ? 1
      : 0;
  const activeOptionCount = optionFilters.reduce((n, f) => n + searchParams.getAll(f.id).length, 0);
  const activeFilterCount = activeTagCount + activePriceActive + activeOptionCount;

  // Pending filter count (inside drawer)
  const pendingFilterCount =
    pendingTags.length +
    (pendingPriceRange !== "any" ? 1 : 0) +
    Object.values(pendingOptions).reduce((n, v) => n + v.length, 0);

  // Sync pending state from URL when drawer opens
  const handleOpenChange = (open: boolean) => {
    if (open) {
      setPendingTags(searchParams.getAll("tag"));
      setPendingPriceRange(searchParams.get("priceRange") || "any");
      setPendingOptions(readOptionParams(new URLSearchParams(searchParams.toString()), optionFilters));
      setShowAllTags(false);
    }
    setIsOpen(open);
  };

  // Local state mutators (no router.push)
  const handleTagToggle = (tag: string, checked: boolean) => {
    setPendingTags((prev) =>
      checked ? [...prev, tag] : prev.filter((t) => t !== tag)
    );
  };

  const handleOptionToggle = (filterId: string, value: string) => {
    setPendingOptions((prev) => {
      const current = prev[filterId] ?? [];
      return {
        ...prev,
        [filterId]: current.includes(value) ? current.filter((v) => v !== value) : [...current, value],
      };
    });
  };

  const handlePriceChange = (value: string) => {
    setPendingPriceRange(value);
  };

  const handleClearPending = () => {
    setPendingTags([]);
    setPendingPriceRange("any");
    setPendingOptions({});
  };

  // Single router.push when user clicks "Aplicar filtros"
  const handleApplyFilters = () => {
    const current = new URLSearchParams();

    // Preserve sort param
    const sortVal = searchParams.get("sort");
    if (sortVal) current.set("sort", sortVal);

    // Set price
    if (pendingPriceRange && pendingPriceRange !== "any") {
      current.set("priceRange", pendingPriceRange);
    }

    // Set tags
    pendingTags.forEach((tag) => current.append("tag", tag));

    // Set option filters (tamanho, cor…) in Shopify's URL format
    Object.entries(pendingOptions).forEach(([id, values]) =>
      values.forEach((v) => current.append(id, v))
    );

    const path = currentCategoryHandle
      ? `/shop/${currentCategoryHandle}`
      : "/shop";
    const qs = current.toString();
    router.push(qs ? `${path}?${qs}` : path, { scroll: false });
    router.refresh();
    setIsOpen(false);
  };

  // Tags to display (with show more/less)
  const MAX_VISIBLE_TAGS = 8;
  const displayedTags = showAllTags
    ? tagsList
    : tagsList.slice(0, MAX_VISIBLE_TAGS);

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <button className="flex items-center gap-2 px-4 py-2.5 border border-nav-border bg-white text-[12px] lowercase text-black hover:border-black transition-colors">
          <SlidersHorizontal size={15} strokeWidth={1.5} />
          <span>filtros</span>
          {activeFilterCount > 0 && (
            <Badge className="ml-0.5 h-5 min-w-5 rounded-full px-1.5 py-0 flex items-center justify-center text-[10px] bg-black text-white border-none">
              {activeFilterCount}
            </Badge>
          )}
        </button>
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-[85vw] sm:w-[420px] p-0 bg-white border-r border-nav-border flex flex-col"
        // foca a própria gaveta ao abrir (não o 1º item, que ganhava contorno de foco em
        // "categorias"); o Tab continua preso dentro da gaveta
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
      >
        {/* Header */}
        <SheetHeader className="p-6 pb-4 pr-12 border-b border-nav-border">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-light lowercase text-black">
              filtros
            </SheetTitle>
            {pendingFilterCount > 0 && (
              <button
                onClick={handleClearPending}
                className="text-[12px] lowercase text-grey hover:text-black transition-colors underline"
              >
                limpar tudo
              </button>
            )}
          </div>
        </SheetHeader>

        {/* Filter Content - Scrollable */}
        <div className="flex-1 overflow-y-auto px-6">
          <Accordion
            type="multiple"
            defaultValue={["categories", "price", "tags", ...optionFilters.map((f) => f.id)]}
            className="w-full"
          >
            {/* Categories */}
            <AccordionItem
              value="categories"
              className="border-b border-nav-border"
            >
              <AccordionTrigger className="text-[13px] lowercase font-normal text-black hover:no-underline py-4">
                categorias
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-1">
                  {collections.map((collection) => (
                    <li key={collection.id}>
                      <Link
                        href={`/shop/${collection.handle}`}
                        onClick={() => setIsOpen(false)}
                        className={`block py-2 text-[13px] lowercase transition-colors ${
                          collection.handle === currentCategoryHandle
                            ? "text-black"
                            : "text-grey hover:text-black"
                        }`}
                      >
                        {collection.title}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/shop"
                      onClick={() => setIsOpen(false)}
                      className={`block py-2 text-[13px] lowercase transition-colors ${
                        !currentCategoryHandle
                          ? "text-black"
                          : "text-grey hover:text-black"
                      }`}
                    >
                      ver tudo
                    </Link>
                  </li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            {/* Option filters (tamanho, cor…) — the ones enabled in Search & Discovery */}
            {optionFilters.map((filter) => (
              <AccordionItem key={filter.id} value={filter.id} className="border-b border-nav-border">
                <AccordionTrigger className="text-[13px] lowercase font-normal text-black hover:no-underline py-4">
                  {filter.label}
                </AccordionTrigger>
                <AccordionContent>
                  <div className={isColorFilter(filter) ? "space-y-1" : "flex flex-wrap gap-1.5"}>
                    {(isColorFilter(filter)
                      ? filter.values
                      : [...filter.values].sort((x, y) => sizeOrder(x.label, y.label))
                    ).map((v) => {
                      const selected = (pendingOptions[filter.id] ?? []).includes(v.label);
                      return isColorFilter(filter) ? (
                        <button
                          key={v.label}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => handleOptionToggle(filter.id, v.label)}
                          className={`flex w-full items-center gap-3 py-1.5 text-left text-[13px] lowercase transition-colors ${
                            selected ? "text-black" : "text-grey hover:text-black"
                          }`}
                        >
                          <span
                            className={`h-4 w-4 shrink-0 rounded-full border ${
                              selected ? "border-black ring-1 ring-black ring-offset-2" : "border-black/10"
                            }`}
                            style={{ backgroundColor: colorHex(v.label) }}
                          />
                          {v.label}
                          <span className="ml-auto text-[11px] text-grey">{v.count}</span>
                        </button>
                      ) : (
                        <button
                          key={v.label}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => handleOptionToggle(filter.id, v.label)}
                          className={`h-9 min-w-9 border px-2.5 text-[12px] transition-colors ${
                            selected
                              ? "border-black bg-black text-white"
                              : "border-nav-border text-black hover:border-black"
                          }`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}

            {/* Price */}
            <AccordionItem
              value="price"
              className="border-b border-nav-border"
            >
              <AccordionTrigger className="text-[13px] lowercase font-normal text-black hover:no-underline py-4">
                preço
              </AccordionTrigger>
              <AccordionContent>
                <RadioGroup
                  value={pendingPriceRange}
                  onValueChange={handlePriceChange}
                  className="space-y-1"
                >
                  {PRICE_RANGES.map((range) => (
                    <div
                      key={range.value}
                      className="flex items-center space-x-3 py-1"
                    >
                      <RadioGroupItem
                        value={range.value}
                        id={`price-${range.value}`}
                        className="border-nav-border data-[state=checked]:border-black data-[state=checked]:bg-black data-[state=checked]:text-white"
                      />
                      <Label
                        htmlFor={`price-${range.value}`}
                        className={`text-[13px] lowercase font-normal cursor-pointer transition-colors ${
                          pendingPriceRange === range.value
                            ? "text-black"
                            : "text-grey hover:text-black"
                        }`}
                      >
                        {range.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </AccordionContent>
            </AccordionItem>

            {/* Tags */}
            {tagsList.length > 0 && (
              <AccordionItem value="tags" className="border-b-0">
                <AccordionTrigger className="text-[13px] lowercase font-normal text-black hover:no-underline py-4">
                  tags
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-1">
                    {displayedTags.map((tag) => (
                      <div
                        key={tag}
                        className="flex items-center space-x-3 py-1"
                      >
                        <Checkbox
                          id={`tag-${tag}`}
                          checked={pendingTags.includes(tag)}
                          onCheckedChange={(checked) =>
                            handleTagToggle(tag, !!checked)
                          }
                          className="rounded-none border-nav-border data-[state=checked]:bg-black data-[state=checked]:border-black"
                        />
                        <Label
                          htmlFor={`tag-${tag}`}
                          className={`text-[13px] lowercase font-normal cursor-pointer transition-colors ${
                            pendingTags.includes(tag)
                              ? "text-black"
                              : "text-grey hover:text-black"
                          }`}
                        >
                          {tag}
                        </Label>
                      </div>
                    ))}
                    {tagsList.length > MAX_VISIBLE_TAGS && (
                      <button
                        onClick={() => setShowAllTags(!showAllTags)}
                        className="text-[12px] lowercase text-grey hover:text-black mt-2 transition-colors"
                      >
                        {showAllTags
                          ? "mostrar menos"
                          : `mostrar mais (${tagsList.length - MAX_VISIBLE_TAGS})`}
                      </button>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-nav-border space-y-3">
          <button
            onClick={handleApplyFilters}
            className="w-full py-3.5 text-[12px] lowercase tracking-wide bg-black text-white hover:opacity-80 transition-opacity"
          >
            aplicar filtros
            {pendingFilterCount > 0 && ` (${pendingFilterCount})`}
          </button>
          <button
            onClick={handleClearPending}
            disabled={pendingFilterCount === 0}
            className={`w-full py-3.5 text-[12px] lowercase tracking-wide border transition-colors ${
              pendingFilterCount > 0
                ? "border-black text-black hover:bg-placeholder"
                : "border-nav-border text-grey cursor-not-allowed"
            }`}
          >
            limpar filtros
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default ShopFilterDrawer;
