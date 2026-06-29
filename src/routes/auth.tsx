import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Logo } from "@/components/site/Logo";
import { z } from "zod";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Entrar — JKMP" }, { name: "description", content: "Acesse sua conta JKMP ou crie uma nova." }] }),
  component: AuthPage,
});

const emailSchema = z.string().email("E-mail inválido").max(255);
const passwordSchema = z.string().min(6, "Mínimo 6 caracteres").max(72);
const nameSchema = z.string().trim().min(2, "Informe seu nome").max(100);

function AuthPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/" });
    });
  }, [navigate]);

  return (
    <div className="container mx-auto max-w-md px-4 py-16">
      <div className="mb-8 text-center">
        <Logo className="justify-center" />
        <h1 className="mt-4 text-2xl font-bold">Bem-vindo</h1>
        <p className="text-sm text-muted-foreground">Entre ou crie sua conta para continuar.</p>
      </div>

      <Tabs defaultValue="login" className="rounded-2xl border bg-card p-6 shadow-sm">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Entrar</TabsTrigger>
          <TabsTrigger value="signup">Criar conta</TabsTrigger>
        </TabsList>

        <TabsContent value="login" className="mt-6">
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const email = String(fd.get("email") ?? "");
              const password = String(fd.get("password") ?? "");
              const v1 = emailSchema.safeParse(email);
              const v2 = passwordSchema.safeParse(password);
              if (!v1.success) return toast.error(v1.error.issues[0].message);
              if (!v2.success) return toast.error(v2.error.issues[0].message);
              setLoading(true);
              const { error } = await supabase.auth.signInWithPassword({ email, password });
              setLoading(false);
              if (error) return toast.error(error.message);
              toast.success("Bem-vindo de volta!");
              navigate({ to: "/" });
            }}
          >
            <Field id="email" name="email" type="email" label="E-mail" autoComplete="email" required />
            <Field id="password" name="password" type="password" label="Senha" autoComplete="current-password" required />
            <Button type="submit" className="w-full" disabled={loading}>Entrar</Button>
            <p className="text-center text-xs text-muted-foreground">
              <Link to="/auth" className="hover:text-foreground">Esqueci minha senha</Link>
            </p>
          </form>
        </TabsContent>

        <TabsContent value="signup" className="mt-6">
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const name = String(fd.get("name") ?? "");
              const email = String(fd.get("email") ?? "");
              const password = String(fd.get("password") ?? "");
              const v0 = nameSchema.safeParse(name);
              const v1 = emailSchema.safeParse(email);
              const v2 = passwordSchema.safeParse(password);
              if (!v0.success) return toast.error(v0.error.issues[0].message);
              if (!v1.success) return toast.error(v1.error.issues[0].message);
              if (!v2.success) return toast.error(v2.error.issues[0].message);
              setLoading(true);
              const { error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                  emailRedirectTo: `${window.location.origin}/`,
                  data: { full_name: name },
                },
              });
              setLoading(false);
              if (error) return toast.error(error.message);
              toast.success("Conta criada! Você já está logado.");
              navigate({ to: "/" });
            }}
          >
            <Field id="name" name="name" label="Nome completo" autoComplete="name" required />
            <Field id="email-signup" name="email" type="email" label="E-mail" autoComplete="email" required />
            <Field id="password-signup" name="password" type="password" label="Senha" autoComplete="new-password" required />
            <Button type="submit" className="w-full" disabled={loading}>Criar conta</Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Field({ id, name, label, type = "text", required, autoComplete }: {
  id: string; name: string; label: string; type?: string; required?: boolean; autoComplete?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={name} type={type} required={required} autoComplete={autoComplete} />
    </div>
  );
}
