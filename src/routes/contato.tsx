import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Mail, Instagram, MessageCircle } from "lucide-react";

export const Route = createFileRoute("/contato")({
  head: () => ({ meta: [{ title: "Contato — JKMP" }, { name: "description", content: "Fale com a equipe JKMP. Estamos aqui para ajudar." }] }),
  component: ContactPage,
});

function ContactPage() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="container mx-auto px-4 py-14">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <h1 className="text-3xl font-bold md:text-4xl">Fale com a gente</h1>
          <p className="mt-2 max-w-md text-muted-foreground">
            Tem dúvida sobre um eBook, pagamento ou pedido? Estamos por aqui.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex items-center gap-3"><Mail className="h-4 w-4 text-primary" /> <a href="mailto:jkmp.suporte@gmail.com" className="hover:text-foreground">jkmp.suporte@gmail.com</a></li>
            <li className="flex items-center gap-3"><Instagram className="h-4 w-4 text-primary" /> @virandoapagina.jkm</li>
            <li className="flex items-center gap-3"><MessageCircle className="h-4 w-4 text-primary" /> Resposta em até 24h úteis</li>
          </ul>
        </div>

        <form
          className="space-y-4 rounded-2xl border bg-card p-6"
          onSubmit={(e) => {
            e.preventDefault();
            setLoading(true);
            setTimeout(() => { setLoading(false); toast.success("Mensagem enviada! Responderemos em breve."); (e.target as HTMLFormElement).reset(); }, 600);
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="nome" label="Nome" required />
            <Field id="email" label="E-mail" type="email" required />
          </div>
          <Field id="assunto" label="Assunto" required />
          <div className="space-y-1.5">
            <Label htmlFor="msg">Mensagem</Label>
            <Textarea id="msg" rows={5} required maxLength={1000} />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>Enviar mensagem</Button>
        </form>
      </div>
    </div>
  );
}

function Field({ id, label, type = "text", required }: { id: string; label: string; type?: string; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} required={required} maxLength={200} />
    </div>
  );
}
