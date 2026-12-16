import type { NavigateFunction } from "react-router-dom";

import { addCartItem, addWishlistItem } from "../services/api";
import type { AppDispatch } from "../store";
import { setCart } from "../store/slices/cartSlice";
import { setWishlist } from "../store/slices/wishlistSlice";
import { consumeAuthIntent } from "./authIntent";

/**
 * Runs the cart/wishlist action a guest started before signing in, then sends
 * them to the page that action belongs to. Without a pending intent the user
 * simply lands on `fallback`.
 *
 * The intent is consumed before the request so a double invocation (React
 * StrictMode, two auth callbacks) cannot apply the action twice.
 */
export async function completeAuthIntent(
  dispatch: AppDispatch,
  navigate: NavigateFunction,
  fallback: string,
): Promise<void> {
  const intent = consumeAuthIntent();
  const destination = intent?.redirectTo ?? fallback;
  let flash: string | null = null;

  if (intent?.action) {
    try {
      if (intent.action.type === "add-to-cart") {
        const cart = await addCartItem({
          productId: intent.action.productId,
          quantity: intent.action.quantity,
        });
        dispatch(setCart(cart.items));
      } else {
        const wishlist = await addWishlistItem(intent.action.productId);
        dispatch(setWishlist(wishlist.items));
      }
    } catch (error) {
      flash =
        error instanceof Error
          ? error.message
          : "We could not finish your last action.";
    }
  }

  navigate(destination, {
    replace: true,
    state: flash === null ? null : { flash },
  });
}
