// Eventos do Pixel da Meta na vitrine. Sem brand.metaPixelId o fbq não existe e nada é enviado.
// Purchase NÃO sai daqui: a compra acontece no checkout da Yampi, que tem o próprio pixel.
type PixelLine = { variantId: string; price: number; quantity: number };

// O catálogo da Meta usa o ID numérico da variante: "gid://shopify/ProductVariant/123" -> "123"
export const pixelId = (gid: string) => gid.split("/").pop()!.split("?")[0];

export function trackPixel(
  event: "ViewContent" | "AddToCart" | "InitiateCheckout",
  lines: PixelLine[],
  name?: string,
) {
  if (typeof window === "undefined" || !lines.length) return;
  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq?.("track", event, {
    content_ids: lines.map((l) => pixelId(l.variantId)),
    content_type: "product",
    ...(name && { content_name: name }),
    ...(event === "InitiateCheckout" && { num_items: lines.reduce((n, l) => n + l.quantity, 0) }),
    value: Math.round(total * 100) / 100,
    currency: "BRL",
  });
}
