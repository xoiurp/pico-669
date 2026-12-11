export interface PriceRangeOption {
  value: string;
  label: string; // já em minúsculas, com "R$" maiúsculo (o filtro não aplica lowercase)
  min?: number;
  max?: number;
}

export const PRICE_RANGES: PriceRangeOption[] = [
  { value: "any", label: "qualquer preço" },
  { value: "0-150", label: "até R$150", max: 150 },
  { value: "150-300", label: "R$150 a R$300", min: 150, max: 300 },
  { value: "300-500", label: "R$300 a R$500", min: 300, max: 500 },
  { value: "500+", label: "acima de R$500", min: 500 },
];

// Valores de opção da Shopify cadastrados com caixas diferentes ("Preto"/"PRETO")
// são o mesmo filtro: agrupados por esta chave; marcar um envia todas as grafias
// (a Shopify combina valores da mesma opção com OU).
export const optionKey = (value: string) => value.trim().toLowerCase();

export const PRICE_RANGE_LABELS: Record<string, string> = Object.fromEntries(
  PRICE_RANGES.filter((r) => r.value !== "any").map((r) => [r.value, r.label])
);

// As listagens sem filtro (/shop, /shop/<coleção>) são estáticas e ficam em cache; qualquer filtro,
// ordenação ou paginação vai para a rota dinâmica ".../filtro?...". Monta a URL certa a partir do caminho atual.
export const shopFilterUrl = (pathname: string, qs: string) => {
  const base = pathname.replace(/\/filtro$/, "");
  return qs ? `${base}/filtro?${qs}` : base;
};

// searchParams do servidor -> query string, repassada aos componentes de filtro por prop
// (useSearchParams tiraria a página estática do cache).
export const toQueryString = (searchParams: Record<string, string | string[] | undefined> = {}) => {
  const q = new URLSearchParams();
  Object.entries(searchParams).forEach(([k, v]) => (Array.isArray(v) ? v : [v ?? ""]).forEach((x) => q.append(k, x)));
  return q.toString();
};
