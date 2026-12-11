import React from "react";
import {
  getProducts,
  searchCatalog,
  ProductFilter,
  getCollections,
  ProductsConnection,
  ShopifyFetchOptions,
  Product,
  PageInfo,
  Collection,
} from "../../lib/shopify";
import ShopProductList from "../../components/shop/ShopProductList";
import ShopSortSelect from "../../components/shop/ShopSortSelect";
import { PRICE_RANGES, toQueryString } from "@/lib/filter-constants";
import ShopFilterDrawer from "../../components/shop/ShopFilterDrawer";
import ActiveFilterChips from "../../components/shop/ActiveFilterChips";

const ITEMS_PER_PAGE = 12;

// Filtros de opção no formato de URL da Shopify: ?filter.v.option.cor=Preto
const OPTION_PREFIX = "filter.v.option.";
const getOptionFilters = (searchParams?: ShopPageProps["searchParams"]): ProductFilter[] =>
  Object.entries(searchParams ?? {}).flatMap(([key, value]) =>
    key.startsWith(OPTION_PREFIX)
      ? (Array.isArray(value) ? value : [value ?? ""])
          .filter(Boolean)
          .map((v) => ({ variantOption: { name: key.slice(OPTION_PREFIX.length), value: v } }))
      : []
  );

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
      // novidades primeiro (RELEVANCE sem busca vinha do mais antigo para o mais novo)
      return { sortKey: "CREATED_AT", reverse: true };
  }
};

// Get price query from parameter
const getPriceQueryFromParam = (
  priceRangeParam?: string | string[]
): string | undefined => {
  const priceRangeValue = Array.isArray(priceRangeParam)
    ? priceRangeParam[0]
    : priceRangeParam;
  if (!priceRangeValue || priceRangeValue === "any") {
    return undefined;
  }
  const range = PRICE_RANGES.find((r) => r.value === priceRangeValue);
  if (!range) return undefined;
  const parts = [
    range.min !== undefined && `variants.price:>=${range.min}`,
    range.max !== undefined && `variants.price:<=${range.max}`,
  ].filter(Boolean);
  return parts.length > 1 ? `(${parts.join(" AND ")})` : parts[0] || undefined;
};

interface ShopPageProps {
  searchParams?: { [key: string]: string | string[] | undefined };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const query = toQueryString(searchParams);
  const afterCursor =
    typeof searchParams?.after === "string" ? searchParams.after : null;
  const beforeCursor =
    typeof searchParams?.before === "string" ? searchParams.before : null;

  interface ProductRequestParams {
    first?: number;
    last?: number;
    after?: string | null;
    before?: string | null;
    sortKey?: string;
    reverse?: boolean;
    query?: string;
    tags?: string[];
  }

  const sortParam = searchParams?.sort;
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
  const priceQuery = getPriceQueryFromParam(priceRangeParam);

  let effectiveSortKey = initialSortKey;
  let effectiveReverse = initialReverse;

  // If price filter is active and default sort is RELEVANCE,
  // change to explicit sorting (e.g., Price ASC) to ensure price filter works
  if (priceQuery && effectiveSortKey === "RELEVANCE") {
    effectiveSortKey = "PRICE";
    effectiveReverse = false;
  }

  let productParams: ProductRequestParams = {
    first: ITEMS_PER_PAGE,
    sortKey: effectiveSortKey,
    reverse: effectiveReverse,
    query: priceQuery,
    tags: tagsForApi,
  };

  if (afterCursor) {
    productParams.after = afterCursor;
    delete productParams.before;
    delete productParams.last;
  } else if (beforeCursor) {
    const baseParamsForPagination = {
      sortKey: effectiveSortKey,
      reverse: effectiveReverse,
      query: priceQuery,
      tags: tagsForApi,
    };
    productParams = {
      last: ITEMS_PER_PAGE,
      before: beforeCursor,
      ...baseParamsForPagination,
    };
    delete productParams.first;
    delete productParams.after;
  }

