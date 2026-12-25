// Tipos compartilhados entre o navegador e o servidor.

import type { Cenario } from './cenarios'
import type { Capa } from './capas'

export type EstadoOlhos = 'inativo' | 'ouvindo' | 'pensando' | 'respondendo' | 'feliz' | 'surpreso' | 'tonto' | 'bravo' | 'mimado' | 'dormindo' | 'processando' | 'erro' | 'triste' | 'curioso'
export type Humor = 'feliz' | 'surpreso' | 'triste' | 'curioso' | 'neutro'

export interface Fonte { url: string; titulo: string }
export interface AcaoFeita { nome: string; rotulo: string; ok: boolean }

export interface Mensagem {
  id: string
  papel: 'user' | 'assistant'
  texto: string
  acoes: AcaoFeita[]
  fontes: Fonte[]
  criado_em: string
  /** Nome do documento que foi junto. */
  documento?: string | null
}
export interface Conversa { id: string; titulo: string; atualizado_em: string }

export const CATEGORIAS_MEMORIA = ['pessoal', 'preferencia', 'projeto', 'tarefa', 'contexto', 'outro'] as const
export interface Memoria {
  id: string
  conteudo: string
  categoria: (typeof CATEGORIAS_MEMORIA)[number]
  criado_em: string
}

export type TipoItem = 'tarefa' | 'compromisso' | 'lembrete'
export interface Item {
  id: string
  tipo: TipoItem
  titulo: string
  detalhes: string
  lista: string
  quando: string | null
  concluido: boolean
  avisado: boolean
}

export const TELAS_APARELHO = ['cuidar', 'dancar', 'cenario', 'camera', 'desenhar', 'encarar', 'quiz', 'cobrinha', 'velha', 'genius', 'papagaio', 'clima', 'mapa', 'musica', 'dados', 'spinner', 'pinball', 'foco', 'sons', 'respirar', 'capa', 'agenda', 'habitos', 'memoria', 'conversas', 'precos', 'rotinas', 'atividade', 'ajustes'] as const
export const SONS_AMBIENTE = ['chuva', 'mar', 'fogueira', 'vento'] as const
/** O que a IA pode fazer no aparelho da pessoa. */
export type Comando =
  | { acao: 'abrir'; tela: (typeof TELAS_APARELHO)[number]; tema?: string }
  | { acao: 'mapa'; lugar: Lugar }
  | { acao: 'capa'; capa: Capa }
  | { acao: 'cenario'; cenario: Cenario }
  | { acao: 'foco'; minutos: number }
  | { acao: 'parar_foco' }
  | { acao: 'sons'; sons: (typeof SONS_AMBIENTE)[number][] }
  | { acao: 'volume'; volume: number }
  | { acao: 'dormir' }

/** Algo que a IA preparou e que só acontece se a pessoa tocar no botão. */
export interface Confirmacao { id: string; tipo: string; titulo: string; botao: string; linhas: [string, string][]; texto: string }
export interface AcaoRegistrada { id: string; nome: string; resumo: string; ok: boolean; origem: string; criado_em: string }
export interface Preco { id: string; nome: string; url: string; moeda: string; alvo: number | null; preco: number | null; historico: { em: string; preco: number }[]; erro: string; verificado_em: string | null }
export interface Rotina { id: string; titulo: string; pedido: string; hora: string; dias: string; ativa: boolean; proxima: string; ultima: string | null; erro: string; conversa_id: string | null }

export const MOTIVOS_DENUNCIA = {
  ofensivo: 'Ofensa, ódio ou assédio',
  perigoso: 'Perigoso ou ilegal',
  sexual: 'Conteúdo sexual',
  errado: 'Informação errada ou enganosa',
  privacidade: 'Expõe dados de alguém',
  outro: 'Outro motivo',
} as const
export interface Denuncia { id: string; motivo: keyof typeof MOTIVOS_DENUNCIA; detalhe: string; texto: string; criado_em: string; nome: string }

/** Eventos enviados linha a linha (NDJSON) por /api/conversar. */
export type EventoConversa =
  | { t: 'inicio'; conversaId: string; titulo: string }
  | { t: 'humor'; v: Humor }
  | { t: 'texto'; v: string }
  | { t: 'acao'; fase: 'inicio' | 'fim'; nome: string; rotulo: string; ok?: boolean }
  | { t: 'opcoes'; v: string[] }
  | { t: 'confirmar'; v: Confirmacao }
  | { t: 'aparelho'; v: Comando }
  | { t: 'fonte'; url: string; titulo: string }
  | { t: 'fim'; mensagemId: string }
  | { t: 'erro'; codigo: string; mensagem: string }

/** caixa: [[sul, oeste], [norte, leste]] */
export interface Lugar { nome: string; detalhe: string; lat: number; lon: number; caixa: [[number, number], [number, number]] }
export interface Pergunta { pergunta: string; opcoes: string[]; certa: number; comentario: string }

export type IdProvedor = 'anthropic' | 'openai' | 'gemini' | 'groq' | 'openrouter' | 'vercel' | 'local'
export type IdVozServidor = 'openai' | 'groq' | 'personalizado'

export interface Config {
  provedor: IdProvedor | 'auto'
  modelos: Partial<Record<IdProvedor, string>>
  urlLocal: string
  personalidade: {
    nome: string
    humor: 'serio' | 'equilibrado' | 'brincalhao'
    tamanho: 'curto' | 'medio' | 'detalhado'
    instrucoes: string
  }
  voz: {
    ouvir: 'navegador' | 'servidor'
    falar: 'navegador' | 'servidor'
    responderEmVoz: boolean
    conversaContinua: boolean
    volume: number
    velocidade: number
    vozNavegador: string
    provedor: IdVozServidor
    urlPersonalizada: string
    modeloOuvir: string
    modeloFalar: string
    vozServidor: string
  }
  animacoes: boolean
  memoriaAutomatica: boolean
  tema: 'escuro' | 'claro' | 'automatico'
  apresentado: boolean
  aceitouVoz: boolean
  cadastro: 'convite' | 'aberto' | 'fechado'
  limiteDiario: number
}

export interface SituacaoChave { definida: boolean; origem: 'app' | 'ambiente' | null; final: string }
export interface RespostaConfig {
  config: Config
  chaves: Record<string, SituacaoChave>
  ativo: { provedor: IdProvedor; modelo: string } | null
  provedores: { id: IdProvedor; nome: string; modeloPadrao: string; ondePegar: string; env: string }[]
  pesquisa: { disponivel: boolean; via: string }
  eu: { nome: string; email: string | null; papel: 'dono' | 'membro'; comConta: boolean }
  /** Mensagens de hoje; null para quem não tem limite. */
  uso: { hoje: number; maximo: number } | null
  emailAtivo: boolean
}
