/**
 * Client-safe mapper: a Shopify Storefront product node → the component-facing
 * `Product` shape used by the about:blank cards. Pure (no data fetching), and it
 * imports the Shopify type **type-only**, so this module never pulls the
 * shopify/apollo runtime into a client bundle. Safe to import from client
 * components (e.g. the catalog grid) as well as server code.
 */
import { sortSizes } from "@/lib/sizes";
import type { Product as ShopifyProduct } from "@/lib/shopify";
import type { Product } from "@/types/storefront";

const CURRENCY_SYMBOL: Record<string, string> = { GBP: "£", USD: "$", EUR: "€", BRL: "R$" };

// Shopify colour names (PT) → hex for the card's colour dot. Matched by keyword
// (names can be compound: "cinza estonado", "azul marinho"). Neutral fallback.
const COLOR_HEX: Record<string, string> = {
  preto: "#1a1a1a", branco: "#f4f4f4", "off-white": "#ece7db", offwhite: "#ece7db",
  cru: "#e7dfce", bege: "#d8c3a5", areia: "#d8c3a5", cinza: "#9ca3af", chumbo: "#4b4f56",
  grafite: "#3a3d42", azul: "#2b4c8c", marinho: "#1e2a4a", celeste: "#8fb8de",
  verde: "#3b7a57", militar: "#4b5320", musgo: "#556b2f",
  oliva: "#6b7a3a", vermelho: "#c0392b", vinho: "#6d2130", bordô: "#6d2130", bordo: "#6d2130",
  rosa: "#e39ab7", pink: "#e84393", amarelo: "#e6b800", mostarda: "#d9a441",
  laranja: "#e07b39", roxo: "#7a5299", lilas: "#b39ddb", "lilás": "#b39ddb",
  marrom: "#6b4423", caramelo: "#a9744f", café: "#4b3621", cafe: "#4b3621",
  dourado: "#c9a227", gold: "#c9a227", prata: "#c0c0c0", prateado: "#c0c0c0",
};

const stripAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Resolve a colour name (possibly compound) to a swatch hex. */
export function colorHex(name: string): string {
  const n = stripAccents(name.toLowerCase());
  for (const key of Object.keys(COLOR_HEX)) {
    if (n.includes(stripAccents(key))) return COLOR_HEX[key];
  }
  return "#c9c4bb"; // neutral for unmapped colours
}

export function formatMoney(amount: number | string, currencyCode: string): string {
  const symbol = CURRENCY_SYMBOL[currencyCode] ?? `${currencyCode} `;
  const n = Number(amount);
  const body = Number.isFinite(n) ? (Number.isInteger(n) ? String(n) : n.toFixed(2)) : String(amount);
  return `${symbol}${body}`;
}

/** Map a Shopify Storefront product into the component-facing `Product` shape. */
export function toCardProduct(p: ShopifyProduct): Product {
  const imgs = p.images?.edges?.map((e) => e.node.transformedSrc || e.node.originalSrc || "") ?? [];
  const tags = (p.tags ?? []).map((t) => t.toLowerCase());
  const badge = tags.includes("restocked")
    ? "reposto"
    : tags.some((t) => t.includes("new"))
      ? "novo"
      : undefined;

  const options = p.options ?? [];
  const variants = p.variants?.edges?.map((e) => e.node) ?? [];

  const colorName = options.find((o) => /cor|colou?r/i.test(o.name))?.values?.[0];
  const color = colorName ? { name: colorName, hex: colorHex(colorName) } : undefined;

  const sizeOpt = options.find((o) => /tam|size/i.test(o.name));
  const sizes = sortSizes(
  (sizeOpt?.values ?? []).map((value) => ({
    value,
    available:
      variants.length === 0 ||
      variants.some((v) => v.availableForSale && v.selectedOptions.some((so) => so.value === value)),
  }))
  );

  const { amount, currencyCode } = p.priceRange.minVariantPrice;

  // Real Shopify variants, so the quick-add can build a checkout-valid CartItem
  // (the cart/Yampi flow keys off the real variant GID, not a synthetic id).
  const variantList = variants.map((v) => ({
    id: v.id,
    size: v.selectedOptions?.find((o) => /tam|size/i.test(o.name))?.value,
    available: v.availableForSale,
    priceAmount: Number(v.price?.amount ?? amount),
    currency: v.price?.currencyCode ?? currencyCode,
    compareAtPrice: v.compareAtPrice ?? null,
    selectedOptions: v.selectedOptions ?? [],
  }));

  // Sale price: the compareAtPrice of the variant sitting at the display (min)
  // price, shown as a strikethrough. Keeps the sale signal the catalog card had.
  const minVariant = variants.find((v) => Number(v.price?.amount) === Number(amount)) ?? variants[0];
  const cap = minVariant?.compareAtPrice;
  const compareAtPrice =
    cap && Number(cap.amount) > Number(amount) ? formatMoney(cap.amount, cap.currencyCode) : undefined;

  return {
    id: p.id,
    name: p.title,
    price: formatMoney(amount, currencyCode),
    compareAtPrice,
    slug: `/product/${p.handle}`,
    handle: p.handle,
    image: imgs[0] ?? "",
    hoverImage: imgs[1] ?? imgs[0] ?? "",
    images: imgs.filter(Boolean),
    badge,
    color,
    sizes,
    variants: variantList,
    priceAmount: Number(amount),
    currency: currencyCode,
  };
}
