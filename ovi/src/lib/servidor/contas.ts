import { z } from 'zod'
import { DONO, abrirSessao, comContas, confereCodigoDono, ipDoPedido, type Usuario } from './acesso'
import { configDoSistema } from './config'
import { db, novoId } from './db'
import { emailAtivo, enviarEmail, enderecoDoSite } from './email'
import { ErroOvi } from './erros'
import { desligarGoogle } from './google'
import { chaveSecreta, limitar } from './limites'
import { cifrarSenha, codigoNovo, confereSenha, limparCodigo, problemaDaSenha, resumir, tokenNovo } from './senhas'

const email = z.string().trim().toLowerCase().max(200).pipe(z.email('não parece um e-mail'))
const senha = z.string().min(1).max(200)
export const nomeDaPessoa = z.string().trim().min(1).max(60)
export const Cadastro = z.object({ nome: nomeDaPessoa, email, senha, aceite: z.literal(true, 'é preciso aceitar'), aceiteIa: z.literal(true, 'é preciso autorizar'), convite: z.string().max(80).optional(), codigoDono: z.string().max(200).optional() })
export const Entrada = z.object({ email, senha })
export const Redefinir = z.object({ email: email.optional(), codigo: z.string().max(80).optional(), token: z.string().max(100).optional(), nova: senha })
export const PedidoEmail = z.object({ email })

const forte = (s: string, e: string) => { const p = problemaDaSenha(s, e); if (p) throw new ErroOvi('senha_fraca', p) }
const porIp = async (tipo: string, max: number, seg: number) => limitar(chaveSecreta(tipo, await ipDoPedido()), max, seg, 'Muitas tentativas. Espere alguns minutos.')
const comConta = () => { if (!comContas()) throw new ErroOvi('sem_contas', 'Neste computador o OVI funciona sem contas.', 409) }

/** Devolve o código de recuperação, mostrado uma única vez. */
export async function cadastrar(d: z.infer<typeof Cadastro>) {
  comConta()
  await porIp('cadastro', 10, 3600)
  forte(d.senha, d.email)
  const banco = await db()
  const codigo = codigoNovo()
  const guardar = [d.nome, d.email, await cifrarSenha(d.senha), resumir(limparCodigo(codigo))]
  const existe = (await banco.query('select 1 from ovi_usuarios where email=$1', [d.email])).rows[0]

  if (d.codigoDono !== undefined) {
    await limitar('codigo-dono', 30, 3600, 'Muitas tentativas. Espere alguns minutos.')
    if (!confereCodigoDono(d.codigoDono)) throw new ErroOvi('senha_errada', 'Essa não é a senha de acesso (OVI_SENHA) deste OVI.', 401)
    // A conta do dono já existe vazia e com os dados antigos. Só dá para assumir uma vez.
    const { rows } = existe ? { rows: [] } : await banco.query(
      `update ovi_usuarios set nome=$2, email=$3, senha=$4, recuperacao=$5, aceite_em=now(), criado_em=now() where id=$1 and senha is null returning id`, [DONO, ...guardar])
    if (!rows[0]) throw new ErroOvi('ja_tem_dono', 'A conta de quem administra já foi criada. Entre com ela.', 409)
    await abrirSessao(DONO)
    return { codigo }
  }

  const { cadastro } = await configDoSistema()
  if (cadastro === 'fechado') throw new ErroOvi('cadastro_fechado', 'Este OVI não está aceitando contas novas.', 403)
  if (existe) throw new ErroOvi('email_em_uso', 'Já existe uma conta com esse e-mail. Entre ou recupere a senha.', 409)
  if (cadastro === 'convite') {
    const { rows } = await banco.query('delete from ovi_convites where codigo=$1 and expira_em > now() returning codigo', [resumir(limparCodigo(d.convite ?? ''))])
    if (!rows[0]) throw new ErroOvi('convite_invalido', 'Esse convite não vale (já foi usado ou venceu). Peça outro a quem administra este OVI.', 403)
  }
  const id = novoId()
  const { rows } = await banco.query(
    `insert into ovi_usuarios (id, nome, email, senha, recuperacao, aceite_em) values ($1,$2,$3,$4,$5,now()) on conflict (email) do nothing returning id`, [id, ...guardar])
  if (!rows[0]) throw new ErroOvi('email_em_uso', 'Já existe uma conta com esse e-mail. Entre ou recupere a senha.', 409)
  await abrirSessao(id)
  return { codigo }
}

export async function entrar(d: z.infer<typeof Entrada>) {
  comConta()
  const ip = await ipDoPedido()
  await porIp('entrar-ip', 40, 900)
  // Por pessoa e lugar: errar de propósito a senha de alguém não tranca essa pessoa do lado de fora.
  await limitar(chaveSecreta('entrar', `${d.email}|${ip}`), 10, 900, 'Muitas tentativas. Espere alguns minutos.')
  await limitar(chaveSecreta('entrar-conta', d.email), 200, 3600, 'Muitas tentativas nessa conta. Espere um pouco ou use a recuperação.')
  const { rows } = await (await db()).query<{ id: string; senha: string | null }>('select id, senha from ovi_usuarios where email=$1', [d.email])
  if (!(await confereSenha(d.senha, rows[0]?.senha ?? null))) throw new ErroOvi('senha_errada', 'E-mail ou senha incorretos.', 401)
  await abrirSessao(rows[0].id)
}

