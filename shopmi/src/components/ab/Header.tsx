"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { announcements, nav, megaMenus } from "@/data/home";
import { ArrowRight, Close, Logo, Account, Search, Bag, Menu } from "@/components/icons";
import { useCart } from "@/context/CartContext";
import { getCollections, getProducts, getProductsByCollection, Collection } from "@/lib/shopify";
import { toCardProduct } from "@/lib/card-product";
import type { Product as CardProduct } from "@/types/storefront";

export function Header() {
  const pathname = usePathname();
  const hasHero = pathname === "/"; // only the home page has a transparent-over-hero nav
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [heroPresent, setHeroPresent] = useState(false);
  const [barOpen, setBarOpen] = useState(true);
  const [msg, setMsg] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [featured, setFeatured] = useState<Collection | null>(null);
  const featuredFetchedRef = useRef(false);
  // Per-menu product grids, fetched once on first open (undefined = not loaded yet)
  const [menuProducts, setMenuProducts] = useState<Record<string, CardProduct[]>>({});
  const menuFetchingRef = useRef<Set<string>>(new Set());
  const { totalItems, setCartSheetOpen, setSearchOpen } = useCart();

  // Pages without a hero are always solid; the home page is transparent over the
  // hero and only goes solid once the hero scrolls out from under the bar. When
  // the page has no [data-hero] element (e.g. before the Hero ships), the nav
  // falls back to the solid state so the text stays visible.
  const solid = !hasHero || !heroPresent || scrolledPastHero || openMenu !== null;

  // Close the mega menu on navigation and on Escape
  useEffect(() => {
    setOpenMenu(null);
  }, [pathname]);
  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openMenu]);

  // "loja" featured collection image — fetched once, on the first open
  useEffect(() => {
    const cfg = openMenu ? megaMenus[openMenu] : null;
    if (!cfg || cfg.type !== "links" || featuredFetchedRef.current) return;
    featuredFetchedRef.current = true;
    getCollections()
      .then((all) => {
        for (const handle of cfg.featuredHandles) {
          const match = all.find((c) => c.handle === handle && c.image);
          if (match) {
            setFeatured(match);
            return;
          }
        }
      })
      .catch(() => {
        // sem imagem em destaque; o painel funciona só com as colunas de links
      });
  }, [openMenu]);

  // "products" menus — one-row grid pulled live from the configured collection,
  // fetched once per menu; falls back to the store's newest products when the
  // collection doesn't exist yet (e.g. "new-in").
  useEffect(() => {
    if (!openMenu) return;
    const cfg = megaMenus[openMenu];
    if (!cfg || cfg.type !== "products") return;
    if (menuProducts[openMenu] || menuFetchingRef.current.has(openMenu)) return;
    menuFetchingRef.current.add(openMenu);
    const label = openMenu;
    (async () => {
      try {
        const col = await getProductsByCollection({
          collectionHandle: cfg.collectionHandle,
          first: 5,
        });
        let nodes = col?.products?.edges?.map((e) => e.node) ?? [];
        if (nodes.length === 0 && cfg.fallbackNewest) {
          const latest = await getProducts({ first: 5, sortKey: "CREATED_AT", reverse: true });
          nodes = latest.edges?.map((e) => e.node) ?? [];
        }
        setMenuProducts((prev) => ({
          ...prev,
          [label]: nodes.map(toCardProduct).filter((p) => p.image).slice(0, 5),
        }));
      } catch {
        setMenuProducts((prev) => ({ ...prev, [label]: [] }));
      }
    })();
  }, [openMenu, menuProducts]);

  // Track the hero leaving from under the sticky bar (home only) via an
  // IntersectionObserver — reliable regardless of hero height / image load.
  useEffect(() => {
    if (!hasHero) return;
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    if (!hero) {
      setHeroPresent(false);
      return;
    }
    setHeroPresent(true);
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        ([entry]) => setScrolledPastHero(!entry.isIntersecting),
        { rootMargin: "-85px 0px 0px 0px", threshold: 0 },
      );
      io.observe(hero);
      return () => io.disconnect();
    }
    const onScroll = () => setScrolledPastHero(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hasHero]);

  // cycle announcement messages
  useEffect(() => {
    const id = setInterval(() => setMsg((m) => (m + 1) % announcements.length), 4000);
    return () => clearInterval(id);
  }, []);

  const linkCls = "transition-colors hover:opacity-60";

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* announcement bar */}
      {barOpen && (
        <div className="relative grid h-[25px] place-items-center bg-announcement px-10 text-[12px] text-white">
          <Link href="/shop/camisetas" className="flex items-center gap-[5px]">
            <span key={msg} className="animate-[ab-fadein_0.4s_ease]">
              {announcements[msg]}
            </span>
            <ArrowRight className="h-2 w-3" />
          </Link>
          <button
            aria-label="close"
            onClick={() => setBarOpen(false)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/90 hover:text-white"
          >
            <Close className="h-2.5 w-2.5" />
          </button>
        </div>
      )}

      {/* nav row */}
      <nav
        onMouseLeave={() => setOpenMenu(null)}
        className={cn(
          "relative h-[60px] transition-[background-color,color,border-color] duration-200",
          solid
            ? "border-b border-nav-border bg-white/80 text-black backdrop-blur-sm"
            : "border-b border-transparent bg-transparent text-white"
        )}
      >
        {/* desktop */}
        <div className="mx-auto hidden h-full max-w-[1196px] grid-cols-3 items-center px-5 text-[14px] lg:grid">
          <ul className="flex items-center gap-6">
            {nav.left.map((l) => (
              <li
                key={l.label}
                onMouseEnter={() => setOpenMenu(megaMenus[l.label] ? l.label : null)}
              >
                <Link href={l.href} className={cn("relative", linkCls)}>
                  {l.label}
                  {l.tag && <sup className="ml-0.5 text-[9px] align-super">{l.tag}</sup>}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/" aria-label="pico home" className="justify-self-center">
            <Logo className="h-[18px] w-auto" />
          </Link>
          <ul className="flex items-center justify-end gap-6">
            <li><Link href="/contato" prefetch={false} className={linkCls}>info</Link></li>
            <li><Link href="/dashboard" prefetch={false} className={linkCls}>conta</Link></li>
            <li><button onClick={() => setSearchOpen(true)} className={linkCls}>buscar</button></li>
            <li><button onClick={() => setCartSheetOpen(true)} className={linkCls}>carrinho — {totalItems}</button></li>
          </ul>
        </div>

        {/* mobile */}
        <div className="grid h-full grid-cols-3 items-center px-4 lg:hidden">
          <div className="flex items-center gap-3">
            <button aria-label="menu" onClick={() => setMenuOpen((o) => !o)}>
              <Menu className="h-5 w-5" />
            </button>
            <button aria-label="search" onClick={() => setSearchOpen(true)}><Search className="h-5 w-5" /></button>
          </div>
          <Link href="/" aria-label="pico home" className="justify-self-center">
            <Logo className="h-4 w-auto" />
          </Link>
          <div className="flex items-center justify-end gap-3">
            <Link href="/dashboard" prefetch={false} aria-label="account"><Account className="h-5 w-5" /></Link>
            <button aria-label="bag" onClick={() => setCartSheetOpen(true)} className="relative">
              <Bag className="h-5 w-5" />
              {totalItems > 0 && <span className="absolute -right-1.5 -top-1 text-[10px]">{totalItems}</span>}
            </button>
          </div>
        </div>

        {/* mega menu panel (desktop) — full width, about:blank styling; content by type */}
        {openMenu && megaMenus[openMenu] && (
          <div className="absolute inset-x-0 top-full hidden border-b border-nav-border bg-white text-black lg:block">
            {(() => {
              const cfg = megaMenus[openMenu];

              if (cfg.type === "links") {
                return (
                  <div className="mx-auto grid max-w-[1196px] grid-cols-5 gap-8 px-5 py-8">
                    {cfg.columns.map((col) => (
                      <div key={col.title}>
                        <p className="text-[11px] lowercase tracking-wide text-grey">{col.title}</p>
                        <ul className="mt-3 flex flex-col gap-2 text-[13px] lowercase">
                          {col.links.map((link) => (
                            <li key={link.href + link.label}>
                              <Link
                                href={link.href}
                                onClick={() => setOpenMenu(null)}
                                className="transition-opacity hover:opacity-60"
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {featured && (
                      <Link
                        href={`/shop/${featured.handle}`}
                        onClick={() => setOpenMenu(null)}
                        className="group block"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-placeholder">
                          <Image
                            src={featured.image!.transformedSrc || featured.image!.originalSrc || ""}
                            alt={featured.image!.altText || featured.title}
                            fill
                            sizes="240px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-2 text-[12px] lowercase transition-opacity group-hover:opacity-60">
                          {featured.title.toLowerCase()}
                        </p>
                      </Link>
                    )}
                  </div>
                );
              }

              if (cfg.type === "products") {
                const items = menuProducts[openMenu];
                return (
                  <div className="mx-auto max-w-[1196px] px-5 py-8">
                    <div className="mb-4 flex items-baseline justify-between">
                      <p className="text-[11px] lowercase tracking-wide text-grey">{openMenu}</p>
                      <Link
                        href={cfg.viewAllHref}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center gap-1.5 text-[12px] lowercase transition-opacity hover:opacity-60"
                      >
                        ver tudo <ArrowRight className="h-2 w-3" />
                      </Link>
                    </div>
                    {items === undefined ? (
                      <div className="grid grid-cols-5 gap-card-gap">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div key={i} className="animate-pulse">
                            <div className="aspect-[3/4] w-full bg-placeholder" />
                            <div className="mt-2 h-3 w-2/3 bg-placeholder" />
                          </div>
                        ))}
                      </div>
                    ) : items.length === 0 ? (
                      <p className="py-6 text-[12px] lowercase text-grey">em breve</p>
                    ) : (
                      <div className="grid grid-cols-5 gap-card-gap">
                        {items.map((p) => (
                          <Link
                            key={p.id}
                            href={p.slug}
                            onClick={() => setOpenMenu(null)}
                            className="group block"
                          >
                            <div className="relative aspect-[3/4] w-full overflow-hidden bg-placeholder">
                              <Image
                                src={p.image}
                                alt={p.name}
                                fill
                                sizes="220px"
                                className="object-cover transition-opacity duration-300 group-hover:opacity-80"
                              />
                            </div>
                            <div className="flex flex-col pt-[5px] text-[12px]">
                              <span className="truncate font-moderat text-black">{p.name}</span>
                              <span className="mt-0.5 flex items-baseline gap-1.5">
                                {p.compareAtPrice && (
                                  <span className="text-grey line-through">{p.compareAtPrice}</span>
                                )}
                                <span className="text-black">{p.price}</span>
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              // brands — text tiles until the logo files land in /public/brands
              return (
                <div className="mx-auto max-w-[1196px] px-5 py-8">
                  <p className="mb-4 text-[11px] lowercase tracking-wide text-grey">marcas</p>
                  <div className="grid grid-cols-4 gap-card-gap">
                    {cfg.brands.map((brand) => (
                      <Link
                        key={brand.href}
                        href={brand.href}
                        onClick={() => setOpenMenu(null)}
                        className="group grid h-[90px] place-items-center border border-nav-border transition-colors hover:border-black"
                      >
                        {brand.logo ? (
                          <Image
                            src={brand.logo}
                            alt={brand.label}
                            width={140}
                            height={56}
                            className="max-h-[56px] w-auto object-contain"
                          />
                        ) : (
                          <span className="font-moderat lowercase text-[14px] transition-opacity group-hover:opacity-60">
                            {brand.label}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* mobile menu panel */}
        {menuOpen && (
          <div className="absolute inset-x-0 top-full max-h-[70vh] overflow-y-auto border-b border-nav-border bg-white px-4 py-4 text-black lg:hidden">
            <ul className="flex flex-col gap-3 text-[14px]">
              {nav.left.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} onClick={() => setMenuOpen(false)}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
}
