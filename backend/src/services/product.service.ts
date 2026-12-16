import { AppDataSource } from "../config/data-source.js";
import { Product } from "../entities/Product.js";
import { Review } from "../entities/Review.js";
import type { ProductQueryInput } from "../validation/product.schema.js";

const productRepository = AppDataSource.getRepository(Product);
const reviewRepository = AppDataSource.getRepository(Review);

export interface ProductResponse {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  /** Units a shopper can still buy right now (total minus reserved). */
  stock: number;
}

export interface PaginatedProducts {
  products: ProductResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CategoryCount {
  category: string;
  count: number;
}

interface RatingStats {
  rating: number;
  reviewCount: number;
}

function ratingSubquery(): string {
  return `(
    SELECT COALESCE(AVG(review_rating.rating), 0)
    FROM reviews review_rating
    WHERE review_rating.product_id = product.id
      AND review_rating.status = 'PUBLISHED'
      AND review_rating.is_removed = 0
  )`;
}

export async function loadRatingStats(
  productIds: string[],
): Promise<Map<string, RatingStats>> {
  const stats = new Map<string, RatingStats>();

  if (productIds.length === 0) {
    return stats;
  }

  const rows = await reviewRepository
    .createQueryBuilder("review")
    .select("review.productId", "productId")
    .addSelect("AVG(review.rating)", "rating")
    .addSelect("COUNT(review.id)", "reviewCount")
    .where("review.productId IN (:...productIds)", { productIds })
    .andWhere("review.status = :status", { status: "PUBLISHED" })
    .andWhere("review.isRemoved = :isRemoved", { isRemoved: false })
    .groupBy("review.productId")
    .getRawMany<{
      productId: string;
      rating: string | number | null;
      reviewCount: string | number;
    }>();

  for (const row of rows) {
    stats.set(row.productId, {
      rating: Number(Number(row.rating ?? 0).toFixed(1)),
      reviewCount: Number(row.reviewCount ?? 0),
    });
  }

  return stats;
}

/**
 * Units that can still be sold. Checkout reserves stock before payment, so a
 * reservation is no longer available to other shoppers.
 */
export function availableStock(
  inventory: { totalStock: number; reservedStock: number } | null | undefined,
): number {
  if (!inventory) {
    return 0;
  }

  return Math.max(0, inventory.totalStock - inventory.reservedStock);
}

export function serializeProduct(
  product: Product,
  stats: Map<string, RatingStats>,
): ProductResponse {
  const productStats = stats.get(product.id);
  const stock = availableStock(product.inventory);

  return {
    id: product.id,
    name: product.name,
    description: product.description ?? "",
    price: Number(product.price),
    image: product.imageUrl ?? product.thumbnailUrl ?? "",
    category: product.category,
    rating: productStats?.rating ?? 0,
    reviewCount: productStats?.reviewCount ?? 0,
    inStock: stock > 0,
    stock,
  };
}

export async function getProducts(
  filters: ProductQueryInput,
): Promise<PaginatedProducts> {
  const { category, categories, search, priceMin, priceMax, minRating, inStockOnly, sort } =
    filters;
  const { page, limit } = filters;

  const queryBuilder = productRepository
    .createQueryBuilder("product")
    .leftJoinAndSelect("product.inventory", "inventory")
    .leftJoin("product.store", "store")
    .where("product.isRemoved = :isRemoved", { isRemoved: false })
    .andWhere("store.isRemoved = :storeRemoved", { storeRemoved: false })
    .andWhere("store.status = :storeStatus", { storeStatus: "APPROVED" });

  const selectedCategories = (categories ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);

  if (selectedCategories.length > 0) {
    queryBuilder.andWhere("product.category IN (:...selectedCategories)", {
      selectedCategories,
    });
  } else if (category) {
    queryBuilder.andWhere("product.category = :category", { category });
  }

  if (search) {
    queryBuilder.andWhere(
      "(product.name LIKE :search OR product.description LIKE :search)",
      { search: `%${search}%` },
    );
  }

  if (priceMin !== undefined) {
    queryBuilder.andWhere("product.price >= :priceMin", { priceMin });
  }

  if (priceMax !== undefined) {
    queryBuilder.andWhere("product.price <= :priceMax", { priceMax });
  }

  if (minRating !== undefined) {
    queryBuilder.andWhere(`${ratingSubquery()} >= :minRating`, { minRating });
  }

  if (inStockOnly) {
    queryBuilder
      .andWhere("inventory.totalStock > inventory.reservedStock")
      .andWhere("inventory.isRemoved = :inventoryRemoved", {
        inventoryRemoved: false,
      });
  }

  switch (sort) {
    case "price_asc":
      queryBuilder.orderBy("product.price", "ASC");
      break;
    case "price_desc":
      queryBuilder.orderBy("product.price", "DESC");
      break;
    case "rating":
      queryBuilder
        .orderBy(ratingSubquery(), "DESC")
        .addOrderBy("product.createdAt", "DESC");
      break;
    case "bestselling":
      queryBuilder.orderBy("product.createdAt", "DESC");
      break;
    case "newest":
    default:
      queryBuilder.orderBy("product.createdAt", "DESC");
      break;
  }

  const [products, total] = await queryBuilder
    .skip((page - 1) * limit)
    .take(limit)
    .getManyAndCount();

  const stats = await loadRatingStats(products.map((product) => product.id));

  return {
    products: products.map((product) => serializeProduct(product, stats)),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getProductById(
  id: string,
): Promise<ProductResponse | null> {
  const product = await productRepository.findOne({
    where: { id, isRemoved: false },
    relations: { inventory: true, store: true },
  });

  if (!product || !product.store) {
    return null;
  }

  if (product.store.isRemoved || product.store.status !== "APPROVED") {
    return null;
  }

  const stats = await loadRatingStats([product.id]);

  return serializeProduct(product, stats);
}

/**
 * Counts active products per category using the same visibility rules as the
 * product list, so category cards, filter badges and pagination totals agree.
 */
export async function getCategoryCounts(): Promise<CategoryCount[]> {
  const rows = await productRepository
    .createQueryBuilder("product")
    .leftJoin("product.store", "store")
    .select("product.category", "category")
    .addSelect("COUNT(product.id)", "count")
    .where("product.isRemoved = :isRemoved", { isRemoved: false })
    .andWhere("store.isRemoved = :storeRemoved", { storeRemoved: false })
    .andWhere("store.status = :storeStatus", { storeStatus: "APPROVED" })
    .groupBy("product.category")
    .getRawMany<{ category: string; count: string | number }>();

  return rows.map((row) => ({
    category: row.category,
    count: Number(row.count),
  }));
}
