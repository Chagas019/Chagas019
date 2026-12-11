import { useEffect, useRef, useSyncExternalStore } from 'react';
import { engine } from '../store/studio';

export function useTransport() {
  const playing = useSyncExternalStore(engine.subscribe, () => engine.playing);
  const stoppedAt = useSyncExternalStore(engine.subscribe, () => engine.stoppedAt);
  const audioState = useSyncExternalStore(engine.subscribe, () => engine.state);
  return { playing, stoppedAt, audioState };
}

/** Chama `cb` a cada frame com a posição do transporte (sem re-render do React). */
export function usePlayhead(cb: (beat: number) => void) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    let id = 0;
    const loop = () => {
      ref.current(engine.position());
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
}

export const isTyping = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
};

export const isCoarsePointer = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

const COMPACT_Q = '(max-width: 767px), (max-height: 520px)';
/** Celular (retrato ou paisagem): telas em tela cheia, controles enxutos. */
export function useCompact() {
  const get = () => typeof matchMedia !== 'undefined' && matchMedia(COMPACT_Q).matches;
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(COMPACT_Q);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    get,
    () => false,
  );
}
