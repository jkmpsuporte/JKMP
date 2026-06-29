import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useFavorites } from "@/lib/favorites-store";
import { ProductCard } from "@/components/site/ProductCard";
import type { Ebook } from "@/lib/ebooks";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/favoritos")({
  head: () => ({ meta: [{ title: "Favoritos — JKMP" }, { name: "description", content: "Seus eBooks favoritos salvos na JKMP." }] }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const ids = useFavorites((s) => s.ids);
  const { data = [], isLoading } = useQuery({
    queryKey: ["ebooks", "by-ids", ids.slice().sort().join(",")],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ebooks")
        .select("*, category:categories(*)")
        .in("id", ids);
      if (error) throw error;
      return (data ?? []) as Ebook[];
    },
  });

  return (
    <div className="container mx-auto px-4 py-10">
      <header className="mb-8 flex items-center gap-3">
        <Heart className="h-7 w-7 text-destructive" />
        <h1 className="text-3xl font-bold md:text-4xl">Seus favoritos</h1>
      </header>

      {ids.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-muted/30 p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-3 text-lg font-semibold">Você ainda não tem favoritos</h2>
          <p className="mt-1 text-sm text-muted-foreground">Toque no coração de qualquer eBook para salvar aqui.</p>
          <Button asChild className="mt-5"><Link to="/ebooks">Explorar eBooks</Link></Button>
        </div>
      ) : isLoading ? (
        <p className="text-muted-foreground">Carregando…</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {data.map((e) => <ProductCard key={e.id} ebook={e} />)}
        </div>
      )}
    </div>
  );
}
