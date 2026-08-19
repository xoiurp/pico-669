// Client-side helper: create a Yampi (Dooki) checkout from cart items and
// redirect the browser to the returned checkout URL. Shared by the cart drawer
// and the /cart page so both go straight to the configured Yampi checkout
// (the PDP "comprar agora" uses the same /api/checkout/yampi contract).
export interface CheckoutLineItem {
  variantId: string; // Shopify variant GID
  quantity: number;
}

export async function startYampiCheckout(
  items: CheckoutLineItem[],
): Promise<{ ok: boolean; error?: string }> {
  if (!items.length) return { ok: false, error: "Carrinho vazio." };
  try {
    const res = await fetch("/api/checkout/yampi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    const data = await res.json();

    const redirectUrl =
      data?.checkout_direct_url ||
      data?.checkout_url ||
      data?.redirect_url ||
      data?.url ||
      data?.data?.checkout_direct_url ||
      data?.data?.checkout_url ||
      data?.data?.url;

    if (redirectUrl) {
      window.location.href = redirectUrl;
      return { ok: true };
    }

    console.error("[Checkout] Resposta Yampi sem URL de checkout:", data);
    return { ok: false, error: "Não foi possível iniciar o checkout. Tente novamente." };
  } catch (e) {
    console.error("[Checkout] Erro ao chamar /api/checkout/yampi:", e);
    return { ok: false, error: "Erro ao iniciar o checkout. Tente novamente." };
  }
}
