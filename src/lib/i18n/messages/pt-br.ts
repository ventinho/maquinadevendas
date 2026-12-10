import type { Messages } from "./en";

/** Português do Brasil. */
export const ptBr: Messages = {
  meta: {
    siteDescription: "Comparativos objetivos, lado a lado, de software empresarial e produtos de bem-estar.",
    homeOgTitle: "Comparativos de produtos lado a lado",
  },
  nav: {
    sections: "Seções",
    breadcrumb: "Trilha de navegação",
    home: "Início",
    language: "Idioma",
  },
  search: {
    label: "Buscar produtos",
    placeholder: "Buscar produtos…",
    empty: "Nenhum produto encontrado.",
    open: "Abrir busca",
    close: "Fechar busca",
  },
  niches: {
    "b2b-saas": {
      name: "Software empresarial",
      title: "Software empresarial, comparado",
      scope: "Ferramentas de IA, produtividade, hospedagem, contabilidade e automação para equipes pequenas, comparadas por preço, limites e contrapartidas.",
    },
    "womens-wellness": {
      name: "Bem-estar e skincare",
      title: "Bem-estar e skincare, comparados",
      scope:
        "Skincare por ingrediente, bem-estar do dia a dia, maternidade prática e produtos de organização, comparados pelo que contêm e por a quem se adequam.",
    },
  },
  disclosure: {
    label: "Aviso de afiliados",
    title: "Aviso de afiliados:",
    body: "O {brand} pode receber uma comissão quando uma compra é feita por meio dos links desta página. As comissões nunca alteram quais produtos são listados, a ordem deles nem os fatos exibidos.",
  },
  common: {
    seeOffer: "Ver oferta",
    bestFor: "Ideal para",
    strengths: "Pontos fortes",
    tradeoffs: "Contrapartidas",
    product: { one: "produto", other: "produtos" },
    category: { one: "categoria", other: "categorias" },
  },
  home: {
    headlineStart: "Encontre o produto certo,",
    headlineAccent: "lado a lado",
    intro:
      "Uma tabela clara por categoria: os mesmos fatos para cada produto, a principal contrapartida dita sem rodeios e um link direto para a oferta. Sem notas, e as comissões nunca mudam a ordem.",
    browseOffers: "Ver ofertas atuais",
    compareFirst: "Comparar software empresarial",
    stats: { products: "Produtos comparados", categories: "Categorias", niches: "Nichos" },
    offersTitle: "Ofertas atuais, das mais recentes às mais antigas",
    offersNote: "Os links das ofertas são links de afiliado. Os preços vêm da página do fornecedor no momento em que o item foi escrito e podem mudar.",
    noOffers: "Os primeiros produtos estão em análise.",
    sampleData: "Dados de exemplo: produtos, preços e especificações são fictícios.",
    browseTitle: "Ou comece por uma tabela de categoria",
    comingSoon: "Os primeiros comparativos chegam em breve.",
    openComparisons: "Abrir os comparativos",
    methodTitle: "Como cada comparativo é feito",
    methodIntro: "As mesmas regras valem para todas as categorias, de modo que uma tabela pode ser lida com confiança de relance e as ofertas podem ser conferidas com ela.",
    method: [
      { title: "Os mesmos fatos, todos os produtos", text: "Cada linha é um fato, preenchido com base nas especificações publicadas de todos os produtos da tabela." },
      {
        title: "Contrapartidas ditas sem rodeios",
        text: "Cada produto lista o que faz bem e o que deixa de oferecer, de modo que a escolha certa depende das necessidades de quem lê.",
      },
      {
        title: "A ordem nunca é vendida",
        text: "As tabelas das categorias são em ordem alfabética e a lista de ofertas vai das mais recentes às mais antigas. As comissões de afiliados nunca mudam o que é exibido nem onde.",
      },
      { title: "As ofertas são identificadas", text: "Todo link de oferta é marcado como patrocinado e vem precedido do aviso de afiliados na página." },
    ],
    faqTitle: "Perguntas sobre como isto funciona",
    faq: [
      {
        q: "Como este site ganha dinheiro?",
        a: "Os links das ofertas são links de afiliado. Uma comissão pode ser paga quando uma compra é feita por meio de um deles. As comissões nunca alteram quais produtos são listados, a ordem deles nem os fatos exibidos.",
      },
      {
        q: "Como os produtos são escolhidos e descritos?",
        a: "Os itens são compilados a partir das especificações e das páginas de preços dos fornecedores. Cada item lista suas especificações, pontos fortes, contrapartidas e a quem se adequa, e todos os produtos de uma categoria ficam em uma única tabela para que os fatos se alinhem.",
      },
      {
        q: "Os preços são atuais?",
        a: "Os preços são os exibidos pelo fornecedor quando o item foi escrito. Eles podem mudar, portanto convém conferir a página do fornecedor aberta pelo link da oferta antes de comprar.",
      },
      {
        q: "Há notas ou avaliações?",
        a: "Não. Não há pontuações, estrelas nem avaliações de usuários. Cada item informa especificações, contrapartidas e a quem o produto se adequa.",
      },
      {
        q: "O que acontece quando se clica em um link de oferta?",
        a: "O link passa por um redirecionamento rastreado e depois abre a página do fornecedor. O clique é contabilizado junto com a página de origem, a string de user-agent do navegador e, quando configurado, um hash com sal do endereço IP. Nenhum dado de compra, de conta ou de contato é coletado neste site.",
      },
      {
        q: "O conteúdo de bem-estar é aconselhamento médico?",
        a: "Não. Os itens de skincare e bem-estar descrevem ingredientes e características dos produtos em termos gerais e não constituem aconselhamento médico. Um profissional qualificado é a fonte adequada para questões de saúde.",
      },
    ],
    ctaTitle: "Reduza a lista de candidatos e vá até a oferta.",
    ctaText: "Escolha uma categoria e leia uma tabela de cima a baixo.",
  },
  // Client-side home widgets (showcase, offer finder, sticky bar).
  homeUi: {
    browseOffers: "Ver ofertas atuais",
    seeOffer: "Ver oferta",
    bestFor: "Ideal para:",
    chooseNiche: "Escolha um nicho",
    readComparison: "Ler o comparativo",
    sampleProduct: "Dados de exemplo: este produto e este preço são fictícios.",
    moreIn: "Mais em {niche}",
    preparing: "Os comparativos de {niche} estão sendo preparados.",
    openCategory: "Abrir a categoria",
    finderLabel: "O que você precisa? Escolha uma categoria para filtrar as ofertas.",
    allOffers: "Todas as ofertas",
    showing: "Mostrando {shown} de {total} ofertas",
    fullComparison: "Comparativo completo",
    sampleFictional: "Dados de exemplo: produto e preço fictícios.",
    noOffersInCategory: "Ainda não há ofertas nesta categoria.",
  },
  photo: {
    alt: "Um notebook, um celular e fones de ouvido sem fio dispostos lado a lado sobre uma mesa, sob luz violeta",
    title: "Todos os produtos, apresentados do mesmo jeito",
    body: "Software e produtos de bem-estar ficam lado a lado em uma tabela por categoria, com os mesmos fatos em cada linha, para que as diferenças sejam fáceis de ver.",
  },
  niche: {
    empty: "Ainda não há comparativos publicados nesta seção. Novas categorias aparecem aqui assim que forem analisadas.",
    compared: "{tab}: comparativo",
    alphabetical: "Em ordem alfabética · A ordem não é paga",
    sampleData: "Dados de exemplo: produtos, preços e especificações são fictícios",
    caption: "{tab}: produtos comparados",
    loading: "Carregando o comparativo",
    categories: "Categorias",
    // {count} = number, {products} = the plural word, {facts} = a list joined in this language, {total} = number of facts.
    scopeNone: "{count} {products} em comparação, com a principal contrapartida de cada um.",
    scopeFew: "{count} {products} em comparação quanto a {facts}, além da principal contrapartida de cada um.",
    scopeMany: "{count} {products} em comparação quanto a {total} fatos, entre eles {facts}, além da principal contrapartida de cada um.",
  },
  table: {
    yes: "Sim",
    no: "Não",
    included: "incluído",
    notIncluded: "não incluído",
    notStated: "— não informado ou não aplicável",
  },
  diff: {
    toggle: "Mostrar só as diferenças",
    identical: { one: "({n} linha idêntica)", other: "({n} linhas idênticas)" },
  },
  product: {
    metaTitle: "{title}: preço, especificações e contrapartidas",
    price: "Preço",
    notStated: "Não informado",
    compareOther: "Comparar com outras opções de {tab}",
    sample: "Dados de exemplo: este produto, o preço e as especificações são fictícios.",
    specs: "Especificações",
    included: "Incluído",
    notIncluded: "Não incluído",
    strengthsAndTradeoffs: "Pontos fortes e contrapartidas",
    faq: "Perguntas e respostas",
    updated: "Atualizado em {date}",
    compareWith: "Comparar com outros produtos de {tab}",
    versus: "{a} vs {b}",
    alternatives: "Alternativas a {title}",
  },
  compare: {
    metaTitle: "{a} vs {b}: preço, especificações e compensações",
    metaDescription: "{a} e {b} lado a lado: preço, especificações, pontos fortes e compensações, conforme as informações publicadas pelos fornecedores.",
    intro: "Os dois produtos estão em {tab}. A tabela coloca os mesmos dados lado a lado. Nenhum vencedor é escolhido, porque a opção certa depende da necessidade.",
    caption: "Comparação de {a} e {b}",
    fitsTitle: "Qual serve para quem",
    fitsNote: "Cada produto é descrito conforme o perfil para o qual aparece como mais indicado.",
    viewProduct: "Ver {title}",
    moreTitle: "Mais comparações de {tab}",
    altMetaTitle: "Alternativas a {title}: preço, especificações e compensações",
    altMetaDescription: "Outros produtos de {tab} para considerar ao lado de {title}, com preço, perfil mais indicado de cada um e uma comparação lado a lado.",
    altHeading: "Alternativas a {title}",
    altIntro: "Outros produtos de {tab}, em ordem alfabética. As comissões nunca mudam a ordem.",
  },
  links: {
    title: "Produtos dos vídeos",
    intro: "Todos os produtos mostrados nos vídeos da {brand}, do mais recente ao mais antigo. Cada um abre o preço, as especificações e os prós e contras.",
    empty: "Nenhum vídeo de produto foi publicado ainda.",
  },
  tools: {
    title: "Ferramentas gratuitas",
    intro: "Pequenas calculadoras e verificadores que funcionam no navegador. Nada é salvo ou enviado, e não é preciso se cadastrar.",
    open: "Abrir ferramenta",
    products: { details: "Ver preço, especificações e trade-offs" },
    saas: {
      name: "Calculadora de custo de SaaS",
      description: "Some várias assinaturas de software, compare a cobrança mensal e anual e veja o custo por usuário.",
      intro: "Informe as ferramentas que uma equipe paga. O preço mensal é o preço de tabela na cobrança mensal; as ferramentas cobradas anualmente recebem o desconto abaixo.",
      team: "Tamanho da equipe (usuários)",
      discount: "Desconto na cobrança anual (%)",
      discountHint: "Cada fornecedor define seu próprio desconto; a página de preços de cada ferramenta mostra o valor real.",
      toolsTitle: "Ferramentas",
      toolName: "Nome da ferramenta",
      defaultName: "Ferramenta {n}",
      price: "Preço mensal",
      pricing: "Modelo de preço",
      perSeat: "Por usuário",
      flat: "Valor fixo",
      billing: "Cobrança",
      monthly: "Mensal",
      annual: "Anual",
      add: "Adicionar ferramenta",
      remove: "Remover {name}",
      resultsTitle: "Resultados",
      monthlyTotal: "Por mês",
      annualTotal: "Por ano",
      perSeatCost: "Por usuário, por mês",
      saving: "Economia com a cobrança anual, por ano",
      note: "Os preços usam a moeda informada. Impostos, taxas de uso e complementos não estão incluídos.",
      productsTitle: "Software empresarial para comparar",
      productsIntro: "Produtos publicados nas comparações de software empresarial. Os preços são os rótulos salvos com cada produto e podem mudar.",
    },
    skin: {
      name: "Verificador de combinações de skincare",
      description: "Marque os ativos de uma rotina e veja as orientações gerais para combiná-los.",
      intro: "Marque os ativos cosméticos de uma rotina. As notas abaixo resumem orientações gerais e amplamente divulgadas sobre como combinar produtos cosméticos.",
      pick: "Ativos da rotina",
      resultsTitle: "Notas de combinação",
      none: "Marque dois ou mais ativos para ver as notas de combinação.",
      noPair: "Não há nota específica para esta combinação.",
      levels: { ok: "Costumam ser combinados", care: "Usar com cuidado", separate: "Costumam ser separados" },
      actives: {
        retinoid: "Retinol / retinoides",
        aha: "AHA (ácido glicólico, lático)",
        bha: "BHA (ácido salicílico)",
        vitc: "Vitamina C (ácido L-ascórbico)",
        bpo: "Peróxido de benzoíla",
        niacinamide: "Niacinamida",
        azelaic: "Ácido azelaico",
        hyaluronic: "Ácido hialurônico",
        peptides: "Peptídeos",
        sunscreen: "Protetor solar",
      },
      rules: {
        "retinoid-exfoliant": "Esfoliantes fortes e retinoides juntos podem somar irritação. Costumam ser alternados, por exemplo um de manhã e outro à noite, ou em noites diferentes.",
        "retinoid-bpo": "O peróxido de benzoíla pode degradar alguns retinoides, e ambos podem ressecar a pele. Costumam ser usados em horários diferentes do dia ou em dias alternados.",
        "vitc-bpo": "O peróxido de benzoíla é um ingrediente oxidante e pode degradar a vitamina C. Costumam ser usados em horários diferentes do dia.",
        "retinoid-vitc": "Um padrão comum é vitamina C de manhã e retinoide à noite, o que também limita a irritação.",
        "retinoid-azelaic": "Ambos podem causar ressecamento ou ardência no início. O mais comum é começar por um só e introduzir o segundo aos poucos.",
        "aha-bha": "Sobrepor dois ácidos esfoliantes aumenta a chance de irritação. A orientação usual é um ácido esfoliante por vez, algumas noites por semana.",
        "exfoliant-vitc": "Os dois são ácidos e, juntos, podem arder. Costumam ser separados: vitamina C de manhã e esfoliante à noite.",
        "exfoliant-bpo": "Ácidos esfoliantes e peróxido de benzoíla podem ressecar a pele. Muitas rotinas os usam em dias alternados.",
        "azelaic-exfoliant": "O ácido azelaico com um ácido esfoliante pode somar irritação. Alternar as noites é uma forma comum de limitá-la.",
        "peptides-acids": "Produtos muito ácidos podem interferir em algumas fórmulas de peptídeos, por isso os peptídeos costumam ser aplicados em outro horário do dia.",
        "vitc-niacinamide": "São muito usadas juntas. O conselho antigo de mantê-las separadas é hoje considerado, em geral, ultrapassado para as fórmulas modernas.",
        "niacinamide-actives": "A niacinamida costuma ser combinada com retinoides, ácidos esfoliantes e ácido azelaico; as fórmulas frequentemente a incluem junto deles.",
        "hyaluronic-any": "O ácido hialurônico é um umectante comumente sobreposto a outros ativos, geralmente sobre a pele úmida e antes de um hidratante mais denso.",
      },
      sun: {
        needed: "Retinoides e ácidos esfoliantes costumam ser seguidos de protetor solar de amplo espectro todos os dias. Nesta rotina o protetor solar não está marcado.",
        ok: "O protetor solar entra por último na rotina da manhã e, em geral, é reaplicado em períodos mais longos ao ar livre.",
      },
      disclaimer: "Informação cosmética geral, não um conselho pessoal. Teste um produto novo primeiro em uma área pequena e consulte um dermatologista ou farmacêutico em caso de condições de pele ou produtos com prescrição.",
      productsTitle: "Produtos de skincare para comparar",
      productsIntro: "Produtos de skincare publicados nas comparações, com ingredientes e trade-offs. Os preços são os rótulos salvos com cada produto.",
    },
  },
  footer: {
    label: "Rodapé",
    tools: "Ferramentas gratuitas",
    blurb:
      "Comparativos lado a lado feitos a partir de especificações publicadas. Os produtos são listados em ordem alfabética; a posição nunca é vendida. Alguns links são links de afiliado, que podem render uma comissão sem custo extra para o comprador.",
    comparisons: "Comparativos",
    terms: "Termos de Uso",
    cookiePolicy: "Política de Cookies",
    cookieSettings: "Configurações de cookies",
  },
  cookieBanner: {
    label: "Consentimento de cookies",
    title: "Cookies neste site.",
    body: "Só são usados os cookies necessários para o funcionamento do site. Cookies opcionais de análise ou de publicidade nunca são definidos sem aceitação. Os detalhes estão na <link>Política de Cookies</link>.",
    decline: "Recusar",
    accept: "Aceitar",
  },
  install: {
    label: "Instalar o aplicativo",
    title: "Instalar o {brand}",
    body: "Adicione à tela inicial para abrir os comparativos com um toque, em tela cheia.",
    ios: "Toque em Compartilhar e depois em “Adicionar à Tela de Início”.",
    install: "Instalar",
    later: "Agora não",
  },
  legal: {
    lastUpdated: "Última atualização: {date}",
    terms: {
      title: "Termos de Uso",
      description: "Os termos que se aplicam ao uso do {brand}, de seus comparativos e de seus links de afiliado.",
      intro:
        "Estes termos se aplicam a qualquer pessoa que use o {brand} (o “site”). Usar o site significa aceitá-los. Se não forem aceitáveis, o site não deve ser usado.",
      sections: [
        {
          h: "1. O que o site faz",
          p: [
            "O {brand} publica comparativos, lado a lado, de software empresarial e de produtos de bem-estar, skincare e uso doméstico, elaborados a partir de informações que os fabricantes desses produtos divulgam. O site não vende nada por conta própria e não processa pagamentos.",
          ],
        },
        {
          h: "2. Apenas informação, não aconselhamento profissional",
          p: [
            "Os comparativos são informações gerais. Não constituem aconselhamento financeiro, jurídico, tributário, técnico ou médico e não levam em conta as circunstâncias pessoais de ninguém. O conteúdo de bem-estar e skincare não diagnostica, trata nem previne qualquer condição; quem tiver uma questão de saúde, uma alergia conhecida, ou estiver grávida ou amamentando, deve consultar um profissional qualificado antes de usar um produto.",
          ],
        },
        {
          h: "3. Links de afiliado",
          p: [
            "Alguns links do site são links de afiliado. Quando uma compra é feita após seguir um deles, o {brand} pode receber uma comissão do vendedor ou de uma rede de afiliados, sem custo extra para o comprador. As comissões nunca decidem quais produtos são listados nem como são comparados, e a posição no site não é vendida. Os links de afiliado são identificados por um aviso antes de qualquer oferta.",
          ],
        },
        {
          h: "4. Precisão e alterações",
          p: [
            "Preços, planos, ingredientes e funcionalidades mudam com frequência e podem variar conforme o país. O site procura ser preciso e atualizado, mas não pode garantir que todos os detalhes estejam completos ou atuais no momento da leitura. O site do próprio vendedor é a referência para o preço final e as condições antes de qualquer compra.",
          ],
        },
        {
          h: "5. Sites e compras de terceiros",
          p: [
            "Os links de oferta levam a sites operados por outras empresas. Qualquer compra, assinatura, reembolso ou pedido de suporte ocorre entre o comprador e essa empresa, de acordo com os termos e a política de privacidade dela. O {brand} não tem controle sobre esses sites e não se responsabiliza pelo conteúdo, pelos produtos ou pelos serviços deles.",
          ],
        },
        {
          h: "6. Uso aceitável",
          p: [],
          ul: [
            "Não usar o site para nada ilícito, fraudulento ou prejudicial.",
            "Não tentar danificar, sobrecarregar ou obter acesso não autorizado ao site ou aos seus sistemas.",
            "Não copiar automaticamente o conteúdo do site em uma escala que afete o seu funcionamento, nem republicá-lo como um todo.",
            "Não gerar cliques falsos em links de afiliado.",
          ],
        },
        {
          h: "7. Propriedade intelectual",
          p: [
            "Os textos, as tabelas comparativas e o design do site pertencem ao {brand}. Citações curtas com um link para a página de origem são bem-vindas. Nomes de produtos, logotipos e imagens pertencem aos respectivos titulares e são usados apenas para identificar os produtos comparados.",
          ],
        },
        {
          h: "8. Responsabilidade",
          p: [
            "O site é fornecido “no estado em que se encontra”. Na medida em que a lei permitir, o {brand} não responde por qualquer perda decorrente da confiança em seu conteúdo, de compras feitas em sites de terceiros ou da indisponibilidade do site. Nada nestes termos limita qualquer direito que não possa ser limitado pela legislação de defesa do consumidor do país de residência do usuário.",
          ],
        },
        {
          h: "9. Privacidade e cookies",
          p: ["O modo como os cookies são usados, e como aceitá-los ou recusá-los, é explicado na <link>Política de Cookies</link>."],
        },
        {
          h: "10. Alterações destes termos",
          p: [
            "Estes termos podem ser atualizados de tempos em tempos. A data no topo desta página indica a versão mais recente, que vale a partir do momento em que é publicada.",
          ],
        },
      ],
    },
    cookies: {
      title: "Política de Cookies",
      description: "Quais cookies o {brand} usa, por quê, e como aceitá-los ou recusá-los.",
      intro: "Cookies são pequenos arquivos de texto que um site armazena no navegador. Esta página explica quais cookies o {brand} usa e como controlá-los.",
      setTitle: "Cookies definidos por este site",
      setIntro: "O site define apenas os cookies de que precisa para funcionar. Não usa cookies de análise, de publicidade nem de redes sociais.",
      caption: "Cookies definidos pelo {brand}",
      columns: { name: "Nome", purpose: "Finalidade", type: "Tipo", duration: "Duração" },
      rows: {
        consent: {
          purpose: "Lembra se os cookies foram aceitos ou recusados, para que o aviso não seja exibido em todas as páginas.",
          type: "Estritamente necessário",
          duration: "6 meses",
        },
        install: {
          purpose: "Definido apenas quando se toca em “Agora não” na sugestão de instalação exibida em celulares, para que ela não apareça de novo.",
          type: "Estritamente necessário",
          duration: "30 dias",
        },
        admin: {
          purpose: "Mantém o administrador do site conectado à área administrativa privada. Nunca é definido para visitantes.",
          type: "Estritamente necessário",
          duration: "Até 12 horas",
        },
      },
      sections: [
        {
          h: "Cookies opcionais",
          p: [
            "Hoje nenhum cookie opcional está em uso. Se cookies de análise ou de publicidade forem adicionados no futuro, esta página os listará antes, e eles só serão definidos depois que o visitante tocar em “Aceitar” no aviso de cookies. Recusar não afeta o funcionamento do site.",
          ],
        },
        {
          h: "Contagem de cliques sem cookies",
          p: [
            "Quando um link de oferta é seguido, o site registra o clique em seu próprio servidor para contar quais comparativos são úteis. Nenhum cookie é usado para isso. O endereço IP do visitante não é armazenado; apenas um hash unidirecional dele é guardado, junto com o tipo de navegador e a página de onde veio o clique.",
            "As visitas são contadas da mesma forma: cada página vista registra a página, o idioma, o tipo de dispositivo e o site de onde o visitante veio. Nenhum cookie é usado e nenhum endereço IP é guardado; uma impressão unidirecional que muda todos os dias serve apenas para contar visitantes únicos, de modo que um visitante não pode ser acompanhado de um dia para o outro.",
          ],
        },
        {
          h: "Cookies em sites de vendedores e de redes de afiliados",
          p: [
            "Depois que um link de oferta é seguido, o visitante está no site de outra empresa. Esse vendedor, ou a rede de afiliados que rastreia a indicação, pode definir ali os próprios cookies, por exemplo para atribuir a venda ao {brand}. Esses cookies são regidos pelas políticas de cookies e de privacidade do site que os define e podem ser controlados lá.",
          ],
        },
        {
          h: "Alterar a escolha",
          p: [
            "A escolha pode ser alterada a qualquer momento em <settings>Configurações de cookies</settings>, também disponível no rodapé de todas as páginas. Os navegadores também podem bloquear ou apagar cookies em suas configurações; bloquear cookies estritamente necessários pode impedir o funcionamento de partes do site.",
          ],
        },
        {
          h: "Mais informações",
          p: [
            "As regras de uso do site estão nos <link>Termos de Uso</link>. Esta política pode ser atualizada; a data no topo indica a versão mais recente.",
          ],
        },
      ],
    },
  },
};
