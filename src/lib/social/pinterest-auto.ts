import { prisma } from "@/lib/prisma";
import type { TaskResult } from "@/lib/autopilot/tasks";
import { nicheSlug } from "@/lib/site";
import { createPin, ownImage, pinBody, pinterestBoard, pinterestLink } from "./pinterest";
import { getPinterestAccessToken, pinterestConfigured } from "./pinterest-token";

const CLAIM = "PENDING";
const PER_RUN = 5;
const GAP_MS = 3_000;

/** Autopilot: one pin per published product, with the site's own copy of its image and a link to our product page. Stops at the first failure. */
export async function publishPendingPinterest(): Promise<TaskResult> {
  if (!pinterestConfigured()) return { status: "SKIPPED", summary: "O Pinterest não está configurado (PINTEREST_APP_ID, PINTEREST_APP_SECRET, PINTEREST_REFRESH_TOKEN)." };
  const base = process.env.PUBLIC_BASE_URL;
  if (!base?.trim()) return { status: "SKIPPED", summary: "Defina PUBLIC_BASE_URL: sem ele o pin ficaria sem imagem e sem link do produto." };

  const rows = await prisma.product.findMany({
    where: { status: "PUBLISHED", pinterestPinId: null },
    select: { id: true, niche: true, slug: true, title: true, summary: true, bestFor: true, imageUrl: true },
    orderBy: { publishedAt: "asc" },
  });
  // Skips products of a niche without a board, and those whose image is not yet stored on the site (the image agent fixes that).
  const todo = rows.filter((p) => pinterestBoard(nicheSlug(p.niche)) && ownImage(p.imageUrl, base));
  if (!todo.length) return { status: "SKIPPED", summary: rows.length ? `${rows.length} produtos sem pin à espera de board (PINTEREST_BOARD_B2B / PINTEREST_BOARD_WELLNESS) ou de imagem.` : "Todos os produtos já têm pin." };

  const token = await getPinterestAccessToken();
  const done: string[] = [];
  let stopped = "";
  for (const [i, p] of todo.slice(0, PER_RUN).entries()) {
    if (i > 0) await new Promise((r) => setTimeout(r, GAP_MS));
    const claim = await prisma.product.updateMany({ where: { id: p.id, pinterestPinId: null }, data: { pinterestPinId: CLAIM } });
    if (claim.count === 0) continue;
    const niche = nicheSlug(p.niche);
    try {
      const pinId = await createPin(token, pinBody({ boardId: pinterestBoard(niche)!, title: p.title, summary: p.summary, bestFor: p.bestFor, image: ownImage(p.imageUrl, base)!, link: pinterestLink(base, niche, p.slug)! }));
      await prisma.product.update({ where: { id: p.id }, data: { pinterestPinId: pinId, pinterestPublishedAt: new Date() } });
      done.push(p.title);
    } catch (e) {
      await prisma.product.updateMany({ where: { id: p.id, pinterestPinId: CLAIM }, data: { pinterestPinId: null } });
      stopped = e instanceof Error ? e.message : String(e);
      break;
    }
  }
  const left = todo.length - done.length;
  const summary = `${done.length} pins publicados no Pinterest${left ? `, faltam ${left}` : ""}.${stopped ? ` Parou (Pinterest): ${stopped.slice(0, 200)}` : ""}`;
  return { status: stopped ? "FAILED" : done.length ? "SUCCESS" : "SKIPPED", summary, detail: { done } };
}
