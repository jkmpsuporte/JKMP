import { createFileRoute } from "@tanstack/react-router";
import { EbookForm } from "@/components/admin/EbookForm";

export const Route = createFileRoute("/_authenticated/admin/ebooks/novo")({
  component: () => (
    <div>
      <h1 className="text-2xl font-bold">Novo eBook</h1>
      <p className="text-sm text-muted-foreground">Cadastre um novo eBook na loja.</p>
      <div className="mt-6"><EbookForm /></div>
    </div>
  ),
});
