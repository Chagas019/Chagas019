/** Tira markdown, links e emojis para a leitura em voz alta soar natural. */
export function paraFalar(t: string): string {
  return t
    .replace(/```[\s\S]*?(```|$)/g, ' (tem um trecho de código na tela) ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, 'link na tela')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+[.)])\s+/gm, '')
    .replace(/^\s*\|?[\s:|-]+\|?\s*$/gm, '')
    .replace(/[*_`~|#]/g, ' ')
    .replace(/\p{Extended_Pictographic}|\u200d|\ufe0f/gu, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
}

/** Corta o texto que vai chegando em frases prontas para falar, sem esperar o fim da resposta. */
export class Frases {
  private resto = ''
  empurrar(t: string): string[] {
    this.resto += t
    const prontas: string[] = []
    for (;;) {
      if ((this.resto.match(/```/g)?.length ?? 0) % 2) break
      const m = /[.!?…]+["')\]*_]*\s+|\n+/g
      let corte = -1
      for (let r = m.exec(this.resto); r; r = m.exec(this.resto)) {
        const fim = r.index + r[0].length
        // Não corta em abreviação, "1." de lista nem em pedacinhos.
        if (/(^|\s)(sr|sra|dr|dra|etc|ex|prof|\d+)\.\s*$/i.test(this.resto.slice(0, fim)) && !r[0].includes('\n')) continue
        if (this.resto.slice(0, fim).trim().length < 12 && !r[0].includes('\n')) continue
        corte = fim
        break
      }
      if (corte < 0) break
      prontas.push(this.resto.slice(0, corte))
      this.resto = this.resto.slice(corte)
    }
    return prontas.map(paraFalar).filter((f) => /[\p{L}\p{N}]/u.test(f))
  }
  fechar(): string[] {
    const f = paraFalar(this.resto)
    this.resto = ''
    return /[\p{L}\p{N}]/u.test(f) ? [f] : []
  }
}
