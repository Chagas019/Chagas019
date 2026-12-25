import OpenAI, { toFile } from 'openai'
import type { Config } from '@/lib/tipos'
import { lerChave } from './cofre'
import { lerConfig } from './config'
import { ErroOvi, traduzirErro } from './erros'

const PADROES = {
  openai: { url: 'https://api.openai.com/v1', ouvir: 'gpt-4o-mini-transcribe', falar: 'tts-1', voz: 'nova' },
  groq: { url: 'https://api.groq.com/openai/v1', ouvir: 'whisper-large-v3-turbo', falar: '', voz: '' },
  personalizado: { url: '', ouvir: 'whisper-1', falar: 'tts-1', voz: 'nova' },
}

async function cliente(c: Config) {
  const p = c.voz.provedor
  const baseURL = p === 'personalizado' ? c.voz.urlPersonalizada : PADROES[p].url
  if (!baseURL) throw new ErroOvi('sem_voz', 'Informe o endereço do serviço de voz em Ajustes → Voz.', 412)
  // A chave própria de voz vale primeiro; sem ela, reaproveita a do mesmo provedor de IA.
  const chave = (await lerChave('voz')) || (p === 'personalizado' ? 'sem-chave' : await lerChave(p))
  if (!chave) throw new ErroOvi('sem_voz', 'Falta a chave do serviço de voz. Cole em Ajustes → Voz, ou use a voz do navegador.', 412)
  return new OpenAI({ apiKey: chave, baseURL, timeout: 60_000 })
}

export async function transcrever(audio: File) {
  const c = await lerConfig()
  const api = await cliente(c)
  try {
    const r = await api.audio.transcriptions.create({
      model: c.voz.modeloOuvir || PADROES[c.voz.provedor].ouvir,
      language: 'pt',
      file: await toFile(audio, audio.name || 'fala.webm', { type: audio.type }),
    })
    return r.text.trim()
  } catch (e) { throw traduzirErro(e, 'serviço de voz') }
}

export async function falar(texto: string, sinal: AbortSignal) {
  const c = await lerConfig()
  const modelo = c.voz.modeloFalar || PADROES[c.voz.provedor].falar
  const voz = c.voz.vozServidor || PADROES[c.voz.provedor].voz
  if (!modelo || !voz) throw new ErroOvi('sem_voz', 'Esse provedor precisa que você informe o modelo e a voz em Ajustes → Voz.', 412)
  const api = await cliente(c)
  try {
    return await api.audio.speech.create({ model: modelo, voice: voz, input: texto, response_format: 'mp3', speed: c.voz.velocidade }, { signal: sinal })
  } catch (e) { throw traduzirErro(e, 'serviço de voz') }
}
