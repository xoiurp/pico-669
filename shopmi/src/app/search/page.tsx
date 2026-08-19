"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Search as SearchIcon, ArrowRight } from "lucide-react";
import {
  searchProducts,
  getCollections,
  getProducts,
  Product,
  PageInfo,
  Collection,
} from "../../lib/shopify";
import ShopProductCard from "../../components/shop/ShopProductCard";

const ITEMS_PER_PAGE = 20;

// ─── Fuzzy matching / "Você quis dizer?" ────────────────────────────────────

// Levenshtein distance between two strings
function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  // Use a single flat array for the DP matrix (2 rows)
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  let curr = new Array(n + 1);

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

// Find best suggestion from a dictionary of known terms
function findSuggestion(
  query: string,
  dictionary: string[]
): string | null {
  if (!query || dictionary.length === 0) return null;

  const q = query.toLowerCase().trim();
  if (q.length < 3) return null;

  let bestMatch: string | null = null;
  let bestScore = Infinity;

  // Maximum allowed distance scales with query length
  // Short words (3-4 chars): max 1 edit; medium (5-7): max 2; long (8+): max 3
  const maxDistance = q.length <= 4 ? 1 : q.length <= 7 ? 2 : 3;

  for (const term of dictionary) {
    const t = term.toLowerCase();

    // Skip exact matches — no suggestion needed
    if (t === q) return null;

    // Skip if the term is a substring of the query or vice-versa (already matches)
    if (t.includes(q) || q.includes(t)) return null;

    // Check: does the term start with the query? (partial typing, e.g. "camise" → "camiseta")
    if (t.startsWith(q) && t.length > q.length) {
      const lengthDiff = t.length - q.length;
      if (lengthDiff < bestScore) {
        bestScore = lengthDiff;
        bestMatch = term;
      }
      continue;
    }

    // Check: does the query start with the term? (overtyping)
    if (q.startsWith(t) && q.length > t.length) {
      const lengthDiff = q.length - t.length;
      if (lengthDiff <= 2 && lengthDiff < bestScore) {
        bestScore = lengthDiff;
        bestMatch = term;
      }
      continue;
    }

    // Levenshtein distance
    const dist = levenshtein(q, t);
    if (dist <= maxDistance && dist < bestScore) {
      bestScore = dist;
      bestMatch = term;
    }
  }

  return bestMatch;
}

// Build a search dictionary from collections, products, and common terms
function buildDictionary(
  collections: Collection[],
  products: Product[],
  catalogProducts: Product[]
): string[] {
  const terms = new Set<string>();

  // Collection titles
  for (const c of collections) {
    terms.add(c.title);
    // Also add individual words from multi-word titles
    for (const word of c.title.split(/\s+/)) {
      if (word.length >= 3) terms.add(word);
    }
  }

  // Product titles, tags, productTypes from search results
  for (const p of products) {
    terms.add(p.title);
    for (const word of p.title.split(/\s+/)) {
      if (word.length >= 3) terms.add(word);
    }
    if (p.tags) {
      for (const tag of p.tags) terms.add(tag);
    }
    if (p.productType) terms.add(p.productType);
  }

  // Catalog products (broader set for when search returns 0 results)
  for (const p of catalogProducts) {
    terms.add(p.title);
    for (const word of p.title.split(/\s+/)) {
      if (word.length >= 3) terms.add(word);
    }
    if (p.tags) {
      for (const tag of p.tags) terms.add(tag);
    }
    if (p.productType) terms.add(p.productType);
  }

  return Array.from(terms);
}

// ─── Product helpers ─────────────────────────────────────────────────────────

const isPreOrder = (product: Product): boolean => {
  return (
    product.tags?.some(
      (tag) =>
        tag.toLowerCase().includes("pre-order") ||
        tag.toLowerCase().includes("preorder") ||
        tag.toLowerCase().includes("pré-venda") ||
        tag.toLowerCase().includes("prevenda")
    ) || false
  );
};

const extractColors = (product: Product): string[] => {
  if (!product.variants?.edges) return [];

  const colors = product.variants.edges
    .map((edge) => {
      if (!edge?.node) return null;
      const metafieldColor = edge.node.metafield?.value;
      if (metafieldColor) return metafieldColor;
      const variantTitle = edge.node.title;
      if (variantTitle && typeof variantTitle === "string") {
        const titleParts = variantTitle.split("/");
        if (titleParts.length > 1) {
          return titleParts[titleParts.length - 1].trim();
        }
      }
      return null;
    })
    .filter((color): color is string => typeof color === "string");

  return Array.from(new Set(colors));
};

