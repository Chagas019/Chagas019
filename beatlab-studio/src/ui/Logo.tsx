export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#181A20" />
      <rect x="1.5" y="1.5" width="61" height="61" rx="14.5" fill="none" stroke="#343741" strokeWidth="1.5" />
      <g fill="#A6FF00">
        <rect x="12" y="28" width="5" height="8" rx="2.5" />
        <rect x="21" y="20" width="5" height="24" rx="2.5" />
        <rect x="30" y="12" width="5" height="40" rx="2.5" />
        <rect x="39" y="22" width="5" height="20" rx="2.5" />
      </g>
      <rect x="48" y="26" width="5" height="12" rx="2.5" fill="#FF873D" />
    </svg>
  );
}

export function Logo({ size = 36, sub = false }: { size?: number; sub?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <div className="leading-none">
        <div className="font-display font-bold tracking-tight" style={{ fontSize: size * 0.5 }}>
          BEATLAB<span className="text-neon"> STUDIO</span>
        </div>
        {sub && <div className="mt-1 text-[11px] tracking-[0.18em] text-muted uppercase">Sua música. Suas ideias. Seu estúdio.</div>}
      </div>
    </div>
  );
}
