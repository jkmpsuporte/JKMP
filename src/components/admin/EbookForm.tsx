import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { fetchCategories, type Ebook } from "@/lib/ebooks";
import { useNavigate } from "@tanstack/react-router";
import { Upload } from "lucide-react";

export type EbookFormValue = Partial<Ebook> & { id?: string };

export function EbookForm({ initial }: { initial?: EbookFormValue }) {
  const navigate = useNavigate();
  const { data: cats = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const [v, setV] = useState<EbookFormValue>({
    title: "", slug: "", description: "", author: "", price: 0,
    promo_price: null, language: "Português", format: "PDF",
    is_published: true, is_featured: false, is_new: false, is_bestseller: false,
    tags: [], benefits: [], contents: [],
    ...initial,
  });
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const slugify = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const upload = async (bucket: string, file: File) => {
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return { path, url: data.publicUrl };
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!v.title) return toast.error("Título obrigatório");
    setLoading(true);
    try {
      let cover_url = v.cover_url ?? null;
      let pdf_url = v.pdf_url ?? null;
      if (coverFile) cover_url = (await upload("ebook-covers", coverFile)).url;
      if (pdfFile) pdf_url = (await upload("ebook-files", pdfFile)).path;

      const payload = {
        title: v.title!,
        slug: v.slug || slugify(v.title!),
        description: v.description ?? "",
        short_description: v.short_description ?? null,
        author: v.author ?? "",
        category_id: v.category_id ?? null,
        cover_url,
        pdf_url,
        price: Number(v.price ?? 0),
        promo_price: v.promo_price != null && Number(v.promo_price) > 0 ? Number(v.promo_price) : null,
        pages: v.pages ?? null,
        language: v.language ?? "Português",
        format: v.format ?? "PDF",
        tags: v.tags ?? [],
        benefits: v.benefits ?? [],
        contents: v.contents ?? [],
        is_published: !!v.is_published,
        is_featured: !!v.is_featured,
        is_new: !!v.is_new,
        is_bestseller: !!v.is_bestseller,
        kiwify_url: v.kiwify_url?.trim() || null,
        cakto_url: v.cakto_url?.trim() || null,
      };

      if (v.id) {
        const { error } = await supabase.from("ebooks").update(payload).eq("id", v.id);
        if (error) throw error;
        toast.success("eBook atualizado");
      } else {
        const { error } = await supabase.from("ebooks").insert(payload);
        if (error) throw error;
        toast.success("eBook criado");
      }
      navigate({ to: "/admin/ebooks" });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Título *">
          <Input value={v.title ?? ""} onChange={(e) => setV({ ...v, title: e.target.value, slug: v.slug || slugify(e.target.value) })} maxLength={200} />
        </Field>
        <Field label="Slug (URL)">
          <Input value={v.slug ?? ""} onChange={(e) => setV({ ...v, slug: slugify(e.target.value) })} maxLength={200} />
        </Field>
        <Field label="Autor">
          <Input value={v.author ?? ""} onChange={(e) => setV({ ...v, author: e.target.value })} maxLength={120} />
        </Field>
        <Field label="Categoria">
          <Select value={v.category_id ?? "none"} onValueChange={(val) => setV({ ...v, category_id: val === "none" ? null : val })}>
            <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">— sem categoria —</SelectItem>
              {cats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Preço (R$)">
          <Input type="number" step="0.01" min={0} value={v.price ?? 0} onChange={(e) => setV({ ...v, price: Number(e.target.value) })} />
        </Field>
        <Field label="Preço promocional (opcional)">
          <Input type="number" step="0.01" min={0} value={v.promo_price ?? ""} onChange={(e) => setV({ ...v, promo_price: e.target.value ? Number(e.target.value) : null })} />
        </Field>
        <Field label="Páginas">
          <Input type="number" min={1} value={v.pages ?? ""} onChange={(e) => setV({ ...v, pages: e.target.value ? Number(e.target.value) : null })} />
        </Field>
        <Field label="Idioma">
          <Input value={v.language ?? ""} onChange={(e) => setV({ ...v, language: e.target.value })} />
        </Field>
      </div>

      <Field label="Descrição curta">
        <Input value={v.short_description ?? ""} onChange={(e) => setV({ ...v, short_description: e.target.value })} maxLength={280} />
      </Field>

      <Field label="Descrição completa">
        <Textarea rows={6} value={v.description ?? ""} onChange={(e) => setV({ ...v, description: e.target.value })} maxLength={5000} />
      </Field>

      <Field label="Tags (separadas por vírgula)">
        <Input
          value={(v.tags ?? []).join(", ")}
          onChange={(e) => setV({ ...v, tags: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })}
        />
      </Field>
      <Field label="Benefícios (um por linha)">
        <Textarea rows={4} value={(v.benefits ?? []).join("\n")} onChange={(e) => setV({ ...v, benefits: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })} />
      </Field>
      <Field label="Conteúdo / Sumário (um item por linha)">
        <Textarea rows={5} value={(v.contents ?? []).join("\n")} onChange={(e) => setV({ ...v, contents: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })} />
      </Field>

      <div className="grid gap-4 rounded-xl border border-primary/30 bg-primary/5 p-4 md:grid-cols-2">
        <div className="md:col-span-2 -mb-2 text-sm font-semibold text-primary">Links de checkout externo</div>
        <Field label="Link Kiwify">
          <Input type="url" placeholder="https://pay.kiwify.com.br/..." value={v.kiwify_url ?? ""} onChange={(e) => setV({ ...v, kiwify_url: e.target.value })} />
        </Field>
        <Field label="Link Cakto">
          <Input type="url" placeholder="https://pay.cakto.com.br/..." value={v.cakto_url ?? ""} onChange={(e) => setV({ ...v, cakto_url: e.target.value })} />
        </Field>
        <p className="md:col-span-2 text-xs text-muted-foreground">Deixe em branco para esconder o botão. Quando preenchido, aparece no carrinho e na página do eBook.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">

        <Field label="Capa (imagem)">
          <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed p-3 text-sm hover:bg-muted">
            <Upload className="h-4 w-4 text-primary" />
            <span className="truncate">{coverFile ? coverFile.name : v.cover_url ? "Substituir capa" : "Selecionar imagem"}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)} />
          </label>
          {v.cover_url && !coverFile && <img src={v.cover_url} alt="" className="mt-2 h-32 w-24 rounded object-cover" />}
        </Field>
        <Field label="Arquivo PDF">
          <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed p-3 text-sm hover:bg-muted">
            <Upload className="h-4 w-4 text-primary" />
            <span className="truncate">{pdfFile ? pdfFile.name : v.pdf_url ? "Substituir PDF" : "Selecionar PDF"}</span>
            <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)} />
          </label>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-xl border p-4 sm:grid-cols-4">
        <Check label="Publicado" value={!!v.is_published} onChange={(b) => setV({ ...v, is_published: b })} />
        <Check label="Destaque" value={!!v.is_featured} onChange={(b) => setV({ ...v, is_featured: b })} />
        <Check label="Novo" value={!!v.is_new} onChange={(b) => setV({ ...v, is_new: b })} />
        <Check label="Mais vendido" value={!!v.is_bestseller} onChange={(b) => setV({ ...v, is_bestseller: b })} />
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={loading} className="shadow-brand">{v.id ? "Salvar alterações" : "Criar eBook"}</Button>
        <Button type="button" variant="outline" onClick={() => navigate({ to: "/admin/ebooks" })}>Cancelar</Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (b: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <Checkbox checked={value} onCheckedChange={(b) => onChange(!!b)} /> {label}
    </label>
  );
}
