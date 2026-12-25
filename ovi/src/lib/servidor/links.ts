// Quais endereços o OVI pode abrir: só os que a pessoa escreveu ou que a pesquisa achou.
// Sem isto, um texto malicioso (num e-mail, por exemplo) poderia mandar a IA abrir um link levando dados embora.

const chave = (t: string) => {
  const s = /^https?:\/\//i.test(t) ? t : `https://${t}`
  if (!URL.canParse(s)) return null
  const u = new URL(s)
  return { base: u.hostname.replace(/^www\./, '') + (u.port ? `:${u.port}` : '') + u.pathname.replace(/\/+$/, ''), busca: u.search }
}
export class Links {
  private conhecidos = new Set<string>()
  incluir(url: string) { const c = chave(url); if (c) { this.conhecidos.add(c.base + c.busca); this.conhecidos.add(c.base) } }
  doTexto(t: string) { for (const [m] of t.matchAll(/(?:https?:\/\/[^\s<>"'`]+|(?:[\p{L}\d-]+\.)+[a-z]{2,}(?::\d+)?(?:\/[^\s<>"'`]*)?)/giu)) this.incluir(m.replace(/[.,;:!?)\]}]+$/, '')) }
  pode(url: string) { const c = chave(url); return !!c && this.conhecidos.has(c.base + c.busca) }
}
