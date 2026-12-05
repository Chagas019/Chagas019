/** Abertura das páginas internas: tipografia grande sobre papel kraft. */
export function PageHero({ eyebrow, title, outline, children }: { eyebrow: string; title: string; outline?: string; children?: React.ReactNode }) {
  return (
    <section className="paper relative overflow-hidden pb-16 pt-36 md:pb-20 md:pt-44">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <p className="eyebrow text-brasa">{eyebrow}</p>
        <h1 className="display mt-4 text-[clamp(3.5rem,11vw,9.5rem)]">
          {title}
          {outline && (
            <>
              <br />
              <span className="outline-text">{outline}</span>
            </>
          )}
        </h1>
        {children && <div className="mt-6 max-w-2xl text-lg text-torra/75">{children}</div>}
      </div>
      <div className="road-line absolute inset-x-0 bottom-0 h-1.5 animate-road opacity-80" aria-hidden="true" />
    </section>
  );
}
