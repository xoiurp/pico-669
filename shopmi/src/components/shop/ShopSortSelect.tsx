"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import { shopFilterUrl } from "@/lib/filter-constants";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const sortOptions = [
  { value: "featured", label: "em destaque" },
  { value: "best-selling", label: "mais vendidos" },
  { value: "price-asc", label: "preço: menor para maior" },
  { value: "price-desc", label: "preço: maior para menor" },
  { value: "name-asc", label: "nome: a-z" },
  { value: "name-desc", label: "nome: z-a" },
  { value: "created-desc", label: "novidades" },
  { value: "created-asc", label: "mais antigos" },
];

interface ShopSortSelectProps {
  initialSortValue?: string;
  query?: string; // query string atual, vinda do servidor
}

const ShopSortSelect: React.FC<ShopSortSelectProps> = ({ initialSortValue, query = "" }) => {
  const router = useRouter();
  const pathname = usePathname();

  const currentSort = initialSortValue || "best-selling";

  const handleSortChange = (value: string) => {
    const current = new URLSearchParams(query);
    
    if (value === "featured") {
      current.delete("sort");
    } else {
      current.set("sort", value);
    }
    
    // Reset pagination
    current.delete("after");
    current.delete("before");

    const newUrl = shopFilterUrl(pathname, current.toString());
    router.push(newUrl, { scroll: false });
    router.refresh();
  };

  return (
    <Select value={currentSort} onValueChange={handleSortChange}>
      <SelectTrigger className="w-full md:w-[200px] h-9 text-[12px] lowercase text-black border border-nav-border rounded-none bg-white hover:border-black transition-colors focus:ring-0 focus:ring-offset-0">
        <SelectValue placeholder="ordenar por" />
      </SelectTrigger>
      <SelectContent className="rounded-none border-nav-border">
        {sortOptions.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="text-[12px] lowercase cursor-pointer focus:bg-placeholder focus:text-black"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default ShopSortSelect;
