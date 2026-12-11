"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { PRICE_RANGE_LABELS, optionKey, shopFilterUrl } from "@/lib/filter-constants";

interface ActiveFilterChipsProps {
  query?: string; // query string atual, vinda do servidor
  currentCategoryHandle?: string;
}

const ActiveFilterChips: React.FC<ActiveFilterChipsProps> = ({
  currentCategoryHandle,
  query = "",
}) => {
  const router = useRouter();
  const searchParams = useMemo(() => new URLSearchParams(query), [query]);

  const activeTags = searchParams.getAll("tag");
  const activePriceRange = searchParams.get("priceRange");
  // Filtros de opção no formato da Shopify (?filter.v.option.tamanho=M)
  const allOptions = Array.from(searchParams.entries()).filter(([k]) =>
    k.startsWith("filter.v.option.")
  );
  // um chip por valor, mesmo com várias grafias na URL ("Preto" + "PRETO")
  const activeOptions = allOptions.filter(
    ([k, v], i) => allOptions.findIndex(([k2, v2]) => k2 === k && optionKey(v2) === optionKey(v)) === i
  );
  const hasFilters =
    activeTags.length > 0 ||
    activeOptions.length > 0 ||
    (activePriceRange && activePriceRange !== "any");

  if (!hasFilters) return null;

  const buildUrl = (params: URLSearchParams) => {
    const path = currentCategoryHandle
      ? `/shop/${currentCategoryHandle}`
      : "/shop";
    return shopFilterUrl(path, params.toString());
  };

  const removeFilter = (filterType: string, value?: string) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));

    if (filterType === "tag" && value) {
      const existing = current.getAll("tag");
      current.delete("tag");
      existing
        .filter((t) => t !== value)
        .forEach((t) => current.append("tag", t));
    } else if (filterType === "priceRange") {
      current.delete("priceRange");
    } else if (filterType.startsWith("filter.v.option.") && value) {
      const existing = current.getAll(filterType);
      current.delete(filterType);
      existing.filter((v) => optionKey(v) !== optionKey(value)).forEach((v) => current.append(filterType, v));
    }

    current.delete("after");
    current.delete("before");

    router.push(buildUrl(current), { scroll: false });
    router.refresh();
  };

  const clearAll = () => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    current.delete("tag");
    current.delete("priceRange");
    activeOptions.forEach(([k]) => current.delete(k));
    current.delete("after");
    current.delete("before");

    router.push(buildUrl(current), { scroll: false });
    router.refresh();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {activePriceRange && activePriceRange !== "any" && (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-placeholder text-[12px] text-black border border-nav-border">
          {PRICE_RANGE_LABELS[activePriceRange] || activePriceRange}
          <button
            onClick={() => removeFilter("priceRange")}
            className="text-grey hover:text-black transition-colors"
            aria-label="remover filtro de preço"
          >
            <X size={12} />
          </button>
        </span>
      )}
      {activeOptions.map(([key, value]) => (
        <span
          key={key + value}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-placeholder text-[12px] lowercase text-black border border-nav-border"
        >
          {key.slice("filter.v.option.".length)}: {value}
          <button
            onClick={() => removeFilter(key, value)}
            className="text-grey hover:text-black transition-colors"
            aria-label={`remover ${value}`}
          >
            <X size={12} />
          </button>
        </span>
      ))}
      {activeTags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-placeholder text-[12px] lowercase text-black border border-nav-border"
        >
          {tag}
          <button
            onClick={() => removeFilter("tag", tag)}
            className="text-grey hover:text-black transition-colors"
            aria-label={`remover ${tag}`}
          >
            <X size={12} />
          </button>
        </span>
      ))}
      <button
        onClick={clearAll}
        className="text-[12px] lowercase text-grey hover:text-black underline transition-colors ml-1"
      >
        limpar tudo
      </button>
    </div>
  );
};

export default ActiveFilterChips;
