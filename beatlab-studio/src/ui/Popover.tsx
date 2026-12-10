import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/** Menu flutuante posicionado a partir do elemento âncora (não é cortado por áreas com rolagem). */
export function Popover({ anchor, onClose, children, align = 'left' }: { anchor: HTMLElement | null; onClose: () => void; children: React.ReactNode; align?: 'left' | 'right' }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  useLayoutEffect(() => {
    if (!anchor || !ref.current) return;
    const r = anchor.getBoundingClientRect();
    const m = ref.current.getBoundingClientRect();
    let left = align === 'left' ? r.left : r.right - m.width;
    left = Math.max(8, Math.min(window.innerWidth - m.width - 8, left));
    let top = r.bottom + 6;
    if (top + m.height > window.innerHeight - 8) top = Math.max(8, r.top - m.height - 6);
    setPos({ left, top });
  }, [anchor, align]);
  useEffect(() => {
    const down = (e: PointerEvent) => {
      if (ref.current?.contains(e.target as Node) || anchor?.contains(e.target as Node)) return;
      onClose();
    };
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('pointerdown', down, true); window.removeEventListener('keydown', key); };
  }, [anchor, onClose]);
  return createPortal(
    <div
      ref={ref}
      role="menu"
      className="fade-in fixed z-50 min-w-48 overflow-hidden rounded-xl border border-line bg-bg2/95 p-1 shadow-2xl shadow-black/60 backdrop-blur"
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999 }}
    >
      {children}
    </div>,
    document.body,
  );
}

export function MenuItem({ onClick, children, danger, disabled }: { onClick: () => void; children: React.ReactNode; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-white/5 ${danger ? 'text-red-400' : ''}`}
    >
      {children}
    </button>
  );
}
