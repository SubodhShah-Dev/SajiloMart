import type { Product } from "../services/api";

/** At or below this many units, shoppers see a "only N left" warning. */
export const LOW_STOCK_THRESHOLD = 5;

export type StockTone = "in" | "low" | "out";

export interface StockState {
  /** Units the shopper can still buy. */
  available: number;
  tone: StockTone;
  label: string;
  /** Largest quantity a product form may allow. */
  maxQuantity: number;
}

/**
 * Shared stock wording for cards and the product detail page. `stock` is
 * already the available amount (total minus reserved) from the API.
 */
export function getStockState(
  product: Pick<Product, "stock"> & { inStock?: boolean },
): StockState {
  // A response from an older API build has no numeric stock; fall back to the
  // availability flag instead of rendering "NaN available".
  const stock = Number.isFinite(product.stock)
    ? product.stock
    : product.inStock
      ? 1
      : 0;
  const available = Math.max(0, Math.floor(stock));

  if (available === 0) {
    return {
      available,
      tone: "out",
      label: "Out of stock",
      maxQuantity: 1,
    };
  }

  if (available <= LOW_STOCK_THRESHOLD) {
    return {
      available,
      tone: "low",
      label: `Only ${available} left`,
      maxQuantity: available,
    };
  }

  return {
    available,
    tone: "in",
    label: `In stock — ${available} available`,
    maxQuantity: available,
  };
}

export const stockToneTextClass: Record<StockTone | "unavailable", string> = {
  in: "text-success",
  low: "text-warning",
  out: "text-error",
  unavailable: "text-text-muted",
};

export const stockToneDotClass: Record<StockTone | "unavailable", string> = {
  in: "bg-success",
  low: "bg-warning",
  out: "bg-error",
  unavailable: "bg-text-muted",
};
