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

// Order = priority within a tick. Implementations load lazily.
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
    description: "Procura empresas que usariam uma das nossas ferramentas, lê o site, guarda só o email geral da empresa e escreve o email, que é enviado logo por SMTP (com opt-out e morada). Limites: OUTREACH_MAX_DRAFTS_PER_DAY e OUTREACH_MAX_DAILY_SENDS.",
    everyMin: 120,
    estCostUsd: 0.12,
    run: async () => (await import("@/lib/outreach/prospect")).prospectOnce(),
  },
  {
    key: "newsletter",
    action: "send_newsletter",
    name: "Newsletter",
    description: "Uma vez por dia envia aos inscritos confirmados o anúncio das ferramentas novas lançadas desde o último envio (no máximo uma vez por 6 dias), na língua de cada inscrito. Sem IA, não gasta créditos da API.",
    everyMin: 1440,
    estCostUsd: 0,
    run: async () => (await import("@/lib/newsletter")).sendToolNews(),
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
    description: "De 8 em 8 horas pesquisa na web ferramentas pequenas (micro SaaS) parecidas com as que vendemos ou queremos fazer: o que fazem, quanto cobram e de que se queixam os utilizadores. Cada volta tem um tema diferente; os relatórios ficam em Espião.",
    everyMin: 480,
    estCostUsd: 0.35,
    run: async () => (await import("@/lib/spy")).runSpy(),
  },
] as const satisfies readonly Task[];

export type TaskKey = (typeof TASKS)[number]["key"];
export const isTaskKey = (k: string): k is TaskKey => TASKS.some((t) => t.key === k);
