import { supabase } from "@/integrations/supabase/client";

export type Category = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  sort_order: number;
};

export type Ebook = {
  id: string;
  slug: string;
  title: string;
  description: string;
  short_description: string | null;
  author: string;
  category_id: string | null;
  cover_url: string | null;
  pdf_url: string | null;
  price: number;
  promo_price: number | null;
  pages: number | null;
  language: string | null;
  format: string | null;
  tags: string[];
  benefits: string[];
  contents: string[];
  is_published: boolean;
  is_featured: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  sales_count: number;
  rating: number;
  rating_count: number;
  kiwify_url: string | null;
  cakto_url: string | null;
  created_at: string;
  updated_at: string;
  category?: Category | null;
};

export const effectivePrice = (e: Pick<Ebook, "price" | "promo_price">) =>
  e.promo_price && e.promo_price > 0 ? Number(e.promo_price) : Number(e.price);

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export async function fetchEbooks(opts: {
  categorySlug?: string;
  featured?: boolean;
  bestseller?: boolean;
  isNew?: boolean;
  search?: string;
  limit?: number;
} = {}): Promise<Ebook[]> {
  let q = supabase
    .from("ebooks")
    .select("*, category:categories(*)")
    .eq("is_published", true);
  if (opts.featured) q = q.eq("is_featured", true);
  if (opts.bestseller) q = q.eq("is_bestseller", true);
  if (opts.isNew) q = q.eq("is_new", true);
  if (opts.search) {
    const s = opts.search.replace(/[%,]/g, " ").trim();
    if (s) q = q.or(`title.ilike.%${s}%,author.ilike.%${s}%,description.ilike.%${s}%`);
  }
  q = q.order("created_at", { ascending: false });
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  if (error) throw error;
  let rows = (data ?? []) as Ebook[];
  if (opts.categorySlug) {
    rows = rows.filter((r) => r.category?.slug === opts.categorySlug);
  }
  return rows;
}

export async function fetchEbookBySlug(slug: string): Promise<Ebook | null> {
  const { data, error } = await supabase
    .from("ebooks")
    .select("*, category:categories(*)")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as Ebook | null) ?? null;
}
