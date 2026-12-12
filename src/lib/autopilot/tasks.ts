import type { Prisma } from "@prisma/client";

export type TaskResult = { status: "SUCCESS" | "SKIPPED" | "FAILED"; summary: string; detail?: Prisma.InputJsonValue };

export type Task = {
  key: string;
  action: string;
  name: string;
  description: string;
  everyMin: number;
  /** Rough API cost of one run; the scheduler skips the task when it would cross the daily budget. */
  estCostUsd: number;
  run: () => Promise<TaskResult>;
};

// Order = priority within a tick. Implementations load lazily (the video one pulls in next/og and ffmpeg helpers).
export const TASKS = [
  {
    key: "osm-businesses",
    action: "import_osm_businesses",
    name: "Lista de empresas",
    description: "Uma vez por mês e por país, descarrega o mapa do OpenStreetMap (Geofabrik) e guarda as empresas com website que a prospeção usa. Não gasta créditos da API.",
    everyMin: 60,
    estCostUsd: 0,
    run: async () => (await import("@/lib/outreach/osm-import")).importNextCountry(),
  },
  {
    key: "prospector",
    action: "prospect_and_draft",
    name: "Prospeção B2B",
    description: "Procura empresas que usariam o software publicado, lê o site, guarda só o email geral da empresa e escreve o email, que é enviado logo por SMTP (com opt-out e morada). Limites: OUTREACH_MAX_DRAFTS_PER_DAY e OUTREACH_MAX_DAILY_SENDS.",
    everyMin: 120,
    estCostUsd: 0.12,
    run: async () => (await import("@/lib/outreach/prospect")).prospectOnce(),
  },
  {
    key: "image-finder",
    action: "fill_missing_images",
    name: "Imagens em falta",
    description: "Guarda no site uma cópia da imagem de cada produto (a do vendedor ou a da página de vendas), para não partir quando o vendedor muda o endereço. Não gasta créditos da API.",
    everyMin: 360,
    estCostUsd: 0,
    run: async () => (await import("./jobs")).fillMissingImages(),
  },
  {
    key: "video-maker",
    action: "generate_missing_video",
    name: "Vídeos em falta",
    description: "De hora a hora gera até 3 vídeos (voz em inglês e música) de produtos publicados que ainda não têm. Os agentes Instagram, TikTok e YouTube publicam-nos depois.",
    everyMin: 60,
    estCostUsd: 0.09,
    run: async () => (await import("./jobs")).videoForMissingProduct(),
  },
  {
    key: "link-auditor",
    action: "audit_links",
    name: "Auditoria de links",
    description: "Verifica se os links de afiliado e as imagens dos produtos publicados ainda respondem. Não gasta créditos da API.",
    everyMin: 1440,
    estCostUsd: 0,
    run: async () => (await import("./jobs")).auditLinks(),
  },
  {
    key: "comparison-refresher",
    action: "propose_comparison",
    name: "Atualizar comparações",
    description: "Reescreve o texto da comparação mais antiga (com mais de 30 dias) como proposta. O texto publicado só muda quando a aplica.",
    everyMin: 1440,
    estCostUsd: 0.06,
    run: async () => (await import("./jobs")).proposeOldestComparison(),
  },
  {
    key: "faq-writer",
    action: "write_faq",
    name: "Perguntas frequentes",
    description: "Escreve 3 a 5 perguntas e respostas por produto publicado, só com os factos da ficha, e volta a escrevê-las quando a ficha muda. O tradutor trata das outras línguas.",
    everyMin: 60,
    estCostUsd: 0.1,
    run: async () => (await import("@/lib/faq")).fillMissingFaqs(),
  },
  {
    key: "translator",
    action: "translate_missing",
    name: "Traduções",
    description: "Traduz para francês, espanhol, alemão, italiano e português do Brasil o texto dos produtos publicados que ainda não têm tradução ou cujo texto em inglês mudou. Até 3 produtos por execução.",
    everyMin: 60,
    estCostUsd: 0.15,
    run: async () => (await import("@/lib/translate")).translateMissing(),
  },
  {
    key: "tiktok-publisher",
    action: "publish_tiktok_private",
    name: "TikTok (privado)",
    description: "Publica no TikTok, como privado (“Só eu”), os vídeos de produtos publicados que ainda lá não estão, até 10 por execução. É o único modo que o TikTok permite a apps sem auditoria. Se o TikTok recusar por limite diário, tenta na execução seguinte. Não gasta créditos da API.",
    everyMin: 360,
    estCostUsd: 0,
    run: async () => (await import("@/lib/social/tiktok-auto")).publishPendingTikTok(),
  },
  {
    key: "instagram-comments",
    action: "reply_instagram_comments",
    name: "Comentários do Instagram",
    description: "Duas vezes por dia responde aos comentários novos dos nossos Reels, na terceira pessoa e só com factos do produto (spam e comentários sem pergunta ficam sem resposta).",
    everyMin: 720,
    estCostUsd: 0.02,
    run: async () => (await import("@/lib/social/instagram-comments")).answerInstagramComments(),
  },
  {
    key: "instagram-publisher",
    action: "publish_instagram_reels",
    name: "Instagram",
    description: "Publica no Instagram, como Reel público, os vídeos de produtos publicados que ainda lá não estão, até 3 por execução. Não gasta créditos da API.",
    everyMin: 60,
    estCostUsd: 0,
    run: async () => (await import("@/lib/social/instagram-auto")).publishPendingInstagram(),
  },
  {
    key: "youtube-publisher",
    action: "publish_youtube_shorts",
    name: "YouTube Shorts",
    description: "Publica no YouTube, como Short público, o vídeo de um produto publicado que ainda lá não está (1 por execução, de 6 em 6 horas). Se o YouTube deixar o upload privado (projeto da API sem auditoria), pára e avisa. Não gasta créditos da API.",
    everyMin: 360,
    estCostUsd: 0,
    run: async () => (await import("@/lib/social/youtube-auto")).publishPendingYouTube(),
  },
  {
    key: "instagram-token",
    action: "refresh_instagram_token",
    name: "Token do Instagram",
    description: "Renova o token do Instagram uma vez por semana para não expirar (dura 60 dias). Não gasta créditos da API.",
    everyMin: 1440,
    estCostUsd: 0,
    run: async () => (await import("@/lib/social/instagram-token")).refreshInstagramToken(),
  },
  {
    key: "digistore-scout",
    action: "scout_digistore",
    name: "Produtos novos da Digistore24",
    description: "Uma vez por dia lê o marketplace da Digistore24 no browser da VPS, escolhe até 5 ofertas novas que servem os nichos (software, bem-estar e cursos de cada um) (preço a partir de 10, sem suplementos nem promessas médicas ou de rendimento) carrega em “Promote now” (só vendedores que aceitam afiliados automaticamente), cria o produto com imagem, traduz e publica-o depois da revisão do supervisor.",
    everyMin: 1440,
    estCostUsd: 0.8,
    run: async () => (await import("@/lib/digistore/scout")).scoutDigistore(),
  },
  {
    key: "digistore-session",
    action: "refresh_digistore_session",
    name: "Sessão da Digistore24",
    description: "Recarrega o painel da Digistore24 no browser da VPS para a sessão não expirar. Se a sessão fechar, entre outra vez pelo botão abaixo. Não gasta créditos da API.",
    everyMin: 60,
    estCostUsd: 0,
    run: async () => (await import("@/lib/digistore/browser")).refreshDigistoreSession(),
  },
  {
    key: "newsletter",
    action: "send_newsletter",
    name: "Newsletter semanal",
    description: "Uma vez por dia envia a newsletter a quem confirmou a inscrição no rodapé do site e não recebe nada há 6 dias, só quando há produtos novos publicados: lista os produtos com a linha “ideal para” na língua de cada inscrito e o link para a página. Quem se inscreve recebe antes 2 emails de boas-vindas (dia 2: os mais clicados do nicho de onde veio; dia 5: as páginas “para quem serve cada opção” e as ferramentas). Sem IA, não gasta créditos da API.",
    everyMin: 1440,
    estCostUsd: 0,
    run: async () => (await import("@/lib/newsletter")).sendWeeklyDigest(),
  },
  {
    key: "hotmart-scout",
    action: "scout_hotmart",
    name: "Produtos novos da Hotmart",
    description: "Uma vez por dia pesquisa o Mercado de Afiliação da Hotmart no browser da VPS (produtividade, IA, marketing, skincare, ioga, planos de refeições…), fica só com produtos em inglês de afiliação aberta que servem os nichos (preço a partir de 10 USD, sem promessas médicas ou de rendimento), afilia-se pelo botão da página, cria até 3 produtos com o link de afiliado, traduz e publica-os depois da revisão do supervisor. Precisa da sessão da Hotmart aberta no browser da VPS e do cadastro da Hotmart completo.",
    everyMin: 1440,
    estCostUsd: 0.5,
    run: async () => (await import("@/lib/hotmart/scout")).scoutHotmart(),
  },
  {
    key: "niche-brief",
    action: "write_niche_brief",
    name: "Documento-base por nicho",
    description: "Uma vez por dia verifica os nichos com produtos e reescreve o documento-base de um deles quando falta ou tem mais de 30 dias: público, dores, frases que as pessoas pesquisam, objeções, ângulos e o que nunca dizer. Os agentes dos vídeos, das perguntas frequentes e dos emails leem-no antes de escrever. Fica em Cérebro.",
    everyMin: 1440,
    estCostUsd: 0.08,
    run: async () => (await import("@/lib/brain")).writeNextNicheBrief(),
  },
  {
    key: "brain",
    action: "learn_from_results",
    name: "Super Cérebro",
    description: "Uma vez por semana olha para os últimos 30 dias (visitas, cliques, vendas, origem das visitas e emails) e tira até 6 lições curtas, que os agentes dos vídeos, das perguntas frequentes, dos emails e o espião passam a seguir. Não gasta nada enquanto houver poucos dados. Fica em Cérebro.",
    everyMin: 10080,
    estCostUsd: 0.02,
    run: async () => (await import("@/lib/brain")).learnFromResults(),
  },
  {
    key: "need-finder",
    action: "find_needs",
    name: "Necessidades (ideias de ferramentas)",
    description: "De 12 em 12 horas pesquisa na web (fóruns, reviews, perguntas) problemas pequenos de empresas e pessoas nos nossos nichos que uma ferramenta simples no browser resolveria. Um segundo agente pontua cada um (dor, vontade de pagar, facilidade) e aprova as melhores ideias. Fica em Ideias.",
    everyMin: 720,
    estCostUsd: 0.3,
    run: async () => (await import("@/lib/needs")).findNeeds(),
  },
  {
    key: "spy",
    action: "market_research",
    name: "Espião de mercado",
    description: "De 8 em 8 horas pesquisa na web (incluindo perfis públicos do Instagram encontrados pela pesquisa) sites e contas que vendem produtos de afiliados, de que redes vêm esses produtos e que nichos estão a vender. Cada volta tem um tema diferente; os relatórios ficam em Espião.",
    everyMin: 480,
    estCostUsd: 0.35,
    run: async () => (await import("@/lib/spy")).runSpy(),
  },
  {
    key: "supervisor",
    action: "supervise",
    name: "Supervisor",
    description: "Agente master: de hora a hora termina a publicação dos produtos novos e verifica todo o trabalho (agentes, imagens, traduções, vídeos, Instagram, TikTok, emails e links). Cada problema aparece aqui a vermelho, com a forma de o corrigir.",
    everyMin: 60,
    estCostUsd: 0.05,
    run: async () => (await import("./supervisor")).supervise(),
  },
] as const satisfies readonly Task[];

export type TaskKey = (typeof TASKS)[number]["key"];
export const isTaskKey = (k: string): k is TaskKey => TASKS.some((t) => t.key === k);
