export type Category = { id: string; name: string; slug: string };
export type Brand = { id: string; name: string; slug: string };
export type Goal = { id: string; name: string; slug: string };

export type ProductVariant = {
  id: string;
  label: string;          // مثال: "90 Capsules", "200 Capsules"
  price?: number;         // سعر هذا الحجم
  salePrice?: number;     // سعر بعد الخصم لهذا الحجم
  inStock?: boolean;      // توفر هذا الحجم
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  inStock: boolean;
  category: string; // slug
  brand: string; // slug
  goals: string[]; // slugs
  images: string[];
  short: string;
  description: string;

  // ✅ NEW: variants (sizes)
  variants?: ProductVariant[];
};

export const categories: Category[] = [
  { id: "c1", name: "Protein", slug: "protein" },
  { id: "c2", name: "Creatine", slug: "creatine" },
  { id: "c3", name: "Vitamins", slug: "vitamins" },
  { id: "c4", name: "Pre-Workout", slug: "pre-workout" },
];

export const brands: Brand[] = [
  { id: "b1", name: "Optimum Nutrition", slug: "optimum-nutrition" },
  { id: "b2", name: "MyProtein", slug: "myprotein" },
  { id: "b3", name: "MuscleTech", slug: "muscletech" },
];

export const goals: Goal[] = [
  { id: "g1", name: "Muscle Gain", slug: "muscle-gain" },
  { id: "g2", name: "Fat Loss", slug: "fat-loss" },
  { id: "g3", name: "Performance", slug: "performance" },
];

export const products: Product[] = [
  {
    id: "p1",
    name: "Gold Standard Whey",
    slug: "gold-standard-whey",
    price: 4200,
    salePrice: 3890,
    inStock: true,
    category: "protein",
    brand: "optimum-nutrition",
    goals: ["muscle-gain"],
    images: [
      "https://images.unsplash.com/photo-1598514982205-fc4f4f7c51cc?auto=format&fit=crop&w=1200&q=60",
      "https://images.unsplash.com/photo-1599058917765-23a3b2fbd0d7?auto=format&fit=crop&w=1200&q=60",
    ],
    short: "Whey protein for lean muscle.",
    description:
      "High-quality whey protein to support muscle growth and recovery. Mixes easily and tastes great.",

    // ✅ مثال Variants (اختياري)
    variants: [
      { id: "p1-v1", label: "1 lb", price: 4200, salePrice: 3890, inStock: true },
      { id: "p1-v2", label: "2 lb", price: 6900, salePrice: 6450, inStock: true },
    ],
  },
  {
    id: "p2",
    name: "Creatine Monohydrate",
    slug: "creatine-monohydrate",
    price: 1500,
    inStock: true,
    category: "creatine",
    brand: "muscletech",
    goals: ["performance", "muscle-gain"],
    images: [
      "https://images.unsplash.com/photo-1612538498456-00f0b1a7f4b8?auto=format&fit=crop&w=1200&q=60",
    ],
    short: "Strength & power support.",
    description:
      "Creatine monohydrate helps improve performance in high-intensity training and supports strength gains.",

    // ✅ أحجام 90 / 200
    variants: [
      { id: "p2-v1", label: "90 Capsules", price: 1500, inStock: true },
      { id: "p2-v2", label: "200 Capsules", price: 2650, inStock: true },
    ],
  },
  {
    id: "p3",
    name: "Daily Multivitamin",
    slug: "daily-multivitamin",
    price: 900,
    inStock: false,
    category: "vitamins",
    brand: "myprotein",
    goals: ["fat-loss", "performance"],
    images: [
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1200&q=60",
    ],
    short: "Essential vitamins & minerals.",
    description:
      "A balanced multivitamin to support daily health, energy, and immunity.",

    variants: [
      { id: "p3-v1", label: "30 Tablets", price: 900, inStock: false },
      { id: "p3-v2", label: "60 Tablets", price: 1450, inStock: false },
    ],
  },
];
