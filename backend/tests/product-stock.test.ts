import { describe, expect, it } from "vitest";

import type { Inventory } from "../src/entities/Inventory.js";
import type { Product } from "../src/entities/Product.js";
import {
  availableStock,
  serializeProduct,
} from "../src/services/product.service.js";

function makeProduct(
  inventory: Pick<Inventory, "totalStock" | "reservedStock"> | null,
): Product {
  return {
    id: "product-1",
    name: "Test product",
    description: "A product used by the stock tests.",
    price: "10.00",
    imageUrl: null,
    thumbnailUrl: null,
    category: "electronics",
    inventory,
  } as unknown as Product;
}

describe("availableStock", () => {
  it("subtracts reserved units from the total", () => {
    expect(availableStock({ totalStock: 10, reservedStock: 4 })).toBe(6);
  });

  it("treats a missing inventory row as zero stock", () => {
    expect(availableStock(undefined)).toBe(0);
    expect(availableStock(null)).toBe(0);
  });

  it("never returns a negative amount", () => {
    expect(availableStock({ totalStock: 2, reservedStock: 5 })).toBe(0);
  });
});

describe("serializeProduct stock", () => {
  it("exposes available stock and keeps rating data", () => {
    const product = makeProduct({ totalStock: 12, reservedStock: 2 });
    const stats = new Map([
      [product.id, { rating: 4.5, reviewCount: 7 }],
    ]);

    const serialized = serializeProduct(product, stats);

    expect(serialized.stock).toBe(10);
    expect(serialized.inStock).toBe(true);
    expect(serialized.rating).toBe(4.5);
    expect(serialized.reviewCount).toBe(7);
    expect(serialized.price).toBe(10);
    expect(serialized.image).toBe("");
  });

  it("reports out of stock when every unit is reserved", () => {
    const product = makeProduct({ totalStock: 3, reservedStock: 3 });

    const serialized = serializeProduct(product, new Map());

    expect(serialized.stock).toBe(0);
    expect(serialized.inStock).toBe(false);
  });

  it("reports out of stock when inventory is missing", () => {
    const serialized = serializeProduct(makeProduct(null), new Map());

    expect(serialized.stock).toBe(0);
    expect(serialized.inStock).toBe(false);
  });
});
