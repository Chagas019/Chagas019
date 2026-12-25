import { BRANCO, CONTORNO, COR, PUPILA_DIR, PUPILA_ESQ } from './desenho'

/** Os olhos parados, como na imagem original. */
export const Marca = ({ className }: { className?: string }) => (
  <svg viewBox="255 380 568 585" className={className} aria-hidden>
    <path d={CONTORNO} fill={COR.laranja} /><path d={BRANCO} fill={COR.branco} /><path d={PUPILA_ESQ} /><path d={PUPILA_DIR} />
  </svg>
)
