import {
  CandlestickSeries, ColorType, createChart, createSeriesMarkers, HistogramSeries, LineSeries, LineStyle,
  type IChartApi, type IPriceLine, type ISeriesApi, type ISeriesMarkersPluginApi, type Time, type UTCTimestamp,
} from 'lightweight-charts'
import { useEffect, useRef, useState } from 'react'
import { chartTime, decimals, price } from './lib'
import type { Candle, ChartData } from './types'

export const C = { up: '#00a888', down: '#e76624', ema9: '#338ced', ema21: '#d28e05', sma50: '#9887ef', band: '#5d6b73', ink: '#9aa7ae', grid: '#1a2328', bg: '#11171b' }
const ts = (t: number) => chartTime(t) as UTCTimestamp

export const baseOptions = {
  autoSize: true,
  layout: { background: { type: ColorType.Solid, color: C.bg }, textColor: C.ink, fontFamily: "'Archivo Variable', sans-serif", fontSize: 11, panes: { separatorColor: '#26323a' } },
  grid: { vertLines: { color: C.grid }, horzLines: { color: C.grid } },
  rightPriceScale: { borderColor: '#26323a' },
  timeScale: { borderColor: '#26323a', timeVisible: true, secondsVisible: false },
  localization: { locale: 'pt-BR' },
}

type Line = ISeriesApi<'Line'>
interface Handles {
  chart: IChartApi; candles: ISeriesApi<'Candlestick'>; lines: Record<string, Line>; hist: ISeriesApi<'Histogram'>
  markers: ISeriesMarkersPluginApi<Time>; levels: IPriceLine[]
}
const OVERLAYS = [['ema9', 'EMA 9', C.ema9], ['ema21', 'EMA 21', C.ema21], ['sma50', 'SMA 50', C.sma50], ['bb', 'Bollinger', C.band]] as const

