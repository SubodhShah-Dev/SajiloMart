/**
 * Deterministic demo catalog shared by the local seed and the additive
 * production seeder.
 *
 * The catalog is generated from curated base products and per-category
 * variants so the storefront has a realistic amount of data (600 products,
 * 75 per category) without storing hundreds of hand-written records.
 *
 * This module must stay free of side effects: `seed.ts` wipes tables when it
 * runs, and importing a module that executed it would be destructive.
 */

export const CATEGORIES = [
  "electronics",
  "fashion",
  "home",
  "beauty",
  "sports",
  "books",
  "toys",
  "automotive",
] as const;

export type DemoCategory = (typeof CATEGORIES)[number];

export interface DemoProduct {
  name: string;
  description: string;
  category: DemoCategory;
  price: string;
  imageUrl: string;
  thumbnailUrl: string;
}

interface BaseProduct {
  name: string;
  description: string;
  price: number;
}

interface CategoryCatalog {
  variants: readonly string[];
  bases: readonly BaseProduct[];
}

/**
 * Price multipliers applied to each variant, in the same order as the
 * category's variant list. The priciest base product (299.99) tops out at
 * 434.99, which keeps every generated price inside the browse filter's
 * advertised $0–$500 range.
 */
const VARIANT_PRICE_MULTIPLIERS = [1, 1.1, 1.2, 1.3, 1.45] as const;

