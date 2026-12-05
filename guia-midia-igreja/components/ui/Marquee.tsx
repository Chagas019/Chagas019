import { Fragment } from "react";

/** Faixa editorial em movimento contínuo (pausa no hover; para com reduced-motion). */
export function Marquee({ items, className, sep = "✶" }: { items: string[]; className?: string; sep?: string }) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <Fragment key={i}>
          <span className="px-[0.35em]">{t}</span>
          <span className="px-[0.35em] text-[0.55em] text-sun">{sep}</span>
        </Fragment>
      ))}
    </div>
  );
  return (
    <div className={`group flex overflow-hidden whitespace-nowrap ${className ?? ""}`}>
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
