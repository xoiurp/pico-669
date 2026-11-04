import { brand } from "@/brand";
import type { PolicyPageContent } from "@/types/storefront";

// Textos institucionais (padrão das chaves "page:<slug>" na tabela site_content).
// Editáveis em /admin/conteudo/paginas; aqui fica só o conteúdo de fábrica.

const faqCategories = [
  {
    title: "Pedidos e envio",
    items: [
      {
        question: "Como faço para devolver meu pedido?",
        answer:
          "Se deseja devolver seu pedido, preencha o formulário de devolução que acompanha a embalagem. Certifique-se de incluir todas as informações solicitadas, como o número do pedido e o motivo da devolução. Depois de preencher o formulário, feche a embalagem com cuidado e cole a etiqueta de envio que também foi inclusa. Coloque o pacote em uma caixa apropriada e leve-o aos Correios ou a um serviço de courier o mais rápido possível. Se tiver alguma dúvida sobre o processo de devolução, entre em contato com nossa equipe de atendimento ao cliente para assistência.",
      },
      {
        question: "Quanto tempo leva para o meu pedido chegar?",
        answer:
          "O prazo de entrega varia de acordo com sua localização e o método de envio escolhido. Pedidos padrão são entregues em 5 a 10 dias úteis. Envios expressos chegam em 2 a 4 dias úteis. Após o despacho, você receberá um e-mail com o código de rastreamento para acompanhar sua encomenda em tempo real.",
      },
      {
        question: "Posso rastrear meu pedido?",
        answer:
          "Sim! Assim que seu pedido for despachado, enviaremos um e-mail com o código de rastreamento. Você também pode acompanhar o status do seu pedido acessando sua conta no painel do cliente, na seção \"Meus Pedidos\".",
      },
      {
        question: "Posso alterar o endereço de entrega após finalizar o pedido?",
        answer:
          "Se o pedido ainda não foi despachado, entre em contato com nosso suporte o mais rápido possível para solicitar a alteração. Após o despacho, infelizmente não é possível alterar o endereço de entrega.",
      },
    ],
  },
  {
    title: "Pagamentos",
    items: [
      {
        question: "Quais formas de pagamento são aceitas?",
        answer:
          "Aceitamos diversas formas de pagamento para sua conveniência: cartões de crédito (Visa, Mastercard, Elo, American Express), cartões de débito, PIX com aprovação instantânea, e boleto bancário com prazo de compensação de até 3 dias úteis. Todos os pagamentos são processados em ambiente seguro com criptografia SSL.",
      },
      {
        question: "É seguro comprar no site?",
        answer:
          "Absolutamente. Utilizamos tecnologia de criptografia SSL de 256 bits para proteger todas as suas informações. Nosso sistema de pagamento é certificado e segue os padrões PCI DSS. Em nenhum momento armazenamos dados completos de cartão de crédito em nossos servidores.",
      },
      {
        question: "Posso parcelar minha compra?",
        answer:
          `Sim, você pode parcelar em até ${brand.installments}x sem juros no cartão de crédito. O valor de cada parcela é exibido na finalização da compra.`,
      },
      {
        question: "O que fazer se meu pagamento for recusado?",
        answer:
          "Se seu pagamento for recusado, verifique se os dados do cartão foram inseridos corretamente e se há limite disponível. Tente utilizar outra forma de pagamento ou entre em contato com seu banco. Se o problema persistir, nossa equipe de suporte pode ajudá-lo.",
      },
    ],
  },
  {
    title: "Produtos",
    items: [
      {
        question: "Como escolher o tamanho correto?",
        answer:
          "Cada produto possui uma tabela de medidas na página de detalhes. Recomendamos que você tire suas medidas e compare com a tabela antes de finalizar a compra. Se estiver em dúvida entre dois tamanhos, sugerimos optar pelo tamanho maior para maior conforto.",
      },
      {
        question: "Os produtos apresentados no site são fiéis às cores reais?",
        answer:
          "Fazemos o máximo para que as fotos representem fielmente as cores dos produtos. No entanto, pequenas variações podem ocorrer devido às configurações do monitor ou tela do dispositivo. Se tiver dúvidas sobre a cor exata de um produto, entre em contato conosco.",
      },
      {
        question: "Como devo cuidar das minhas peças?",
        answer:
          "Cada produto vem com instruções de cuidado na etiqueta. De modo geral, recomendamos lavar as peças com água fria, pelo avesso, e secar à sombra para preservar as cores e a qualidade do tecido. Evite o uso de alvejantes e prefira passar a ferro em temperatura baixa.",
      },
    ],
  },
  {
    title: "Conta e suporte",
    items: [
      {
        question: "Como criar uma conta?",
        answer:
          "Criar uma conta é simples e rápido. Clique no ícone de perfil no canto superior direito da página e selecione \"Criar conta\". Preencha seus dados básicos como nome, e-mail e senha. Você também pode se cadastrar usando sua conta Google para agilizar o processo.",
      },
      {
        question: "Esqueci minha senha, o que faço?",
        answer:
          "Na página de login, clique em \"Esqueceu sua senha?\". Insira o e-mail cadastrado e enviaremos um link para redefinir sua senha. O link é válido por 24 horas. Se não receber o e-mail, verifique sua pasta de spam ou entre em contato com nosso suporte.",
      },
      {
        question: "Como entrar em contato com o suporte?",
        answer:
          `Você pode entrar em contato conosco através do e-mail ${brand.supportEmail}, pelo chat disponível no canto inferior direito do site (horário comercial), ou através das nossas redes sociais. Nosso tempo médio de resposta é de até 24 horas em dias úteis.`,
      },
      {
        question: "Posso cancelar meu pedido?",
        answer:
          "Sim, pedidos podem ser cancelados antes do despacho. Acesse \"Meus Pedidos\" em sua conta e clique em \"Cancelar pedido\". Se o pedido já foi despachado, será necessário aguardar a entrega e solicitar uma devolução. O reembolso é processado em até 7 dias úteis após a confirmação do cancelamento.",
      },
    ],
  },
];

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

