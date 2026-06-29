import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { EbookForm } from "@/components/admin/EbookForm";
import type { Ebook } from "@/lib/ebooks";

export const Route = createFileRoute("/_authenticated/admin/ebooks/$id")({
  component: EditPage,
});

function EditPage() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "ebook", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("ebooks").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data as Ebook | null;
    },
  });

  if (isLoading) return <p className="text-muted-foreground">Carregando…</p>;
  if (!data) return <p>eBook não encontrado.</p>;
  return (
    <div>
      <h1 className="text-2xl font-bold">Editar eBook</h1>
      <p className="text-sm text-muted-foreground">{data.title}</p>
      <div className="mt-6"><EbookForm initial={data} /></div>
    </div>
  );
}
