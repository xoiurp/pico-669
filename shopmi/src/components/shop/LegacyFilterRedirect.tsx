"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { shopFilterUrl } from "@/lib/filter-constants";

const FILTER_KEYS = ["sort", "priceRange", "tag", "after", "before"];

// Links antigos com filtro na URL da listagem (/shop/x?sort=...) caem na página estática,
// que ignora a query: manda para a rota de filtro. utm_*, fbclid etc. não redirecionam.
export default function LegacyFilterRedirect() {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    const keep = new URLSearchParams();
    new URLSearchParams(window.location.search).forEach((v, k) => {
      if (FILTER_KEYS.includes(k) || k.startsWith("filter.v.option.")) keep.append(k, v);
    });
    if (keep.toString()) router.replace(shopFilterUrl(pathname, keep.toString()));
  }, [pathname, router]);
  return null;
}
