"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { announcements, nav } from "@/data/home";
import { ArrowRight, Close, Logo, Account, Search, Bag, Menu } from "@/components/icons";
import { useCart } from "@/context/CartContext";

export function Header() {
  const pathname = usePathname();
  const hasHero = pathname === "/"; // only the home page has a transparent-over-hero nav
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [heroPresent, setHeroPresent] = useState(false);
  const [barOpen, setBarOpen] = useState(true);
  const [msg, setMsg] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const { totalItems, setCartSheetOpen, setSearchOpen } = useCart();

  // Pages without a hero are always solid; the home page is transparent over the
  // hero and only goes solid once the hero scrolls out from under the bar. When
  // the page has no [data-hero] element (e.g. before the Hero ships), the nav
  // falls back to the solid state so the text stays visible.
  const solid = !hasHero || !heroPresent || scrolledPastHero;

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
              <li key={l.label}>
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
