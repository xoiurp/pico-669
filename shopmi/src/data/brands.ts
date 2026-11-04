import type { Brand, BrandsContent } from "@/types/storefront";
export type { Brand } from "@/types/storefront";

// Brand highlight collections shown in the top brand bar on brand pages.
// Order = display order in the bar. Handles verified against the live store
// (lista vazia = sem barra de marcas).
export const brands: Brand[] = [
  { label: "new balance", handle: "tenis-new-balance" },
  { label: "fila", handle: "destaque-fila" },
  { label: "evoke", handle: "evoke" },
  { label: "singa", handle: "singa" },
  { label: "barra crew", handle: "destaque-barra-crew" },
  { label: "deus ex machina", handle: "deus-ex-machina" },
  { label: "allglory", handle: "destaque-allglory" },
  { label: "aphase", handle: "aphase" },
  { label: "bolovo", handle: "bolovo" },
  { label: "class", handle: "destaque-class" },
  { label: "baw", handle: "destaque-baw" },
  { label: "sopro", handle: "destaque-sopro" },
  { label: "high", handle: "destaque-high" },
  { label: "cetti", handle: "destaque-cetti" },
  { label: "yucari", handle: "destaque-yucari" },
  { label: "quadro creations", handle: "destaque-quadro-creations" },
  { label: "the saint", handle: "distaque-the-saint" },
  { label: "desgosto", handle: "destaque-desgosto" },
];

// Padrão da chave "brands" na tabela site_content (editável no admin).
export const defaultBrands: BrandsContent = { brands };
