import type { Messages } from "./en";

/** Brazilian Portuguese UI copy, translated from en.ts. */
export const ptBr: Messages = {
  meta: {
    siteDescription: "Pequenas ferramentas web privadas que funcionam no navegador. Gratuitas para começar, um único pagamento libera tudo.",
    homeOgTitle: "Pequenas ferramentas que fazem uma coisa e fazem bem",
  },
  nav: {
    breadcrumb: "Trilha de navegação",
    home: "Início",
    tools: "Ferramentas",
    language: "Idioma",
  },
  common: {
    backToTop: "Voltar ao topo",
    free: "Grátis",
    oneTime: "pagamento único",
    openTool: "Abrir a ferramenta",
  },
  home: {
    headlineStart: "Pequenas ferramentas que fazem",
    headlineAccent: "uma coisa e fazem bem",
    intro:
      "Cada ferramenta funciona no navegador e guarda os dados no dispositivo: sem conta, sem rastreamento, nada para instalar. Grátis para começar; um único pagamento libera tudo, sem assinatura.",
    primary: "Ver as ferramentas",
    toolsTitle: "As ferramentas",
    soon: "Mais ferramentas estão a caminho. A newsletter anuncia cada uma.",
    principlesTitle: "Como cada ferramenta é feita",
    principles: [
      { title: "Os dados ficam no dispositivo", text: "O que é digitado em uma ferramenta é salvo no navegador, não em um servidor. Limpar os dados do navegador apaga tudo." },
      { title: "Não é preciso ter conta", text: "Basta abrir a página e começar. A liberação do Pro está ligada a uma chave de licença, não a uma senha." },
      { title: "Paga-se uma vez", text: "A versão gratuita é útil por si só. O Pro é um único pagamento pela Stripe, nunca uma assinatura." },
      { title: "Reembolso em até 14 dias", text: "Se o Pro não servir, há reembolso sob solicitação em até 14 dias após a compra." },
    ],
    faqTitle: "Perguntas",
    faq: [
      {
        q: "Onde meus dados ficam guardados?",
        a: "No navegador do dispositivo em que a ferramenta é usada (armazenamento local). Eles não são enviados. As ferramentas Pro podem exportá-los para um arquivo, para backup ou para levá-los a outro dispositivo.",
      },
      {
        q: "Como funciona a liberação do Pro?",
        a: "O pagamento é feito pela Stripe. Depois do pagamento, a ferramenta é liberada nesse navegador e uma chave de licença é exibida. A chave pode ser restaurada em outro dispositivo com o e-mail usado na compra.",
      },
      {
        q: "É uma assinatura?",
        a: "Não. O Pro é um pagamento único por ferramenta. As atualizações futuras dessa ferramenta estão incluídas.",
      },
      {
        q: "Quem faz estas ferramentas?",
        a: "{brand}, um estúdio independente que cria pequenas ferramentas web focadas. Os dados do cartão são tratados pela Stripe e nunca chegam a este site.",
      },
    ],
  },
  tool: {
    freeTitle: "Grátis",
    freeText: "Até {limit} itens, salvos neste navegador.",
    proTitle: "Pro",
    proText: "Sem limite de itens, além de todos os recursos Pro listados. Um pagamento, sem assinatura.",
    buy: "Liberar o Pro por {price}",
    buying: "Abrindo o pagamento…",
    buyError: "Não foi possível abrir o pagamento. Tentar novamente em instantes.",
    secure: "Pagamento pela Stripe. Os dados do cartão nunca chegam a este site.",
    proActive: "O Pro está liberado neste navegador.",
    licenseKey: "Chave de licença",
    copy: "Copiar",
    copied: "Copiada",
    activating: "Confirmando o pagamento…",
    activated: "Obrigado. O Pro está liberado neste navegador.",
    activateError: "Ainda não foi possível confirmar o pagamento. Recarregar esta página em um minuto.",
    restoreTitle: "O Pro já foi comprado?",
    restoreText: "Informar o e-mail usado na compra e um link para liberar este navegador será enviado a ele.",
    restoreKeyText: "Ou colar a chave de licença:",
    restoreEmail: "Endereço de e-mail",
    restoreSend: "Enviar o link",
    restoreSent: "Se existir uma compra para esse endereço, um e-mail com o link de liberação está a caminho.",
    restoreUse: "Liberar",
    restoreBadKey: "Essa chave de licença não é válida.",
    restoreSubject: "Licença Pro do {tool}",
    restoreBody: "Abrir este link no navegador em que o {tool} deve ser liberado:",
    restoreKeyLine: "Chave de licença: {key}",
    restoreIgnore: "Se isso não foi solicitado, ignorar este e-mail.",
    privacyNote: "Tudo o que é digitado aqui fica neste navegador. Nada é enviado.",
    faqTitle: "Perguntas sobre {tool}",
  },
  tools: {
    "shelf-life": {
      tagline: "Saber quando os cosméticos abertos devem ser descartados",
      summary:
        "Registrar cada produto de skincare, maquiagem ou cabelo ao abrir, com o período após a abertura indicado pelo símbolo do pote aberto (6M, 12M…). A lista mostra o que vence em breve, para que nada seja usado depois da data.",
      metaTitle: "Shelf Life: controle de validade de cosméticos (PAO)",
      metaDescription:
        "Acompanhar skincare e maquiagem abertos pelo período após a abertura. Grátis, privado, funciona no navegador. Um único pagamento libera produtos ilimitados, exportação em CSV e lembretes no calendário.",
      proFeatures: ["Produtos ilimitados", "Exportação em CSV", "Lembretes no calendário (.ics) para cada data de validade"],
      app: {
        addTitle: "Adicionar um produto",
        name: "Produto",
        namePlaceholder: "ex.: sérum de vitamina C",
        category: "Tipo",
        categories: { skincare: "Skincare", suncare: "Protetor solar", makeup: "Maquiagem", hair: "Cuidados com o cabelo", fragrance: "Perfume", other: "Outro" },
        opened: "Aberto em",
        pao: "Período após a abertura",
        paoHint: "O número ao lado do símbolo do pote aberto na embalagem.",
        months: { one: "{count} mês", other: "{count} meses" },
        expiry: "Data de validade na embalagem (opcional)",
        add: "Adicionar",
        empty: "Nenhum produto ainda. Adicionar o primeiro acima.",
        listTitle: "Produtos abertos",
        expiresIn: { one: "Usar em até {count} dia", other: "Usar em até {count} dias" },
        expiresToday: "Último dia hoje",
        expiredAgo: { one: "Venceu há {count} dia", other: "Venceu há {count} dias" },
        until: "Até {date}",
        status: { ok: "Em dia", soon: "Em breve", expired: "Vencido" },
        remove: "Remover {name}",
        limitReached: "A versão gratuita guarda {limit} produtos. O Pro remove o limite.",
        exportCsv: "Exportar CSV",
        exportIcs: "Lembretes no calendário",
        proOnly: "Pro",
        counts: { one: "{total} produto · {soon} vencendo em até 30 dias · {expired} vencidos", other: "{total} produtos · {soon} vencendo em até 30 dias · {expired} vencidos" },
      },
      faq: [
        {
          q: "O que é o período após a abertura (PAO)?",
          a: "O símbolo do pote aberto com um número e um M (por exemplo, 12M) indica por quantos meses um produto se conserva depois de aberto. O Shelf Life soma esse prazo à data de abertura.",
        },
        {
          q: "E se a embalagem também tiver data de validade?",
          a: "Informá-la também. O Shelf Life usa a data que vier primeiro.",
        },
        {
          q: "Ele diz se um produto é seguro para usar?",
          a: "Não. Ele só faz as contas de datas a partir do que é informado. Mudança de textura, cheiro ou cor é motivo para parar de usar um produto antes.",
        },
      ],
    },
  },
  success: {
    title: "Pagamento recebido",
  },
  footer: {
    label: "Rodapé",
    blurb:
      "Pequenas ferramentas web privadas da {brand}. As ferramentas funcionam no navegador e guardam os dados no dispositivo. Os pagamentos são feitos pela Stripe.",
    tools: "Ferramentas",
    terms: "Termos de Serviço",
    cookiePolicy: "Política de Cookies",
    cookieSettings: "Configurações de cookies",
  },
  newsletter: {
    title: "Novas ferramentas, quando forem lançadas",
    text: "Um e-mail curto quando a {brand} lançar uma nova ferramenta. Nada além disso.",
    placeholder: "Endereço de e-mail",
    button: "Inscrever-se",
    sending: "Enviando…",
    done: "Quase lá: um link de confirmação foi enviado para esse endereço.",
    error: "Não funcionou. Verificar o endereço e tentar novamente mais tarde.",
    privacy: "Cancelar a inscrição com um clique em qualquer e-mail.",
    confirmSubject: "Confirmar a newsletter da {brand}",
    confirmText: "Foi solicitada, para este endereço, a inscrição nos e-mails de novas ferramentas da {brand}. Nada será enviado se não for confirmada.",
    confirmButton: "Confirmar inscrição",
    confirmIgnore: "Se esta solicitação não foi feita a partir deste endereço, ignorar este e-mail.",
    pageConfirm: "Confirmar os e-mails de novas ferramentas para {email}?",
    confirmedTitle: "Inscrição confirmada",
    confirmedText: "O próximo e-mail chegará quando uma nova ferramenta for lançada.",
    invalidLink: "Este link não é válido ou expirou.",
    welcomeSubject: "Boas-vindas à {brand}",
    welcomeText: "Quando uma nova ferramenta for lançada, ela será anunciada aqui. Estas estão disponíveis hoje:",
    newsSubject: "Novidade na {brand}",
    newsText: "Acabou de ser lançada:",
    footerWhy: "Este e-mail foi enviado porque este endereço se inscreveu na {brand}.",
    unsubscribe: "Cancelar inscrição",
    open: "Abrir a ferramenta",
  },
  cookieBanner: {
    label: "Consentimento de cookies",
    title: "Cookies neste site.",
    body: "Apenas os cookies necessários ao funcionamento do site são usados. Cookies opcionais de análise ou publicidade nunca são definidos sem aceitação. Os detalhes estão na <link>Política de Cookies</link>.",
    decline: "Recusar",
    accept: "Aceitar",
  },
  install: {
    label: "Instalar o aplicativo",
    title: "Instalar {brand}",
    body: "Adicionar à tela inicial para abrir as ferramentas com um toque, em tela cheia.",
    ios: "Tocar em Compartilhar e depois em “Adicionar à Tela de Início”.",
    install: "Instalar",
    later: "Agora não",
  },
  legal: {
    lastUpdated: "Última atualização: {date}",
    terms: {
      title: "Termos de Serviço",
      description: "Os termos que se aplicam ao uso da {brand} e de suas ferramentas e à compra de uma licença Pro.",
      intro:
        "Estes termos se aplicam a qualquer pessoa que use a {brand} (o “site”). Usar o site significa aceitá-los. Se não forem aceitáveis, o site não deve ser usado.",
      sections: [
        {
          h: "1. O que o site oferece",
          p: [
            "A {brand} publica pequenas ferramentas web que funcionam no navegador. Cada ferramenta tem uma versão gratuita e uma licença Pro opcional, vendida como pagamento único por ferramenta.",
          ],
        },
        {
          h: "2. Dados informados nas ferramentas",
          p: [
            "As ferramentas guardam o que é informado nelas no navegador do dispositivo em uso (armazenamento local). Isso não é enviado à {brand}. Limpar os dados do site no navegador, ou usar outro navegador ou dispositivo, significa que esses dados não estarão disponíveis ali; os recursos de exportação do Pro permitem manter uma cópia.",
          ],
        },
        {
          h: "3. Compra do Pro",
          p: [
            "Os pagamentos são processados pela Stripe, que trata os dados do cartão conforme seus próprios termos e sua própria política de privacidade; os dados do cartão nunca chegam à {brand}. O preço exibido antes do pagamento é o total cobrado, mais eventuais impostos que a Stripe acrescente conforme o país do comprador. Depois do pagamento, o Pro é liberado no navegador usado e uma chave de licença é fornecida. A {brand} guarda o endereço de e-mail informado na compra, a ferramenta adquirida, o valor e a data, para entregar e restaurar a licença e manter os registros contábeis.",
          ],
        },
        {
          h: "4. Licença",
          p: [
            "Uma licença Pro é pessoal e cobre a ferramenta para a qual foi comprada, nos dispositivos da pessoa ou da empresa que a comprou, incluindo as atualizações futuras dessa ferramenta. Não é permitido compartilhar publicamente uma chave de licença nem revendê-la.",
          ],
        },
        {
          h: "5. Reembolsos",
          p: [
            "Um reembolso integral está disponível sob solicitação em até 14 dias após a compra, sem necessidade de justificativa, respondendo ao recibo de pagamento. Uma licença reembolsada deixa de liberar o Pro. Isso não limita nenhum direito legal do comprador.",
          ],
        },
        {
          h: "6. Apenas informação, não aconselhamento profissional",
          p: [
            "As ferramentas fazem cálculos simples a partir do que é informado. Elas não constituem aconselhamento médico, jurídico, financeiro ou de outra natureza profissional. As ferramentas de skincare não dizem se um produto é seguro para usar; mudanças de textura, cheiro ou cor, ou qualquer reação na pele, são motivos para parar de usar um produto e consultar um profissional qualificado.",
          ],
        },
        {
          h: "7. Uso aceitável",
          p: [],
          ul: [
            "Não usar o site para nada ilegal, fraudulento ou prejudicial.",
            "Não tentar danificar ou sobrecarregar o site ou seus sistemas, nem obter acesso não autorizado a eles.",
            "Não tentar contornar a liberação do Pro nem gerar chaves de licença.",
          ],
        },
        {
          h: "8. Propriedade intelectual",
          p: [
            "As ferramentas, os textos e o design pertencem à {brand}. Os dados informados em uma ferramenta pertencem à pessoa que os informou.",
          ],
        },
        {
          h: "9. Responsabilidade",
          p: [
            "As ferramentas são fornecidas “no estado em que se encontram”. Na medida permitida pela lei, a {brand} não responde por perdas decorrentes da confiança nos resultados de uma ferramenta, de dados perdidos quando os dados do navegador são limpos ou da indisponibilidade do site, e sua responsabilidade total se limita ao valor pago pela licença em questão. Nada nestes termos limita direitos que não possam ser limitados pela legislação de defesa do consumidor do país de residência do usuário.",
          ],
        },
        {
          h: "10. Privacidade e cookies",
          p: ["O uso de cookies e do armazenamento do navegador é explicado na <link>Política de Cookies</link>."],
        },
        {
          h: "11. Alterações nestes termos",
          p: [
            "Estes termos podem ser atualizados de tempos em tempos. A data no topo desta página indica a versão mais recente, que vale a partir do momento da publicação. Uma compra é regida pela versão em vigor no dia em que foi feita.",
          ],
        },
      ],
    },
    cookies: {
      title: "Política de Cookies",
      description: "Quais cookies a {brand} usa, para quê, e como aceitá-los ou recusá-los.",
      intro: "Cookies são pequenos arquivos de texto que um site guarda no navegador. Esta página explica quais cookies a {brand} usa e como controlá-los.",
      setTitle: "Cookies definidos por este site",
      setIntro: "O site só define os cookies de que precisa para funcionar. Não usa cookies de análise, de publicidade nem de redes sociais.",
      caption: "Cookies definidos pela {brand}",
      columns: { name: "Nome", purpose: "Finalidade", type: "Tipo", duration: "Duração" },
      rows: {
        consent: {
          purpose: "Lembra se os cookies foram aceitos ou recusados, para que o aviso não apareça em todas as páginas.",
          type: "Estritamente necessário",
          duration: "6 meses",
        },
        install: {
          purpose: "Definido apenas quando se toca em “Agora não” na sugestão de instalação exibida em celulares, para que ela não apareça de novo.",
          type: "Estritamente necessário",
          duration: "30 dias",
        },
        admin: {
          purpose: "Mantém o administrador do site conectado à área de administração privada. Nunca é definido para visitantes.",
          type: "Estritamente necessário",
          duration: "Até 12 horas",
        },
      },
      sections: [
        {
          h: "Dados guardados no navegador",
          p: [
            "Cada ferramenta salva o que é informado nela, e uma chave de licença Pro, no armazenamento local do navegador. Isso não é um cookie e nunca é enviado à {brand}; fica no dispositivo até ser apagado na ferramenta ou ao limpar os dados do site no navegador.",
          ],
        },
        {
          h: "Cookies opcionais",
          p: [
            "Nenhum cookie opcional está em uso hoje. Se cookies de análise ou de publicidade forem adicionados no futuro, esta página os listará primeiro, e eles só serão definidos depois que o visitante tocar em “Aceitar” no aviso de cookies. Recusar não afeta o funcionamento do site.",
          ],
        },
        {
          h: "Contagem de visitas sem cookies",
          p: [
            "Cada visualização de página registra a página, o idioma, o tipo de dispositivo e o site de onde o visitante veio. Nenhum cookie é usado e nenhum endereço IP é guardado; um hash de mão única que muda todos os dias serve apenas para contar visitantes únicos, de modo que um visitante não pode ser acompanhado de um dia para o outro.",
          ],
        },
        {
          h: "Pagamento pela Stripe",
          p: [
            "Comprar o Pro abre uma página de pagamento operada pela Stripe, que define ali seus próprios cookies para processar o pagamento e prevenir fraudes. Esses cookies são regidos pelas políticas de cookies e de privacidade da Stripe.",
          ],
        },
        {
          h: "Alterar a escolha",
          p: [
            "A escolha pode ser alterada a qualquer momento em <settings>Configurações de cookies</settings>, também disponível no fim de todas as páginas. Os navegadores também permitem bloquear ou apagar cookies em suas configurações; bloquear cookies estritamente necessários pode impedir o funcionamento de partes do site.",
          ],
        },
        {
          h: "Mais informações",
          p: [
            "As regras de uso do site estão nos <link>Termos de Serviço</link>. Esta política pode ser atualizada; a data no topo indica a versão mais recente.",
          ],
        },
      ],
    },
  },
};
