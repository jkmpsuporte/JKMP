import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Ebook } from "@/lib/ebooks";
import { Button } from "@/components/ui/button";
import { brl } from "@/lib/format";
import { Edit, Plus, Trash2, BookOpen } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/admin/ebooks")({
  component: AdminEbooks,
});

function AdminEbooks() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({
    queryKey: ["admin", "ebooks"],
    queryFn: async () => {
      const { data, error } = await supabase.from("ebooks").select("*, category:categories(*)").order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Ebook[];
    },
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("ebooks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("eBook excluído"); qc.invalidateQueries({ queryKey: ["admin", "ebooks"] }); qc.invalidateQueries({ queryKey: ["ebooks"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">eBooks</h1>
          <p className="text-sm text-muted-foreground">Gerencie o catálogo da loja.</p>
        </div>
        <Button asChild><Link to="/admin/ebooks/novo"><Plus className="mr-1.5 h-4 w-4" /> Novo eBook</Link></Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Carregando…</p>
      ) : data.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-muted/30 p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-3 font-semibold">Nenhum eBook cadastrado</h2>
          <p className="text-sm text-muted-foreground">Comece criando o primeiro eBook da loja.</p>
          <Button asChild className="mt-4"><Link to="/admin/ebooks/novo"><Plus className="mr-1.5 h-4 w-4" /> Criar primeiro eBook</Link></Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">eBook</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Preço</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-9 shrink-0 overflow-hidden rounded bg-muted">
                        {e.cover_url ? <img src={e.cover_url} alt="" className="h-full w-full object-cover" /> : null}
                      </div>
                      <div>
                        <div className="font-semibold">{e.title}</div>
                        <div className="text-xs text-muted-foreground">{e.author}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{e.category?.name ?? "—"}</td>
                  <td className="px-4 py-3">
                    {e.promo_price ? (
                      <div>
                        <div className="font-semibold">{brl(Number(e.promo_price))}</div>
                        <div className="text-xs text-muted-foreground line-through">{brl(Number(e.price))}</div>
                      </div>
                    ) : (
                      <span className="font-semibold">{brl(Number(e.price))}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {e.is_published ? <span className="text-primary">Publicado</span> : <span className="text-muted-foreground">Rascunho</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="icon"><Link to="/admin/ebooks/$id" params={{ id: e.id }}><Edit className="h-4 w-4" /></Link></Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Excluir eBook?</AlertDialogTitle>
                            <AlertDialogDescription>Esta ação não pode ser desfeita. O eBook "{e.title}" será removido permanentemente.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => del.mutate(e.id)}>Excluir</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
