import { brand } from "@/brand";
import { PolicyPage } from "@/components/PolicyPage";

export const dynamic = "force-static";

export const metadata = {
  title: `Envio e prazos - ${brand.name}`,
  description: `Como funcionam o envio e os prazos de entrega da ${brand.name}. Frete grátis acima de R$${brand.freeShippingFrom}.`,
};

// A Pico não tem política de envio publicada na Shopify: este texto reúne só o que
// o site já informa (faixa de anúncio, PDP e FAQ). TODO: revisar com a loja.
export default function EnvioPage() {
  return (
    <PolicyPage
      title="envio e prazos"
      intro={`Enviamos para todo o Brasil. Frete grátis em compras acima de R$${brand.freeShippingFrom}.`}
      sections={[
        {
          title: "frete e prazo",
          list: [
            "O valor do frete e o prazo de entrega são calculados na finalização da compra, de acordo com o CEP e o método de envio escolhido.",
            "O prazo começa a contar a partir da confirmação do pagamento.",
            `Compras acima de R$${brand.freeShippingFrom} têm frete grátis.`,
          ],
        },
        {
          title: "acompanhamento",
          paragraphs: [
            "Assim que o pedido for despachado, você recebe por e-mail o código de rastreamento para acompanhar a entrega.",
          ],
        },
        {
          title: "retirada na loja",
          paragraphs: [`Você também pode retirar o pedido na nossa loja física: ${brand.address} (${brand.storeHours}).`],
        },
        {
          title: "alteração de endereço",
          paragraphs: [
            "Se o pedido ainda não foi despachado, fale com o nosso atendimento o mais rápido possível para alterar o endereço. Depois do despacho, não é possível alterar o endereço de entrega.",
          ],
        },
      ]}
    />
  );
}
