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
