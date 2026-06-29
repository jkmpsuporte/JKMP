import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/lib/cart-store";
import { Button } from "@/components/ui/button";
import { brl } from "@/lib/format";
import { Minus, Plus, ShoppingCart, Trash2, BookOpen } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/carrinho")({
  head: () => ({ meta: [{ title: "Carrinho — JKMP" }, { name: "description", content: "Revise seu carrinho e finalize a compra." }] }),
  component: CartPage,
});

function CartPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);
  const subtotal = items.reduce((a, i) => a + i.price * i.quantity, 0);

  return (
    <div className="container mx-auto px-4 py-10">
      <header className="mb-8 flex items-center gap-3">
        <ShoppingCart className="h-7 w-7 text-primary" />
        <h1 className="text-3xl font-bold md:text-4xl">Carrinho</h1>
      </header>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-muted/30 p-12 text-center">
          <ShoppingCart className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-3 text-lg font-semibold">Seu carrinho está vazio</h2>
          <p className="mt-1 text-sm text-muted-foreground">Adicione eBooks para continuar.</p>
          <Button asChild className="mt-5"><Link to="/ebooks">Ver eBooks</Link></Button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <section className="space-y-3">
            {items.map((i) => (
              <article key={i.id} className="flex gap-4 rounded-xl border bg-card p-3 sm:p-4">
                <Link to="/ebook/$slug" params={{ slug: i.slug }} className="block h-24 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                  {i.cover_url ? (
                    <img src={i.cover_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center gradient-brand-soft text-brand-dark"><BookOpen className="h-6 w-6" /></div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col">
                  <Link to="/ebook/$slug" params={{ slug: i.slug }} className="line-clamp-2 font-semibold leading-tight hover:text-primary">
                    {i.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">por {i.author}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="flex items-center rounded-md border">
                      <button onClick={() => setQty(i.id, i.quantity - 1)} className="grid h-8 w-8 place-items-center hover:bg-muted" aria-label="Diminuir"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-8 text-center text-sm font-medium">{i.quantity}</span>
                      <button onClick={() => setQty(i.id, i.quantity + 1)} className="grid h-8 w-8 place-items-center hover:bg-muted" aria-label="Aumentar"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold">{brl(i.price * i.quantity)}</span>
                      <button onClick={() => { remove(i.id); toast.success("Removido"); }} className="text-muted-foreground hover:text-destructive" aria-label="Remover"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
            <button onClick={() => { clear(); toast.success("Carrinho esvaziado"); }} className="text-sm text-muted-foreground hover:text-destructive">
              Esvaziar carrinho
            </button>
          </section>

          <aside className="h-fit rounded-2xl border bg-card p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold">Resumo</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Itens</dt><dd>{items.reduce((a, i) => a + i.quantity, 0)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{brl(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Desconto</dt><dd>—</dd></div>
            </dl>
            <div className="my-4 border-t" />
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium">Total</span>
              <span className="text-2xl font-bold">{brl(subtotal)}</span>
            </div>
            <Button size="lg" className="mt-5 w-full shadow-brand" onClick={() => toast.info("Use os botões Kiwify ou Cakto abaixo para finalizar")}>
              Finalizar compra
            </Button>
            {items.some((i) => i.kiwify_url || i.cakto_url) && (
              <div className="mt-3 space-y-2">
                <p className="text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">Checkout direto</p>
                {items.map((i) =>
                  (i.kiwify_url || i.cakto_url) ? (
                    <div key={i.id} className="rounded-lg border bg-muted/30 p-2">
                      <p className="mb-1.5 line-clamp-1 text-xs font-medium">{i.title}</p>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {i.kiwify_url && (
                          <a href={i.kiwify_url} target="_blank" rel="noopener noreferrer" className="rounded-md bg-[#00B574] px-3 py-2 text-center text-xs font-semibold text-white hover:bg-[#009d65]">Kiwify</a>
                        )}
                        {i.cakto_url && (
                          <a href={i.cakto_url} target="_blank" rel="noopener noreferrer" className="rounded-md bg-[#1F1147] px-3 py-2 text-center text-xs font-semibold text-white hover:bg-[#2a1860]">Cakto</a>
                        )}
                      </div>
                    </div>
                  ) : null,
                )}
              </div>
            )}
            <Link to="/ebooks" className="mt-3 block text-center text-xs text-muted-foreground hover:text-foreground">Continuar comprando</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
