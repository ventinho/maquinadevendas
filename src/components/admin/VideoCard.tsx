"use client";

import { useActionState, useState } from "react";
import { checkTikTokAction, publishInstagramAction, publishTikTokAction, publishYouTubeAction, type VideoActionState } from "@/app/admin/(panel)/videos/actions";
import { StatusMark, btn, btnMini, btnQuiet, input } from "./ui";

export type VideoItem = {
  id: string;
  productTitle: string;
  productPublished: boolean;
  status: "RENDERED" | "FAILED";
  postText: string;
  captions: { instagram: string; tiktok: string };
  pageLink: string | null;
  trackedLink: string | null;
  hook: string;
  durationLabel: string;
  costLabel: string;
  createdLabel: string;
  errorMessage: string | null;
  instagram: { id: string; at: string | null } | null;
  tiktok: { id: string; at: string | null } | null;
  youtube: { id: string; at: string | null } | null;
};

const PRIVACY = [
  ["SELF_ONLY", "Só eu (privado)"],
  ["MUTUAL_FOLLOW_FRIENDS", "Amigos (seguem-se mutuamente)"],
  ["FOLLOWER_OF_CREATOR", "Seguidores"],
  ["PUBLIC_TO_EVERYONE", "Público"],
] as const;

export function VideoCard({ v, igReady, ttReady, ytReady }: { v: VideoItem; igReady: boolean; ttReady: boolean; ytReady: boolean }) {
  return (
    <article className="grid gap-4 border-b border-rule py-5 sm:grid-cols-[160px_1fr] sm:gap-6">
      <div>
        {v.status === "RENDERED" ? (
          <video controls preload="none" playsInline src={`/api/videos/${v.id}`} className="aspect-[9/16] w-[160px] rounded-lg bg-ink" />
        ) : (
          <div className="flex aspect-[9/16] w-[160px] items-center justify-center rounded-lg bg-band p-3 text-center text-xs text-ink-soft">Sem ficheiro de vídeo</div>
        )}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-base font-extrabold">{v.productTitle}</h3>
          <StatusMark status={v.status === "RENDERED" ? "SUCCESS" : "FAILED"} />
          {!v.productPublished && <StatusMark status="DRAFT" />}
        </div>
        <p className="mt-1 text-xs text-ink-soft tabular-nums">
          {v.createdLabel} · {v.durationLabel} · guião {v.costLabel}
        </p>
        <p className="mt-2 text-sm font-semibold">“{v.hook}”</p>
        {v.errorMessage && <p className="mt-2 text-sm font-semibold text-brand-darker">{v.errorMessage}</p>}
        <CopyBlock label="Texto do post" text={v.postText} />
        <div className="mt-2 rounded-lg border border-rule bg-surface px-3 py-2 text-sm">
          <p className="text-[13px] font-semibold">Link direto do produto</p>
          {!v.pageLink ? (
            <p className="text-xs font-semibold text-brand-darker">Defina PUBLIC_BASE_URL no .env: sem ele a legenda fica sem link.</p>
          ) : !v.productPublished ? (
            <p className="text-xs font-semibold text-brand-darker">Publique o produto para o link funcionar.</p>
          ) : (
            <Copy text={v.pageLink} />
          )}
          {v.trackedLink && v.productPublished && (
            <>
              <p className="mt-2 text-[13px] font-semibold">Link de afiliado rastreado (secundário)</p>
              <Copy text={v.trackedLink} />
            </>
          )}
          <p className="mt-2 text-xs text-ink-soft">
            Os links nas legendas do Instagram e do TikTok não são clicáveis. Ponha também o link na bio (ou num autocolante de link nos stories) para as pessoas lá chegarem.
          </p>
        </div>
        <CopyBlock label="Legenda completa · Instagram" text={v.captions.instagram} />
        <CopyBlock label="Legenda completa · TikTok" text={v.captions.tiktok} />
        {v.status === "RENDERED" && (
          <div className="mt-3 flex flex-wrap items-start gap-x-6 gap-y-4">
            <a href={`/api/videos/${v.id}?download=1`} className={btnQuiet}>Descarregar MP4</a>
            <Publish
              name="Instagram"
              done={v.instagram}
              ready={igReady && v.productPublished && Boolean(v.pageLink)}
              hint={!igReady ? "Defina INSTAGRAM_USER_ID, INSTAGRAM_ACCESS_TOKEN e PUBLIC_BASE_URL no .env." : !v.productPublished ? "Publique primeiro o produto no site." : undefined}
              action={publishInstagramAction}
              videoId={v.id}
            />
            <Publish
              name="TikTok"
              done={v.tiktok}
              ready={ttReady && v.productPublished && Boolean(v.pageLink)}
              hint={!ttReady ? "Defina TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET e TIKTOK_REFRESH_TOKEN no .env." : !v.productPublished ? "Publique primeiro o produto no site." : undefined}
              action={publishTikTokAction}
              videoId={v.id}
              privacy
            />
            <Publish
              name="YouTube"
              done={v.youtube}
              ready={ytReady && v.productPublished && Boolean(v.pageLink)}
              hint={!ytReady ? "Defina YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET e YOUTUBE_REFRESH_TOKEN no .env." : !v.productPublished ? "Publique primeiro o produto no site." : undefined}
              action={publishYouTubeAction}
              videoId={v.id}
            />
          </div>
        )}
      </div>
    </article>
  );
}