// ─── Search page component ──────────────────────────────────────────────────

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [matchingCollections, setMatchingCollections] = useState<Collection[]>(
    []
  );
  const [pageInfo, setPageInfo] = useState<PageInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState(query);
  const [suggestion, setSuggestion] = useState<string | null>(null);

  // Cache catalog products so we don't refetch every search
  const catalogRef = useRef<Product[]>([]);
  const catalogLoadedRef = useRef(false);

  useEffect(() => {
    setSearchTerm(query);
  }, [query]);

  // Search products
  useEffect(() => {
    const fetchAll = async () => {
      if (!query) {
        setProducts([]);
        setPageInfo(null);
        setMatchingCollections([]);
        setSuggestion(null);
        return;
      }

      setLoading(true);
      setPageInfo(null);
      setSuggestion(null);

      try {
        // Build requests: products search + collections + catalog (once)
        const requests: [
          Promise<Awaited<ReturnType<typeof searchProducts>>>,
          Promise<Collection[]>,
          Promise<Awaited<ReturnType<typeof getProducts>> | null>,
        ] = [
          searchProducts({ queryText: query, first: ITEMS_PER_PAGE }),
          getCollections(),
          !catalogLoadedRef.current
            ? getProducts({ first: 50 })
            : Promise.resolve(null),
        ];

        const [results, allCollections, catalogResult] = await Promise.all(
          requests
        );

        // Cache catalog products
        if (catalogResult && catalogResult.edges) {
          catalogRef.current = catalogResult.edges.map((e) => e.node);
          catalogLoadedRef.current = true;
        }

        // Products
        let searchedProducts: Product[] = [];
        if (results.edges) {
          searchedProducts = results.edges.map((edge) => edge.node);
          setProducts(searchedProducts);
          setPageInfo(results.pageInfo);
        } else {
          setProducts([]);
          setPageInfo({
            hasNextPage: false,
            hasPreviousPage: false,
            startCursor: null,
            endCursor: null,
          });
        }

        // Filter collections that match the query
        const queryLower = query.toLowerCase();
        const filtered = allCollections.filter(
          (c) =>
            c.title.toLowerCase().includes(queryLower) ||
            c.handle.toLowerCase().includes(queryLower) ||
            (c.description &&
              c.description.toLowerCase().includes(queryLower))
        );
        setMatchingCollections(filtered);

        // "Você quis dizer?" — only when few/no results
        if (searchedProducts.length <= 2) {
          const dictionary = buildDictionary(
            allCollections,
            searchedProducts,
            catalogRef.current
          );
          const match = findSuggestion(query, dictionary);
          setSuggestion(match);
        }
      } catch (error) {
        console.error("Erro ao buscar produtos:", error);
        setProducts([]);
        setPageInfo(null);
        setMatchingCollections([]);
        setSuggestion(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="w-full bg-white pt-[100px] md:pt-[120px]">
        <div className="mx-auto max-w-2xl px-4 pb-10 pt-8 text-center sm:px-6 md:pb-12 md:pt-12 lg:px-8">
          {/* Breadcrumb */}
          <nav className="mb-4">
            <ol className="flex items-center justify-center gap-1.5 text-[11px] lowercase tracking-wide text-grey">
              <li>
                <Link href="/" className="transition-colors hover:text-black">
                  home
                </Link>
              </li>
              <li className="text-nav-border">/</li>
              <li className="text-black">busca</li>
            </ol>
          </nav>

          {/* Title */}
          <h1 className="font-moderat lowercase text-2xl font-light tracking-tight text-black sm:text-3xl md:text-4xl">
            busca
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-3 max-w-xl text-[12px] leading-relaxed text-grey">
            encontre o que você procura em nosso catálogo de produtos.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 flex max-w-xl items-center border border-nav-border bg-white transition-colors focus-within:border-black"
          >
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="buscar por nome, categoria, coleção..."
              className="h-12 flex-1 bg-transparent px-4 text-[13px] text-black outline-none placeholder:text-grey"
            />
            <button
              type="submit"
              className="flex h-12 w-12 items-center justify-center text-black transition-colors hover:text-grey"
              aria-label="buscar"
            >
              <SearchIcon className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </form>
        </div>
      </section>

      {/* Results Content */}
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        {/* Loading */}
        {loading && (
          <div className="py-16 text-center">
            <div className="inline-block h-6 w-6 animate-spin rounded-full border border-black border-t-transparent" />
            <p className="mt-4 text-[12px] lowercase text-grey">buscando produtos...</p>
          </div>
        )}

        {/* Results header */}
        {!loading && query && (
          <div className="mb-8">
            <p className="text-[12px] lowercase text-grey">
              {products.length > 0
                ? `${products.length} resultado${products.length !== 1 ? "s" : ""} para`
                : "nenhum resultado para"}{" "}
              <span className="text-black">
                &ldquo;{query}&rdquo;
              </span>
            </p>

            {/* "Você quis dizer?" suggestion */}
            {suggestion && (
              <p className="mt-2 text-[12px] lowercase text-grey">
                você quis dizer{" "}
                <Link
                  href={`/search?q=${encodeURIComponent(suggestion)}`}
                  className="text-black underline decoration-nav-border underline-offset-4 transition-colors hover:decoration-black"
                >
                  {suggestion}
                </Link>
                ?
              </p>
            )}
          </div>
        )}

        {/* Matching Collections */}
        {!loading && matchingCollections.length > 0 && (
          <div className="mb-10">
            <h2 className="mb-3 text-[11px] lowercase tracking-wide text-grey">
              coleções encontradas
            </h2>
            <div className="flex flex-wrap gap-2">
              {matchingCollections.map((collection) => (
                <Link
                  key={collection.id}
                  href={`/shop/${collection.handle}`}
                  className="group flex items-center gap-2 border border-nav-border bg-white px-4 py-2.5 text-[12px] lowercase text-black transition-colors hover:border-black"
                >
                  {collection.title}
                  <ArrowRight className="h-3 w-3 text-grey transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Product Grid */}
        {!loading && products.length > 0 && (
          <div className="grid grid-cols-2 gap-card-gap sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => {
              const colors = extractColors(product);
              const availableForSale =
                product.variants?.edges.some(
                  (edge) => edge?.node?.availableForSale
                ) ?? true;

              const variants =
                product.variants?.edges.map((edge) => ({
                  id: edge.node.id,
                  title: edge.node.title,
                  price: edge.node.price,
                  compareAtPrice: edge.node.compareAtPrice ?? undefined,
                  availableForSale: edge.node.availableForSale ?? true,
                  quantityAvailable: edge.node.quantityAvailable ?? 99,
                  selectedOptions: edge.node.selectedOptions || [],
                })) || [];

              const options =
                product.options?.map((opt) => ({
                  name: opt.name,
                  values: opt.values,
                })) || [];

              const images =
                product.images?.edges.map((edge) => ({
                  transformedSrc: edge.node.transformedSrc,
                })) || [];

              return (
                <ShopProductCard
                  key={product.id}
                  id={product.id}
                  title={product.title}
                  handle={product.handle}
                  price={{
                    amount: product.priceRange.minVariantPrice.amount,
                    currencyCode:
                      product.priceRange.minVariantPrice.currencyCode,
                  }}
                  compareAtPrice={
                    product.variants?.edges[0]?.node.compareAtPrice || undefined
                  }
                  image={{
                    transformedSrc:
                      product.images.edges[0]?.node.transformedSrc || "",
                    altText:
                      product.images.edges[0]?.node.altText || product.title,
                  }}
                  images={images}
                  colors={colors}
                  availableForSale={availableForSale}
                  isPreOrder={isPreOrder(product)}
                  variants={variants}
                  options={options}
                />
              );
            })}
          </div>
        )}

        {/* Empty state - with query but no results */}
        {!loading &&
          query &&
          products.length === 0 &&
          matchingCollections.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center bg-placeholder">
                <SearchIcon className="h-6 w-6 text-grey" strokeWidth={1.25} />
              </div>
              <h3 className="mb-3 font-moderat lowercase text-xl font-light text-black sm:text-2xl">
                nenhum produto encontrado
              </h3>
              <p className="mx-auto mb-4 max-w-md text-[12px] text-grey">
                tente usar termos mais gerais ou verifique a ortografia da sua
                busca.
              </p>

              {/* Suggestion in empty state too */}
              {suggestion && (
                <p className="mb-8 text-[12px] lowercase text-grey">
                  você quis dizer{" "}
                  <Link
                    href={`/search?q=${encodeURIComponent(suggestion)}`}
                    className="text-black underline decoration-nav-border underline-offset-4 transition-colors hover:decoration-black"
                  >
                    {suggestion}
                  </Link>
                  ?
                </p>
              )}

              <Link
                href="/shop"
                className="inline-block border border-black bg-black px-10 py-3.5 text-[12px] lowercase text-white transition-colors hover:bg-white hover:text-black"
              >
                ver todos os produtos
              </Link>
            </div>
          )}

        {/* Empty state - no query */}
        {!loading && !query && (
          <div className="py-16 text-center">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center bg-placeholder">
              <SearchIcon className="h-6 w-6 text-grey" strokeWidth={1.25} />
            </div>
            <h3 className="mb-3 font-moderat lowercase text-xl font-light text-black sm:text-2xl">
              digite algo para buscar
            </h3>
            <p className="mx-auto max-w-md text-[12px] text-grey">
              use a barra de busca acima para encontrar produtos por nome,
              categoria, tag ou coleção.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <div className="text-center">
            <div className="inline-block h-6 w-6 animate-spin rounded-full border border-black border-t-transparent" />
            <p className="mt-4 text-[12px] lowercase text-grey">carregando busca...</p>
          </div>
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
