"use client";

import { useActionState, useState } from "react";
import { generateVideoAction, type VideoActionState } from "@/app/admin/(panel)/videos/actions";
import { btn, input } from "./ui";

export type VideoProductOption = { id: string; label: string };

export function VideoGenerate({ products, disabled }: { products: VideoProductOption[]; disabled: boolean }) {
  const [state, action, pending] = useActionState<VideoActionState, FormData>(generateVideoAction, {});
  // Controlled: React resets uncontrolled forms after an action, which would drop the chosen product.
  const [productId, setProductId] = useState("");
  return (
    <form action={action} className="flex max-w-[640px] flex-col gap-3">
      <div className="flex flex-col gap-1">
        <label htmlFor="video-product" className="text-[13px] font-semibold">Produto</label>
        <select id="video-product" name="productId" required className={input} value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="">Escolha um produto</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className={btn} disabled={pending || disabled}>
          {pending ? "A gerar…" : "Gerar vídeo"}
        </button>
        {pending && <span className="text-[13px] text-ink-soft">Guião e composição demoram entre 20 e 90 segundos.</span>}
      </div>
      <div aria-live="polite">
        {state.error && !pending && <p className="rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-sm font-semibold text-brand-darker">{state.error}</p>}
        {state.ok && !pending && <p className="rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-sm text-brand-darker">{state.ok}</p>}
      </div>
    </form>
  );
}
