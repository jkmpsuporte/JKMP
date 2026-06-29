import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart, Star, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { type Ebook, effectivePrice } from "@/lib/ebooks";
import { brl, pct } from "@/lib/format";
import { useFavorites } from "@/lib/favorites-store";
import { useCart } from "@/lib/cart-store";
import { toast } from "sonner";
import { useEffect, useState } from "react";

export function ProductCard({ ebook }: { ebook: Ebook }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const toggle = useFavorites((s) => s.toggle);
  const fav = useFavorites((s) => s.ids.includes(ebook.id));
  const addToCart = useCart((s) => s.add);
  const price = effectivePrice(ebook);
  const hasPromo = !!(ebook.promo_price && ebook.promo_price > 0 && ebook.promo_price < ebook.price);
  const discount = hasPromo ? pct(price, Number(ebook.price)) : 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-all hover:-translate-y-1 hover:shadow-brand">
      <Link
        to="/ebook/$slug"
        params={{ slug: ebook.slug }}
        className="relative block aspect-[3/4] overflow-hidden bg-muted"
      >
        {ebook.cover_url ? (
          <img
            src={ebook.cover_url}
            alt={ebook.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center gradient-brand-soft text-brand-dark">
            <BookOpen className="h-12 w-12" />
          </div>
        )}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {hasPromo && <Badge className="bg-destructive text-destructive-foreground">-{discount}%</Badge>}
          {ebook.is_new && <Badge className="bg-primary text-primary-foreground">Novo</Badge>}
          {ebook.is_bestseller && <Badge variant="secondary">Mais vendido</Badge>}
        </div>
      </Link>

      <button
        onClick={(e) => {
          e.preventDefault();
          toggle(ebook.id);
          toast.success(mounted && fav ? "Removido dos favoritos" : "Adicionado aos favoritos");
        }}
        aria-label="Favoritar"
        className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-background/85 text-foreground backdrop-blur transition-colors hover:bg-background"
      >
        <Heart className={`h-4 w-4 ${mounted && fav ? "fill-destructive text-destructive" : ""}`} />
      </button>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {ebook.category && (
          <span className="text-xs font-medium uppercase tracking-wide text-primary">
            {ebook.category.name}
          </span>
        )}
        <h3 className="line-clamp-2 text-sm font-semibold leading-tight">
          <Link to="/ebook/$slug" params={{ slug: ebook.slug }} className="hover:text-primary">
            {ebook.title}
          </Link>
        </h3>
        <p className="text-xs text-muted-foreground">por {ebook.author || "JKMP"}</p>
        {ebook.rating_count > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-warning text-warning" />
            <span className="font-medium text-foreground">{ebook.rating.toFixed(1)}</span>
            <span>({ebook.rating_count})</span>
          </div>
        )}

        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            {hasPromo && (
              <span className="block text-xs text-muted-foreground line-through">{brl(Number(ebook.price))}</span>
            )}
            <span className="text-lg font-bold text-foreground">{brl(price)}</span>
          </div>
          <Button
            size="sm"
            onClick={() => {
              addToCart({
                id: ebook.id,
                slug: ebook.slug,
                title: ebook.title,
                author: ebook.author,
                cover_url: ebook.cover_url,
                price,
              });
              toast.success("Adicionado ao carrinho");
            }}
            aria-label="Adicionar ao carrinho"
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
