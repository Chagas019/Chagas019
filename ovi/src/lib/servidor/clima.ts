import { descreverCeu, type Clima } from '@/lib/clima'
import { ErroOvi } from './erros'

// Open-Meteo: gratuito e sem chave. Só recebe a cidade ou a posição aproximada, nada sobre a pessoa.
async function pedir<T>(url: string, q: Record<string, string>): Promise<T> {
  const r = await fetch(`${url}?${new URLSearchParams(q)}`, { signal: AbortSignal.timeout(10_000) }).catch(() => null)
  if (!r?.ok) throw new ErroOvi('clima', 'O serviço de previsão do tempo não respondeu. Tente de novo daqui a pouco.', 502)
  return r.json() as Promise<T>
}

export async function climaEm(lat: number, lon: number, lugar: string): Promise<Clima> {
  type Resposta = {
    current: { temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number; is_day: number }
    daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: (number | null)[]; weather_code: number[] }
  }
  const { current: a, daily: d } = await pedir<Resposta>('https://api.open-meteo.com/v1/forecast', {
    latitude: lat.toFixed(2), longitude: lon.toFixed(2), timezone: 'auto', forecast_days: '7',
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code',
  })
  return {
    lugar,
    agora: { temp: Math.round(a.temperature_2m), sensacao: Math.round(a.apparent_temperature), umidade: a.relative_humidity_2m, vento: Math.round(a.wind_speed_10m), codigo: a.weather_code, dia: !!a.is_day },
    dias: d.time.map((data, i) => ({ data, max: Math.round(d.temperature_2m_max[i]), min: Math.round(d.temperature_2m_min[i]), chuva: d.precipitation_probability_max[i] ?? 0, codigo: d.weather_code[i] })),
  }
}

const ESTADOS: Record<string, string> = {
  ac: 'acre', al: 'alagoas', ap: 'amapa', am: 'amazonas', ba: 'bahia', ce: 'ceara', df: 'distrito federal', es: 'espirito santo', go: 'goias',
  ma: 'maranhao', mt: 'mato grosso', ms: 'mato grosso do sul', mg: 'minas gerais', pa: 'para', pb: 'paraiba', pr: 'parana', pe: 'pernambuco', pi: 'piaui',
  rj: 'rio de janeiro', rn: 'rio grande do norte', rs: 'rio grande do sul', ro: 'rondonia', rr: 'roraima', sc: 'santa catarina', sp: 'sao paulo', se: 'sergipe', to: 'tocantins',
}

export async function climaNaCidade(cidade: string): Promise<Clima> {
  type Achado = { name: string; admin1?: string; country?: string; country_code?: string; latitude: number; longitude: number }
  // "Campinas, SP" → procura "Campinas" e usa o resto para desempatar.
  const [nome, ...resto] = cidade.split(/,| - /).map((x) => x.trim())
  const { results = [] } = await pedir<{ results?: Achado[] }>('https://geocoding-api.open-meteo.com/v1/search', { name: nome, count: '10', language: 'pt' })
  const limpar = (t = '') => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const uf = limpar(resto[0])
  const dica = ESTADOS[uf] ?? uf
  const l = (dica && results.find((x) => limpar(x.admin1) === dica || limpar(x.country) === dica || limpar(x.country_code) === uf)) || results[0]
  if (!l) throw new ErroOvi('lugar', `Não achei a cidade "${cidade}".`, 404)
  return climaEm(l.latitude, l.longitude, [l.name, l.admin1 !== l.name && l.admin1, l.country_code !== 'BR' && l.country].filter(Boolean).join(', '))
}

export const climaEmTexto = ({ lugar, agora: a, dias }: Clima) => [
  `${lugar}, agora: ${a.temp}°C (sensação ${a.sensacao}°C), ${descreverCeu(a.codigo).toLowerCase()}, umidade ${a.umidade}%, vento ${a.vento} km/h.`,
  ...dias.map((d) => `${d.data}: ${d.min} a ${d.max}°C, ${descreverCeu(d.codigo).toLowerCase()}, chance de chuva ${d.chuva}%`),
].join('\n')
