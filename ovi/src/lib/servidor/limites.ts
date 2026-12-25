import { createHmac } from 'node:crypto'
import { db } from './db'
import { ErroOvi } from './erros'

// Contadores no banco, e não na memória: na Vercel cada pedido pode cair em um servidor diferente.

const esconder = (t: string) => createHmac('sha256', process.env.OVI_SEGREDO || 'ovi').update(t).digest('hex').slice(0, 32)
/** IPs e e-mails entram embaralhados: dá para contar, não para ler. */
export const chaveSecreta = (tipo: string, valor: string) => `${tipo}:${esconder(valor)}`

export async function contar(chave: string, segundos: number) {
  const janela = Math.floor(Date.now() / 1000 / segundos)
  const banco = await db()
  if (Math.random() < 0.01) await banco.query('delete from ovi_limites where expira_em < now()')
  const { rows } = await banco.query<{ n: number }>(
    `insert into ovi_limites (chave, n, expira_em) values ($1, 1, to_timestamp($2))
     on conflict (chave) do update set n=ovi_limites.n+1 returning n`, [`${chave}:${janela}`, (janela + 1) * segundos])
  return rows[0].n
}

export async function limitar(chave: string, maximo: number, segundos: number, aviso = 'Muitos pedidos em pouco tempo. Espere um pouquinho e tente de novo.') {
  if ((await contar(chave, segundos)) > maximo) throw new ErroOvi('muitas_tentativas', aviso, 429)
}

const DIA = 86400
export async function usadasHoje(usuarioId: string) {
  const { rows } = await (await db()).query<{ n: number }>('select n from ovi_limites where chave=$1', [`ia-dia:${usuarioId}:${Math.floor(Date.now() / 1000 / DIA)}`])
  return rows[0]?.n ?? 0
}

/** Cada chamada à IA passa por aqui: a chave é do dono, então ninguém pode gastá-la sem limite. */
export async function gastarIa(eu: { id: string; papel: string }, porDia: number) {
  await limitar(`ia:${eu.id}`, 20, 60, 'Calma, foram muitas mensagens seguidas. Espere um minutinho.')
  if ((await contar(`ia-dia:${eu.id}`, DIA)) > porDia && eu.papel !== 'dono')
    throw new ErroOvi('limite_pessoal', `Você usou as ${porDia} mensagens de hoje. O limite volta às 21h (horário de Brasília).`, 429)
}
