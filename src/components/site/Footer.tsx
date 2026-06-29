import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Instagram, Mail, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";

export function Footer() {
  const [email, setEmail] = useState("");
  return (
    <footer className="mt-24 border-t bg-muted/30">
      <div className="container mx-auto grid gap-12 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            JKMP — Conhecimento que transforma. eBooks digitais para aprender,
            evoluir e conquistar novos resultados.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.includes("@")) return toast.error("Informe um e-mail válido");
              toast.success("Inscrição confirmada! Novidades a caminho.");
              setEmail("");
            }}
            className="mt-6 flex max-w-sm gap-2"
          >
            <Input
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" className="shrink-0">
              <Send className="mr-1.5 h-4 w-4" /> Assinar
            </Button>
          </form>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Loja</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/ebooks" className="hover:text-foreground">Todos os eBooks</Link></li>
            <li><Link to="/favoritos" className="hover:text-foreground">Favoritos</Link></li>
            <li><Link to="/carrinho" className="hover:text-foreground">Carrinho</Link></li>
            <li><Link to="/auth" className="hover:text-foreground">Minha conta</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Ajuda</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/faq" className="hover:text-foreground">FAQ</Link></li>
            <li><Link to="/contato" className="hover:text-foreground">Contato</Link></li>
            <li><Link to="/privacidade" className="hover:text-foreground">Privacidade</Link></li>
            <li><Link to="/termos" className="hover:text-foreground">Termos de uso</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container mx-auto flex flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} JKMP. Todos os direitos reservados.</p>
          <div className="flex items-center gap-3">
            <a href="https://instagram.com/virandoapagina.jkm" target="_blank" rel="noreferrer" className="hover:text-foreground">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="mailto:jkmp.suporte@gmail.com" className="hover:text-foreground" aria-label="E-mail">
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
