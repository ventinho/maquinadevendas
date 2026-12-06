import Image from "next/image";
import hero from "@/assets/hero-workspace.jpg";
import { Parallax } from "./effects";

/** Full photo (never cropped) drifting against the scroll, with the caption card moving the other way for depth. */
export function PhotoBand() {
  return (
    <section aria-labelledby="photo-band" className="mx-auto max-w-[1320px] px-5 pt-14 pb-6 sm:px-10 md:pt-20 md:pb-16">
      {/* Width capped by viewport height (photo is 3:2) so the whole frame fits on screen at once. */}
      <div className="relative mx-auto max-w-[min(100%,calc(80svh*1.5))]">
        <Parallax shift={32}>
          <Image
            src={hero}
            alt="A laptop, a phone and wireless earbuds laid out side by side on a desk under violet light"
            placeholder="blur"
            sizes="(min-width: 1320px) 1240px, calc(100vw - 40px)"
            className="h-auto w-full rounded-[22px] shadow-lift sm:rounded-[28px]"
          />
        </Parallax>
        <Parallax
          shift={-26}
          className="relative z-10 mx-3 -mt-14 sm:mx-8 md:absolute md:bottom-[-3rem] md:left-10 md:mx-0 md:mt-0 md:max-w-[460px]"
        >
          <div className="rounded-3xl border border-white/70 bg-surface/90 p-6 shadow-lift backdrop-blur-md sm:p-8">
            <h2 id="photo-band" className="text-[clamp(1.5rem,2.6vw,2rem)] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance">
              Every product, laid out the same way
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft">
              Software and wellness products sit side by side in one table per category, with the same facts in every row,
              so the differences are easy to see.
            </p>
            <p className="mt-4 text-[12px] text-ink-soft">
              Photo:{" "}
              <a href="https://unsplash.com/photos/evqxKaGDpfs" target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-deep">
                Jakub Żerdzicki on Unsplash
              </a>
            </p>
          </div>
        </Parallax>
      </div>
    </section>
  );
}
