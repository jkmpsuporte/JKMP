import { createFileRoute } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const Route = createFileRoute("/faq")({
  head: () => ({ meta: [{ title: "Perguntas frequentes — JKMP" }, { name: "description", content: "Tire suas dúvidas sobre os eBooks e a loja JKMP." }] }),
  component: FaqPage,
});

const FAQ = [
  { q: "Como recebo o eBook após a compra?", a: "Após a confirmação do pagamento, o link de download fica disponível imediatamente na sua área do cliente e também é enviado por e-mail." },
  { q: "Em quais dispositivos posso ler?", a: "Os eBooks são em PDF e podem ser lidos em qualquer dispositivo: computador, tablet ou celular." },
  { q: "Posso baixar mais de uma vez?", a: "Sim. Você tem acesso vitalício e downloads ilimitados." },
  { q: "Quais formas de pagamento são aceitas?", a: "Aceitamos cartão de crédito, Pix e boleto através de gateways seguros." },
  { q: "Existe garantia?", a: "Sim. Você tem 7 dias para solicitar reembolso conforme o Código de Defesa do Consumidor." },
];

function FaqPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-bold md:text-4xl">Perguntas frequentes</h1>
      <p className="mt-2 text-muted-foreground">As dúvidas mais comuns dos nossos clientes.</p>
      <Accordion type="single" collapsible className="mt-8">
        {FAQ.map((f, i) => (
          <AccordionItem key={i} value={String(i)}>
            <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
            <AccordionContent>{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
