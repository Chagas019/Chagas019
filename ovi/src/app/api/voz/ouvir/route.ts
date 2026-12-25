import { rota } from '@/lib/servidor/acesso'
import { ErroOvi } from '@/lib/servidor/erros'
import { transcrever } from '@/lib/servidor/voz'

export const maxDuration = 60

export const POST = rota(async (req) => {
  const audio = (await req.formData()).get('audio')
  if (!(audio instanceof File) || !audio.size) throw new ErroOvi('invalido', 'Não chegou nenhum áudio.')
  if (audio.size > 20 * 1024 * 1024) throw new ErroOvi('invalido', 'Áudio grande demais (máximo de 20 MB).', 413)
  return { texto: await transcrever(audio) }
})
