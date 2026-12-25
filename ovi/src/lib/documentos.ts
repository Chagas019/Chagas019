// O arquivo é lido aqui mesmo, no aparelho da pessoa. Só o texto segue para a conversa.

export interface Documento { nome: string; texto: string; aviso?: string }
const MAX_LETRAS = 120_000
const MAX_BYTES = 30 * 1024 * 1024
const DE_TEXTO = /\.(txt|md|markdown|csv|tsv|json|xml|html?|log|srt|vtt|ya?ml|ini|js|ts|tsx|jsx|py|java|c|cpp|cs|go|rb|php|sql|css|sh)$/i
export const ACEITA = 'image/*,application/pdf,.pdf,text/*,.md,.csv,.json,.srt,.log'

const cortar = (nome: string, t: string, extra = ''): Documento => {
  const texto = t.replace(/\u0000/g, '').trim()
  return { nome: nome.slice(0, 120), texto: texto.slice(0, MAX_LETRAS), aviso: texto.length > MAX_LETRAS ? `É longo: li só os primeiros ${Math.round((MAX_LETRAS / texto.length) * 100)}%.` : extra || undefined }
}

export async function lerDocumento(f: File): Promise<Documento> {
  if (f.size > MAX_BYTES) throw new Error('Esse arquivo passa de 30 MB. Tente um menor.')
  if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) return lerPdf(f)
  if (!f.type.startsWith('text/') && !DE_TEXTO.test(f.name)) throw new Error('Ainda só leio PDF, imagem e arquivos de texto. Word e planilhas: salve como PDF primeiro.')
  const d = cortar(f.name, await f.text())
  if (!d.texto) throw new Error('Esse arquivo está vazio.')
  return d
}

async function lerPdf(f: File): Promise<Documento> {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
  const tarefa = pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()) })
  try {
    const pdf = await tarefa.promise.catch((e: Error) => { throw new Error(e.name === 'PasswordException' ? 'Esse PDF tem senha. Remova a senha e tente de novo.' : 'Não consegui abrir esse PDF. Ele pode estar com defeito.') })
    let texto = '', lidas = 0
    for (; lidas < pdf.numPages && texto.length < MAX_LETRAS; lidas++) {
      const { items } = await (await pdf.getPage(lidas + 1)).getTextContent()
      texto += `\n\n[página ${lidas + 1}]\n${items.map((i) => ('str' in i ? i.str + (i.hasEOL ? '\n' : '') : '')).join('')}`
    }
    if (texto.replace(/\[página \d+\]|\s/g, '').length < 10) throw new Error('Esse PDF é só imagem (digitalizado), sem texto para ler. Fotografe a página com a câmera.')
    return cortar(f.name, texto, lidas < pdf.numPages ? `É longo: li ${lidas} de ${pdf.numPages} páginas.` : '')
  } finally { void tarefa.destroy() }
}

/** Foto da galeria: reduz e converte, como a câmera faz. */
export async function lerImagem(f: File): Promise<string> {
  const img = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw new Error('Não consegui abrir essa imagem.') })
  const r = Math.min(1, 1280 / Math.max(img.width, img.height))
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * r), height: Math.round(img.height * r) })
  const x = c.getContext('2d')!
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height)
  x.drawImage(img, 0, 0, c.width, c.height)
  img.close()
  return c.toDataURL('image/jpeg', 0.82)
}
