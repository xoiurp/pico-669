"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/ab/Header";
import type { HeaderContent } from "@/types/storefront";

export default function ConditionalHeader({ content }: { content: HeaderContent }) {
  const pathname = usePathname();

  // Não mostrar header em páginas admin ou checkout (checkout tem header próprio)
  if (pathname.startsWith("/admin") || pathname.startsWith("/checkout")) {
    return null;
  }

  // O Header do about:blank gerencia sozinho a transparência (transparente sobre
  // o hero na home, sólido nas demais páginas), então não há mais variantes.
  return <Header content={content} />;
}
