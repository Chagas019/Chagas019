import type { Humor } from '@/lib/tipos'

/**
 * Separa, em tempo real, o que é fala do que é bastidor:
 *  - [feliz] [surpreso] [triste] [curioso] [neutro] viram humor dos olhos
 *  - <think>...</think> (modelos locais que pensam em voz alta) é descartado
 */
export class FiltroFala {
  private resto = ''
  private pensando = false
  private comecou = false

  empurrar(pedaco: string): { texto: string; humores: Humor[] } {
    this.resto += pedaco
    return this.processar(false)
  }
  fechar() { return this.processar(true) }

  private processar(fim: boolean) {
    let texto = ''
    const humores: Humor[] = []
    while (this.resto) {
      if (this.pensando) {
        const i = this.resto.indexOf('</think>')
        if (i < 0) { this.resto = fim ? '' : this.resto.slice(-7); break }
        this.resto = this.resto.slice(i + 8)
        this.pensando = false
        continue
      }
      const i = this.resto.search(/[[<]/)
      if (i < 0) { texto += this.resto; this.resto = ''; break }
      texto += this.resto.slice(0, i)
      this.resto = this.resto.slice(i)
      const marca = /^(?:\[(feliz|surpreso|triste|curioso|neutro)\][ \t]?|<think>|<\/think>\s*)/i.exec(this.resto)
      if (marca) {
        if (marca[1]) humores.push(marca[1].toLowerCase() as Humor)
        else if (marca[0][1] !== '/') this.pensando = true
        this.resto = this.resto.slice(marca[0].length)
        continue
      }
      const minusculo = this.resto.toLowerCase()
      if (!fim && ['[feliz]', '[surpreso]', '[triste]', '[curioso]', '[neutro]', '<think>', '</think>'].some((m) => m.startsWith(minusculo))) break
      texto += this.resto[0]
      this.resto = this.resto.slice(1)
    }
    if (!this.comecou) {
      texto = texto.trimStart()
      this.comecou = texto.length > 0
    }
    return { texto, humores }
  }
}
