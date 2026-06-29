import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/termos")({
  head: () => ({ meta: [{ title: "Termos de Uso — JKMP" }, { name: "description", content: "Termos e condições de uso da plataforma JKMP." }] }),
  component: () => (
    <article className="container mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-bold">Termos de Uso</h1>
      <p className="mt-3 text-sm text-muted-foreground">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-muted-foreground">
        <p>Ao utilizar a loja JKMP, você concorda com os termos descritos abaixo.</p>
        <h2 className="text-lg font-semibold text-foreground">Produtos digitais</h2>
        <p>Os eBooks comercializados são de uso pessoal e intransferível. É proibida a redistribuição, revenda ou compartilhamento dos arquivos.</p>
        <h2 className="text-lg font-semibold text-foreground">Pagamentos e reembolso</h2>
        <p>Pagamentos são processados por gateways seguros. O cliente pode solicitar reembolso em até 7 dias após a compra.</p>
        <h2 className="text-lg font-semibold text-foreground">Limitação de responsabilidade</h2>
        <p>O conteúdo é educacional. Resultados variam de acordo com a aplicação individual.</p>
      </div>
    </article>
  ),
});
