"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Close } from "@/components/icons";
import type { Product } from "@/types/storefront";
import { useCart } from "@/context/CartContext";

export function SearchDrawer() {
  const { searchOpen, setSearchOpen } = useCart();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  // debounced search
  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setResults([]);
      return;
    }
    setLoading(true);
    const id = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`);
        const data = await res.json();
        setResults(data.products ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(id);
  }, [q]);

  return (
    <>
      {/* backdrop */}
      <div
        onClick={() => setSearchOpen(false)}
        className={cn(
          "fixed inset-0 z-[60] bg-black/20 transition-opacity duration-200",
          searchOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      {/* right panel */}
      <aside
        className={cn(
          "fixed right-0 top-0 z-[70] flex h-full w-full max-w-[400px] flex-col bg-white transition-transform duration-300",
          searchOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        {/* header */}
        <div className="relative grid h-[60px] place-items-center border-b border-nav-border text-[12px]">
          <span>buscar</span>
          <button
            aria-label="close"
            onClick={() => setSearchOpen(false)}
            className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center text-black"
          >
            <Close className="h-3 w-3" />
          </button>
        </div>

        {/* input */}
        <div className="flex items-center gap-3 border-b border-nav-border px-5 py-4">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="buscar"
            className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-grey lg:text-[14px]"
          />
          {q && (
            <button aria-label="clear" onClick={() => setQ("")}>
              <Close className="h-3 w-3 text-grey" />
            </button>
          )}
        </div>

        {/* results */}
        <div className="flex-1 overflow-y-auto px-[5px] py-4">
          {q.trim() && !loading && results.length === 0 && (
            <p className="px-3 py-6 text-[12px] text-grey">nenhum resultado para “{q}”</p>
          )}
          {results.length > 0 && (
            <>
              <p className="px-3 pb-3 text-[12px] text-grey">produtos</p>
              <div className="grid grid-cols-3 gap-x-[5px] gap-y-5">
                {results.map((p) => (
                  <Link prefetch={false}
                    key={p.slug + p.name}
                    href={p.slug}
                    onClick={() => setSearchOpen(false)}
                    className="group block"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-placeholder">
                      {p.image && (
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          sizes="130px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex items-baseline justify-between gap-1 pt-[5px] text-[12px]">
                      <span className="truncate font-moderat text-black">{p.name}</span>
                      <span className="shrink-0">{p.price}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>

        {/* view all */}
        <div className="border-t border-nav-border p-4">
          <Link prefetch={false}
            href={`/search?q=${encodeURIComponent(q.trim())}`}
            onClick={() => setSearchOpen(false)}
            className="grid h-[50px] w-full place-items-center border border-black text-[14px] transition-colors hover:bg-black hover:text-white"
          >
            ver tudo
          </Link>
        </div>
      </aside>
    </>
  );
}

export default SearchDrawer;
