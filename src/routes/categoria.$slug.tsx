import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchCategories, fetchEbooks } from "@/lib/ebooks";
import { ProductCard } from "@/components/site/ProductCard";

export const Route = createFileRoute("/categoria/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `Categoria: ${params.slug} — JKMP` },
      { name: "description", content: `eBooks da categoria ${params.slug} na JKMP.` },
    ],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["ebooks", "cat", slug],
    queryFn: () => fetchEbooks({ categorySlug: slug }),
  });
  const cat = cats.find((c) => c.slug === slug);

  return (
    <div className="container mx-auto px-4 py-10">
      <header className="mb-8">
        <p className="text-sm font-medium uppercase tracking-wide text-primary">Categoria</p>
        <h1 className="mt-1 text-3xl font-bold md:text-4xl">{cat?.name ?? slug}</h1>
      </header>
      {isLoading ? (
        <p className="text-muted-foreground">Carregando…</p>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-muted/30 p-10 text-center text-sm text-muted-foreground">
          Nenhum eBook nesta categoria ainda.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((e) => <ProductCard key={e.id} ebook={e} />)}
        </div>
      )}
    </div>
  );
}