const termosCategories = [
  {
    title: "Termos gerais",
    items: [
      {
        question: "O que são estes Termos e Condições?",
        answer:
          `Estes Termos e Condições regulam o uso do site e dos serviços oferecidos pela ${brand.name}. Ao acessar e utilizar nosso site, você declara que leu, compreendeu e concorda com todos os termos aqui descritos. Caso não concorde com algum dos termos, solicitamos que não utilize nossos serviços.`,
      },
      {
        question: "Quem pode utilizar o site?",
        answer:
          "O uso do site é destinado a pessoas maiores de 18 anos ou menores devidamente autorizados por seus responsáveis legais. Ao criar uma conta ou realizar uma compra, você declara possuir capacidade legal para celebrar contratos vinculativos conforme a legislação brasileira.",
      },
      {
        question: "Podemos alterar estes termos?",
        answer:
          `A ${brand.name} reserva-se o direito de atualizar ou modificar estes Termos e Condições a qualquer momento. Alterações significativas serão comunicadas por e-mail ou aviso em destaque no site. O uso continuado do site após a publicação de alterações constitui aceitação dos novos termos. Recomendamos que revise esta página periodicamente.`,
      },
    ],
  },
  {
    title: "Compras e pedidos",
    items: [
      {
        question: "Como funciona o processo de compra?",
        answer:
          `Ao adicionar produtos ao carrinho e finalizar a compra, você está realizando uma oferta de aquisição. A ${brand.name} confirmará o pedido por e-mail após a aprovação do pagamento. O contrato de compra é considerado celebrado no momento do envio do e-mail de confirmação. Reservamo-nos o direito de recusar ou cancelar pedidos em casos de erros de preço, indisponibilidade de estoque ou suspeita de fraude.`,
      },
      {
        question: "Os preços podem sofrer alteração?",
        answer:
          `Os preços exibidos no site são válidos no momento da compra e incluem os impostos aplicáveis. A ${brand.name} pode alterar os preços a qualquer momento, sem aviso prévio, porém alterações não afetarão pedidos já confirmados. Em caso de erro evidente de preço, entraremos em contato para informá-lo e oferecer a opção de manter ou cancelar o pedido.`,
      },
      {
        question: "Qual a política de disponibilidade de estoque?",
        answer:
          "Todos os produtos exibidos estão sujeitos à disponibilidade de estoque. Embora nos esforcemos para manter o catálogo atualizado, eventualmente um produto pode se esgotar após a finalização do seu pedido. Nesse caso, notificaremos você por e-mail e ofereceremos a opção de aguardar a reposição, substituir por produto similar ou receber reembolso integral.",
      },
      {
        question: "Posso cancelar meu pedido?",
        answer:
          "Pedidos podem ser cancelados sem custo enquanto não tiverem sido despachados. Após o despacho, será necessário aguardar a entrega e solicitar a devolução conforme nossa política. Para cancelar, acesse \"Meus Pedidos\" na sua conta ou entre em contato com nosso suporte.",
      },
    ],
  },
  {
    title: "Entregas e devoluções",
    items: [
      {
        question: "Quais são os prazos de entrega?",
        answer:
          `Os prazos de entrega variam conforme a região e o método de envio selecionado. O prazo estimado é informado na finalização da compra e começa a contar a partir da confirmação do pagamento. A ${brand.name} não se responsabiliza por atrasos causados por eventos fora do nosso controle, como greves, desastres naturais ou problemas na transportadora.`,
      },
      {
        question: "Qual a política de devolução e troca?",
        answer:
          "Você tem o direito de devolver ou trocar produtos em até 30 dias corridos após o recebimento, conforme o Código de Defesa do Consumidor. Os produtos devem estar em sua embalagem original, sem uso, com etiquetas e acessórios intactos. Para iniciar uma devolução, acesse sua conta ou entre em contato com nosso suporte.",
      },
      {
        question: "Como funciona o reembolso?",
        answer:
          "Após o recebimento e inspeção do produto devolvido, o reembolso será processado em até 10 dias úteis. O valor será estornado na mesma forma de pagamento utilizada na compra. Para pagamentos via boleto ou PIX, o reembolso será feito por transferência bancária para a conta indicada por você.",
      },
      {
        question: "E se o produto chegar com defeito?",
        answer:
          `Se o produto apresentar defeito de fabricação, você tem até 90 dias para solicitar a troca ou reparo. Entre em contato com nosso suporte enviando fotos do defeito e o número do pedido. A ${brand.name} arcará com todos os custos de envio para devolução de produtos defeituosos.`,
      },
    ],
  },
  {
    title: "Responsabilidades e propriedade intelectual",
    items: [
      {
        question: "Quais são as responsabilidades do usuário?",
        answer:
          "Ao utilizar nosso site, você se compromete a fornecer informações verdadeiras e atualizadas, manter a confidencialidade dos dados de acesso à sua conta, não utilizar o site para fins ilegais ou não autorizados, não tentar acessar áreas restritas do sistema, e não reproduzir ou distribuir conteúdo do site sem autorização prévia.",
      },
      {
        question: `Quais são as limitações de responsabilidade da ${brand.name}?`,
        answer:
          `A ${brand.name} se esforça para manter o site disponível e funcionando corretamente, mas não garante que o acesso será ininterrupto ou livre de erros. Não nos responsabilizamos por danos indiretos, incidentais ou consequentes decorrentes do uso ou impossibilidade de uso do site, exceto nos casos previstos em lei.`,
      },
      {
        question: "Como funciona a propriedade intelectual?",
        answer:
          `Todo o conteúdo do site, incluindo textos, imagens, logotipos, designs, fotografias e software, é propriedade da ${brand.name} ou de seus licenciantes e está protegido pelas leis brasileiras de propriedade intelectual. É proibida a reprodução, distribuição ou modificação de qualquer conteúdo sem autorização prévia por escrito.`,
      },
      {
        question: "Qual legislação se aplica a estes termos?",
        answer:
          "Estes Termos e Condições são regidos pelas leis da República Federativa do Brasil. Qualquer litígio decorrente da interpretação ou cumprimento destes termos será submetido ao foro da comarca do domicílio do consumidor, conforme previsto no Código de Defesa do Consumidor.",
      },
    ],
  },
];

