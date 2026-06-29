import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { fetchEbooks } from "@/lib/ebooks";
import { ProductCard } from "@/components/site/ProductCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/buscar")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Buscar eBooks — JKMP" },
      { name: "description", content: "Encontre eBooks por nome, autor ou categoria." },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q = "" } = Route.useSearch();
  const navigate = useNavigate();
  const { data = [], isLoading } = useQuery({
    queryKey: ["ebooks", "search", q],
    queryFn: () => fetchEbooks({ search: q }),
    enabled: q.length >= 1,
  });

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold md:text-4xl">Buscar</h1>
      <div className="relative mt-5 max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          autoFocus
          defaultValue={q}
          placeholder="Digite título, autor ou categoria…"
          className="pl-9"
          onChange={(e) => navigate({ to: "/buscar", search: { q: e.target.value }, replace: true })}
        />
      </div>

      <div className="mt-8">
        {!q ? (
          <p className="text-muted-foreground">Comece digitando para ver resultados.</p>
        ) : isLoading ? (
          <p className="text-muted-foreground">Buscando…</p>
        ) : data.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-muted/30 p-10 text-center text-sm text-muted-foreground">
            Nada encontrado para “{q}”.
          </p>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">{data.length} resultado(s) para “{q}”</p>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {data.map((e) => <ProductCard key={e.id} ebook={e} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