const CATALOG: Record<DemoCategory, CategoryCatalog> = {
  electronics: {
    variants: ["Midnight Black", "Arctic Silver", "Graphite", "Ocean Blue", "Limited Edition"],
    bases: [
      {
        name: "Wireless Bluetooth Headphones",
        description: "Noise-cancelling over-ear headphones with 30-hour battery life.",
        price: 89.99,
      },
      {
        name: "Smartphone 128GB",
        description: "Latest model smartphone with OLED display and 5G support.",
        price: 249.99,
      },
      {
        name: "Laptop 14 inch",
        description: "Lightweight laptop with 16GB RAM and 512GB SSD.",
        price: 299.99,
      },
      {
        name: "Smart Watch",
        description: "Fitness tracker with heart rate monitoring and GPS.",
        price: 129.99,
      },
      {
        name: "Wireless Earbuds",
        description: "True wireless earbuds with active noise cancellation.",
        price: 79.99,
      },
      {
        name: "4K Monitor",
        description: "27-inch 4K UHD monitor with HDR support.",
        price: 189.99,
      },
      {
        name: "Mechanical Keyboard",
        description: "RGB backlit mechanical keyboard with blue switches.",
        price: 99.99,
      },
      {
        name: "Gaming Mouse",
        description: "High-precision gaming mouse with programmable buttons.",
        price: 49.99,
      },
      {
        name: "Portable Power Bank",
        description: "20000mAh power bank with fast charging support.",
        price: 39.99,
      },
      {
        name: "USB-C Hub",
        description: "7-in-1 USB-C hub with HDMI and SD card reader.",
        price: 34.99,
      },
      {
        name: "Bluetooth Speaker",
        description: "Portable waterproof speaker with 20-hour playtime.",
        price: 59.99,
      },
      {
        name: "Tablet 10 inch",
        description: "10-inch tablet with 128GB storage and stylus support.",
        price: 199.99,
      },
      {
        name: "Mirrorless Camera",
        description: "24MP mirrorless camera with 4K video recording.",
        price: 289.99,
      },
      {
        name: "Smart Home Hub",
        description: "Voice-controlled hub connecting lights, plugs and sensors.",
        price: 69.99,
      },
      {
        name: "Wireless Charger",
        description: "15W fast wireless charging pad with anti-slip base.",
        price: 29.99,
      },
    ],
  },
  fashion: {
    variants: ["Black", "Ivory", "Navy", "Olive", "Burgundy"],
    bases: [
      {
        name: "Cotton T-Shirt",
        description: "Premium organic cotton t-shirt with a relaxed fit.",
        price: 24.99,
      },
      {
        name: "Denim Jeans",
        description: "Classic fit denim jeans with stretch comfort.",
        price: 49.99,
      },
      {
        name: "Leather Jacket",
        description: "Genuine leather jacket with vintage styling.",
        price: 149.99,
      },
      {
        name: "Running Shoes",
        description: "Lightweight running shoes with cushioned sole.",
        price: 79.99,
      },
      {
        name: "Summer Dress",
        description: "Flowy summer dress perfect for warm weather.",
        price: 44.99,
      },
      {
        name: "Wool Sweater",
        description: "Warm merino wool sweater for winter.",
        price: 59.99,
      },
      {
        name: "Silk Scarf",
        description: "Luxurious silk scarf with an elegant print.",
        price: 29.99,
      },
      {
        name: "Canvas Backpack",
        description: "Durable canvas backpack for daily use.",
        price: 39.99,
      },
      {
        name: "Sunglasses",
        description: "UV-protection sunglasses with polarized lenses.",
        price: 24.99,
      },
      {
        name: "Leather Belt",
        description: "Genuine leather belt with automatic buckle.",
        price: 19.99,
      },
      {
        name: "Hooded Sweatshirt",
        description: "Fleece-lined hooded sweatshirt with kangaroo pocket.",
        price: 44.99,
      },
      {
        name: "Chino Pants",
        description: "Slim-fit chino pants in breathable cotton twill.",
        price: 39.99,
      },
      {
        name: "Linen Shirt",
        description: "Breathable linen shirt with a button-down collar.",
        price: 34.99,
      },
      {
        name: "Ankle Boots",
        description: "Genuine leather ankle boots with a block heel.",
        price: 89.99,
      },
      {
        name: "Baseball Cap",
        description: "Adjustable cotton baseball cap with embroidered logo.",
        price: 14.99,
      },
    ],
  },
  home: {
    variants: ["White", "Charcoal", "Sage", "Sand", "Navy"],
    bases: [
      {
        name: "Coffee Maker",
        description: "Programmable drip coffee maker with thermal carafe.",
        price: 79.99,
      },
      {
        name: "Bedding Set",
        description: "100% cotton bedding set with four pieces.",
        price: 59.99,
      },
      {
        name: "Table Lamp",
        description: "Modern LED table lamp with adjustable brightness.",
        price: 34.99,
      },
      {
        name: "Cookware Set",
        description: "Non-stick cookware set with ten pieces.",
        price: 129.99,
      },
      {
        name: "Wall Clock",
        description: "Minimalist wall clock with silent movement.",
        price: 29.99,
      },
      {
        name: "Throw Pillows",
        description: "Set of two decorative pillows with removable covers.",
        price: 24.99,
      },
      {
        name: "Air Purifier",
        description: "HEPA air purifier for rooms up to 300 sq ft.",
        price: 149.99,
      },
      {
        name: "Storage Baskets",
        description: "Set of three woven storage baskets for organization.",
        price: 29.99,
      },
      {
        name: "Kitchen Knife Set",
        description: "Professional knife set with a wooden block.",
        price: 89.99,
      },
      {
        name: "Area Rug",
        description: "Soft area rug for the living room in multiple sizes.",
        price: 119.99,
      },
      {
        name: "Blender",
        description: "800W countertop blender with a 1.5L glass jar.",
        price: 54.99,
      },
      {
        name: "Vacuum Cleaner",
        description: "Bagless upright vacuum with HEPA filtration.",
        price: 159.99,
      },
      {
        name: "Bath Towel Set",
        description: "Set of four absorbent cotton bath towels.",
        price: 34.99,
      },
      {
        name: "Desk Organizer",
        description: "Multi-compartment organizer for a tidy workspace.",
        price: 19.99,
      },
      {
        name: "Curtain Set",
        description: "Blackout curtain pair with grommet top finish.",
        price: 44.99,
      },
    ],
  },
  beauty: {
    variants: ["Standard", "Deluxe", "Travel Size", "Value Pack", "Gift Set"],
    bases: [
      {
        name: "Moisturizer",
        description: "Hydrating face moisturizer with SPF 30.",
        price: 24.99,
      },
      {
        name: "Lipstick Set",
        description: "Set of five matte lipsticks in various shades.",
        price: 34.99,
      },
      {
        name: "Face Serum",
        description: "Vitamin C face serum for brightening and anti-aging.",
        price: 44.99,
      },
      {
        name: "Mascara",
        description: "Waterproof mascara for voluminous lashes.",
        price: 19.99,
      },
      {
        name: "Perfume",
        description: "Eau de parfum with floral and woody notes.",
        price: 79.99,
      },
      {
        name: "Nail Polish Set",
        description: "Set of six nail polish colors with a top coat.",
        price: 29.99,
      },
      {
        name: "Makeup Brushes",
        description: "Professional makeup brush set with a travel case.",
        price: 39.99,
      },
      {
        name: "Body Lotion",
        description: "Moisturizing body lotion enriched with shea butter.",
        price: 14.99,
      },
      {
        name: "Cleansing Foam",
        description: "Gentle facial cleansing foam for daily use.",
        price: 16.99,
      },
      {
        name: "Hair Dryer",
        description: "Professional hair dryer with ionic technology.",
        price: 59.99,
      },
      {
        name: "Sunscreen SPF 50",
        description: "Broad-spectrum sunscreen with a lightweight finish.",
        price: 22.99,
      },
      {
        name: "Sheet Mask Set",
        description: "Hydrating sheet mask set for weekly self-care.",
        price: 12.99,
      },
      {
        name: "Hair Serum",
        description: "Frizz-control hair serum with argan oil.",
        price: 27.99,
      },
      {
        name: "Fragrance Mist",
        description: "Refreshing body mist with a delicate floral scent.",
        price: 18.99,
      },
      {
        name: "Beard Grooming Kit",
        description: "Complete beard care kit with oil, balm and brush.",
        price: 32.99,
      },
    ],
  },
  sports: {
    variants: ["Standard", "Pro", "Elite", "Compact", "One Size"],
    bases: [
      {
        name: "Yoga Mat",
        description: "Non-slip yoga mat with a carrying strap.",
        price: 29.99,
      },
      {
        name: "Dumbbell Set",
        description: "Adjustable dumbbell set from 5 to 25 lbs each.",
        price: 149.99,
      },
      {
        name: "Basketball",
        description: "Official size basketball with deep channel design.",
        price: 24.99,
      },
      {
        name: "Resistance Bands",
        description: "Set of five resistance bands with a door anchor.",
        price: 19.99,
      },
      {
        name: "Tennis Racket",
        description: "Lightweight tennis racket for beginners.",
        price: 59.99,
      },
      {
        name: "Jump Rope",
        description: "Adjustable speed jump rope with ball bearings.",
        price: 14.99,
      },
      {
        name: "Water Bottle",
        description: "Insulated stainless steel water bottle, 32 oz.",
        price: 24.99,
      },
      {
        name: "Foam Roller",
        description: "High-density foam roller for muscle recovery.",
        price: 24.99,
      },
      {
        name: "Exercise Bike",
        description: "Stationary exercise bike with a digital display.",
        price: 229.99,
      },
      {
        name: "Running Watch",
        description: "GPS running watch with a heart rate monitor.",
        price: 129.99,
      },
      {
        name: "Kettlebell",
        description: "Cast-iron kettlebell with a textured grip.",
        price: 49.99,
      },
      {
        name: "Yoga Block Set",
        description: "Pair of lightweight EVA yoga blocks.",
        price: 17.99,
      },
      {
        name: "Cycling Helmet",
        description: "Ventilated cycling helmet with adjustable straps.",
        price: 54.99,
      },
      {
        name: "Camping Tent",
        description: "Two-person waterproof camping tent with carry bag.",
        price: 119.99,
      },
      {
        name: "Fitness Tracker Band",
        description: "Slim fitness band with step, sleep and heart tracking.",
        price: 44.99,
      },
    ],
  },
  books: {
    variants: ["Paperback", "Hardcover", "Illustrated Edition", "Anniversary Edition", "Box Set"],
    bases: [
      {
        name: "Programming Guide",
        description: "Complete guide to modern web development.",
        price: 39.99,
      },
      {
        name: "Cookbook",
        description: "Easy recipes for everyday cooking.",
        price: 24.99,
      },
      {
        name: "Novel",
        description: "Bestselling fiction novel set in the Himalayas.",
        price: 19.99,
      },
      {
        name: "History Book",
        description: "Illustrated world history book.",
        price: 29.99,
      },
      {
        name: "Self Help",
        description: "Guide to personal growth and productivity.",
        price: 17.99,
      },
      {
        name: "Children's Book",
        description: "Illustrated children's story book.",
        price: 14.99,
      },
      {
        name: "Science Textbook",
        description: "University-level physics textbook with exercises.",
        price: 54.99,
      },
      {
        name: "Poetry Collection",
        description: "Selected poems from renowned authors.",
        price: 16.99,
      },
      {
        name: "Travel Guide",
        description: "Comprehensive travel guide to South Asia.",
        price: 22.99,
      },
      {
        name: "Business Book",
        description: "Leadership and management strategies.",
        price: 27.99,
      },
      {
        name: "Mystery Thriller",
        description: "Gripping mystery thriller with unexpected twists.",
        price: 18.99,
      },
      {
        name: "Fantasy Epic",
        description: "Epic fantasy adventure across three kingdoms.",
        price: 21.99,
      },
      {
        name: "Biography",
        description: "Inspiring biography of a pioneering entrepreneur.",
        price: 23.99,
      },
      {
        name: "Art & Design Book",
        description: "Visual survey of contemporary art and design.",
        price: 34.99,
      },
      {
        name: "Language Learning Guide",
        description: "Practical language guide with exercises and audio.",
        price: 26.99,
      },
    ],
  },
  toys: {
    variants: ["Starter", "Standard", "Deluxe", "Family Bundle", "Collector's Edition"],
    bases: [
      {
        name: "Building Blocks",
        description: "Set of 100 colorful building blocks for kids.",
        price: 29.99,
      },
      {
        name: "Remote Control Car",
        description: "Fast RC car with a rechargeable battery.",
        price: 49.99,
      },
      {
        name: "Board Game",
        description: "Family strategy board game for two to four players.",
        price: 34.99,
      },
      {
        name: "Dollhouse",
        description: "Wooden dollhouse with a furniture set.",
        price: 79.99,
      },
      {
        name: "Puzzle Set",
        description: "500-piece jigsaw puzzle with a landscape image.",
        price: 19.99,
      },
      {
        name: "Stuffed Animal",
        description: "Soft plush stuffed animal in multiple designs.",
        price: 24.99,
      },
      {
        name: "Art Set",
        description: "Complete drawing and painting set for kids.",
        price: 39.99,
      },
      {
        name: "Train Set",
        description: "Wooden train set with tracks and accessories.",
        price: 54.99,
      },
      {
        name: "Kids Scooter",
        description: "Three-wheel scooter for children ages three and up.",
        price: 44.99,
      },
      {
        name: "Science Kit",
        description: "STEM science experiment kit for curious minds.",
        price: 34.99,
      },
      {
        name: "Action Figure",
        description: "Poseable action figure with interchangeable accessories.",
        price: 17.99,
      },
      {
        name: "Play Kitchen",
        description: "Wooden play kitchen with pretend cookware.",
        price: 69.99,
      },
      {
        name: "Magnetic Tiles",
        description: "Colorful magnetic building tiles for open-ended play.",
        price: 39.99,
      },
      {
        name: "Kite",
        description: "Lightweight kite with a long tail and string spool.",
        price: 14.99,
      },
      {
        name: "Marble Run",
        description: "Buildable marble run with ramps and obstacles.",
        price: 27.99,
      },
    ],
  },
  automotive: {
    variants: ["Standard", "Premium", "Deluxe", "Compact", "Pro"],
    bases: [
      {
        name: "Car Phone Mount",
        description: "Adjustable car phone mount with a suction cup.",
        price: 19.99,
      },
      {
        name: "Car Vacuum",
        description: "Portable car vacuum cleaner with a 12V adapter.",
        price: 39.99,
      },
      {
        name: "Tire Pressure Gauge",
        description: "Digital tire pressure gauge with an LCD display.",
        price: 14.99,
      },
      {
        name: "Car Seat Cushion",
        description: "Memory foam car seat cushion for back support.",
        price: 29.99,
      },
      {
        name: "Jumper Cables",
        description: "Heavy-duty jumper cables, 20 ft length.",
        price: 34.99,
      },
      {
        name: "Dash Cam",
        description: "1080p dash cam with loop recording and night vision.",
        price: 89.99,
      },
      {
        name: "Car Air Freshener",
        description: "Long-lasting car air freshener, set of two.",
        price: 9.99,
      },
      {
        name: "Windshield Sun Shade",
        description: "Foldable sun shade that keeps the cabin cool.",
        price: 17.99,
      },
      {
        name: "Car Organizer",
        description: "Back-seat organizer with pockets and cup holders.",
        price: 24.99,
      },
      {
        name: "Steering Wheel Cover",
        description: "Non-slip steering wheel cover with a soft grip.",
        price: 22.99,
      },
      {
        name: "Car Cover",
        description: "All-weather car cover with a soft inner lining.",
        price: 59.99,
      },
      {
        name: "Trash Can",
        description: "Compact leak-proof car trash can with a lid.",
        price: 12.99,
      },
      {
        name: "Car Phone Charger",
        description: "Dual-port USB car charger with fast charging.",
        price: 16.99,
      },
      {
        name: "Roof Cargo Bag",
        description: "Waterproof rooftop cargo bag with straps.",
        price: 79.99,
      },
      {
        name: "Emergency Roadside Kit",
        description: "Roadside kit with tools, cables and warning triangle.",
        price: 49.99,
      },
    ],
  },
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatPrice(amount: number): string {
  return (Math.round(amount * 100) / 100).toFixed(2);
}

function buildVariantDescription(category: DemoCategory, variant: string): string {
  return category === "books"
    ? `This is the ${variant.toLowerCase()} edition.`
    : `Available in ${variant}.`;
}

/**
 * Builds the full demo catalog in a stable order so repeated runs generate
 * identical names, prices and images. Product names are unique across the
 * catalog, which lets the seeder treat them as the idempotency key.
 */
export function buildDemoCatalog(): DemoProduct[] {
  const products: DemoProduct[] = [];

  for (const category of CATEGORIES) {
    const { bases, variants } = CATALOG[category];

    bases.forEach((base) => {
      variants.forEach((variant, variantIndex) => {
        const name = `${base.name} — ${variant}`;
        const seed = slugify(name);
        const multiplier = VARIANT_PRICE_MULTIPLIERS[variantIndex] ?? 1;

        products.push({
          name,
          description: `${base.description} ${buildVariantDescription(category, variant)}`,
          category,
          price: formatPrice(base.price * multiplier),
          imageUrl: `https://picsum.photos/seed/${seed}/600/600`,
          thumbnailUrl: `https://picsum.photos/seed/${seed}/300/300`,
        });
      });
    });
  }

  return products;
}
