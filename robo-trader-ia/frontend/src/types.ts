export type Direction = 'CALL' | 'PUT' | 'SEM ENTRADA'
export type Kind = 'real' | 'historico' | 'sintetico'

export interface Factor { key: string; label: string; value: string; text: string; vote: number; weight: number; contribution: number }
export interface Signal {
  id?: number; asset: string; timeframe: string; strategy: string; direction: Direction; score: number; bias: number
  min_score: number; summary: string; reasons: string[]; cautions: string[]; factors: Factor[]
  regime: { id: string; text: string }; volatility: { id: string; text: string }
  score_note: string; expiry_minutes: number; created_at: number; candle_time: number; price: number
  action?: string; action_note?: string; ml?: { prob_up: number; validation: string } | null
}
export type ScanResult = ({ ok: true } & Signal) | { ok: false; asset: string; problem: string }
export interface Validation {
  status: 'aprovado' | 'reprovado' | 'sem_vantagem' | 'insuficiente'; text: string; n: number
  win_rate: number | null; ci95: [number, number] | null; breakeven: number; p_adjusted: number
}
export interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
export interface Watch { price: number | null; forming: Candle | null; change_pct: number | null; quality: string | null; error: string | null; signal: Signal | null }
export interface Settings {
  live_source: string; assets: string[]; timeframe: string; expiry_candles: number; strategy: string; min_score: number
  payout: number; fee: number; slippage_bps: number; initial_balance: number; stake: number; daily_loss_limit: number
  max_trades_day: number; max_exposure: number; min_interval_s: number; replay_delay_s: number
}
export interface State {
  at: number; clock: number; rev: number; mode: string; robot: 'parado' | 'rodando' | 'pausado'; timeframe: string; assets: string[]
  source: { id: string; key: string; name: string; kind: Kind; label: string; progress: number | null; finished: boolean }
  connection: { status: string; last_ok: number | null }
  broker: { name: string; connected: boolean; limitation: string }
  stats: { total: number; open: number; wins: number; losses: number; ties: number; voided: number; pnl: number; validation: Validation }
  risk: {
    pnl_today: number; trades_today: number; exposure: number; open_trades: number; headroom: number; balance: number
    available: number; last_trade_at: number | null; locked: boolean; blocked: boolean; reason: string | null
  }
  assist: Assist
  watch: Record<string, Watch>; settings: Settings
}
export interface Alert { signal_id: number; asset: string; direction: Direction; score: number; expiry_minutes: number; stake: number; price: number; valid_until: number }
export interface Assist { enabled: boolean; blocked: string | null; pnl_today: number; entries_today: number; pending: number; alerts: Alert[] }
export interface ManualEntry { id: number; signal_id: number; created_at: number; asset: string; direction: Direction; stake: number; payout: number; result: string | null; pnl: number | null }
export interface Trade {
  id: number; asset: string; timeframe: string; strategy: string; direction: Direction; score: number; opened_at: number
  expires_at: number; stake: number; entry_price: number; exit_price: number | null; status: string; pnl: number | null
  data_kind: Kind; note: string; candle_time: number
}
export interface ChartData {
  asset: string; timeframe?: string; candles: Candle[]; series: Record<string, (number | null)[]>
  levels?: { sup: number | null; res: number | null }; trades: Trade[]
}
export interface Dataset { source: string; asset: string; timeframe: string; candles: number; start: number; end: number; data_kind: Kind }
export interface Meta {
  sources: { id: string; name: string; docs: string; assets: string[]; default_assets: string[]; max_history: number; realtime: boolean }[]
  strategies: { id: string; name: string; description: string }[]
}
export interface Metrics {
  trades: number; wins: number; losses: number; ties: number; win_rate: number | null; pnl: number; return_pct: number
  max_drawdown: number; max_drawdown_pct: number; max_loss_streak: number; ruined_after: number | null
  validation: Validation; equity?: [number, number][]
}
export interface Backtest {
  id: number; data_kind: Kind; breakeven: number; total_trades: number; limitations: string[]
  params: { source: string; timeframe: string; assets: string[]; payout: number; fee: number; slippage_bps: number; stake: number; initial_balance: number; expiry_candles: number; min_score: number; apply_risk: boolean }
  period: Record<string, { candles: number; start: number; end: number; gaps: number }>
  by_strategy: ({ strategy: string; name: string; first_70: number | null; last_30: number | null } & Metrics)[]
  by_strategy_asset: ({ strategy: string; asset: string } & Metrics)[]
}
export interface Performance { data_kind: Kind; strategy: string; trades: number; wins: number; losses: number; ties: number; pnl: number; validation: Validation }
export interface Gate { id: string; label: string; ok: boolean; detail: string }
export interface MLReport extends Validation { source: string; asset: string; timeframe: string; rows: number; brier: number; brier_base: number }