export function MarketChart({ data, forming }: { data: ChartData | null; forming: Candle | null }) {
  const box = useRef<HTMLDivElement>(null)
  const h = useRef<Handles | null>(null)
  const shown = useRef('')
  const [off, setOff] = useState<Set<string>>(new Set())
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const chart = createChart(box.current!, { ...baseOptions, crosshair: { mode: 0 } })
    const candles = chart.addSeries(CandlestickSeries, { upColor: C.up, downColor: C.down, borderVisible: false, wickUpColor: C.up, wickDownColor: C.down })
    const quiet = { lineWidth: 2 as const, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }
    const line = (color: string, pane = 0, extra = {}) => chart.addSeries(LineSeries, { color, ...quiet, ...extra }, pane)
    const thin = { lineWidth: 1 as const, lineStyle: LineStyle.Dashed }
    const lines: Record<string, Line> = {
      bb_up: line(C.band, 0, thin), bb_low: line(C.band, 0, thin),
      ema9: line(C.ema9), ema21: line(C.ema21), sma50: line(C.sma50), rsi: line(C.ema9, 1, { lastValueVisible: true }),
    }
    for (const v of [30, 70]) lines.rsi.createPriceLine({ price: v, color: C.band, lineWidth: 1, lineStyle: LineStyle.Dotted, axisLabelVisible: false, title: '' })
    const hist = chart.addSeries(HistogramSeries, { priceLineVisible: false, lastValueVisible: false }, 2)
    lines.macd = line(C.ema9, 2)
    lines.macd_signal = line(C.ema21, 2)
    const panes = chart.panes()
    panes[0].setStretchFactor(5); panes[1].setStretchFactor(1.3); panes[2].setStretchFactor(1.3)
    chart.subscribeCrosshairMove((p) => setHover(p.time === undefined ? null : (p.time as number)))
    h.current = { chart, candles, lines, hist, markers: createSeriesMarkers(candles, []), levels: [] }
    return () => { h.current = null; shown.current = ''; chart.remove() }
  }, [])

  useEffect(() => {
    const x = h.current
    if (!x || !data) return
    const d = decimals(data.candles.at(-1)?.c ?? 1)
    const fmt = (p: number) => ({ type: 'price' as const, precision: p, minMove: 10 ** -p })
    x.candles.applyOptions({ priceFormat: fmt(d) })
    const small = fmt(d + 1)
    x.lines.macd.applyOptions({ priceFormat: small }); x.lines.macd_signal.applyOptions({ priceFormat: small }); x.hist.applyOptions({ priceFormat: small })
    x.lines.rsi.applyOptions({ priceFormat: fmt(0) })
    x.candles.setData(data.candles.map((k) => ({ time: ts(k.t), open: k.o, high: k.h, low: k.l, close: k.c })))
    const points = (key: string) => data.candles.flatMap((k, i) => (data.series[key]?.[i] == null ? [] : [{ time: ts(k.t), value: data.series[key][i]! }]))
    for (const key in x.lines) x.lines[key].setData(points(key))
    x.hist.setData(points('macd_hist').map((p) => ({ ...p, color: p.value >= 0 ? C.up + '99' : C.down + '99' })))
    x.markers.setMarkers(data.trades.map((t) => {
      const call = t.direction === 'CALL'
      return { time: ts(t.candle_time), position: call ? 'belowBar' : 'aboveBar', shape: call ? 'arrowUp' : 'arrowDown', color: call ? C.up : C.down,
        text: { vitoria: '✓', derrota: '✕', empate: '=', aberta: '…' }[t.status] ?? '' } as const
    }))
    x.levels.forEach((l) => x.candles.removePriceLine(l))
    x.levels = ([['sup', 'Suporte'], ['res', 'Resistência']] as const).flatMap(([k, title]) => data.levels?.[k] == null ? [] :
      [x.candles.createPriceLine({ price: data.levels[k]!, color: C.ink, lineWidth: 1, lineStyle: LineStyle.LargeDashed, axisLabelVisible: true, title })])
    const id = data.asset + data.timeframe
    if (shown.current !== id && data.candles.length) {
      shown.current = id
      x.chart.timeScale().setVisibleLogicalRange({ from: data.candles.length - Math.min(110, box.current!.clientWidth / 7), to: data.candles.length + 4 })
    }
  }, [data])

  useEffect(() => {
    const last = data?.candles.at(-1)
    if (h.current && forming && last && forming.t > last.t)
      h.current.candles.update({ time: ts(forming.t), open: forming.o, high: forming.h, low: forming.l, close: forming.c })
  }, [forming, data])

  useEffect(() => {
    const l = h.current?.lines
    if (!l) return
    for (const [k] of OVERLAYS) for (const key of k === 'bb' ? ['bb_up', 'bb_low'] : [k]) l[key].applyOptions({ visible: !off.has(k) })
  }, [off])

  const at = data ? data.candles.findIndex((k) => ts(k.t) === hover) : -1
  const i = at >= 0 ? at : (data?.candles.length ?? 0) - 1
  const k = data?.candles[i]
  const val = (key: string) => data?.series[key]?.[i] ?? null
  return (
    <div className="chart">
      <div className="legend">
        {OVERLAYS.map(([id, label, color]) => (
          <button key={id} aria-pressed={!off.has(id)} title={off.has(id) ? `Mostrar ${label}` : `Ocultar ${label}`}
            onClick={() => setOff((s) => { const n = new Set(s); if (!n.delete(id)) n.add(id); return n })}>
            <i style={{ background: color }} />{label}{id !== 'bb' && <span className="num">{price(val(id))}</span>}
          </button>
        ))}
        {k && <span className="ohlc num">A {price(k.o)}  Máx {price(k.h)}  Mín {price(k.l)}  F {price(k.c)}</span>}
        <span className="num">RSI {val('rsi')?.toFixed(1).replace('.', ',') ?? '—'}</span>
        <span className="num">MACD {val('macd_hist')?.toFixed(decimals(k?.c ?? 1) + 1).replace('.', ',') ?? '—'}</span>
      </div>
      <div ref={box} className="canvas" role="img" aria-label={`Gráfico de velas de ${data?.asset ?? 'ativo'} com médias, bandas, RSI e MACD`} />
      {!data?.candles.length && <p className="chart-empty">Aguardando velas suficientes para desenhar o gráfico.</p>}
    </div>
  )
}

export function EquityChart({ points, initial }: { points: [number, number][]; initial: number }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const chart = createChart(box.current!, { ...baseOptions, handleScroll: false, handleScale: false })
    const s = chart.addSeries(LineSeries, { color: C.ema9, lineWidth: 2, priceLineVisible: false, priceFormat: { type: 'price', precision: 2, minMove: 0.01 } })
    s.setData([...new Map(points.map(([t, v]) => [ts(t), v]))].map(([time, value]) => ({ time, value })))
    s.createPriceLine({ price: initial, color: C.band, lineWidth: 1, lineStyle: LineStyle.Dashed, axisLabelVisible: true, title: 'Saldo inicial' })
    chart.timeScale().fitContent()
    return () => chart.remove()
  }, [points, initial])
  return <div ref={box} className="equity" role="img" aria-label="Evolução do saldo hipotético" />
}
