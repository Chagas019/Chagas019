'use client'

import { useEffect } from 'react'

export function Registrar() {
  useEffect(() => { if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('/sw.js').catch(() => { /* sem service worker o app funciona igual, só não abre offline */ }) }, [])
  return null
}
