/** Faixa de texto corrido, inspirada em sinalização de estrada. */
export function Marquee({ items, className = "", reverse = false }: { items: string[]; className?: string; reverse?: boolean }) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className="display px-6 text-3xl md:text-5xl">{t}</span>
          <svg viewBox="0 0 24 32" className="h-6 md:h-8" aria-hidden="true">
            <ellipse cx="12" cy="16" rx="10" ry="14.5" fill="currentColor" />
            <path d="M12.5 2.5c-4 4.5 3.5 8.5-.5 13.5s3 9-.5 13.5" fill="none" stroke="var(--color-faixa)" strokeWidth="2.2" />
          </svg>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`overflow-hidden py-4 ${className}`}>
      <div className="flex w-max animate-marquee" style={{ animationDirection: reverse ? "reverse" : undefined }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
