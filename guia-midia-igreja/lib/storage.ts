"use client";
import { useCallback, useEffect, useState } from "react";

/** Estado persistido no localStorage — as ferramentas funcionam offline e sem conta. */
export function usePersistedState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw != null) setValue(JSON.parse(raw) as T);
    } catch {
      /* dado corrompido: mantém o inicial */
    }
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* armazenamento cheio ou bloqueado: segue em memória */
    }
  }, [key, value, ready]);

  const reset = useCallback(() => setValue(initial), [initial]);
  return [value, setValue, { ready, reset }] as const;
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
