import { createClient } from "@supabase/supabase-js";
import { unstable_noStore as noStore } from "next/cache";

export type DbProduct = {
  id: string;
  name: string | null;
  slug: string | null;
  price: number | null;
  sale_price: number | null;
  in_stock: boolean | null;
  image_url: string | null;
  short: string | null;
  category: string | null;
  brand: string | null;
  goals: string[] | null;
  created_at: string | null;
};

function supabaseServer() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export async function getShopProducts() {
  noStore(); // عشان كل Refresh يجيب أحدث منتجات

  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id,name,slug,price,sale_price,in_stock,image_url,short,category,brand,goals,created_at"
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as DbProduct[];
}
