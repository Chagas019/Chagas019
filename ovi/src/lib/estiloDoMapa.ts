import type { ExpressionSpecification, LayerSpecification, StyleSpecification } from 'maplibre-gl'

// Mapa vetorial do OpenFreeMap (dados do OpenStreetMap), pintado com as cores do OVI. Grátis e sem chave.
const S = { source: 'ruas' } as const
const zoom = (...p: number[]): ExpressionSpecification => ['interpolate', ['exponential', 1.5], ['zoom'], ...p] as unknown as ExpressionSpecification
const nome: ExpressionSpecification = ['coalesce', ['get', 'name:pt'], ['get', 'name:latin'], ['get', 'name']]
const rua = (id: string, classes: string[], cor: string, minzoom: number, largura: ExpressionSpecification): LayerSpecification => ({
  ...S, id, type: 'line', 'source-layer': 'transportation', minzoom, filter: ['in', ['get', 'class'], ['literal', classes]],
  layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': cor, 'line-width': largura },
})
const letras = (tamanho: number | ExpressionSpecification, negrito = false) => ({ 'text-field': nome, 'text-font': [negrito ? 'Noto Sans Bold' : 'Noto Sans Regular'], 'text-size': tamanho, 'text-max-width': 8 })
const contorno = { 'text-halo-color': '#120704', 'text-halo-width': 1.6 }

export const ESTILO: StyleSpecification = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: { ruas: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
  light: { anchor: 'viewport', color: '#ffe0cc', intensity: 0.3, position: [1.3, 250, 40] },
  layers: [
    { id: 'fundo', type: 'background', paint: { 'background-color': '#1a0c07' } },
    { ...S, id: 'verde', type: 'fill', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['wood', 'grass', 'farmland']]], paint: { 'fill-color': '#26170b', 'fill-opacity': 0.8 } },
    { ...S, id: 'parque', type: 'fill', 'source-layer': 'park', paint: { 'fill-color': '#2a1b0c', 'fill-opacity': 0.7 } },
    { ...S, id: 'agua', type: 'fill', 'source-layer': 'water', paint: { 'fill-color': '#060202' } },
    { ...S, id: 'rio', type: 'line', 'source-layer': 'waterway', minzoom: 9, paint: { 'line-color': '#060202', 'line-width': zoom(9, 0.6, 16, 5) } },
    rua('trilhas', ['path', 'track'], '#5b3421', 14, zoom(14, 0.6, 18, 3)),
    rua('ruas', ['minor', 'service'], '#4b2a1a', 12, zoom(12, 0.5, 15, 2.6, 18, 13)),
    rua('avenidas', ['secondary', 'tertiary'], '#7a3d1f', 9, zoom(9, 0.6, 15, 5, 18, 19)),
    rua('principais', ['primary', 'trunk'], '#b84a18', 7, zoom(7, 0.6, 15, 6, 18, 22)),
    rua('rodovias', ['motorway'], '#fd4e19', 5, zoom(5, 0.6, 15, 7, 18, 24)),
    rua('trilho', ['rail', 'transit'], '#6d4a3a', 12, zoom(12, 0.6, 18, 2.5)),
    { ...S, id: 'estados', type: 'line', 'source-layer': 'boundary', filter: ['all', ['==', ['get', 'admin_level'], 4], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': '#6b3a22', 'line-width': 0.8, 'line-dasharray': [3, 2] } },
    { ...S, id: 'paises', type: 'line', 'source-layer': 'boundary', filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': '#c2562a', 'line-width': 1.1 } },
    {
      ...S, id: 'predios', type: 'fill-extrusion', 'source-layer': 'building', minzoom: 14, filter: ['!=', ['get', 'hide_3d'], true],
      paint: {
        'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 5], 0, '#3a1f12', 40, '#5c2e19', 140, '#8f4320'],
        'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, ['coalesce', ['get', 'render_height'], 5]],
        'fill-extrusion-base': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, ['coalesce', ['get', 'render_min_height'], 0]],
        'fill-extrusion-opacity': 0.72,
      },
    },
    { ...S, id: 'nome-rio', type: 'symbol', 'source-layer': 'water_name', layout: letras(12), paint: { 'text-color': '#a58474', ...contorno } },
    { ...S, id: 'nome-rua', type: 'symbol', 'source-layer': 'transportation_name', minzoom: 13, layout: { ...letras(12), 'symbol-placement': 'line' }, paint: { 'text-color': '#e2c3b2', ...contorno } },
    { ...S, id: 'nome-lugar', type: 'symbol', 'source-layer': 'poi', minzoom: 15, filter: ['all', ['<=', ['get', 'rank'], 12], ['!=', ['get', 'class'], 'bus']], layout: letras(12), paint: { 'text-color': '#ff9a6b', ...contorno } },
    { ...S, id: 'nome-bairro', type: 'symbol', 'source-layer': 'place', minzoom: 11, maxzoom: 16, filter: ['in', ['get', 'class'], ['literal', ['suburb', 'neighbourhood', 'quarter', 'village', 'hamlet']]], layout: letras(13), paint: { 'text-color': '#d3afa0', ...contorno } },
    { ...S, id: 'nome-cidade', type: 'symbol', 'source-layer': 'place', minzoom: 5, maxzoom: 14, filter: ['in', ['get', 'class'], ['literal', ['city', 'town']]], layout: { ...letras(['interpolate', ['linear'], ['zoom'], 5, 12, 12, 19], true), 'symbol-sort-key': ['coalesce', ['get', 'rank'], 99] }, paint: { 'text-color': '#fff4ec', ...contorno } },
    { ...S, id: 'nome-estado', type: 'symbol', 'source-layer': 'place', minzoom: 4, maxzoom: 7, filter: ['==', ['get', 'class'], 'state'], layout: letras(11), paint: { 'text-color': '#c9a08e', ...contorno } },
    { ...S, id: 'nome-pais', type: 'symbol', 'source-layer': 'place', maxzoom: 6, filter: ['==', ['get', 'class'], 'country'], layout: { ...letras(13, true), 'symbol-sort-key': ['coalesce', ['get', 'rank'], 99] }, paint: { 'text-color': '#fff4ec', ...contorno } },
  ],
}
