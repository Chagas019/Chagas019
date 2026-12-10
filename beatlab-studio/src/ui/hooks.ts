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
