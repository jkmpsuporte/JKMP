import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { brl } from "@/lib/format";
import { BookOpen, DollarSign, ShoppingBag, Star } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const { data: ebooks } = await supabase.from("ebooks").select("id,sales_count,price,promo_price,rating");
      const list = ebooks ?? [];
      const total = list.length;
      const sales = list.reduce((a, e) => a + (e.sales_count ?? 0), 0);
      const revenue = list.reduce((a, e) => a + (e.sales_count ?? 0) * Number(e.promo_price ?? e.price), 0);
      const avgRating = list.length ? list.reduce((a, e) => a + Number(e.rating), 0) / list.length : 0;
      return { total, sales, revenue, avgRating };
    },
  });

  const cards = [
    { label: "eBooks publicados", value: stats?.total ?? 0, icon: BookOpen },
    { label: "Vendas", value: stats?.sales ?? 0, icon: ShoppingBag },
    { label: "Receita estimada", value: brl(stats?.revenue ?? 0), icon: DollarSign },
    { label: "Avaliação média", value: (stats?.avgRating ?? 0).toFixed(1), icon: Star },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="text-sm text-muted-foreground">Visão geral da sua loja JKMP.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{c.label}</span>
              <c.icon className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-3 text-2xl font-bold">{c.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