  // revalidate (e não no-store) para a listagem sem filtro poder ficar em cache
  const productCacheOptionsTest: ShopifyFetchOptions = { next: { revalidate: 60, tags: ["products"] } };
  const productData: ProductsConnection = await getProducts(
    productParams,
    productCacheOptionsTest
  );

  const collectionCacheOptions: ShopifyFetchOptions["next"] = {
    revalidate: 3600,
    tags: ["collections"],
  };
  const collections: Collection[] = await getCollections(collectionCacheOptions);

  // Cor/tamanho: o catálogo inteiro vem do search da Shopify (o products raiz não filtra
  // por opção); sem esses filtros, a listagem paginada normal acima.
  const optionFilters = getOptionFilters(searchParams);
  const priceRange = PRICE_RANGES.find((r) => r.value === (Array.isArray(priceRangeParam) ? priceRangeParam[0] : priceRangeParam));
  const catalog = await searchCatalog(
    optionFilters.length > 0
      ? [...optionFilters, ...(priceRange && priceRange.value !== "any" ? [{ price: { min: priceRange.min, max: priceRange.max } }] : [])]
      : [],
    optionFilters.length > 0
      ? { sortByPrice: effectiveSortKey === "PRICE", reverse: effectiveReverse }
      : { first: 1 }
  );
  const drawerOptionFilters = catalog.filters.filter((f) => f.id.startsWith(OPTION_PREFIX));

  const initialProducts: Product[] =
    optionFilters.length > 0 ? catalog.products : productData.edges.map((edge) => edge.node);
  const initialPageInfo: PageInfo =
    optionFilters.length > 0 ? { hasNextPage: false, hasPreviousPage: false } : productData.pageInfo;


  // Prepare baseQuery for ProductList
  const baseQueryForProductList: Record<string, string | boolean> = {};
  if (effectiveSortKey) baseQueryForProductList.sortKey = effectiveSortKey;
  if (effectiveReverse !== undefined)
    baseQueryForProductList.reverse = effectiveReverse;
  if (priceQuery) baseQueryForProductList.query = priceQuery;
  if (tagsParamValue) {
    baseQueryForProductList.tags = Array.isArray(tagsParamValue)
      ? tagsParamValue.join(",")
      : tagsParamValue;
  }
  baseQueryForProductList.first = String(ITEMS_PER_PAGE);

  // Total products count
  const totalProducts = initialProducts.length + (initialPageInfo?.hasNextPage ? "+" : "");

  return (
    <div className="min-h-screen bg-white">
      {/* sem cabeçalho entre o header e o grid (como a PDP); título só para leitores de tela */}
      <h1 className="sr-only">Shop</h1>

      {/* Main Content */}
      <div className="w-full px-4 sm:px-6 lg:px-gutter py-8 sm:py-12">
        {/* Filters Bar */}
        <div className="mb-6 pb-6 border-b border-nav-border space-y-4">
          {/* Row 1: Filter button + Results count + Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {/* Left: Filter button + count */}
            <div className="flex items-center gap-4">
              <ShopFilterDrawer
                collections={collections}
                currentCategoryHandle={undefined}
                optionFilters={drawerOptionFilters}
                currentPriceRange={Array.isArray(priceRangeParam) ? priceRangeParam[0] : priceRangeParam}
                totalProducts={initialProducts.length}
                query={query}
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
                query={query}
              />
            </div>
          </div>

          {/* Row 2: Active filter chips */}
          <ActiveFilterChips query={query} />
        </div>

        {/* Product Grid */}
        <main className="min-w-0">
          {initialProducts.length > 0 ? (
            <ShopProductList
              initialProducts={initialProducts}
              initialPageInfo={initialPageInfo || { hasNextPage: false, endCursor: null }}
              baseQuery={baseQueryForProductList}
            />
          ) : (
            <div className="text-center py-20">
              <p className="text-grey text-sm">
                Nenhum produto encontrado para os filtros selecionados.
              </p>
              <p className="text-grey text-[12px] mt-2">
                Tente ajustar seus filtros ou navegue por todos os produtos.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
