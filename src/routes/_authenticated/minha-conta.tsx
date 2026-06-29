import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/use-auth";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { LayoutDashboard, LogOut, ShoppingBag } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/minha-conta")({
  head: () => ({ meta: [{ title: "Minha conta — JKMP" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="container mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-bold">Minha conta</h1>
      <p className="mt-1 text-muted-foreground">Bem-vindo, {user?.email}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card icon={ShoppingBag} title="Meus pedidos" desc="Histórico de compras e downloads (em breve)." to="/minha-conta" />
        {isAdmin && <Card icon={LayoutDashboard} title="Painel admin" desc="Gerenciar eBooks e categorias." to="/admin" />}
      </div>

      <Button
        variant="outline"
        className="mt-8"
        onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/" }); }}
      >
        <LogOut className="mr-2 h-4 w-4" /> Sair da conta
      </Button>
    </div>
  );
}

function Card({ icon: Icon, title, desc, to }: { icon: React.ComponentType<{ className?: string }>; title: string; desc: string; to: string }) {
  return (
    <Link to={to} className="group rounded-2xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="grid h-10 w-10 place-items-center rounded-lg gradient-brand-soft text-brand-dark">
        <Icon className="h-5 w-5" />
      </div>
      <h2 className="mt-3 font-semibold group-hover:text-primary">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
    </Link>
  );
}
