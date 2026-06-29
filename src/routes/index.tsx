import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BannerCarousel } from "@/components/site/BannerCarousel";
import { CategoryGrid } from "@/components/site/CategoryGrid";
import { ProductCard } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import { fetchCategories, fetchEbooks } from "@/lib/ebooks";
import { ArrowRight, BookOpen, ShieldCheck, Download, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "JKMP — eBooks digitais para aprender, evoluir e conquistar" },
      { name: "description", content: "Aprenda, evolua e transforme seu conhecimento. Os melhores eBooks digitais nas áreas de marketing, programação, IA, finanças, negócios e mais." },
      { property: "og:title", content: "JKMP — Conhecimento que transforma" },
      { property: "og:description", content: "Os melhores eBooks digitais para o seu futuro." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const { data: featured = [] } = useQuery({
    queryKey: ["ebooks", "featured"],
    queryFn: () => fetchEbooks({ featured: true, limit: 8 }),
  });
  const { data: bestsellers = [] } = useQuery({
    queryKey: ["ebooks", "bestseller"],
    queryFn: () => fetchEbooks({ bestseller: true, limit: 8 }),
  });
  const { data: recent = [] } = useQuery({
    queryKey: ["ebooks", "recent"],
    queryFn: () => fetchEbooks({ limit: 8 }),
  });

  return (
    <div className="container mx-auto px-4">
      {/* HERO */}
      <section className="pt-6 md:pt-10">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-accent px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Novos eBooks toda semana
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
              Aprenda, Evolua e <span className="text-gradient-brand">Transforme</span> seu Conhecimento.
            </h1>
            <p className="mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
              Os melhores eBooks digitais para você aprender novas habilidades,
              crescer profissionalmente e investir no seu futuro.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="shadow-brand">
                <Link to="/ebooks">Explorar eBooks <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/ebooks" search={{ promo: "1" }}>Ver ofertas</Link>
              </Button>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t pt-6 text-sm">
              {[
                { icon: BookOpen, label: "+10 eBooks" },
                { icon: ShieldCheck, label: "Compra segura" },
                { icon: Download, label: "Acesso vitalício" },
              ].map((x) => (
                <div key={x.label} className="flex items-center gap-2 text-muted-foreground">
                  <x.icon className="h-4 w-4 text-primary" />
                  <span className="font-medium text-foreground">{x.label}</span>
                </div>
              ))}
            </div>
          </div>
          <BannerCarousel />
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mt-20">
        <SectionHeader title="Navegue por categoria" subtitle="Encontre o conhecimento certo para o seu próximo passo." />
        <CategoryGrid categories={categories} />
      </section>

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="mt-20">
          <SectionHeader
            title="Destaques JKMP"
            subtitle="Selecionados a dedo pela nossa curadoria."
            cta={{ label: "Ver tudo", to: "/ebooks" }}
          />
          <Grid items={featured} />
        </section>
      )}

      {/* BESTSELLERS */}
      {bestsellers.length > 0 && (
        <section className="mt-20">
          <SectionHeader
            title="Mais vendidos"
            subtitle="Os preferidos pela nossa comunidade."
            cta={{ label: "Ver tudo", to: "/ebooks" }}
          />
          <Grid items={bestsellers} />
        </section>
      )}

      {/* RECENT */}
      <section className="mt-20">
        <SectionHeader title="Lançamentos" subtitle="As novidades mais recentes da loja." cta={{ label: "Ver tudo", to: "/ebooks" }} />
        {recent.length === 0 ? (
          <EmptyState />
        ) : (
          <Grid items={recent} />
        )}
      </section>

      {/* CTA */}
      <section className="mt-24">
        <div className="overflow-hidden rounded-3xl gradient-brand p-8 text-white shadow-brand md:p-14">
          <div className="grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-3xl font-bold md:text-4xl">Conhecimento que transforma o seu amanhã.</h2>
              <p className="mt-3 max-w-xl text-white/90">
                Comece hoje. Baixe, leia em qualquer dispositivo e aplique o que aprender.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Button asChild size="lg" variant="secondary">
                <Link to="/ebooks">Explorar eBooks</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ title, subtitle, cta }: { title: string; subtitle?: string; cta?: { label: string; to: string } }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {cta && (
        <Link to={cta.to} className="hidden text-sm font-medium text-primary hover:underline md:inline-flex">
          {cta.label} →
        </Link>
      )}
    </div>
  );
}

function Grid({ items }: { items: Parameters<typeof ProductCard>[0]["ebook"][] }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {items.map((e) => <ProductCard key={e.id} ebook={e} />)}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed bg-muted/30 p-10 text-center">
      <BookOpen className="mx-auto h-10 w-10 text-muted-foreground" />
      <h3 className="mt-3 font-semibold">Nenhum eBook cadastrado ainda</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Faça login como administrador e cadastre o primeiro eBook no painel.
      </p>
    </div>
  );
}
