import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacidade")({
  head: () => ({ meta: [{ title: "Política de Privacidade — JKMP" }, { name: "description", content: "Como tratamos seus dados pessoais na JKMP." }] }),
  component: () => (
    <article className="container mx-auto max-w-3xl px-4 py-14 prose-sm">
      <h1 className="text-3xl font-bold">Política de Privacidade</h1>
      <p className="mt-3 text-sm text-muted-foreground">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-muted-foreground">
        <p>A JKMP respeita sua privacidade. Esta página descreve quais dados coletamos, como utilizamos e quais são os seus direitos como cliente.</p>
        <h2 className="text-lg font-semibold text-foreground">Dados coletados</h2>
        <p>Coletamos apenas as informações necessárias para criar sua conta e processar pedidos (nome, e-mail e dados de pagamento processados por gateways seguros).</p>
        <h2 className="text-lg font-semibold text-foreground">Uso dos dados</h2>
        <p>Seus dados são usados para entregar o produto comprado, oferecer suporte e enviar comunicações relacionadas à sua conta.</p>
        <h2 className="text-lg font-semibold text-foreground">Seus direitos</h2>
        <p>Você pode solicitar a qualquer momento a atualização ou exclusão dos seus dados entrando em contato pelo e-mail contato@jkmp.com.br.</p>
      </div>
    </article>
  ),
});