const privacyCategories = [
  {
    title: "Coleta de informações",
    items: [
      {
        question: "Quais informações pessoais coletamos?",
        answer:
          "Coletamos informações que você nos fornece diretamente, como nome completo, endereço de e-mail, endereço de entrega, número de telefone e informações de pagamento ao realizar uma compra. Também coletamos dados de navegação, como endereço IP, tipo de navegador, páginas visitadas e tempo de permanência no site, por meio de cookies e tecnologias semelhantes.",
      },
      {
        question: "Como coletamos suas informações?",
        answer:
          "Suas informações são coletadas quando você cria uma conta, realiza uma compra, assina nossa newsletter, preenche formulários em nosso site ou entra em contato com nosso suporte. Também utilizamos cookies e ferramentas de análise para coletar dados de navegação automaticamente durante sua visita ao site.",
      },
      {
        question: "Coletamos dados de menores de idade?",
        answer:
          "Nosso site e serviços não são destinados a menores de 18 anos. Não coletamos intencionalmente informações pessoais de menores. Se tomarmos conhecimento de que coletamos dados de um menor, tomaremos medidas para excluir essas informações de nossos registros o mais rápido possível.",
      },
    ],
  },
  {
    title: "Uso das informações",
    items: [
      {
        question: "Como utilizamos suas informações pessoais?",
        answer:
          "Utilizamos suas informações para processar e entregar seus pedidos, gerenciar sua conta, enviar atualizações sobre o status dos seus pedidos, personalizar sua experiência de compra, enviar comunicações de marketing (com seu consentimento), melhorar nosso site e serviços, e cumprir obrigações legais e regulatórias.",
      },
      {
        question: "Compartilhamos seus dados com terceiros?",
        answer:
          "Compartilhamos suas informações apenas quando necessário para a prestação dos nossos serviços: com operadoras de pagamento para processar transações, com transportadoras para realizar entregas, com prestadores de serviços de TI que nos auxiliam na operação do site, e com autoridades governamentais quando exigido por lei. Nunca vendemos ou alugamos seus dados pessoais a terceiros para fins de marketing.",
      },
      {
        question: "Enviamos comunicações de marketing?",
        answer:
          "Enviamos comunicações de marketing apenas se você tiver dado consentimento explícito, como ao se inscrever em nossa newsletter. Você pode cancelar o recebimento a qualquer momento clicando no link \"descadastrar\" presente em todos os nossos e-mails ou acessando as configurações da sua conta.",
      },
    ],
  },
  {
    title: "Proteção e armazenamento",
    items: [
      {
        question: "Como protegemos seus dados?",
        answer:
          "Adotamos medidas técnicas e organizacionais para proteger suas informações contra acesso não autorizado, perda, alteração ou destruição. Utilizamos criptografia SSL de 256 bits em todas as transmissões de dados, armazenamento seguro com acesso restrito, firewalls e sistemas de detecção de intrusão, além de auditorias regulares de segurança.",
      },
      {
        question: "Por quanto tempo armazenamos seus dados?",
        answer:
          "Mantemos suas informações pessoais apenas pelo tempo necessário para cumprir as finalidades para as quais foram coletadas. Dados de compra são mantidos pelo período exigido por lei para fins fiscais e contábeis. Dados da conta são mantidos enquanto sua conta estiver ativa. Após o encerramento da conta, seus dados são excluídos ou anonimizados em até 90 dias, salvo quando a retenção for necessária por obrigação legal.",
      },
      {
        question: "Onde seus dados são armazenados?",
        answer:
          "Seus dados são armazenados em servidores seguros localizados no Brasil, em conformidade com a Lei Geral de Proteção de Dados (LGPD). Quando necessário transferir dados para fora do país, garantimos que os destinatários adotem padrões adequados de proteção de dados, conforme exigido pela legislação brasileira.",
      },
      {
        question: "Utilizamos cookies?",
        answer:
          "Sim, utilizamos cookies essenciais para o funcionamento do site (como manter itens no carrinho), cookies de desempenho para analisar o tráfego e melhorar o site, cookies de funcionalidade para lembrar suas preferências, e cookies de marketing (apenas com seu consentimento) para exibir anúncios relevantes. Você pode gerenciar suas preferências de cookies a qualquer momento nas configurações do navegador.",
      },
    ],
  },
  {
    title: "Seus direitos",
    items: [
      {
        question: "Quais são meus direitos em relação aos meus dados?",
        answer:
          "De acordo com a LGPD, você tem o direito de acessar seus dados pessoais, corrigir dados incompletos ou desatualizados, solicitar a exclusão dos seus dados, revogar o consentimento para uso dos dados, solicitar a portabilidade dos dados para outro fornecedor, e obter informações sobre com quem seus dados foram compartilhados.",
      },
      {
        question: "Como posso exercer meus direitos?",
        answer:
          `Para exercer qualquer um dos seus direitos, entre em contato com nosso Encarregado de Proteção de Dados pelo e-mail ${brand.privacyEmail} ou através do formulário disponível na seção "Contato" do nosso site. Responderemos à sua solicitação em até 15 dias úteis, conforme previsto na legislação.`,
      },
      {
        question: "Posso solicitar a exclusão da minha conta e dados?",
        answer:
          "Sim, você pode solicitar a exclusão completa da sua conta e dados pessoais a qualquer momento. Para isso, acesse as configurações da sua conta ou entre em contato com nosso suporte. Após a solicitação, seus dados serão excluídos em até 30 dias, exceto informações que precisamos reter por obrigação legal (como dados fiscais de compras realizadas).",
      },
      {
        question: "Esta política pode ser alterada?",
        answer:
          "Podemos atualizar esta Política de Privacidade periodicamente para refletir mudanças em nossas práticas ou na legislação aplicável. Sempre que houver alterações significativas, notificaremos você por e-mail ou através de um aviso em destaque no site. Recomendamos revisar esta página regularmente. A data da última atualização é exibida no topo desta página.",
      },
    ],
  },
];