export async function confirmarSenha(eu: Usuario, digitada: string) {
  if (!comContas()) return
  await limitar(`confirmar:${eu.id}`, 10, 900, 'Muitas tentativas. Espere alguns minutos.')
  const { rows } = await (await db()).query<{ senha: string | null }>('select senha from ovi_usuarios where id=$1', [eu.id])
  if (!(await confereSenha(digitada, rows[0]?.senha ?? null))) throw new ErroOvi('senha_errada', 'Senha incorreta.', 403)
}

export async function trocarSenha(eu: Usuario, atual: string, nova: string) {
  comConta()
  await confirmarSenha(eu, atual)
  forte(nova, eu.email ?? '')
  const banco = await db()
  await banco.query('update ovi_usuarios set senha=$2 where id=$1', [eu.id, await cifrarSenha(nova)])
  await banco.query('delete from ovi_sessoes where usuario_id=$1 and token<>$2', [eu.id, eu.sessao])
  await banco.query('delete from ovi_redefinicoes where usuario_id=$1', [eu.id])
}

export async function trocarCodigo(eu: Usuario) {
  comConta()
  const codigo = codigoNovo()
  await (await db()).query('update ovi_usuarios set recuperacao=$2 where id=$1', [eu.id, resumir(limparCodigo(codigo))])
  return { codigo }
}

/** Pelo código guardado no papel ou pelo link do e-mail. Desconecta todos os aparelhos e troca o código. */
export async function redefinir(d: z.infer<typeof Redefinir>) {
  comConta()
  await porIp('redefinir', 15, 3600)
  const banco = await db()
  let quem: { id: string; email: string } | undefined
  const senhaNova = () => { forte(d.nova, d.email ?? '') }
  if (d.token) {
    senhaNova()
    quem = (await banco.query<{ id: string; email: string }>(
      `with r as (delete from ovi_redefinicoes where token=$1 and expira_em > now() returning usuario_id) select u.id, u.email from r join ovi_usuarios u on u.id=r.usuario_id`, [resumir(d.token)])).rows[0]
    if (!quem) throw new ErroOvi('link_vencido', 'Esse link venceu ou já foi usado. Peça outro.', 410)
  } else {
    senhaNova()
    await limitar(chaveSecreta('redefinir-conta', d.email ?? ''), 10, 3600, 'Muitas tentativas. Espere alguns minutos.')
    quem = (await banco.query<{ id: string; email: string }>(
      'select id, email from ovi_usuarios where email=$1 and recuperacao=$2', [d.email ?? '', resumir(limparCodigo(d.codigo ?? ''))])).rows[0]
    if (!quem) throw new ErroOvi('codigo_errado', 'E-mail ou código de recuperação incorretos.', 401)
  }
  const codigo = codigoNovo()
  await banco.query('update ovi_usuarios set senha=$2, recuperacao=$3 where id=$1', [quem.id, await cifrarSenha(d.nova), resumir(limparCodigo(codigo))])
  await banco.query('delete from ovi_sessoes where usuario_id=$1', [quem.id])
  await banco.query('delete from ovi_redefinicoes where usuario_id=$1', [quem.id])
  await abrirSessao(quem.id)
  return { codigo }
}

export async function mandarLink(para: string) {
  comConta()
  if (!emailAtivo()) throw new ErroOvi('sem_email', 'O envio de e-mails ainda não foi configurado neste OVI. Use o código de recuperação.', 503)
  await porIp('link', 10, 3600)
  await limitar(chaveSecreta('link-conta', para), 4, 3600)
  const banco = await db()
  const { rows } = await banco.query<{ id: string; nome: string }>('select id, nome from ovi_usuarios where email=$1 and senha is not null', [para])
  if (!rows[0]) return // a resposta é a mesma: não conta a ninguém quais e-mails têm conta
  const token = tokenNovo()
  await banco.query('delete from ovi_redefinicoes where expira_em < now() or usuario_id=$1', [rows[0].id])
  await banco.query(`insert into ovi_redefinicoes (token, usuario_id, expira_em) values ($1,$2, now() + interval '30 minutes')`, [resumir(token), rows[0].id])
  // Depois do #, o código não vai para registros de servidor.
  await enviarEmail(para, 'Sua nova senha no OVI', `Oi, ${rows[0].nome}!\n\nPara criar uma nova senha, abra este link nos próximos 30 minutos:\n${enderecoDoSite()}/#redefinir=${token}\n\nSe não foi você, ignore este e-mail: nada muda.`)
}

