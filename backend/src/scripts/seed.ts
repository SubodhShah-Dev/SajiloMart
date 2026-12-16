import { AppDataSource } from "../config/data-source.js";
import { User } from "../entities/User.js";
import { Store } from "../entities/Store.js";
import { Product } from "../entities/Product.js";
import { Inventory } from "../entities/Inventory.js";
import { Order } from "../entities/Order.js";
import { OrderItem } from "../entities/OrderItem.js";
import { Payment } from "../entities/Payment.js";
import { bcryptHash } from "../utils/hash.util.js";
import { buildDemoCatalog, CATEGORIES } from "./demo-catalog.js";
import { insertDemoOrders } from "./demo-orders.js";

const productsData = buildDemoCatalog();

const usersData: Array<{
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  passwordHash: string;
  role: "CUSTOMER" | "VENDOR";
}> = [
  { firstName: "Alice", lastName: "Johnson", userName: "alicej", email: "alice@example.com", passwordHash: "$2b$12$hashplaceholder1", role: "VENDOR" },
  { firstName: "Bob", lastName: "Smith", userName: "bobsmith", email: "bob@example.com", passwordHash: "$2b$12$hashplaceholder2", role: "VENDOR" },
  { firstName: "Carol", lastName: "Williams", userName: "carolw", email: "carol@example.com", passwordHash: "$2b$12$hashplaceholder3", role: "VENDOR" },
  { firstName: "David", lastName: "Brown", userName: "davidb", email: "david@example.com", passwordHash: "$2b$12$hashplaceholder4", role: "CUSTOMER" },
  { firstName: "Eve", lastName: "Davis", userName: "eved", email: "eve@example.com", passwordHash: "$2b$12$hashplaceholder5", role: "CUSTOMER" },
  { firstName: "Frank", lastName: "Miller", userName: "frankm", email: "frank@example.com", passwordHash: "$2b$12$hashplaceholder6", role: "CUSTOMER" },
  { firstName: "Grace", lastName: "Wilson", userName: "gracew", email: "grace@example.com", passwordHash: "$2b$12$hashplaceholder7", role: "CUSTOMER" },
  { firstName: "Hank", lastName: "Moore", userName: "hankm", email: "hank@example.com", passwordHash: "$2b$12$hashplaceholder8", role: "CUSTOMER" },
  { firstName: "Ivy", lastName: "Taylor", userName: "ivyt", email: "ivy@example.com", passwordHash: "$2b$12$hashplaceholder9", role: "CUSTOMER" },
  { firstName: "Jack", lastName: "Anderson", userName: "jacka", email: "jack@example.com", passwordHash: "$2b$12$hashplaceholder10", role: "CUSTOMER" },
];

const storesData: Array<{
  ownerId: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  status: "PENDING" | "APPROVED" | "SUSPENDED";
  category: string | undefined;
  phone: string | undefined;
  returnPolicy: string | undefined;
  shippingPolicy: string | undefined;
  verificationStatus: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
  listingLimit: number | null;
}> = [];

async function main() {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  try {
    const userRepository = AppDataSource.getRepository(User);
    const storeRepository = AppDataSource.getRepository(Store);
    const productRepository = AppDataSource.getRepository(Product);
    const inventoryRepository = AppDataSource.getRepository(Inventory);
    const orderRepository = AppDataSource.getRepository(Order);
    const orderItemRepository = AppDataSource.getRepository(OrderItem);
    const paymentRepository = AppDataSource.getRepository(Payment);

    await AppDataSource.query("SET FOREIGN_KEY_CHECKS = 0");
    await paymentRepository.clear();
    await orderItemRepository.clear();
    await orderRepository.clear();
    await inventoryRepository.clear();
    await productRepository.clear();
    await storeRepository.clear();
    await userRepository.clear();
    await AppDataSource.query("SET FOREIGN_KEY_CHECKS = 1");

    const demoPasswordHash = await bcryptHash("Password123!");
    const users = userRepository.create(
      usersData.map((user) => ({ ...user, passwordHash: demoPasswordHash })),
    );
    const savedUsers = await userRepository.save(users);

    const vendors = savedUsers.filter((u) => u.role === "VENDOR");

    storesData.push(
      {
        ownerId: vendors[0].id,
        name: "Tech Haven",
        slug: "tech-haven",
        description: "Electronics and gadgets store.",
        logoUrl: null,
        status: "APPROVED",
        category: "electronics",
        phone: undefined,
        returnPolicy: undefined,
        shippingPolicy: undefined,
        verificationStatus: "VERIFIED",
        listingLimit: null,
      },
      {
        ownerId: vendors[1].id,
        name: "Style Boutique",
        slug: "style-boutique",
        description: "Fashion and apparel store.",
        logoUrl: null,
        status: "APPROVED",
        category: "fashion",
        phone: undefined,
        returnPolicy: undefined,
        shippingPolicy: undefined,
        verificationStatus: "VERIFIED",
        listingLimit: null,
      },
      {
        ownerId: vendors[2].id,
        name: "Home Essentials",
        slug: "home-essentials",
        description: "Home and living products.",
        logoUrl: null,
        status: "APPROVED",
        category: "home",
        phone: undefined,
        returnPolicy: undefined,
        shippingPolicy: undefined,
        verificationStatus: "VERIFIED",
        listingLimit: null,
      },
    );

    const stores = storeRepository.create(storesData);
    const savedStores = await storeRepository.save(stores);

    const allProducts: Product[] = [];
    const allInventories: Inventory[] = [];

    let storeIndex = 0;

    for (const category of CATEGORIES) {
      const categoryProducts = productsData.filter((p) => p.category === category);

      for (const productData of categoryProducts) {
        const store = savedStores[storeIndex % savedStores.length];
        const product = productRepository.create({
          ...productData,
          storeId: store.id,
        });
        allProducts.push(product);

        const inventory = inventoryRepository.create({
          productId: "", // will be set after product save
          totalStock: Math.floor(Math.random() * 100) + 1,
          reservedStock: 0,
        });
        allInventories.push(inventory);

        storeIndex++;
      }
    }

    const savedProducts = await productRepository.save(allProducts);

    savedProducts.forEach((product, index) => {
      allInventories[index].productId = product.id;
    });

    await inventoryRepository.save(allInventories);

    // Demo order history so the admin dashboard's sales cards and nationwide
    // chart have real data after seeding.
    const savedOrders = await insertDemoOrders(savedUsers, savedProducts);

    // eslint-disable-next-line no-console
    console.log("Seed completed successfully.");
    // eslint-disable-next-line no-console
    console.log(`Users: ${savedUsers.length} (demo password: Password123!)`);
    // eslint-disable-next-line no-console
    console.log(`Stores: ${savedStores.length}`);
    // eslint-disable-next-line no-console
    console.log(`Products: ${savedProducts.length}`);
    // eslint-disable-next-line no-console
    console.log(`Inventories: ${allInventories.length}`);
    // eslint-disable-next-line no-console
    console.log(`Orders: ${savedOrders.length}`);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Seed failed:", error);
    process.exit(1);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

void main();
