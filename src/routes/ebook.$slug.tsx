import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchEbookBySlug, fetchEbooks, effectivePrice } from "@/lib/ebooks";
import { brl, pct } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "@/components/site/ProductCard";
import { useCart } from "@/lib/cart-store";
import { useFavorites } from "@/lib/favorites-store";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { BookOpen, Check, Download, FileText, Globe, Heart, ShieldCheck, ShoppingCart, Star } from "lucide-react";
import { CheckoutButtons } from "@/components/site/CheckoutButtons";

export const Route = createFileRoute("/ebook/$slug")({
  component: EbookPage,
  notFoundComponent: () => (
    <div className="container mx-auto px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">eBook não encontrado</h1>
      <Link to="/ebooks" className="mt-3 inline-block text-primary hover:underline">Voltar ao catálogo</Link>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="container mx-auto px-4 py-20 text-center">
      <p className="text-sm text-destructive">{error.message}</p>
    </div>
  ),
});

function EbookPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { data: ebook, isLoading } = useQuery({
    queryKey: ["ebook", slug],
    queryFn: async () => {
      const e = await fetchEbookBySlug(slug);
      if (!e) throw notFound();
      return e;
    },
  });
  const { data: related = [] } = useQuery({
    queryKey: ["ebook", slug, "related", ebook?.category?.slug],
    queryFn: () => fetchEbooks({ categorySlug: ebook?.category?.slug, limit: 8 }),
    enabled: !!ebook?.category?.slug,
  });

  const addToCart = useCart((s) => s.add);
  const toggleFav = useFavorites((s) => s.toggle);
  const isFav = useFavorites((s) => (ebook ? s.ids.includes(ebook.id) : false));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (isLoading) return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Carregando…</div>;
  if (!ebook) return null;

  const price = effectivePrice(ebook);
  const hasPromo = !!(ebook.promo_price && ebook.promo_price > 0 && ebook.promo_price < ebook.price);
  const discount = hasPromo ? pct(price, Number(ebook.price)) : 0;

  return (
    <div className="container mx-auto px-4 py-10">
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Início</Link>
        <span className="mx-2">/</span>
        <Link to="/ebooks" className="hover:text-foreground">eBooks</Link>
        {ebook.category && (
          <>
            <span className="mx-2">/</span>
            <Link to="/categoria/$slug" params={{ slug: ebook.category.slug }} className="hover:text-foreground">
              {ebook.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl border bg-card shadow-md">
            {ebook.cover_url ? (
              <img src={ebook.cover_url} alt={ebook.title} className="aspect-[3/4] w-full object-cover" />
            ) : (
              <div className="grid aspect-[3/4] w-full place-items-center gradient-brand-soft text-brand-dark">
                <BookOpen className="h-20 w-20" />
              </div>
            )}
          </div>
        </div>

        <div>
          {ebook.category && (
            <Link to="/categoria/$slug" params={{ slug: ebook.category.slug }}>
              <Badge variant="outline" className="border-primary/30 text-primary">{ebook.category.name}</Badge>
            </Link>
          )}
          <h1 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{ebook.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">por <span className="font-medium text-foreground">{ebook.author || "JKMP"}</span></p>

          {ebook.rating_count > 0 && (
            <div className="mt-3 flex items-center gap-1.5 text-sm">
              <Star className="h-4 w-4 fill-warning text-warning" />
              <span className="font-semibold">{ebook.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">({ebook.rating_count} avaliações)</span>
            </div>
          )}

          <div className="mt-6 flex items-end gap-3">
            {hasPromo && <Badge className="bg-destructive">-{discount}%</Badge>}
            <span className="text-4xl font-bold">{brl(price)}</span>
            {hasPromo && <span className="pb-1 text-sm text-muted-foreground line-through">{brl(Number(ebook.price))}</span>}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">ou 12x de {brl(price / 12)} no cartão</p>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              size="lg"
              className="flex-1 shadow-brand"
              onClick={() => {
                addToCart({
                  id: ebook.id, slug: ebook.slug, title: ebook.title,
                  author: ebook.author, cover_url: ebook.cover_url, price,
                  kiwify_url: ebook.kiwify_url, cakto_url: ebook.cakto_url,
                });
                navigate({ to: "/carrinho" });
              }}
            >
              Comprar agora
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                addToCart({
                  id: ebook.id, slug: ebook.slug, title: ebook.title,
                  author: ebook.author, cover_url: ebook.cover_url, price,
                  kiwify_url: ebook.kiwify_url, cakto_url: ebook.cakto_url,
                });
                toast.success("Adicionado ao carrinho");
              }}
            >
              <ShoppingCart className="mr-1.5 h-4 w-4" /> Carrinho
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={() => {
                toggleFav(ebook.id);
                toast.success(mounted && isFav ? "Removido dos favoritos" : "Adicionado aos favoritos");
              }}
            >
              <Heart className={`h-5 w-5 ${mounted && isFav ? "fill-destructive text-destructive" : ""}`} />
            </Button>
          </div>

          <CheckoutButtons kiwify_url={ebook.kiwify_url} cakto_url={ebook.cakto_url} className="mt-3" />



          <ul className="mt-6 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            {ebook.pages && <li className="flex items-center gap-2"><FileText className="h-4 w-4 text-primary" /> {ebook.pages} páginas</li>}
            <li className="flex items-center gap-2"><Download className="h-4 w-4 text-primary" /> Formato {ebook.format || "PDF"}</li>
            <li className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> {ebook.language || "Português"}</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Acesso vitalício</li>
          </ul>

          <section className="mt-10">
            <h2 className="text-xl font-bold">Sobre o eBook</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {ebook.description || ebook.short_description || "Descrição em breve."}
            </p>
          </section>

          {ebook.benefits.length > 0 && (
            <section className="mt-8">
              <h2 className="text-xl font-bold">O que você vai aprender</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {ebook.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> <span>{b}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {ebook.contents.length > 0 && (
            <section className="mt-8">
              <h2 className="text-xl font-bold">Conteúdo do eBook</h2>
              <ol className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {ebook.contents.map((c, i) => (
                  <li key={i} className="rounded-md bg-muted/40 px-3 py-2">
                    <span className="mr-2 font-semibold text-foreground">{i + 1}.</span>{c}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </div>

      {related.filter((r) => r.id !== ebook.id).length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl font-bold">Você também pode gostar</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {related.filter((r) => r.id !== ebook.id).slice(0, 4).map((e) => (
              <ProductCard key={e.id} ebook={e} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
