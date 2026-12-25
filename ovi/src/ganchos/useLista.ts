import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'

export function useLista<T>(url: string, versao: number) {
  const [lista, setLista] = useState<T[] | null>(null)
  const [erro, setErro] = useState('')
  const carregar = useCallback(async () => {
    try { setLista(await api<T[]>(url)); setErro('') } catch (e) { setErro((e as Error).message) }
  }, [url])
  useEffect(() => { void carregar() }, [carregar, versao])
  /** Executa uma mudança no servidor e recarrega; devolve se deu certo. "antes" mostra o resultado na hora. */
  const fazer = useCallback(async (caminho: string, metodo: string, corpo?: unknown, antes?: (l: T[]) => T[]) => {
    if (antes) setLista((l) => l && antes(l))
    try { await api(caminho, metodo, corpo); await carregar(); return true } catch (e) {
      if (antes) await carregar()
      setErro((e as Error).message)
      return false
    }
  }, [carregar])
  return { lista, erro, carregar, fazer }
}
