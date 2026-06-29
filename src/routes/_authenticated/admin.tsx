import { createFileRoute, Outlet, Link, redirect, useRouterState } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { LayoutDashboard, BookOpen, Plus, Home } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  beforeLoad: async ({ context }) => {
  const user = (context as { user?: { id: string; email?: string } }).user;

  if (!user) {
    throw redirect({ to: "/auth" });
  }

  // Seu e-mail sempre será administrador
  if (user.email === "jkmp.suporte@gmail.com") {
    return;
  }

  throw redirect({ to: "/" });
},
  component: AdminLayout,
});

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const nav = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: "/admin/ebooks", label: "eBooks", icon: BookOpen },
    { to: "/admin/ebooks/novo", label: "Novo eBook", icon: Plus },
  ];
  return (
    <div className="container mx-auto grid gap-8 px-4 py-10 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-1">
        <div className="mb-3 flex items-center gap-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <LayoutDashboard className="h-3.5 w-3.5" /> Admin JKMP
        </div>
        {nav.map((n) => {
          const active = n.exact ? pathname === n.to : pathname.startsWith(n.to);
          return (
            <Link
              key={n.to}
              to={n.to}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active ? "gradient-brand text-white shadow-brand" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          );
        })}
        <Link to="/" className="mt-4 flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted">
          <Home className="h-4 w-4" /> Voltar à loja
        </Link>
      </aside>
      <section><Outlet /></section>
    </div>
  );
}