export const PAGE_SLUGS = ["faq", "contato", "termos", "privacidade"] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

export const defaultPages: Record<PageSlug, PolicyPageContent> = {
  faq: {
    title: "FAQ",
    subtitle:
      "Se você tem alguma dúvida, consulte nossa lista de perguntas frequentes antes de entrar em contato para assistência.",
    categories: faqCategories,
    cta: {
      heading: "Não encontrou o que procurava?",
      text: "Nossa equipe está pronta para ajudar. Entre em contato e responderemos o mais rápido possível.",
    },
  },
  contato: {
    title: "contato",
    subtitle: "tem alguma dúvida, sugestão ou precisa de ajuda? nossa equipe está pronta para atender você.",
    categories: contatoCategories,
    cta: { heading: "prefere falar diretamente conosco?", text: "" },
  },
  termos: {
    title: "Termos e Condições",
    subtitle: `Leia atentamente os termos e condições que regem o uso do nosso site e a realização de compras na ${brand.name}.`,
    categories: termosCategories,
    cta: {
      heading: "Tem alguma dúvida sobre os termos?",
      text: "Nossa equipe jurídica está disponível para esclarecer qualquer ponto destes termos e condições.",
    },
  },
  privacidade: {
    title: "Política de Privacidade",
    subtitle: "Saiba como coletamos, utilizamos e protegemos suas informações pessoais ao navegar e comprar em nosso site.",
    categories: privacyCategories,
    cta: {
      heading: "Ainda tem dúvidas sobre privacidade?",
      text: "Entre em contato com nosso Encarregado de Proteção de Dados para esclarecer qualquer questão sobre o tratamento dos seus dados.",
    },
  },
};
