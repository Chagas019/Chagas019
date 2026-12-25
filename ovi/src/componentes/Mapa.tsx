'use client'

import 'maplibre-gl/dist/maplibre-gl.css'
import type { Map as MapaVivo, Marker } from 'maplibre-gl'
import { LocateFixed, Navigation, Search } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { api } from '@/lib/api'
import { ESTILO } from '@/lib/estiloDoMapa'
import type { Lugar } from '@/lib/tipos'
import { Olhos } from './Olhos'

const lerUltimo = (): Lugar | null => { try { return JSON.parse(localStorage.getItem('ovi:mapa') ?? 'null') } catch { return null } }

/** Mapa em que o alfinete são os olhos dele. */
export function TelaMapa({ animar, lugarInicial }: { animar: boolean; lugarInicial?: Lugar }) {
  const caixa = useRef<HTMLDivElement>(null)
  const mapa = useRef<MapaVivo | null>(null)
  const alfinete = useRef<Marker | null>(null)
  const [pino, setPino] = useState<HTMLElement | null>(null)
  const [lugar, setLugar] = useState<Lugar | null>(null)
  const [achados, setAchados] = useState<Lugar[]>([])
  const [aviso, setAviso] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    let vivo = true
    void import('maplibre-gl').then(({ Map, Marker, setWorkerUrl }) => {
      if (!vivo || !caixa.current) return
      setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).href)
      const m = (mapa.current = new Map({ container: caixa.current, style: ESTILO, center: [-51.9, -14.2], zoom: 2.3, maxPitch: 70, attributionControl: false, fadeDuration: animar ? 300 : 0 }))
      let carregou = false
      m.on('sourcedata', (e) => { if (e.tile) carregou = true })
      m.on('error', (e) => { console.warn('[ovi] mapa', e.error?.message); if (vivo && !carregou) setAviso('O mapa não carregou. Confira a internet.') })
      const el = document.createElement('div')
      el.className = 'pino'
      alfinete.current = new Marker({ element: el, anchor: 'bottom' })
      setPino(el)
      setPronto(true)
    }).catch((e) => { console.warn('[ovi] mapa', e); if (vivo) setAviso('Este aparelho não conseguiu abrir o mapa.') })
    return () => { vivo = false; mapa.current?.remove(); mapa.current = null }
  }, [animar])

  const irPara = useCallback((l: Lugar) => {
    const m = mapa.current
    if (!m) return
    setLugar(l)
    setAchados([])
    setAviso('')
    alfinete.current!.setLngLat([l.lon, l.lat]).addTo(m)
    const [[sul, oeste], [norte, leste]] = l.caixa
    const zoom = m.cameraForBounds([oeste, sul, leste, norte], { padding: 10, maxZoom: 15.8 })?.zoom ?? 14
    const camera = { center: [l.lon, l.lat] as [number, number], zoom, pitch: zoom > 14 ? 45 : 0, bearing: zoom > 14 ? -18 : 0 }
    if (animar) m.flyTo({ ...camera, duration: 2600 }); else m.jumpTo(camera)
    try { localStorage.setItem('ovi:mapa', JSON.stringify(l)) } catch { /* sem armazenamento */ }
  }, [animar])
  useEffect(() => { const l = lugarInicial ?? lerUltimo(); if (pronto && l) irPara(l) }, [pronto, lugarInicial, irPara])

  const procurar = async (q: string) => {
    setBuscando(true)
    setAviso('')
    try {
      const l = await api<Lugar[]>(`/api/mapa?${new URLSearchParams({ q })}`)
      if (l.length === 1) irPara(l[0]); else setAchados(l)
    } catch (e) { setAchados([]); setAviso((e as Error).message) }
    setBuscando(false)
  }
  const localizar = () => {
    setAviso('')
    if (!navigator.geolocation) return setAviso('Este navegador não informa a localização.')
    setBuscando(true)
    navigator.geolocation.getCurrentPosition(({ coords: { latitude: a, longitude: o } }) => {
      setBuscando(false)
      irPara({ nome: 'Você está aqui', detalhe: '', lat: a, lon: o, caixa: [[a - 0.003, o - 0.003], [a + 0.003, o + 0.003]] })
    }, () => { setBuscando(false); setAviso('Não consegui a localização. Libere no navegador ou busque o lugar.') }, { enableHighAccuracy: true, timeout: 12_000 })
  }
  const aqui = lugar?.nome === 'Você está aqui'
  return (
    <div className="mapa" data-lugar={lugar?.nome}>
      <div ref={caixa} className="absolute inset-0 z-0" role="application" aria-label="Mapa" />
      {pino && createPortal(<Olhos estado={buscando ? 'pensando' : 'inativo'} animar={animar} className="h-full w-auto" />, pino)}
      <form className="busca" onSubmit={(e) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get('lugar')).trim(); if (q) { (document.activeElement as HTMLElement | null)?.blur(); void procurar(q) } }}>
        <input name="lugar" aria-label="Procurar lugar" placeholder="Procurar lugar" maxLength={150} className="min-w-0 flex-1 bg-transparent text-base outline-none select-text placeholder:text-white/70" />
        <button className="icone text-white hover:bg-white/15" aria-label="Procurar" disabled={buscando}><Search size={19} /></button>
        <button type="button" className="icone bg-chama text-black hover:bg-chama" aria-label="Minha localização" title="Minha localização" disabled={buscando} onClick={localizar}><LocateFixed size={19} /></button>
      </form>
      {achados.length > 0 && (
        <ul className="achados" aria-label="Lugares encontrados">
          {achados.map((l) => <li key={`${l.lat},${l.lon}`}><button onClick={() => irPara(l)}><b>{l.nome}</b><span>{l.detalhe}</span></button></li>)}
        </ul>
      )}
      <div className="rodape">
        <p role="status" className={aviso || lugar || buscando ? 'min-w-0 flex-1' : 'hidden'}>
          {aviso || (buscando ? 'Procurando...' : <><b className="block truncate">{lugar?.nome}</b>{lugar?.detalhe && <span className="block truncate text-xs text-white/75">{lugar.detalhe}</span>}</>)}
        </p>
        {lugar && !aqui && !aviso && !buscando && <a className="icone bg-chama text-black hover:bg-chama" target="_blank" rel="noreferrer" aria-label={`Como chegar em ${lugar.nome}`} title="Como chegar" href={`https://www.google.com/maps/dir/?api=1&destination=${lugar.lat},${lugar.lon}`}><Navigation size={19} /></a>}
      </div>
      <p className="credito"><a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a></p>
    </div>
  )
}
