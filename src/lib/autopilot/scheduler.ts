import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { autoSpentTodayUsd, dailyBudgetUsd } from "./budget";
import { runAuto } from "./context";
import { TASKS, type Task, type TaskKey } from "./tasks";

// 24/7 loop inside the web container: every minute, run each enabled task whose interval has passed,
// one at a time, under a DB lock (also safe if two containers ever run), within the daily budget.

const TICK_MS = 60_000;
const LOCK_KEY = "autopilot:lock";
const LOCK_MS = 45 * 60_000;
const SETTINGS_KEY = "autopilot:settings";
const lastKey = (k: string) => `autopilot:last:${k}`;

/** AGENTS_AUTOPILOT=on|off; unset = on in production, off in `next dev`. */
export function autopilotEnabled(): boolean {
  const v = process.env.AGENTS_AUTOPILOT?.trim().toLowerCase();
  return v ? v === "on" : process.env.NODE_ENV === "production";
}

export type Settings = { paused: boolean; off: TaskKey[] };

export async function getSettings(): Promise<Settings> {
  const row = await prisma.appState.findUnique({ where: { key: SETTINGS_KEY } });
  try {
    const s = row ? (JSON.parse(row.value) as Partial<Settings>) : {};
    return { paused: Boolean(s.paused), off: Array.isArray(s.off) ? s.off.filter((k): k is TaskKey => TASKS.some((t) => t.key === k)) : [] };
  } catch {
    return { paused: false, off: [] };
  }
}

export async function saveSettings(s: Settings): Promise<void> {
  const value = JSON.stringify(s);
  await prisma.appState.upsert({ where: { key: SETTINGS_KEY }, create: { key: SETTINGS_KEY, value }, update: { value } });
}

export async function lastRuns(): Promise<Partial<Record<TaskKey, Date>>> {
  const rows = await prisma.appState.findMany({ where: { key: { in: TASKS.map((t) => lastKey(t.key)) } } });
  return Object.fromEntries(rows.map((r) => [r.key.replace("autopilot:last:", ""), new Date(r.value)]));
}

/** Compare-and-swap lease; returns the held value, or null when another run holds it. */
async function acquireLock(): Promise<string | null> {
  const now = Date.now();
  const value = String(now + LOCK_MS);
  const row = await prisma.appState.findUnique({ where: { key: LOCK_KEY } });
  if (!row) return prisma.appState.create({ data: { key: LOCK_KEY, value } }).then(() => value, () => null);
  if (Number(row.value) > now) return null;
  const { count } = await prisma.appState.updateMany({ where: { key: LOCK_KEY, value: row.value }, data: { value } });
  return count === 1 ? value : null;
}

const releaseLockAtBoot = () => prisma.appState.updateMany({ where: { key: LOCK_KEY }, data: { value: "0" } });
const releaseLock = (held: string) => prisma.appState.updateMany({ where: { key: LOCK_KEY, value: held }, data: { value: "0" } });

export type TaskOutcome = { status: "SUCCESS" | "SKIPPED" | "FAILED"; summary: string; costUsd: number };

/** Runs one task now and records an AgentActivity row. API calls inside count against the daily budget. */
async function execute(task: Task, trigger: "auto" | "manual"): Promise<TaskOutcome> {
  const stamp = new Date().toISOString();
  await prisma.appState.upsert({ where: { key: lastKey(task.key) }, create: { key: lastKey(task.key), value: stamp }, update: { value: stamp } });
  const before = await autoSpentTodayUsd();
  const budget = dailyBudgetUsd();
  let out: { status: TaskOutcome["status"]; summary: string; detail?: Prisma.InputJsonValue };
  if (task.estCostUsd > 0 && before + task.estCostUsd > budget) {
    out = { status: "SKIPPED", summary: `Teto diário atingido (${before.toFixed(2)} de ${budget.toFixed(2)} USD). Retoma amanhã (UTC).` };
  } else {
    try {
      out = await runAuto(() => task.run());
    } catch (e) {
      console.error(`[autopilot] ${task.key} falhou`, e);
      out = { status: "FAILED", summary: (e instanceof Error ? e.message : "Erro inesperado.").slice(0, 500) };
    }
  }
  const costUsd = Math.max(0, (await autoSpentTodayUsd()) - before);
  await prisma.agentActivity.create({
    data: { agent: task.key, action: task.action, status: out.status, summary: out.summary.slice(0, 1000), detailJson: out.detail, costUsd, trigger },
  });
  return { status: out.status, summary: out.summary, costUsd };
}

/** "Executar agora" in the admin: same lock and budget as the scheduler. */
export async function runTaskNow(key: TaskKey): Promise<TaskOutcome> {
  const task = TASKS.find((t) => t.key === key);
  if (!task) throw new Error("Agente desconhecido.");
  const held = await acquireLock();
  if (!held) throw new Error("Os agentes estão a trabalhar neste momento. Tente daqui a alguns minutos.");
  try {
    return await execute(task, "manual");
  } finally {
    await releaseLock(held);
  }
}

let ticking = false;
export async function tick(): Promise<void> {
  if (ticking) return;
  ticking = true;
  try {
    const settings = await getSettings();
    if (settings.paused) return;
    const last = await lastRuns();
    const due = TASKS.filter((t) => !settings.off.includes(t.key) && Date.now() - (last[t.key]?.getTime() ?? 0) >= t.everyMin * 60_000);
    if (!due.length) return;
    const held = await acquireLock();
    if (!held) return;
    try {
      await execute(due[0], "auto"); // one per tick: long tasks (publishing, renders) never outlive the lock
    } finally {
      await releaseLock(held);
    }
  } finally {
    ticking = false;
  }
}

let started = false;
export function startScheduler(): void {
  if (started || !autopilotEnabled()) return;
  started = true;
  // One web container: a lease still held at boot belongs to a process a deploy killed mid-task. Without this every
  // deploy during a task froze all agents until the lease ran out (45 min).
  void releaseLockAtBoot().catch((e) => console.error("[autopilot] lock", e));
  const run = () => void tick().catch((e) => console.error("[autopilot] tick", e));
  setTimeout(run, 30_000).unref();
  setInterval(run, TICK_MS).unref();
  console.info("[autopilot] agentes 24/7 ativos");
}
