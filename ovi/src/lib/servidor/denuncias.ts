import { z } from 'zod'
import { MOTIVOS_DENUNCIA, type Denuncia } from '@/lib/tipos'
import { DONO } from './acesso'
import { db, novoId } from './db'
import { ErroOvi } from './erros'
import { limitar } from './limites'
import { empurrar } from './push'

export const NovaDenuncia = z.object({ mensagemId: z.string().min(1).max(80), motivo: z.enum(Object.keys(MOTIVOS_DENUNCIA) as [keyof typeof MOTIVOS_DENUNCIA]), detalhe: z.string().trim().max(1000).default('') })

/** Guarda uma cópia só da resposta denunciada: quem administra não ganha acesso ao resto da conversa. */
export async function denunciar(eu: string, d: z.infer<typeof NovaDenuncia>) {
  await limitar(`denunciar:${eu}`, 20, 3600)
  const banco = await db()
  const { rows } = await banco.query<{ texto: string }>(
    `select m.texto from ovi_mensagens m join ovi_conversas c on c.id=m.conversa_id where m.id=$1 and c.usuario_id=$2 and m.papel='assistant'`, [d.mensagemId, eu])
  if (!rows[0]) throw new ErroOvi('nao_achei', 'Essa resposta não está mais guardada. Peça outra ao OVI e denuncie por lá.', 404)
  await banco.query(`delete from ovi_denuncias where criado_em < now() - interval '180 days'`)
  await banco.query(
    `insert into ovi_denuncias (id, usuario_id, mensagem_id, motivo, detalhe, texto) values ($1,$2,$3,$4,$5,$6)
     on conflict (usuario_id, mensagem_id) do update set motivo=excluded.motivo, detalhe=excluded.detalhe, criado_em=now()`,
    [novoId(), eu, d.mensagemId, d.motivo, d.detalhe, rows[0].texto.slice(0, 8000)])
  await empurrar(DONO, { titulo: 'OVI: resposta denunciada', texto: MOTIVOS_DENUNCIA[d.motivo], marca: 'denuncia' }).catch(() => { /* a lista em Configurações continua valendo */ })
}
export const listarDenuncias = async () =>
  (await (await db()).query<Denuncia>('select d.id, d.motivo, d.detalhe, d.texto, d.criado_em, u.nome from ovi_denuncias d join ovi_usuarios u on u.id=d.usuario_id order by d.criado_em desc limit 100')).rows
export const resolverDenuncia = async (id: string) => void (await (await db()).query('delete from ovi_denuncias where id=$1', [id]))
