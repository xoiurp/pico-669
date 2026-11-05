/**
 * Bridges the generic Shopify data layer (`@/lib/shopify`) to the UI components.
 * Products are extracted live via the Storefront GraphQL API. There is no static
 * product fallback: when the store is unconfigured or a collection is empty, the
 * corresponding rows/pages simply render nothing.
 *
 * The pure Shopify→card mapper (`toCardProduct`) lives in `@/lib/card-product`
 * so it can also run in client components; it is re-exported here for existing
 * importers of "@/lib/products".
 */
import {
  getProductByHandle,
  getProductsByCollection,
  type Product as ShopifyProduct,
} from "@/lib/shopify";
import { homeRows } from "@/data/home";
import type { HomeRow, Product, ProductRow } from "@/types/storefront";
import { toCardProduct, formatMoney, colorHex } from "@/lib/card-product";

export { toCardProduct, formatMoney, colorHex };

// O shopify.ts lança no import se o token faltar; replicamos o guard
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
export async function getHomeProductRows(rows: HomeRow[] = homeRows): Promise<ProductRow[]> {
  if (!isShopifyConfigured) return rows.map((row) => ({ ...row, products: [] }));

  return Promise.all(
    rows.map(async (row) => {
      try {
        const col = await getProductsByCollection({ collectionHandle: row.collectionHandle, first: 12 });
        const nodes = col?.products?.edges?.map((e) => e.node) ?? [];
        const image = row.sectionImage === false ? undefined : row.sectionImage ?? col?.image?.transformedSrc;
        return { ...row, image, imageMobile: row.sectionImageMobile, products: nodes.map(toCardProduct).filter((p) => p.image) };
      } catch {
        return { ...row, products: [] };
      }
    }),
  );
}