function Copy({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="min-w-0 flex-1 text-xs break-all">{text}</code>
      <button
        type="button"
        className={btnMini}
        onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}
      >
        {copied ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}

function CopyBlock({ label, text }: { label: string; text: string }) {
  return (
    <details className="mt-2 rounded-lg border border-rule bg-surface">
      <summary className="cursor-pointer px-3 py-2 text-[13px] font-semibold">{label}</summary>
      <div className="border-t border-rule px-3 py-2">
        <p className="mb-2 text-sm whitespace-pre-wrap">{text}</p>
        <Copy text={text} />
      </div>
    </details>
  );
}

function CheckTikTok({ videoId }: { videoId: string }) {
  const [state, action, pending] = useActionState<VideoActionState, FormData>(checkTikTokAction, {});
  return (
    <form action={action} className="mt-2 flex flex-col gap-1">
      <input type="hidden" name="videoId" value={videoId} />
      <button type="submit" className={btnMini} disabled={pending}>{pending ? "A verificar…" : "Verificar estado"}</button>
      {state.ok && <p className="text-xs">{state.ok}</p>}
      {state.error && <p role="alert" className="text-xs font-semibold text-brand-darker">{state.error}</p>}
    </form>
  );
}

function Publish(props: {
  name: "Instagram" | "TikTok" | "YouTube";
  done: { id: string; at: string | null } | null;
  ready: boolean;
  hint?: string;
  action: (prev: VideoActionState, form: FormData) => Promise<VideoActionState>;
  videoId: string;
  privacy?: boolean;
}) {
  const [state, action, pending] = useActionState<VideoActionState, FormData>(props.action, {});
  const [confirming, setConfirming] = useState(false);
  const { done, name } = props;

  if (done || state.ok)
    return (
      <div className="text-sm">
        <strong>{name}:</strong>{" "}
        {done ? (done.id === "PENDING" ? "a publicar…" : done.at ? `publicado em ${done.at}` : "enviado, em processamento") : state.ok}
        {done && done.id !== "PENDING" && <span className="block text-xs break-all text-ink-soft tabular-nums">ID {done.id}</span>}
        {name === "TikTok" && done && !done.at && done.id !== "PENDING" && <CheckTikTok videoId={props.videoId} />}
      </div>
    );

  return (
    <form action={action} className="flex max-w-[320px] flex-col gap-2">
      <input type="hidden" name="videoId" value={props.videoId} />
      {!confirming ? (
        <button type="button" className={btn} disabled={!props.ready} onClick={() => setConfirming(true)}>
          {`Publicar no ${name}`}
        </button>
      ) : (
        <>
          {props.privacy && (
            <label className="flex flex-col gap-1 text-[13px] font-semibold">
              Visibilidade
              <select name="privacy" defaultValue="SELF_ONLY" className={input}>
                {PRIVACY.map(([k, l]) => (
                  <option key={k} value={k}>{l}</option>
                ))}
              </select>
              <span className="text-xs font-normal text-ink-soft">Apps do TikTok sem auditoria só podem publicar como “Só eu”.</span>
            </label>
          )}
          <p className="text-xs font-semibold">A publicação é pública e não se desfaz a partir daqui. Confirmar?</p>
          <div className="flex gap-2">
            <button type="submit" className={btn} disabled={pending}>{pending ? "A publicar…" : "Confirmar publicação"}</button>
            <button type="button" className={btnQuiet} disabled={pending} onClick={() => setConfirming(false)}>Cancelar</button>
          </div>
        </>
      )}
      {props.hint && <p className="text-xs text-ink-soft">{props.hint}</p>}
      {state.error && !pending && <p role="alert" className="text-xs font-semibold text-brand-darker">{state.error}</p>}
    </form>
  );
}
