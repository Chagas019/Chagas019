/**
 * Espaço reservado para FOTOGRAFIA REAL da marca (Abraão, loja, torrefação, estrada).
 * Não usar imagem de banco. Trocar por <Image> com a foto enviada pela empresa.
 */
export function PhotoSlot({ label, ratio = "aspect-[4/5]", className = "", dark = false }: { label: string; ratio?: string; className?: string; dark?: boolean }) {
  return (
    <figure
      className={`relative overflow-hidden rounded-2xl ${ratio} ${dark ? "bg-torra-claro text-kraft grain-dark" : "paper text-torra"} ${className}`}
      aria-label={`Espaço para fotografia: ${label}`}
    >
      <div className="absolute inset-3 rounded-xl border border-dashed border-current/40" />
      <svg viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 opacity-40" aria-hidden="true">
        <path d="M4 7h3l2-3h6l2 3h3v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      <figcaption className="eyebrow absolute inset-x-6 bottom-6 text-center opacity-70">{label}</figcaption>
    </figure>
  );
}
