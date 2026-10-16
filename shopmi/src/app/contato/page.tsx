import React from "react";
import Link from "next/link";
import { brand } from "@/brand";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const dynamic = "force-static";

export const metadata = {
  title: `Contato - ${brand.name}`,
  description:
    `Entre em contato com a equipe ${brand.name}. Estamos prontos para atender você.`,
};

const contatoCategories = [
  {
    title: "Atendimento ao cliente",
    items: [
      {
        question: "Quais são os canais de atendimento?",
        answer:
          `Você pode entrar em contato conosco por e-mail em ${brand.email}, pelo chat ao vivo disponível no canto inferior direito do site durante o horário comercial, por telefone no ${brand.phone}, ou através das nossas redes sociais no Instagram (${brand.instagramHandle}) e Facebook. Escolha o canal que for mais conveniente para você.`,
      },
      {
        question: "Qual o horário de atendimento?",
        answer:
          "Nosso atendimento funciona de segunda a sexta-feira, das 9h às 18h (horário de Brasília). Aos sábados, atendemos das 9h às 13h. Domingos e feriados nacionais não há atendimento. Mensagens recebidas fora do horário comercial serão respondidas no próximo dia útil.",
      },
      {
        question: "Qual o prazo de resposta?",
        answer:
          "Nosso compromisso é responder todas as solicitações em até 24 horas úteis. Para questões urgentes relacionadas a pedidos em andamento, recomendamos utilizar o chat ao vivo ou o telefone para um atendimento mais rápido. E-mails e mensagens nas redes sociais são respondidos por ordem de chegada.",
      },
    ],
  },
  {
    title: "Pedidos e entregas",
    items: [
      {
        question: "Como acompanho o status do meu pedido?",
        answer:
          "Você pode acompanhar seu pedido acessando \"Meus Pedidos\" na sua conta. Assim que o pedido for despachado, enviaremos o código de rastreamento por e-mail. Se precisar de informações adicionais sobre sua entrega, envie o número do pedido para nosso atendimento que verificaremos o status atualizado junto à transportadora.",
      },
      {
        question: "Meu pedido atrasou, o que faço?",
        answer:
          "Se o prazo de entrega estimado já passou, primeiro verifique o rastreamento pelo código enviado por e-mail. Caso o rastreamento não apresente atualização há mais de 5 dias úteis, entre em contato conosco informando o número do pedido. Nossa equipe investigará junto à transportadora e providenciará uma solução, que pode incluir reenvio ou reembolso.",
      },
      {
        question: "Recebi o produto errado ou com defeito, como proceder?",
        answer:
          "Lamentamos o ocorrido. Entre em contato conosco em até 7 dias após o recebimento, enviando fotos do produto recebido, o número do pedido e uma descrição do problema. Providenciaremos a coleta do item e o envio do produto correto ou a devolução do valor, conforme sua preferência. Todos os custos de envio serão por nossa conta.",
      },
    ],
  },
  {
    title: "Trocas e devoluções",
    items: [
      {
        question: "Como solicitar uma troca ou devolução?",
        answer:
          "Para solicitar uma troca ou devolução, acesse sua conta na seção \"Meus Pedidos\" e clique em \"Solicitar troca/devolução\" no pedido desejado. Você também pode entrar em contato diretamente com nosso atendimento informando o número do pedido e o motivo. O produto deve estar em sua embalagem original, sem sinais de uso e com todas as etiquetas.",
      },
      {
        question: "Qual o prazo para solicitar uma troca?",
        answer:
          "Você tem até 30 dias corridos após o recebimento para solicitar a troca de produtos. Para produtos com defeito de fabricação, o prazo é de 90 dias conforme o Código de Defesa do Consumidor. Após a aprovação da solicitação, enviaremos as instruções de envio e uma etiqueta de postagem pré-paga.",
      },
      {
        question: "Quando recebo o reembolso?",
        answer:
          "O reembolso é processado em até 10 dias úteis após recebermos e inspecionarmos o produto devolvido. Para compras no cartão de crédito, o estorno aparecerá na fatura seguinte. Para PIX e boleto, o valor é transferido para a conta bancária informada por você. Você receberá uma confirmação por e-mail assim que o reembolso for efetuado.",
      },
    ],
  },
  {
    title: "Informações da empresa",
    items: [
      {
        question: `Onde fica a sede da ${brand.name}?`,
        answer:
          "Nossa sede está localizada na Rua Major Solon, 996, Cambuí, Campinas - SP. Nosso showroom funciona de terça a sexta, das 10h às 19h, e aos sábados, das 10h às 18h, e você é muito bem-vindo para conhecer nossos produtos pessoalmente. Não é necessário agendamento.",
      },
      {
        question: `A ${brand.name} possui lojas físicas?`,
        answer:
          "Além da nossa loja principal em Campinas, estamos presentes em pontos de venda selecionados em diversas cidades brasileiras. Para conhecer o ponto de venda mais próximo de você, entre em contato com nosso atendimento ou consulte a seção \"Nossas Lojas\" no rodapé do site.",
      },
      {
        question: `Como posso trabalhar na ${brand.name}?`,
        answer:
          `Estamos sempre em busca de talentos que compartilhem nossa paixão por moda e inovação. Envie seu currículo para ${brand.jobsEmail} com o cargo de interesse no assunto do e-mail. Acompanhe também nossas vagas abertas no LinkedIn. Valorizamos diversidade, criatividade e comprometimento em nossa equipe.`,
      },
      {
        question: `A ${brand.name} aceita parcerias e colaborações?`,
        answer:
          `Sim, estamos abertos a parcerias com criadores de conteúdo, marcas complementares e iniciativas que estejam alinhadas aos nossos valores. Para propostas comerciais, envie um e-mail para ${brand.partnersEmail} com detalhes da proposta. Nossa equipe analisará e retornará em até 5 dias úteis.`,
      },
    ],
  },
];

