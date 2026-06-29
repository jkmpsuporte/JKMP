import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { fetchCategories, fetchEbooks, effectivePrice, type Ebook } from "@/lib/ebooks";
import { ProductCard } from "@/components/site/ProductCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { z } from "zod";

const searchSchema = z.object({
  cat: z.string().optional(),
  promo: z.string().optional(),
  sort: z.string().optional(),
});

export const Route = createFileRoute("/ebooks")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Todos os eBooks — JKMP" },
      { name: "description", content: "Explore o catálogo completo de eBooks digitais da JKMP." },
      { property: "og:title", content: "Catálogo de eBooks — JKMP" },
      { property: "og:description", content: "Catálogo completo de eBooks digitais." },
    ],
  }),
  component: EbooksPage,
});

type SortKey = "recent" | "best" | "discount" | "price_asc" | "price_desc" | "rating";

function EbooksPage() {
  const search = Route.useSearch();
  const [cat, setCat] = useState<string>(search.cat ?? "all");
  const [sort, setSort] = useState<SortKey>((search.sort as SortKey) ?? "recent");
  const [onlyPromo, setOnlyPromo] = useState<boolean>(search.promo === "1");

  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const { data: ebooks = [], isLoading } = useQuery({
    queryKey: ["ebooks", "all"],
    queryFn: () => fetchEbooks({}),
  });

  const filtered = useMemo(() => {
    let list = ebooks.slice();
    if (cat !== "all") list = list.filter((e) => e.category?.slug === cat);
    if (onlyPromo) list = list.filter((e) => e.promo_price && e.promo_price > 0 && e.promo_price < e.price);
    list.sort(sorter(sort));
    return list;
  }, [ebooks, cat, onlyPromo, sort]);

  return (
    <div className="container mx-auto px-4 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold md:text-4xl">Todos os eBooks</h1>
        <p className="mt-1 text-muted-foreground">Explore o catálogo completo da JKMP.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-6">
          <FilterBlock label="Categoria">
            <Select value={cat} onValueChange={setCat}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterBlock>

          <FilterBlock label="Ordenar por">
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Mais recentes</SelectItem>
                <SelectItem value="best">Mais vendidos</SelectItem>
                <SelectItem value="discount">Maior desconto</SelectItem>
                <SelectItem value="price_desc">Maior preço</SelectItem>
                <SelectItem value="price_asc">Menor preço</SelectItem>
                <SelectItem value="rating">Melhor avaliados</SelectItem>
              </SelectContent>
            </Select>
          </FilterBlock>

          <FilterBlock label="Promoções">
            <div className="flex items-center gap-2">
              <Checkbox id="promo" checked={onlyPromo} onCheckedChange={(v) => setOnlyPromo(!!v)} />
              <Label htmlFor="promo" className="cursor-pointer text-sm">Apenas em oferta</Label>
            </div>
          </FilterBlock>
        </aside>

        <section>
          {isLoading ? (
            <SkeletonGrid />
          ) : filtered.length === 0 ? (
            <p className="rounded-xl border border-dashed bg-muted/30 p-10 text-center text-sm text-muted-foreground">
              Nenhum eBook encontrado com os filtros selecionados.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {filtered.map((e) => <ProductCard key={e.id} ebook={e} />)}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function FilterBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <h3 className="mb-3 text-sm font-semibold">{label}</h3>
      {children}
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-xl border bg-card">
          <div className="aspect-[3/4] rounded-t-xl bg-muted" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-1/3 rounded bg-muted" />
            <div className="h-4 w-3/4 rounded bg-muted" />
            <div className="h-4 w-1/2 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

function sorter(s: SortKey) {
  return (a: Ebook, b: Ebook) => {
    switch (s) {
      case "best": return b.sales_count - a.sales_count;
      case "discount": return discountPct(b) - discountPct(a);
      case "price_asc": return effectivePrice(a) - effectivePrice(b);
      case "price_desc": return effectivePrice(b) - effectivePrice(a);
      case "rating": return b.rating - a.rating;
      default: return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  };
}
const discountPct = (e: Ebook) =>
  e.promo_price && e.promo_price > 0 && e.promo_price < e.price
    ? ((e.price - e.promo_price) / e.price) * 100
    : 0;
