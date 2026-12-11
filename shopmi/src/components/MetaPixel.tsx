"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { brand } from "@/brand";

// Código base do Pixel da Meta + PageView a cada troca de rota. O <script> vai inline no HTML
// para o fbq (fila) existir antes da hidratação: assim o ViewContent de quem cai direto
// na página de produto não se perde. Troca só de ?query (filtros da loja) não conta PageView.
// Só inicializa no domínio oficial (brand.siteUrl): localhost, *.netlify.app e prévias não
// mandam eventos para o pixel real.
export default function MetaPixel() {
  const pathname = usePathname();
  const id = brand.metaPixelId;
  const active = !!id && !pathname.startsWith("/admin");

  useEffect(() => {
    if (active) (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq?.("track", "PageView");
  }, [pathname, active]);

  if (!active) return null;
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `if(location.hostname==='${new URL(brand.siteUrl).hostname}'){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${id}');}`,
      }}
    />
  );
}
