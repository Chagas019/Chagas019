'use client'

import 'leaflet/dist/leaflet.css'
import type { Map as MapaLeaflet, Marker } from 'leaflet'
import { LocateFixed, Navigation, Search } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { api } from '@/lib/api'
import type { Lugar } from '@/lib/tipos'
import { Olhos } from './Olhos'

const lerUltimo = (): Lugar | null => { try { return JSON.parse(localStorage.getItem('ovi:mapa') ?? 'null') } catch { return null } }

/** Mapa do OpenStreetMap em que o alfinete são os olhos dele. */
export function TelaMapa({ animar, lugarInicial }: { animar: boolean; lugarInicial?: Lugar }) {
  const caixa = useRef<HTMLDivElement>(null)
  const mapa = useRef<MapaLeaflet | null>(null)
  const alfinete = useRef<Marker | null>(null)
  const [pino, setPino] = useState<HTMLElement | null>(null)
  const [lugar, setLugar] = useState<Lugar | null>(null)
  const [achados, setAchados] = useState<Lugar[]>([])
  const [aviso, setAviso] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    let vivo = true
    void import('leaflet').then(({ default: L }) => {
      if (!vivo || !caixa.current) return
      const m = (mapa.current = L.map(caixa.current, { zoomControl: false, attributionControl: false, zoomAnimation: animar, worldCopyJump: true }).setView([-14.2, -51.9], 3))
      let falhas = 0
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin' })
        .on('tileerror', () => { if (++falhas === 4 && vivo) setAviso('O mapa não carregou. Confira a internet.') })
        .on('tileload', () => { falhas = 0 })
        .addTo(m)
      const el = document.createElement('div')
      alfinete.current = L.marker([0, 0], { icon: L.divIcon({ html: el, className: 'pino', iconSize: [52, 52], iconAnchor: [26, 50] }), keyboard: false, interactive: false })
      setPino(el)
      setPronto(true)
    }, () => vivo && setAviso('O mapa não carregou. Confira a internet.'))
    return () => { vivo = false; mapa.current?.remove(); mapa.current = null }
  }, [animar])

  const irPara = useCallback((l: Lugar) => {
    const m = mapa.current
    if (!m) return
    setLugar(l)
    setAchados([])
    setAviso('')
    alfinete.current!.setLatLng([l.lat, l.lon]).addTo(m)
    m.fitBounds(l.caixa, { maxZoom: 16, padding: [10, 10], animate: animar })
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
        <button type="button" className="icone bg-azul text-black hover:bg-azul" aria-label="Minha localização" title="Minha localização" disabled={buscando} onClick={localizar}><LocateFixed size={19} /></button>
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
        {lugar && !aqui && !aviso && !buscando && <a className="icone bg-azul text-black hover:bg-azul" target="_blank" rel="noreferrer" aria-label={`Como chegar em ${lugar.nome}`} title="Como chegar" href={`https://www.google.com/maps/dir/?api=1&destination=${lugar.lat},${lugar.lon}`}><Navigation size={19} /></a>}
      </div>
      <a className="credito" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
    </div>
  )
}
