'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Minus, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { startYampiCheckout } from '../../lib/checkout';
import { trackPixel } from '../../lib/pixel';
import { SheetClose } from '../ui/sheet';

const CartDrawerContent: React.FC = () => {
  const router = useRouter();
  const { cart, totalItems, totalPrice, updateQuantity, removeFromCart, setCartSheetOpen } = useCart();
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const FREE_SHIPPING_THRESHOLD = 500;
  const amountForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - totalPrice);
  const freeShippingProgress = Math.min(100, (totalPrice / FREE_SHIPPING_THRESHOLD) * 100);

  const formatPrice = (price: number | string, currencyCode: string = 'BRL') => {
    const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
    if (isNaN(numericPrice)) return 'Preço inválido';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currencyCode,
    }).format(numericPrice);
  };

  const handleCheckout = async () => {
    if (cart.length === 0 || !agreedToTerms || checkoutLoading) return;
    setCheckoutError(null);
    setCheckoutLoading(true);
    const items = cart.map((i) => ({ variantId: i.variantId, quantity: i.quantity }));
    trackPixel('InitiateCheckout', cart);
    const result = await startYampiCheckout(items);
    // on success the browser redirects to the Yampi checkout; only reset on failure
    if (!result.ok) {
      setCheckoutLoading(false);
      setCheckoutError(result.error ?? 'Não foi possível iniciar o checkout.');
    }
  };

  const handleViewCart = () => {
    setCartSheetOpen(false);
    router.push('/cart');
  };

  return (
    <div className="flex h-full flex-col bg-white text-[12px] text-black">
      {/* header */}
      <div className="grid h-[60px] shrink-0 place-items-center border-b border-nav-border text-[12px]">
        <span>carrinho{totalItems > 0 ? ` (${totalItems})` : ''}</span>
      </div>

      {/* Free shipping progress */}
      {cart.length > 0 && (
        <div className="shrink-0 border-b border-nav-border px-5 py-3">
          {amountForFreeShipping > 0 ? (
            <>
              <p className="text-[11px] text-grey">
                falta <span className="text-black">{formatPrice(amountForFreeShipping)}</span> para{' '}
                <span className="text-black">frete grátis</span>
              </p>
              <div className="mt-2 h-[2px] w-full bg-nav-border">
                <div
                  className="h-full bg-black transition-all duration-500 ease-out"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </>
          ) : (
            <p className="flex items-center gap-1.5 text-[11px] text-black">
              <Check className="h-3.5 w-3.5" />
              parabéns! você ganhou frete grátis
            </p>
          )}
        </div>
      )}

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto">
        {cart.length === 0 ? (
          <div className="grid h-full place-items-center px-5 text-center text-[14px]">
            seu carrinho está vazio
          </div>
        ) : (
          <ul>
            {cart.map((item) => (
              <li key={item.variantId} className="flex gap-4 border-b border-nav-border px-5 py-4">
                {/* Product Image */}
                <Link prefetch={false}
                  href={`/product/${item.handle}`}
                  onClick={() => setCartSheetOpen(false)}
                  className="relative h-[100px] w-[75px] shrink-0 bg-placeholder"
                >
                  <Image src={item.image} alt={item.title} fill sizes="75px" className="object-contain p-1" />
                </Link>

                {/* Product Info */}
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link prefetch={false}
                    href={`/product/${item.handle}`}
                    onClick={() => setCartSheetOpen(false)}
                    className="font-moderat truncate text-black hover:underline"
                  >
                    {item.title}
                  </Link>

                  {item.variantOptions && item.variantOptions.length > 0 && (
                    <span className="mt-0.5 text-grey">
                      {item.variantOptions.map((opt) => opt.value).join(' · ')}
                    </span>
                  )}

                  {/* Quantity and Price */}
                  <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                    <div className="flex items-center border border-nav-border">
                      <button
                        onClick={() => updateQuantity(item.variantId, Math.max(0, item.quantity - 1))}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center text-grey transition-colors hover:text-black"
                        aria-label="Diminuir quantidade"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-6 text-center text-black">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center text-grey transition-colors hover:text-black"
                        aria-label="Aumentar quantidade"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <span className="text-black">
                      {formatPrice(item.price * item.quantity, item.currencyCode)}
                    </span>
                  </div>
                </div>

                {/* Remove */}
                <button
                  onClick={() => removeFromCart(item.variantId)}
                  className="h-fit shrink-0 cursor-pointer text-[11px] text-grey transition-colors hover:text-black"
                  aria-label="Remover item"
                >
                  remover
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer */}
      {cart.length === 0 ? (
        <div className="shrink-0 border-t border-nav-border p-4">
          <SheetClose asChild>
            <button className="grid h-[50px] w-full cursor-pointer place-items-center border border-black text-[14px] transition-colors hover:bg-black hover:text-white">
              continuar comprando
            </button>
          </SheetClose>
        </div>
      ) : (
        <div className="shrink-0 border-t border-nav-border px-5 py-4">
          <div className="flex items-center justify-between text-[14px] text-black">
            <span>subtotal</span>
            <span>
              {formatPrice(totalPrice)} <span className="text-[12px] text-grey">BRL</span>
            </span>
          </div>

          <p className="mt-3 text-grey">
            taxas incluídas. <span className="cursor-pointer underline">frete calculado</span> no checkout.
          </p>

          <label className="mt-4 flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-black"
            />
            <span className="text-grey">
              concordo com os{' '}
              <Link prefetch={false} href="/termos" className="underline hover:text-black">
                termos de venda
              </Link>{' '}
              conforme os termos de serviço do comerciante.
            </span>
          </label>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              onClick={handleViewCart}
              className="grid h-[50px] cursor-pointer place-items-center border border-black text-[12px] transition-colors hover:bg-black hover:text-white"
            >
              ver carrinho
            </button>
            <button
              onClick={handleCheckout}
              disabled={!agreedToTerms || checkoutLoading}
              className={`grid h-[50px] place-items-center text-[12px] transition-colors ${
                agreedToTerms && !checkoutLoading
                  ? 'cursor-pointer bg-black text-white hover:opacity-80'
                  : 'cursor-not-allowed bg-nav-border text-grey'
              }`}
            >
              {checkoutLoading ? 'processando…' : 'finalizar compra'}
            </button>
          </div>

          {checkoutError && (
            <p className="mt-2 text-center text-[11px] text-red-600">{checkoutError}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default CartDrawerContent;
