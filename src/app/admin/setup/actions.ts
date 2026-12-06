"use server";

import { headers } from "next/headers";
import { setupFinish, setupStart } from "@/lib/admin-auth";
import { startSessionCookie } from "@/lib/admin-session";
import { LOGIN_LIMITS, clearFailures, clientIp, isLimited, recordFailure } from "@/lib/rate-limit";

export type SetupState =
  | { step: "account"; error?: string; field?: string; username?: string }
  | { step: "totp"; draft: string; secret: string; uri: string; username: string; error?: string }
  | { step: "done"; codes: string[] };

const text = (form: FormData, name: string) => {
  const v = form.get(name);
  return typeof v === "string" ? v.slice(0, 4096) : "";
};

export async function setupAction(prev: SetupState, form: FormData): Promise<SetupState> {
  const key = `setup:${clientIp(await headers()) ?? "unknown"}`;
  if (isLimited(key, LOGIN_LIMITS.perKey)) {
    const error = "Demasiadas tentativas a partir desta ligação. Tente novamente daqui a 15 minutos.";
    return prev.step === "totp" ? { ...prev, error } : { step: "account", error };
  }
  recordFailure(key, LOGIN_LIMITS.windowMs);
  try {
    if (prev.step === "totp") {
      const r = await setupFinish({ draft: prev.draft, code: text(form, "code") });
      if (!r.ok) return { ...prev, error: r.error };
      clearFailures(key);
      await startSessionCookie(r.userId);
      return { step: "done", codes: r.codes };
    }
    const username = text(form, "username");
    const r = await setupStart({ token: text(form, "token"), username, password: text(form, "password"), confirm: text(form, "confirm") });
    if (!r.ok) return { step: "account", error: r.error, field: r.field, username };
    clearFailures(key);
    return { step: "totp", draft: r.draft, secret: r.secret, uri: r.uri, username: r.username };
  } catch (e) {
    console.error("[auth] setup error:", e instanceof Error ? e.message : e);
    const error = "Não foi possível concluir o registo. Tente de novo.";
    // Keep the sealed draft: the authenticator was already added, so going back to step 1 would orphan it.
    return prev.step === "totp" ? { ...prev, error } : { step: "account", error };
  }
}
