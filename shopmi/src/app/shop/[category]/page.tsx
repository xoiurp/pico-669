import React from "react";
import {
  getProductsByCollection,
  getCollections,
  Collection,
  CollectionWithProductsPage,
  ShopifyFetchOptions,
  Product,
  PageInfo,
  GetProductsByCollectionParams,
  ShopifyProductPriceFilter,
} from "../../../lib/shopify";
import ShopProductList from "../../../components/shop/ShopProductList";
import ShopHero from "../../../components/shop/ShopHero";
import ShopSortSelect from "../../../components/shop/ShopSortSelect";
import ShopFilterDrawer from "../../../components/shop/ShopFilterDrawer";
import ActiveFilterChips from "../../../components/shop/ActiveFilterChips";
import BrandBar from "../../../components/ab/BrandBar";
import { defaultBrands } from "../../../data/brands";
import { getContent } from "@/lib/content";
import type { BrandsContent, CollectionContent } from "@/types/storefront";
import type { Metadata } from "next";
import { brand } from "@/brand";

const ITEMS_PER_PAGE = 12;

// Filtros de opção no formato de URL da Shopify: ?filter.v.option.tamanho=M&filter.v.option.cor=Preto
// (mesma opção = OU, opções diferentes = E; resolvido pela própria Storefront API).
const OPTION_PREFIX = "filter.v.option.";
const getOptionFilters = (searchParams?: CategoryPageProps["searchParams"]) =>
  Object.entries(searchParams ?? {}).flatMap(([key, value]) =>
    key.startsWith(OPTION_PREFIX)
      ? (Array.isArray(value) ? value : [value ?? ""])
          .filter(Boolean)
          .map((v) => ({ name: key.slice(OPTION_PREFIX.length), value: v }))
      : []
  );

export const revalidate = 60;

// Map sort parameter to sortKey and reverse
const getSortOptionsFromParam = (
  sortParam?: string | string[]
): { sortKey?: string; reverse?: boolean } => {
  const sortValue = Array.isArray(sortParam) ? sortParam[0] : sortParam;
  switch (sortValue) {
    case "price-asc":
      return { sortKey: "PRICE", reverse: false };
    case "price-desc":
      return { sortKey: "PRICE", reverse: true };
    case "name-asc":
      return { sortKey: "TITLE", reverse: false };
    case "name-desc":
      return { sortKey: "TITLE", reverse: true };
    case "created-desc":
      return { sortKey: "CREATED_AT", reverse: true };
    case "created-asc":
      return { sortKey: "CREATED_AT", reverse: false };
    case "best-selling":
      return { sortKey: "BEST_SELLING", reverse: false };
    case "featured":
    default:
      return { sortKey: "RELEVANCE", reverse: false };
  }
};

// Get price filter object from parameter
const getPriceFilterObjectFromParam = (
  priceRangeParam?: string | string[]
): ShopifyProductPriceFilter | undefined => {
  const priceRangeValue = Array.isArray(priceRangeParam) ? priceRangeParam[0] : priceRangeParam;

  if (!priceRangeValue || priceRangeValue === "any") {
    return undefined;
  }

  const filter: ShopifyProductPriceFilter = { price: {} };

  switch (priceRangeValue) {
    case "0-500":
      filter.price.max = 500;
      break;
    case "500-1000":
      filter.price.min = 500;
      filter.price.max = 1000;
      break;
    case "1000-2000":
      filter.price.min = 1000;
      filter.price.max = 2000;
      break;
    case "2000+":
      filter.price.min = 2000;
      break;
    default:
      return undefined;
  }
  return filter;
};

