import type { IdProvedor } from '@/lib/tipos'

// Para acrescentar um provedor compatível com a API da OpenAI basta uma linha aqui (e a chave em cofre.ts).
export interface InfoProvedor {
  id: IdProvedor
  nome: string
  tipo: 'anthropic' | 'compativel'
  baseUrl?: string
  modeloPadrao: string
  ondePegar: string
}

export const PROVEDORES: InfoProvedor[] = [
  { id: 'anthropic', nome: 'Claude (Anthropic)', tipo: 'anthropic', modeloPadrao: 'claude-opus-5-6', ondePegar: 'https://platform.claude.com/settings/keys' },
  { id: 'openai', nome: 'OpenAI', tipo: 'compativel', baseUrl: 'https://api.openai.com/v1', modeloPadrao: 'gpt-6.2-sol', ondePegar: 'https://platform.openai.com/api-keys' },
  { id: 'gemini', nome: 'Gemini (Google)', tipo: 'compativel', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', modeloPadrao: 'gemini-3.8-flash', ondePegar: 'https://aistudio.google.com/apikey' },
  { id: 'groq', nome: 'Groq', tipo: 'compativel', baseUrl: 'https://api.groq.com/openai/v1', modeloPadrao: 'openai/gpt-oss-120b', ondePegar: 'https://console.groq.com/keys' },
  { id: 'openrouter', nome: 'OpenRouter', tipo: 'compativel', baseUrl: 'https://openrouter.ai/api/v1', modeloPadrao: 'openai/gpt-oss-120b', ondePegar: 'https://openrouter.ai/keys' },
  { id: 'vercel', nome: 'Vercel AI Gateway', tipo: 'compativel', baseUrl: 'https://ai-gateway.vercel.sh/v1', modeloPadrao: 'anthropic/claude-opus-5.6', ondePegar: 'https://vercel.com/dashboard/ai-gateway' },
  { id: 'local', nome: 'Local (Ollama, LM Studio...)', tipo: 'compativel', modeloPadrao: 'qwen3', ondePegar: 'https://ollama.com/download' },
]
