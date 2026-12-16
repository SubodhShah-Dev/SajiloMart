import { randomBytes } from "node:crypto";
import { In, type Repository } from "typeorm";

import { AppDataSource } from "../config/data-source.js";
import { Inventory } from "../entities/Inventory.js";
import { Product } from "../entities/Product.js";
import { Review } from "../entities/Review.js";
import { Store } from "../entities/Store.js";
import { User } from "../entities/User.js";
import { bcryptHash } from "../utils/hash.util.js";
import {
  buildDemoCatalog,
  type DemoCategory,
  type DemoProduct,
} from "./demo-catalog.js";
import { hasDemoOrders, insertDemoOrders } from "./demo-orders.js";

/**
 * Adds a demo marketplace catalog to an existing database without deleting
 * anything. Safe to run repeatedly: every insert is keyed on a value that is
 * checked first, so a second run adds nothing.
 *
 * Unlike `npm run seed`, this script never clears tables, never changes the
 * role of an existing account, and creates no account that can be signed in
 * to — every generated user gets a random password that is discarded.
 */

const DEMO_EMAIL_DOMAIN = "sajilomart.example";

const STORE_DEFINITIONS: Array<{
  key: "tech" | "style" | "home";
  email: string;
  firstName: string;
  lastName: string;
  userName: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  categories: DemoCategory[];
}> = [
  {
    key: "tech",
    email: `vendor.techhaven@${DEMO_EMAIL_DOMAIN}`,
    firstName: "Tech",
    lastName: "Haven",
    userName: "demo_tech_haven",
    name: "Tech Haven",
    slug: "tech-haven",
    description: "Electronics and automotive store.",
    category: "electronics",
    categories: ["electronics", "automotive"],
  },
  {
    key: "style",
    email: `vendor.styleboutique@${DEMO_EMAIL_DOMAIN}`,
    firstName: "Style",
    lastName: "Boutique",
    userName: "demo_style_boutique",
    name: "Style Boutique",
    slug: "style-boutique",
    description: "Fashion and beauty store.",
    category: "fashion",
    categories: ["fashion", "beauty"],
  },
  {
    key: "home",
    email: `vendor.homeessentials@${DEMO_EMAIL_DOMAIN}`,
    firstName: "Home",
    lastName: "Essentials",
    userName: "demo_home_essentials",
    name: "Home Essentials",
    slug: "home-essentials",
    description: "Home, sports, books and toys store.",
    category: "home",
    categories: ["home", "sports", "books", "toys"],
  },
];

const CUSTOMER_NAMES = [
  ["Aarav", "Shrestha"],
  ["Sita", "Gurung"],
  ["Bikash", "Thapa"],
  ["Nisha", "Karki"],
  ["Rohan", "Adhikari"],
  ["Puja", "Rai"],
  ["Kiran", "Basnet"],
  ["Maya", "Tamang"],
  ["Sujan", "Poudel"],
  ["Anita", "Magar"],
  ["Dipesh", "Sharma"],
  ["Rekha", "Limbu"],
] as const;

const REVIEW_COMMENTS = [
  "Exactly as described. Delivery was quick.",
  "Good value for the price. Would buy again.",
  "Quality is solid and it arrived well packed.",
  "Works well so far. Happy with the purchase.",
  "Nice product, though the packaging could be better.",
  "Matches the photos. No complaints.",
];

