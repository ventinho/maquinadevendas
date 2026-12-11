import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/format";
import type { LinkIssue } from "./jobs";
import { howToFix } from "./fixes";
import { publishAutoDrafts } from "./publish";
import { autopilotEnabled, getSettings, lastRuns } from "./scheduler";
import { TASKS, type TaskResult } from "./tasks";
import { youtubeConfigured } from "@/lib/social/youtube-token";
import { LOCK_KEY as YOUTUBE_LOCK } from "@/lib/social/youtube-auto";
import { TIKTOK_TODO_KEY, type TikTokTodo } from "./retire";

// The master agent: every hour it finishes the auto-publish step and checks the whole pipeline (agents, products,
// translations, videos, social posts, emails, links). Each problem goes to Atividade in red with how to fix it.
export type Issue = { area: string; problem: string; fix: string };

const HOUR = 3_600_000;
const hoursAgo = (d: Date) => (Date.now() - d.getTime()) / HOUR;
const names = (list: string[]) => list.slice(0, 5).map((t) => `“${t}”`).join(", ") + (list.length > 5 ? ` e mais ${list.length - 5}` : "");

export async function supervise(): Promise<TaskResult> {
  const issues: Issue[] = [];
  const add = (area: string, problem: string, fix = howToFix(problem)) => issues.push({ area, problem, fix });

  // 1. Finish the scout's drafts; one still waiting after 6 h (or held by the review) needs the admin.
  const pub = await publishAutoDrafts();
  const born = new Map(
    (await prisma.product.findMany({ where: { id: { in: pub.waiting.map((w) => w.id) } }, select: { id: true, createdAt: true } })).map((p) => [p.id, p.createdAt]),
  );
  for (const w of pub.waiting) {
    if (w.why.startsWith("retido") || hoursAgo(born.get(w.id) ?? new Date()) > 6) add("Publicação automática", `“${w.title}” não foi publicado: ${w.why}.`);
  }

  // 2. Every agent that is on: its last run failed, or it stopped running.
  const [settings, last] = await Promise.all([getSettings(), lastRuns()]);
  const live = autopilotEnabled() && !settings.paused;
  const latest = await Promise.all(TASKS.map((t) => prisma.agentActivity.findFirst({ where: { agent: t.key }, orderBy: { createdAt: "desc" } })));
  TASKS.forEach((t, i) => {
    // The link audit is reported below with its own fix.
    if (t.key === "supervisor" || t.key === "link-auditor" || settings.off.includes(t.key)) return;
    const l = latest[i];
    if (l?.status === "FAILED") add(t.name, l.summary);
    const at = last[t.key];
    if (live && at && Date.now() - at.getTime() > 3 * t.everyMin * 60_000)
      add(t.name, `Não corre desde ${formatDateTime(at)}.`, "O agendador parou: peça ao Claude para reiniciar o contentor web na VPS.");
  });

  // 3. Published products: image, translations, video, Instagram, TikTok.
  const { untranslatedLocales } = await import("@/lib/translate");
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true, niche: true, title: true, imageUrl: true, publishedAt: true, videos: { where: { status: "RENDERED" }, select: { createdAt: true, instagramMediaId: true, tiktokPublishId: true, youtubeVideoId: true }, orderBy: { createdAt: "asc" } } },
  });
  const noImage: string[] = [], untranslated: string[] = [], noVideo: string[] = [], notInstagram: string[] = [], tiktokLate: string[] = [], youtubeLate: string[] = [];
  const ytOn = youtubeConfigured();
  for (const p of products) {
    const age = p.publishedAt ? hoursAgo(p.publishedAt) : Infinity;
    if (!p.imageUrl) noImage.push(p.title);
    if (age > 3 && (await untranslatedLocales(p.id)).length) untranslated.push(p.title);
    const v = p.videos[0]; // oldest: the one the social agents post first
    if (!v) {
      if (age > 12) noVideo.push(p.title);
      continue;
    }
    if (!p.videos.some((x) => x.instagramMediaId) && hoursAgo(v.createdAt) > 3) notInstagram.push(p.title);
    if (p.videos.some((x) => x.instagramMediaId?.startsWith("UNCERTAIN:"))) notInstagram.push(`${p.title} (a confirmar)`);
    if (!p.videos.some((x) => x.tiktokPublishId) && hoursAgo(v.createdAt) > 72) tiktokLate.push(p.title);
    if (ytOn && !p.videos.some((x) => x.youtubeVideoId) && hoursAgo(v.createdAt) > 72) youtubeLate.push(p.title);
  }
  if (ytOn && (await prisma.appState.findUnique({ where: { key: YOUTUBE_LOCK } })))
    add("YouTube", "O YouTube deixou o último upload privado: o projeto da API ainda não passou a auditoria. Uploads parados.");
  if (noImage.length) add("Produtos", `Publicados sem imagem: ${names(noImage)}.`, howToFix("imagem"));
  if (untranslated.length) add("Traduções", `Ainda sem as 5 traduções: ${names(untranslated)}.`, howToFix("tradução"));
  if (noVideo.length) add("Vídeos", `Publicados há mais de 12 h sem vídeo: ${names(noVideo)}.`, howToFix("vídeo"));
  if (notInstagram.length) add("Instagram", `Vídeos que ainda não estão no Instagram: ${names(notInstagram)}.`, "O agente Instagram publica de hora a hora; se continuar, veja o erro no cartão Instagram e verifique o token (INSTAGRAM_ACCESS_TOKEN).");
  // Retired products' TikTok videos: no delete API, so the admin deletes them in the app (shown for 7 days).
  const todoRow = await prisma.appState.findUnique({ where: { key: TIKTOK_TODO_KEY } });
  const todo = (todoRow ? (JSON.parse(todoRow.value) as TikTokTodo[]) : []).filter((t) => Date.now() - Date.parse(t.at) < 7 * 86_400_000);
  if (todo.length)
    add("TikTok", `Produtos retirados do site com vídeo no TikTok: ${[...new Set(todo.map((t) => t.title))].join("; ")}.`, "O TikTok não deixa apagar vídeos pela API: abra a app do TikTok, encontre estes vídeos (privados) e apague-os à mão. O aviso desaparece sozinho ao fim de 7 dias.");
  if (tiktokLate.length) add("TikTok", `Vídeos na fila do TikTok há mais de 3 dias: ${names(tiktokLate)}.`, "Veja o erro no cartão TikTok (privado); se for a autorização, volte a autorizar a app e atualize TIKTOK_REFRESH_TOKEN.");

  if (youtubeLate.length) add("YouTube", `Vídeos na fila do YouTube há mais de 3 dias: ${names(youtubeLate)}.`, howToFix("YouTube erro"));

  // 4. Emails the SMTP server refused.
  const failedMail = await prisma.outreachEmail.findMany({ where: { status: "FAILED" }, orderBy: { createdAt: "desc" }, select: { errorMessage: true } });
  if (failedMail.length) add("Emails", `${failedMail.length} emails não foram enviados: ${failedMail[0].errorMessage ?? "erro do servidor de email"}.`, howToFix("SMTP"));

  // 5. Broken links from the last audit.
  const audit = await prisma.agentActivity.findFirst({ where: { agent: "link-auditor", status: { not: "SKIPPED" } }, orderBy: { createdAt: "desc" } });
  const broken = ((audit?.detailJson as { issues?: LinkIssue[] } | null)?.issues ?? []).filter((i) => !i.problem.startsWith("bloqueado")).length;
  if (broken) add("Links", `${broken} links de produtos com problemas na última auditoria.`, "Veja “Links com problemas” mais abaixo e corrija o link ou a imagem em Produtos.");

  const done = pub.published.length ? ` Publicados agora: ${pub.published.join("; ")}.` : "";
  return issues.length
    ? { status: "FAILED", summary: `${issues.length} problemas a corrigir.${done}`, detail: { issues, published: pub.published } }
    : { status: "SUCCESS", summary: `Tudo em ordem: ${products.length} produtos publicados e agentes sem erros.${done}`, detail: { issues: [], published: pub.published } };
}
