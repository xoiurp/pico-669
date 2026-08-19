/**
 * Bridges the generic Shopify data layer (`@/lib/shopify`) to the UI components.
 * Products are extracted live via the Storefront GraphQL API. There is no static
 * product fallback: when the store is unconfigured or a collection is empty, the
 * corresponding rows/pages simply render nothing.
 */
import {
  getProductByHandle,
  getProductsByCollection,
  type Product as ShopifyProduct,
} from "@/lib/shopify";
import { homeRows } from "@/data/home";
import type { Product, ProductRow } from "@/types/storefront";

// O shopify.ts do shopmi lança no import se o token faltar; replicamos o guard
// localmente para manter a semântica "loja não configurada => renderiza vazio".
const isShopifyConfigured = Boolean(
  process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN &&
    process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN_CLIENT,
);

export interface CollectionPage {
  title: string;
  products: Product[];
}

export interface ProductDetail {
  handle: string;
  title: string;
  price: string;
  priceAmount: number;
  currency: string;
  color?: string;
  descriptionHtml?: string;
  images: { src: string; alt: string }[];
  sizes: { value: string; available: boolean }[];
}

const CURRENCY_SYMBOL: Record<string, string> = { GBP: "£", USD: "$", EUR: "€", BRL: "R$" };

// Nomes de cor da Shopify (PT) → hex para as bolinhas do card. Casamos por
// palavra-chave (o nome pode vir composto: "cinza estonado", "azul marinho").
// Fallback neutro para nomes não mapeados.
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

/** Resolve um nome de cor (possivelmente composto) para um hex de bolinha. */
export function colorHex(name: string): string {
  const n = stripAccents(name.toLowerCase());
  for (const key of Object.keys(COLOR_HEX)) {
    if (n.includes(stripAccents(key))) return COLOR_HEX[key];
  }
  return "#c9c4bb"; // neutro para cores não mapeadas
}

export function formatMoney(amount: number | string, currencyCode: string): string {
  const symbol = CURRENCY_SYMBOL[currencyCode] ?? `${currencyCode} `;
  const n = Number(amount);
  const body = Number.isFinite(n) ? (Number.isInteger(n) ? String(n) : n.toFixed(2)) : String(amount);
  return `${symbol}${body}`;
}
const formatPrice = formatMoney;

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
  const sizes = (sizeOpt?.values ?? []).map((value) => ({
    value,
    available:
      variants.length === 0 ||
      variants.some((v) => v.availableForSale && v.selectedOptions.some((so) => so.value === value)),
  }));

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

  return {
    id: p.id,
    name: p.title,
    price: formatPrice(amount, currencyCode),
    slug: `/product/${p.handle}`,
    handle: p.handle,
    image: imgs[0] ?? "",
    hoverImage: imgs[1] ?? imgs[0] ?? "",
    badge,
    color,
    sizes,
    variants: variantList,
    priceAmount: Number(amount),
    currency: currencyCode,
  };
}

/** Full collection listing. Empty when unconfigured/not found. */
export async function getCollectionPage(handle: string): Promise<CollectionPage> {
  const empty: CollectionPage = { title: handle.replace(/-/g, " "), products: [] };
  if (!isShopifyConfigured) return empty;
  try {
    // Page through the whole collection (Storefront API caps `first` at 250).
    const nodes: ShopifyProduct[] = [];
    let after: string | null = null;
    let title: string | undefined;
    let pages = 0;
    do {
      const col = await getProductsByCollection({ collectionHandle: handle, first: 250, after });
      if (!col) break;
      title ??= col.title;
      nodes.push(...(col.products?.edges?.map((e) => e.node) ?? []));
      const pageInfo = col.products?.pageInfo;
      after = pageInfo?.hasNextPage ? (pageInfo.endCursor ?? null) : null;
      pages++;
    } while (after && pages < 8); // safety cap (~2000 products)

    return {
      title: title ?? empty.title,
      products: nodes.map(toCardProduct).filter((p) => p.image),
    };
  } catch {
    return empty;
  }
}

/** Full product detail. Returns null when not found. */
export async function getProductPage(handle: string): Promise<ProductDetail | null> {
  if (!isShopifyConfigured) return null;
  const p = await getProductByHandle(handle);
  if (!p) return null;

  const images = (p.images?.edges ?? [])
    .map((e) => ({ src: e.node.transformedSrc || e.node.originalSrc || "", alt: e.node.altText || p.title }))
    .filter((i) => i.src);

  const variants = p.variants?.edges?.map((e) => e.node) ?? [];
  const sizeOpt = (p.options ?? []).find((o) => /size|tamanho|tam/i.test(o.name)) ?? p.options?.[0];
  const sizes = (sizeOpt?.values ?? []).map((v) => ({
    value: v,
    available:
      variants.length === 0 ||
      variants.some((vr) => vr.availableForSale && vr.selectedOptions.some((so) => so.value === v)),
  }));

  const colorOpt = (p.options ?? []).find((o) => /cor|colou?r/i.test(o.name));
  const { amount, currencyCode } = p.priceRange.minVariantPrice;

  return {
    handle: p.handle,
    title: p.title,
    price: formatMoney(amount, currencyCode),
    priceAmount: Number(amount),
    currency: currencyCode,
    color: colorOpt?.values?.[0],
    descriptionHtml: p.descriptionHtml,
    images,
    sizes,
  };
}

/**
 * Resolve the home page's product rows. Each row's products come live from its
 * Shopify collection; rows keep their order and an empty one renders nothing
 * (see the ProductRow component).
 */
export async function getHomeProductRows(): Promise<ProductRow[]> {
  if (!isShopifyConfigured) return homeRows.map((row) => ({ ...row, products: [] }));

  return Promise.all(
    homeRows.map(async (row) => {
      try {
        const col = await getProductsByCollection({ collectionHandle: row.collectionHandle, first: 4 });
        const nodes = col?.products?.edges?.map((e) => e.node) ?? [];
        return { ...row, products: nodes.map(toCardProduct).filter((p) => p.image) };
      } catch {
        return { ...row, products: [] };
      }
    }),
  );
}