function stableHash(value: string): number {
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function stockFor(name: string): number {
  return 5 + (stableHash(name) % 116);
}

async function ensureDemoUser(
  userRepository: Repository<User>,
  input: {
    email: string;
    firstName: string;
    lastName: string;
    userName: string;
    role: User["role"];
  },
): Promise<{ id: string; created: boolean }> {
  const existing = await userRepository.findOne({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    return { id: existing.id, created: false };
  }

  // The plaintext never leaves this function, so the account cannot be used
  // to sign in. It only exists to own demo data.
  const passwordHash = await bcryptHash(randomBytes(32).toString("hex"));

  const saved = await userRepository.save(
    userRepository.create({
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      userName: input.userName,
      passwordHash,
      role: input.role,
      status: "ACTIVE",
      isRemoved: false,
    }),
  );

  return { id: saved.id, created: true };
}

export async function seedDemoCatalog(): Promise<void> {
  await AppDataSource.initialize();

  try {
    const userRepository = AppDataSource.getRepository(User);
    const storeRepository = AppDataSource.getRepository(Store);
    const productRepository = AppDataSource.getRepository(Product);
    const inventoryRepository = AppDataSource.getRepository(Inventory);
    const reviewRepository = AppDataSource.getRepository(Review);

    let createdUsers = 0;
    let createdStores = 0;

    const storeIdByKey = new Map<string, string>();
    const storeIds: string[] = [];

    for (const definition of STORE_DEFINITIONS) {
      const vendor = await ensureDemoUser(userRepository, {
        email: definition.email,
        firstName: definition.firstName,
        lastName: definition.lastName,
        userName: definition.userName,
        role: "VENDOR",
      });

      if (vendor.created) {
        createdUsers += 1;
      }

      let storeId = (
        await storeRepository.findOne({
          where: { ownerId: vendor.id },
          select: { id: true },
        })
      )?.id;

      if (!storeId) {
        const slugTaken = await storeRepository.findOne({
          where: { slug: definition.slug },
          select: { id: true },
        });

        if (slugTaken) {
          throw new Error(
            `Store slug "${definition.slug}" is already used by another owner.`,
          );
        }

        const savedStore = await storeRepository.save(
          storeRepository.create({
            ownerId: vendor.id,
            name: definition.name,
            slug: definition.slug,
            description: definition.description,
            category: definition.category,
            status: "APPROVED",
            verificationStatus: "VERIFIED",
            listingLimit: null,
            isRemoved: false,
          }),
        );

        storeId = savedStore.id;
        createdStores += 1;
      }

      storeIdByKey.set(definition.key, storeId);
      storeIds.push(storeId);
    }

    const storeIdByCategory = new Map<DemoCategory, string>();

    for (const definition of STORE_DEFINITIONS) {
      const storeId = storeIdByKey.get(definition.key);

      if (!storeId) {
        throw new Error(`Store "${definition.name}" was not prepared.`);
      }

      for (const category of definition.categories) {
        storeIdByCategory.set(category, storeId);
      }
    }

    const catalog = buildDemoCatalog();
    const existingProducts = await productRepository.find({
      where: { storeId: In(storeIds) },
      select: { id: true, name: true, storeId: true },
    });

    const existingKeys = new Set(
      existingProducts.map((product) => `${product.storeId}::${product.name}`),
    );

    const pendingProducts: Array<DemoProduct & { storeId: string }> = [];

    for (const product of catalog) {
      const storeId = storeIdByCategory.get(product.category);

      if (!storeId || existingKeys.has(`${storeId}::${product.name}`)) {
        continue;
      }

      pendingProducts.push({ ...product, storeId });
    }

    const insertedProducts: Product[] = [];

    for (let index = 0; index < pendingProducts.length; index += 100) {
      const batch = pendingProducts.slice(index, index + 100);
      const saved = await productRepository.save(
        productRepository.create(
          batch.map((product) => ({
            name: product.name,
            description: product.description,
            price: product.price,
            category: product.category,
            storeId: product.storeId,
            imageUrl: product.imageUrl,
            thumbnailUrl: product.thumbnailUrl,
            isRemoved: false,
          })),
        ),
        { chunk: 100 },
      );

      insertedProducts.push(...saved);
    }

    if (insertedProducts.length > 0) {
      const inventoryRows = insertedProducts.map((product) =>
        inventoryRepository.create({
          productId: product.id,
          totalStock: stockFor(product.name),
          reservedStock: 0,
          isRemoved: false,
        }),
      );

      await inventoryRepository.save(inventoryRows, { chunk: 200 });
    }

    const customers: User[] = [];

    for (const [index, [firstName, lastName]] of CUSTOMER_NAMES.entries()) {
      const customer = await ensureDemoUser(userRepository, {
        email: `customer${index + 1}@${DEMO_EMAIL_DOMAIN}`,
        firstName,
        lastName,
        userName: `demo_customer_${index + 1}`,
        role: "CUSTOMER",
      });

      if (customer.created) {
        createdUsers += 1;
      }

      const fullCustomer = await userRepository.findOne({
        where: { id: customer.id },
      });

      if (fullCustomer) {
        customers.push(fullCustomer);
      }
    }

    const productsInDemoStores = await productRepository.find({
      where: { storeId: In(storeIds), isRemoved: false },
    });

    const reviewedRows = await reviewRepository
      .createQueryBuilder("review")
      .select("review.productId", "productId")
      .groupBy("review.productId")
      .getRawMany<{ productId: string }>();

    const reviewedProductIds = new Set(reviewedRows.map((row) => row.productId));
    const reviews: Review[] = [];

    for (const product of productsInDemoStores) {
      if (reviewedProductIds.has(product.id)) {
        continue;
      }

      const hash = stableHash(product.name);
      const reviewCount = hash % 4;

      for (let offset = 0; offset < reviewCount; offset += 1) {
        const customer = customers[(hash + offset) % customers.length];

        if (!customer) {
          continue;
        }

        reviews.push(
          reviewRepository.create({
            userId: customer.id,
            productId: product.id,
            rating: 2 + ((hash + offset) % 4),
            comment: REVIEW_COMMENTS[(hash + offset) % REVIEW_COMMENTS.length],
            status: "PUBLISHED",
            isRemoved: false,
          }),
        );
      }
    }

    if (reviews.length > 0) {
      await reviewRepository.save(reviews, { chunk: 200 });
    }

    let createdOrders = 0;

    if (!(await hasDemoOrders())) {
      const orders = await insertDemoOrders(customers, productsInDemoStores);
      createdOrders = orders.length;
    }

    // eslint-disable-next-line no-console
    console.log("Demo catalog ready.");
    // eslint-disable-next-line no-console
    console.log(`Users created: ${createdUsers}`);
    // eslint-disable-next-line no-console
    console.log(`Stores created: ${createdStores}`);
    // eslint-disable-next-line no-console
    console.log(`Products inserted: ${insertedProducts.length}`);
    // eslint-disable-next-line no-console
    console.log(`Products skipped (already present): ${catalog.length - insertedProducts.length}`);
    // eslint-disable-next-line no-console
    console.log(`Reviews inserted: ${reviews.length}`);
    // eslint-disable-next-line no-console
    console.log(`Orders inserted: ${createdOrders}`);
    // eslint-disable-next-line no-console
    console.log("Existing users, stores, products and orders were left untouched.");
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

async function main(): Promise<void> {
  if (process.env.DEMO_SEED_CONFIRM !== "yes") {
    // eslint-disable-next-line no-console
    console.error(
      [
        "This script adds demo data to the database configured for the backend.",
        "It never deletes anything, but it does create accounts, products and orders.",
        "",
        "Re-run with the confirmation flag to proceed:",
        "  DEMO_SEED_CONFIRM=yes npm run seed:catalog -w backend",
      ].join("\n"),
    );

    process.exitCode = 1;
    return;
  }

  try {
    await seedDemoCatalog();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(
      "Demo catalog seeding failed:",
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  }
}

void main();
