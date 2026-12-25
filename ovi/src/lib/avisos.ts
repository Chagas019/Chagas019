import { api } from './api'
import { noAppDoIphone, pedir } from './nativo'

/** Notificações que chegam com o OVI fechado. */
export type SituacaoAvisos = 'ligado' | 'desligado' | 'bloqueado' | 'instalar' | 'sem_suporte'

const ios = () => /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const instalado = () => matchMedia('(display-mode: standalone)').matches
const inscricao = async () => (await (await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription()) ?? null

export async function verAvisos(): Promise<SituacaoAvisos> {
  if (noAppDoIphone()) return pedir('avisos')
  // No iPhone, o sistema só entrega notificações a sites instalados na tela de início.
  if (!('PushManager' in window) || !('Notification' in window) || !navigator.serviceWorker) return ios() && !instalado() ? 'instalar' : 'sem_suporte'
  if (Notification.permission === 'denied') return 'bloqueado'
  return Notification.permission === 'granted' && (await inscricao()) ? 'ligado' : 'desligado'
}

export async function ligarAvisos(): Promise<SituacaoAvisos> {
  if (noAppDoIphone()) { const s = await pedir<SituacaoAvisos>('avisos.ligar'); dispatchEvent(new Event('ovi:lembretes')); return s }
  if ((await Notification.requestPermission()) !== 'granted') return verAvisos()
  const { chave } = await api<{ chave: string }>('/api/push')
  const sw = await navigator.serviceWorker.ready
  const op = { userVisibleOnly: true, applicationServerKey: chave }
  // Inscrição feita com uma chave antiga não serve: refaz.
  const s = await sw.pushManager.subscribe(op).catch(async () => { await (await sw.pushManager.getSubscription())?.unsubscribe(); return sw.pushManager.subscribe(op) })
  const { endpoint, keys } = s.toJSON()
  await api('/api/push', 'POST', { endpoint, keys })
  return 'ligado'
}

/** Também ao sair da conta: o aparelho não pode continuar recebendo avisos de quem saiu. */
export async function desligarAvisos() {
  if (noAppDoIphone()) return void (await pedir('avisos.desligar'))
  const s = await inscricao().catch(() => null)
  if (!s) return
  await api('/api/push', 'DELETE', { endpoint: s.endpoint }).catch(() => { /* o navegador para de aceitar logo abaixo */ })
  await s.unsubscribe()
}
