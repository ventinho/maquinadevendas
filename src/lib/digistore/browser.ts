import { lookup } from "node:dns/promises";
import { prisma } from "@/lib/prisma";
import type { TaskResult } from "@/lib/autopilot/tasks";

/* eslint-disable @typescript-eslint/no-explicit-any -- CDP messages are untyped JSON */
// Drives the Chromium of the `browser` container (deploy/browser) over the Chrome DevTools Protocol.
// Chrome only accepts an IP or "localhost" as Host, so the service name is resolved to its IP first.
const HOST = process.env.BROWSER_CDP_HOST ?? "browser";
const PORT = Number(process.env.BROWSER_CDP_PORT ?? 9223);
export const DASHBOARD_URL = "https://www.digistore24-app.com/pt/affiliate/v1/app/analytics/dashboard";
export const SESSION_KEY = "digistore:session";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Evaluate = <T = unknown>(expression: string) => Promise<T>;
/** Extra page controls: real keyboard input, same-tab navigation and the bodies of captured API responses. */
export type PageTools = {
  type: (text: string) => Promise<void>;
  enter: () => Promise<void>;
  navigate: (url: string) => Promise<void>;
  responses: { url: string; body: string }[];
};

async function connect() {
  const { address } = await lookup(HOST, { family: 4 });
  const base = `${address}:${PORT}`;
  const version = (await (await fetch(`http://${base}/json/version`, { signal: AbortSignal.timeout(5000) })).json()) as { webSocketDebuggerUrl: string };
  const ws = new WebSocket(version.webSocketDebuggerUrl.replace(/^ws:\/\/[^/]+/, `ws://${base}`));
  await new Promise<void>((resolve, reject) => {
    ws.onopen = () => resolve();
    ws.onerror = () => reject(new Error("Não foi possível ligar ao browser da VPS."));
  });
  let seq = 0;
  const pending = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>();
  const listeners = new Set<(m: any) => void>();
  ws.onmessage = (e) => {
    const m = JSON.parse(String(e.data));
    if (!m.id) return listeners.forEach((l) => l(m));
    const p = pending.get(m.id);
    if (!p) return;
    pending.delete(m.id);
    if (m.error) p.reject(new Error(m.error.message));
    else p.resolve(m.result);
  };
  const send = (method: string, params: object = {}, sessionId?: string): Promise<any> =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      const timer = setTimeout(() => pending.delete(id) && reject(new Error(`${method}: sem resposta do browser`)), 60_000);
      pending.set(id, { resolve: (v) => (clearTimeout(timer), resolve(v)), reject: (e) => (clearTimeout(timer), reject(e)) });
      ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  return { send, on: (l: (m: any) => void) => listeners.add(l), close: () => ws.close() };
}

/** Opens `url` in a new tab of the shared profile (same cookies as the noVNC window), runs `fn`, closes the tab.
 * With `capture`, the bodies of responses whose URL matches it (from then on) land in `tools.responses`. */
export async function withPage<T>(url: string, fn: (evaluate: Evaluate, tools: PageTools) => Promise<T>, capture?: RegExp): Promise<T> {
  const c = await connect();
  const { targetId } = await c.send("Target.createTarget", { url });
  try {
    const { sessionId } = await c.send("Target.attachToTarget", { targetId, flatten: true });
    const evaluate: Evaluate = async (expression) => {
      const r = await c.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    const settle = async () => {
      for (let i = 0; i < 30 && (await evaluate("document.readyState").catch(() => "")) !== "complete"; i++) await sleep(1000);
      await sleep(5000); // SPAs: let it render and redirect to the login if the session is gone
    };
    const responses: PageTools["responses"] = [];
    if (capture) {
      const urls = new Map<string, string>();
      c.on((m) => {
        if (m.sessionId !== sessionId) return;
        if (m.method === "Network.responseReceived" && capture.test(m.params.response.url)) urls.set(m.params.requestId, m.params.response.url);
        if (m.method === "Network.loadingFinished" && urls.has(m.params.requestId))
          c.send("Network.getResponseBody", { requestId: m.params.requestId }, sessionId)
            .then((b) => responses.push({ url: urls.get(m.params.requestId)!, body: b.base64Encoded ? Buffer.from(b.body, "base64").toString() : b.body }))
            .catch(() => {});
      });
      await c.send("Network.enable", {}, sessionId);
    }
    await settle();
    const key = (type: string) =>
      c.send("Input.dispatchKeyEvent", { type, key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, ...(type === "keyDown" ? { text: "\r" } : {}) }, sessionId);
    return await fn(evaluate, {
      type: async (text) => void (await c.send("Input.insertText", { text }, sessionId)),
      enter: async () => void (await key("keyDown"), await key("keyUp")),
      navigate: async (to) => void (await c.send("Page.navigate", { url: to }, sessionId), await settle()),
      responses,
    });
  } finally {
    await c.send("Target.closeTarget", { targetId }).catch(() => {});
    c.close();
  }
}

export type SessionState = { open: boolean; at: string; error?: string };

export async function readSessionState(): Promise<SessionState | null> {
  const row = await prisma.appState.findUnique({ where: { key: SESSION_KEY } });
  try {
    return row ? (JSON.parse(row.value) as SessionState) : null;
  } catch {
    return null;
  }
}

/** Hourly: reloading the dashboard keeps the Digistore24 session alive (it drops after ~3.5 h idle). */
export async function refreshDigistoreSession(): Promise<TaskResult> {
  let state: SessionState;
  try {
    const loggedOut = await withPage(DASHBOARD_URL, (evaluate) =>
      evaluate<boolean>(`!!document.querySelector('input[type=password]') || /login|signin|auth/i.test(location.host + location.pathname)`),
    );
    state = { open: !loggedOut, at: new Date().toISOString() };
  } catch (e) {
    state = { open: false, at: new Date().toISOString(), error: (e instanceof Error ? e.message : String(e)).slice(0, 300) };
  }
  const value = JSON.stringify(state);
  await prisma.appState.upsert({ where: { key: SESSION_KEY }, create: { key: SESSION_KEY, value }, update: { value } });
  if (state.error) return { status: "FAILED", summary: `Browser da VPS indisponível: ${state.error}` };
  return state.open
    ? { status: "SUCCESS", summary: "Sessão da Digistore24 aberta; painel recarregado." }
    : { status: "FAILED", summary: "Sessão da Digistore24 fechada: entre pelo botão “Abrir o browser da VPS”." };
}