const TABELAS = ['conversas', 'memorias', 'itens', 'habitos', 'acoes', 'pendentes', 'precos', 'rotinas', 'denuncias'] as const

export async function exportar(eu: Usuario) {
  const banco = await db(), linhas = async (sql: string) => (await banco.query(sql, [eu.id])).rows
  return {
    exportado_em: new Date().toISOString(),
    perfil: (await linhas('select nome, email, papel, preferencias, criado_em, aceite_em from ovi_usuarios where id=$1'))[0],
    conversas: await linhas(`select c.titulo, c.criado_em, coalesce(json_agg(json_build_object('papel', m.papel, 'texto', m.texto, 'anexo', m.anexo, 'fontes', m.fontes, 'criado_em', m.criado_em) order by m.ordem) filter (where m.id is not null), '[]') as mensagens
      from ovi_conversas c left join ovi_mensagens m on m.conversa_id=c.id where c.usuario_id=$1 group by c.id order by c.criado_em`),
    memorias: await linhas('select conteudo, categoria, criado_em from ovi_memorias where usuario_id=$1 order by criado_em'),
    agenda: await linhas('select tipo, titulo, detalhes, lista, quando, concluido, criado_em from ovi_itens where usuario_id=$1 order by criado_em'),
    habitos: await linhas('select h.nome, h.criado_em, array_agg(d.dia order by d.dia) filter (where d.dia is not null) as dias from ovi_habitos h left join ovi_habitos_dias d on d.habito_id=h.id where h.usuario_id=$1 group by h.id order by h.criado_em'),
    precos: await linhas('select nome, url, moeda, alvo, preco, historico, criado_em from ovi_precos where usuario_id=$1 order by criado_em'),
    rotinas: await linhas('select titulo, pedido, hora, dias, fuso, ativa, criado_em from ovi_rotinas where usuario_id=$1 order by criado_em'),
    acoes: await linhas('select resumo, ok, origem, criado_em from ovi_acoes where usuario_id=$1 order by criado_em'),
    denuncias: await linhas('select motivo, detalhe, texto, criado_em from ovi_denuncias where usuario_id=$1 order by criado_em'),
    conta_google: (await linhas('select email, criado_em from ovi_google where usuario_id=$1'))[0] ?? null,
    aparelhos_conectados: await linhas('select aparelho, criado_em, visto_em from ovi_sessoes where usuario_id=$1'),
  }
}

export async function apagarDados(eu: Usuario) {
  const banco = await db()
  for (const t of TABELAS) await banco.query(`delete from ovi_${t} where usuario_id=$1`, [eu.id])
}

export async function excluirConta(eu: Usuario) {
  comConta()
  const banco = await db()
  await desligarGoogle(eu.id)
  if (eu.papel !== 'dono') return void (await banco.query('delete from ovi_usuarios where id=$1', [eu.id])) // o resto vai junto, em cascata
  if ((await banco.query(`select 1 from ovi_usuarios where papel<>'dono' limit 1`)).rows[0])
    throw new ErroOvi('tem_pessoas', 'Outras pessoas ainda têm conta aqui e dependem da sua. Remova-as em Configurações → Pessoas antes.', 409)
  await apagarDados(eu)
  await banco.query('delete from ovi_push where usuario_id=$1', [eu.id])
  await banco.query('delete from ovi_segredos')
  await banco.query(`delete from ovi_config where chave='geral'`)
  await banco.query('delete from ovi_convites')
  await banco.query('delete from ovi_sessoes where usuario_id=$1', [eu.id])
  await banco.query(`update ovi_usuarios set nome='', email=null, senha=null, recuperacao=null, preferencias=null, aceite_em=null where id=$1`, [eu.id])
}

export async function criarConvite() {
  comConta()
  const banco = await db()
  await banco.query('delete from ovi_convites where expira_em < now()')
  if (((await banco.query<{ n: number }>('select count(*)::int as n from ovi_convites')).rows[0].n) >= 50) throw new ErroOvi('invalido', 'Já há 50 convites abertos. Cancele os antigos primeiro.')
  const codigo = codigoNovo()
  await banco.query(`insert into ovi_convites (codigo, expira_em) values ($1, now() + interval '7 days')`, [resumir(limparCodigo(codigo))])
  return { link: `${enderecoDoSite()}/#convite=${codigo}` }
}

export async function pessoas() {
  const banco = await db()
  const { rows } = await banco.query(
    `select u.id, u.nome, u.email, u.papel, u.criado_em, (select max(visto_em) from ovi_sessoes s where s.usuario_id=u.id) as visto_em,
       coalesce((select n from ovi_limites where chave='ia-dia:' || u.id || ':' || floor(extract(epoch from now())/86400)::bigint), 0) as hoje
     from ovi_usuarios u where u.senha is not null order by u.criado_em`)
  return { pessoas: rows, convites: (await banco.query<{ n: number }>('select count(*)::int as n from ovi_convites where expira_em > now()')).rows[0].n }
}