interface CategoryPageProps {
  params: { category: string };
  searchParams?: { [key: string]: string | string[] | undefined };
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const c = await getContent<CollectionContent>(`collection:${params.category}`, {});
  const title = c.seoTitle || c.title || params.category.replace(/-/g, " ");
  return {
    title: `${title} - ${brand.name}`,
    description: c.seoDescription || c.subtitle || undefined,
    openGraph: c.cover ? { images: [c.cover] } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  // Conteúdo editado no admin para esta coleção (vazio = tudo da Shopify)
  const content = await getContent<CollectionContent>(`collection:${params.category}`, {});
  const { category } = params;
  const afterCursor =
    typeof searchParams?.after === "string" ? searchParams.after : null;
  const beforeCursor =
    typeof searchParams?.before === "string" ? searchParams.before : null;

  const sortParam = searchParams?.sort ?? content.defaultSort;
  const priceRangeParam = searchParams?.priceRange;

  // Read tags parameter
  const tagsParamValue = searchParams?.tag;
  let tagsForApi: string[] | undefined = undefined;
  if (typeof tagsParamValue === "string") {
    tagsForApi = [tagsParamValue];
  } else if (Array.isArray(tagsParamValue)) {
    tagsForApi = tagsParamValue;
  }

  const { sortKey: initialSortKey, reverse: initialReverse } =
    getSortOptionsFromParam(sortParam);
  const priceFilterObject = getPriceFilterObjectFromParam(priceRangeParam);
  const optionFilters = getOptionFilters(searchParams);
  const { brands } = await getContent<BrandsContent>("brands", defaultBrands);

  // Fetch category data
  const categoryCacheOptions: ShopifyFetchOptions["next"] = {
    revalidate: 60,
    tags: [`collection:${category}`, "products"],
  };

  let productParams: GetProductsByCollectionParams = {
    collectionHandle: category,
    first: ITEMS_PER_PAGE,
    sortKey: initialSortKey,
    reverse: initialReverse,
    filters: priceFilterObject ? [priceFilterObject] : undefined,
    tags: tagsForApi,
    options: optionFilters,
  };

  if (afterCursor) {
    productParams.after = afterCursor;
  }

  const categoryData: CollectionWithProductsPage | null = await getProductsByCollection(
    productParams,
    categoryCacheOptions
  );

  const collectionCacheOptions: ShopifyFetchOptions["next"] = {
    revalidate: 3600,
    tags: ["collections"],
  };
  const collections: Collection[] = await getCollections(collectionCacheOptions);

  if (!categoryData) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Categoria não encontrada</h1>
          <p className="mb-8 text-brand-text">
            A categoria que você está procurando não existe ou foi removida.
          </p>
          <a
            href="/shop"
            className="inline-block bg-brand-dark text-white py-3 px-8 text-xs tracking-[0.15em] uppercase font-medium hover:bg-gray-800 transition-colors"
          >
            Voltar para a loja
          </a>
        </div>
      </div>
    );
  }

  const initialProducts: Product[] = categoryData.products.edges.map((edge) => edge.node);
  const initialPageInfo: PageInfo = categoryData.products.pageInfo;

  // Extract unique tags from all products
  const allTags = initialProducts.flatMap((product) => product.tags || []);
  const uniqueTags = Array.from(new Set(allTags)).sort();

  // Prepare baseQuery for ProductList
  const baseQueryForProductList: Record<string, string | boolean> = {};
  if (initialSortKey) baseQueryForProductList.sortKey = initialSortKey;
  if (initialReverse !== undefined)
    baseQueryForProductList.reverse = initialReverse;
  if (priceRangeParam) {
    baseQueryForProductList.priceRange = Array.isArray(priceRangeParam)
      ? priceRangeParam[0]
      : priceRangeParam;
  }
  if (tagsParamValue) {
    baseQueryForProductList.tags = Array.isArray(tagsParamValue)
      ? tagsParamValue.join(",")
      : tagsParamValue;
  }
  if (optionFilters.length > 0) baseQueryForProductList.options = JSON.stringify(optionFilters);
  baseQueryForProductList.first = String(ITEMS_PER_PAGE);

  // Total products count
  const totalProducts = initialProducts.length + (initialPageInfo?.hasNextPage ? "+" : "");

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <ShopHero
        title={content.title || categoryData.title}
        subtitle={content.subtitle || categoryData.description || `Explore nossa coleção de ${categoryData.title}`}
        backgroundImage={content.cover}
        breadcrumb={[
          { label: "HOME", href: "/" },
          { label: "SHOP", href: "/shop" },
          { label: (content.title || categoryData.title).toUpperCase(), href: `/shop/${category}` },
        ]}
      />

      {/* Brand selector bar — only on brand pages (top of the marcas page) */}
      {brands.some((b) => b.handle === category) && <BrandBar brands={brands} activeHandle={category} />}

      {/* Main Content */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Filters Bar */}
        <div className="mb-6 pb-6 border-b border-nav-border space-y-4">
          {/* Row 1: Filter button + Results count + Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {/* Left: Filter button + count */}
            <div className="flex items-center gap-4">
              <ShopFilterDrawer
                collections={collections}
                currentCategoryHandle={category}
                currentPriceRange={Array.isArray(priceRangeParam) ? priceRangeParam[0] : priceRangeParam}
                categoryTags={uniqueTags}
                optionFilters={(categoryData.products.filters ?? []).filter((f) =>
                  f.id.startsWith(OPTION_PREFIX)
                )}
                totalProducts={initialProducts.length}
              />
              <div className="text-[12px] lowercase text-grey">
                <span className="text-black">
                  exibindo {initialProducts.length}
                </span>
                <span> de </span>
                <span className="text-black">
                  {totalProducts} produtos
                </span>
              </div>
            </div>

            {/* Right: Sort */}
            <div className="flex items-center gap-3">
              <span className="hidden sm:block text-[12px] lowercase text-grey">
                ordenar por
              </span>
              <ShopSortSelect
                initialSortValue={
                  Array.isArray(sortParam) ? sortParam[0] : sortParam
                }
              />
            </div>
          </div>

          {/* Row 2: Active filter chips */}
          <ActiveFilterChips currentCategoryHandle={category} />
        </div>

        {/* Product Grid */}
        <main className="min-w-0">
          {initialProducts.length > 0 ? (
            <ShopProductList
              initialProducts={initialProducts}
              initialPageInfo={initialPageInfo || { hasNextPage: false, endCursor: null }}
              baseQuery={baseQueryForProductList}
              collectionHandle={category}
            />
          ) : (
            <div className="text-center py-20">
              <p className="text-grey text-sm lowercase">
                nenhum produto encontrado para os filtros selecionados.
              </p>
              <p className="text-grey text-[12px] lowercase mt-2">
                tente ajustar seus filtros ou navegue por todos os produtos.
              </p>
            </div>
          )}
        </main>

        {/* Texto da coleção (SEO), editado no admin */}
        {content.body && (
          <section className="mx-auto mt-12 max-w-[620px] space-y-3 text-[13px] leading-relaxed text-grey">
            {content.body.split(/\n+/).filter(Boolean).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
