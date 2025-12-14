export type Product = {
  id: string;
  name: string;
  slug: string;

  price: number;
  salePrice?: number | null;

  inStock: boolean;

  short?: string;
  description?: string;

  category?: string;
  brand?: string;

  goals: string[];

  images: string[]; // لازم تبقى array عشان ProductCard/QuickView
};
