"use client";

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import CartDrawerContent from "@/components/cart/CartDrawer";
import { useCart } from "@/context/CartContext";

/**
 * Mounts the existing shopmi cart drawer as a controlled Sheet driven by the
 * cart context. Previously this Sheet lived inside NewHeader; the about:blank
 * shell renders it at the layout level so the drawer keeps working after the
 * header swap. The drawer content (CartDrawer) is intentionally left unstyled
 * here — another pass handles its visuals.
 */
export function CartSheet() {
  const { isCartSheetOpen, setCartSheetOpen } = useCart();
  return (
    <Sheet open={isCartSheetOpen} onOpenChange={setCartSheetOpen}>
      <SheetContent className="w-full md:max-w-md p-0 flex flex-col" side="right">
        <SheetTitle className="sr-only">Carrinho</SheetTitle>
        <CartDrawerContent />
      </SheetContent>
    </Sheet>
  );
}

export default CartSheet;
