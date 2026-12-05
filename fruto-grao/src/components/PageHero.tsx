/** Abertura das páginas internas, no mesmo visual do hero da home. */
export function PageHero({ eyebrow, title, outline, children }: { eyebrow: string; title: string; outline?: string; children?: React.ReactNode }) {
  return (
    <section className="crumpled relative overflow-hidden pb-16 pt-40 md:pb-20 md:pt-48">
      <svg className="pointer-events-none absolute -left-40 -top-40 size-[560px] text-torra/10" viewBox="0 0 600 600" aria-hidden="true">
        {[60, 110, 160, 210, 260, 300].map((r) => (
          <circle key={r} cx="300" cy="300" r={r} fill="none" stroke="currentColor" strokeWidth="1.2" />
        ))}
      </svg>
      <div className="relative mx-auto max-w-[1240px] px-5 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brasa-escuro">{eyebrow}</p>
        <h1 className="mt-4 text-[clamp(2.8rem,8vw,6.5rem)] font-black uppercase leading-[0.9] tracking-tight text-torra">
          {title}
          {outline && (
            <>
              <br />
              <span className="font-extralight">{outline}</span>
            </>
          )}
        </h1>
        {children && <div className="mt-6 max-w-2xl text-lg text-torra/70">{children}</div>}
      </div>
    </section>
  );
}