const contactTiles = [
  { label: "e-mail", value: brand.email, href: `mailto:${brand.email}` },
  { label: "telefone", value: brand.phone, href: brand.phoneHref },
  { label: "endereço", value: brand.address },
];

export default function ContatoPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[900px] px-4 pt-10 pb-20 sm:px-6 md:pt-16 lg:px-8">
        {/* breadcrumb (about:blank: discreto, lowercase) */}
        <nav className="mb-4">
          <ol className="flex items-center gap-1.5 text-[11px] lowercase tracking-wide text-grey">
            <li>
              <Link href="/" className="transition-colors hover:text-black">
                home
              </Link>
            </li>
            <li className="text-nav-border">/</li>
            <li className="text-black">contato</li>
          </ol>
        </nav>

        {/* título */}
        <h1 className="font-moderat lowercase text-3xl font-light tracking-tight text-black md:text-4xl">
          contato
        </h1>
        <p className="mt-3 max-w-xl lowercase text-[13px] leading-relaxed text-grey">
          tem alguma dúvida, sugestão ou precisa de ajuda? nossa equipe está
          pronta para atender você.
        </p>

        {/* canais diretos */}
        <div className="mt-10 grid grid-cols-1 gap-card-gap sm:grid-cols-3">
          {contactTiles.map((tile) =>
            tile.href ? (
              <a
                key={tile.label}
                href={tile.href}
                className="flex flex-col gap-2 border border-nav-border p-5 transition-colors hover:border-black"
              >
                <span className="text-[11px] lowercase tracking-wide text-grey">{tile.label}</span>
                <span className="text-[13px] text-black">{tile.value}</span>
              </a>
            ) : (
              <div key={tile.label} className="flex flex-col gap-2 border border-nav-border p-5">
                <span className="text-[11px] lowercase tracking-wide text-grey">{tile.label}</span>
                <span className="text-[13px] text-black">{tile.value}</span>
              </div>
            )
          )}
        </div>

        {/* perguntas frequentes */}
        <div className="mt-14 flex flex-col gap-10">
          {contatoCategories.map((category) => (
            <section key={category.title}>
              <h2 className="font-moderat lowercase text-[14px] text-black">
                {category.title}
              </h2>
              <Accordion type="single" collapsible className="mt-1 w-full">
                {category.items.map((item, index) => (
                  <AccordionItem
                    key={index}
                    value={`${category.title}-${index}`}
                    className="border-b border-nav-border"
                  >
                    <AccordionTrigger className="py-4 text-left text-[13px] font-normal text-black hover:no-underline hover:opacity-60">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-[13px] leading-relaxed text-grey">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          ))}
        </div>

        {/* cta final */}
        <div className="mt-16 border-t border-nav-border pt-10 text-center">
          <p className="lowercase text-[13px] text-grey">
            prefere falar diretamente conosco?
          </p>
          <a
            href={`mailto:${brand.email}`}
            className="mt-5 inline-grid h-[50px] place-items-center border border-black bg-black px-10 text-[13px] lowercase text-white transition-colors hover:bg-white hover:text-black"
          >
            enviar e-mail
          </a>
        </div>
      </div>
    </div>
  );
}
