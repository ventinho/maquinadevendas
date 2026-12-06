import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-session";
import { SESSION_IDLE_MS } from "@/lib/auth";
import { PageHead, SectionHead, TableSkeleton, btnMini, btnQuiet, row, td, th } from "@/components/admin/ui";
import { ChangePasswordForm, RecoveryCodesForm } from "@/components/admin/AccountForms";
import { endOtherSessions, endSession } from "../../actions";

export const metadata: Metadata = { title: "Conta" };

const when = (d: Date | null) =>
  d ? d.toLocaleString("pt-PT", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Lisbon" }) : "—";

const activeSessions = (userId: string, now = Date.now()) =>
  prisma.adminSession.findMany({
    where: { userId, expiresAt: { gt: new Date(now) }, lastSeenAt: { gt: new Date(now - SESSION_IDLE_MS) } },
    orderBy: { lastSeenAt: "desc" },
  });

export default function AccountPage() {
  return (
    <>
      <PageHead title="Conta" />
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <Account />
      </Suspense>
    </>
  );
}

async function Account() {
  const session = await requireAdmin();
  const [user, sessions] = await Promise.all([
    prisma.adminUser.findUniqueOrThrow({ where: { id: session.userId }, select: { username: true, lastLoginAt: true, passwordChangedAt: true, recoveryCodes: true } }),
    activeSessions(session.userId),
  ]);

  return (
    <div className="max-w-[920px]">
      <dl className="grid gap-x-8 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="font-semibold text-ink-soft">Utilizador</dt>
        <dd className="font-mono">{user.username}</dd>
        <dt className="font-semibold text-ink-soft">Último início de sessão</dt>
        <dd className="tabular-nums">{when(user.lastLoginAt)}</dd>
        <dt className="font-semibold text-ink-soft">Palavra-passe alterada</dt>
        <dd className="tabular-nums">{when(user.passwordChangedAt)}</dd>
      </dl>

      <SectionHead title="Sessões ativas" note="Expiram após 30 min sem atividade ou 12 h depois de iniciadas." />
      <div className="scroll-x overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-rule">
              <th className={th}>Navegador</th>
              <th className={th}>Iniciada</th>
              <th className={th}>Última atividade</th>
              <th className={th}><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.id} className={row}>
                <td className={`${td} max-w-[320px] truncate`} title={s.userAgent ?? undefined}>{s.userAgent ?? "Desconhecido"}</td>
                <td className={`${td} tabular-nums whitespace-nowrap`}>{when(s.createdAt)}</td>
                <td className={`${td} tabular-nums whitespace-nowrap`}>{when(s.lastSeenAt)}</td>
                <td className={`${td} text-right`}>
                  {s.id === session.id ? (
                    <span className="text-xs font-semibold text-brand-deep">Esta sessão</span>
                  ) : (
                    <form action={endSession}>
                      <input type="hidden" name="id" value={s.id} />
                      <button type="submit" className={btnMini}>Terminar</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sessions.length > 1 && (
        <form action={endOtherSessions} className="mt-3">
          <button type="submit" className={btnQuiet}>Terminar todas as outras</button>
        </form>
      )}

      <SectionHead title="Palavra-passe" note="Alterá-la termina todas as sessões." />
      <ChangePasswordForm username={user.username} />

      <SectionHead title="Códigos de recuperação" />
      <RecoveryCodesForm left={(user.recoveryCodes as string[]).length} />
    </div>
  );
}
