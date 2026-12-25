'use client'

import { useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from 'react'
import {
  BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Scene, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer, type Material,
} from 'three'
import { CAPAS, type Capa } from '@/lib/capas'

/** Mesma perspectiva do .palco no CSS: assim a tela, que é HTML, encaixa certinho no corpo desenhado aqui. */
const PERSPECTIVA = 1100
/** Espessura, em larguras do aparelho; igual ao --fundo do CSS. */
const FUNDO = 0.31
/** Quanto o corpo passa da medida do HTML, para caber a moldura preta em volta da tela. */
const SOBRA = 0.03
const ALTURA = 1.03
const PONTOS = 192
/** Os botões físicos: lado, altura, comprimento. A ordem é a mesma dos botões de toque em Aparelho. */
export const BOTOES = [
  { lado: -1, y: 0.06, c: 0.115, viva: false }, { lado: -1, y: -0.08, c: 0.115, viva: false },
  { lado: -1, y: 0.225, c: 0.165, viva: true }, { lado: 1, y: 0.15, c: 0.17, viva: false },
] as const

export interface Controle { pose(rx: number, ry: number, rz: number): void; apertar(i: number, sim: boolean): void }

/** Contorno de seixo (superelipse), com pontos igualmente espaçados e a direção para fora em cada um. */
const CONTORNO = (() => {
  const n = 3.45, a = 0.5, b = ALTURA / 2, muitos: [number, number, number][] = []
  let soma = 0
  for (let i = 0; i <= 6000; i++) {
    const t = (i / 6000) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t)
    const x = a * Math.sign(c) * Math.abs(c) ** (2 / n), y = b * Math.sign(s) * Math.abs(s) ** (2 / n), p = muitos.at(-1)
    if (p) soma += Math.hypot(x - p[0], y - p[1])
    muitos.push([x, y, soma])
  }
  let j = 0
  return Array.from({ length: PONTOS }, (_, i) => {
    const alvo = ((i + 0.5) / PONTOS) * soma
    while (muitos[j + 1][2] < alvo) j++
    const [x0, y0, s0] = muitos[j], [x1, y1, s1] = muitos[j + 1], k = (alvo - s0) / (s1 - s0 || 1)
    const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k
    const nx = (Math.sign(x) * Math.abs(x / a) ** (n - 1)) / a, ny = (Math.sign(y) * Math.abs(y / b) ** (n - 1)) / b, m = Math.hypot(nx, ny)
    return { x: x + (nx / m) * SOBRA, y: y + (ny / m) * SOBRA, nx: nx / m, ny: ny / m }
  })
})()

/** Superfície contínua: o contorno desliza pelo perfil [recuo, profundidade] e fecha no meio. */
function casca(perfil: [number, number][], fecharFrente: boolean) {
  const pos: number[] = [], idx: number[] = []
  const anel = (f: (p: (typeof CONTORNO)[number]) => [number, number], z: number) => { for (const p of CONTORNO) pos.push(...f(p), z + FUNDO / 2) }
  for (const [r, z] of perfil) anel((p) => [p.x - p.nx * r, p.y - p.ny * r], z)
  const [r, z] = perfil[fecharFrente ? 0 : perfil.length - 1], tampa = [0.8, 0.5, 0.2, 0]
  const base = perfil.length
  for (const s of tampa) anel((p) => [(p.x - p.nx * r) * s, (p.y - p.ny * r) * s], z)
  const ligar = (de: number, ate: number, inverter: boolean) => {
    for (let i = 0; i < PONTOS; i++) {
      const j = (i + 1) % PONTOS, a = de * PONTOS + i, b = de * PONTOS + j, c = ate * PONTOS + i, d = ate * PONTOS + j
      if (inverter) idx.push(a, b, c, b, d, c)
      else idx.push(a, c, b, b, c, d)
    }
  }
  for (let k = 0; k < base - 1; k++) ligar(k, k + 1, false)
  let antes = fecharFrente ? 0 : base - 1
  tampa.forEach((_, k) => { ligar(antes, base + k, fecharFrente); antes = base + k })
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  g.userData.base = new Float32Array(pos)
  return g
}
const quarto = (n: number, f: (t: number) => [number, number]) => Array.from({ length: n + 1 }, (_, i) => f((i / n) * (Math.PI / 2)))

/** Ponto da lateral mais perto de uma altura (lados) ou de uma largura (em cima e embaixo). */
const naBorda = (lado: 'esq' | 'dir' | 'cima' | 'baixo', v: number) => {
  const vert = lado === 'esq' || lado === 'dir', s = lado === 'esq' || lado === 'baixo' ? -1 : 1
  return CONTORNO.reduce((m, p) => ((vert ? p.x : p.y) * s > 0 && Math.abs((vert ? p.y : p.x) - v) < Math.abs((vert ? m.y : m.x) - v) && Math.abs(vert ? p.x : p.y) > 0.36 ? p : m), CONTORNO.find((p) => (vert ? p.x : p.y) * s > 0.45)!)
}

/** Estúdio com luzes grandes e macias: é o que aparece refletido no plástico. */
function estudio() {
  const cena = new Scene()
  cena.add(new Mesh(new SphereGeometry(30, 24, 16), new MeshBasicMaterial({ color: '#0b0b0c', side: BackSide })))
  const luz = (cor: string, forca: number, [x, y, z]: number[], [l, a]: number[]) => {
    const m = new Mesh(new BoxGeometry(l, a, 0.1), new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(forca) }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    cena.add(m)
  }
  luz('#ffffff', 9, [-9, 11, 7], [9, 4])
  luz('#ffffff', 5, [-14, 1, 2], [2.2, 13])
  luz('#ffffff', 4, [13, 5, 3], [1.6, 12])
  luz('#ff6a2a', 3.4, [-7, -12, 4], [14, 4])
  luz('#ffffff', 2.4, [2, -11, -9], [9, 2])
  luz('#ffffff', 3.5, [5, 9, -12], [10, 3])
  return cena
}

/** Corpo do aparelho em 3D de verdade. Só desenha quando algo muda, para poupar bateria. */
export function Solido({ aparelho, capa, ouvindo, controle, toques, aoFicarPronto, aoFalhar, aoPerder }: { aparelho: RefObject<HTMLElement | null>; capa: Capa; ouvindo: boolean; controle: Ref<Controle>; toques: RefObject<HTMLElement | null>; aoFicarPronto(): void; aoFalhar(): void; aoPerder(): void }) {
  const tela = useRef<HTMLCanvasElement>(null)
  const motor = useRef<(Controle & { vestir(c: Capa): void; acender(sim: boolean): void }) | null>(null)
  const pose = useRef([0, 0, 0] as [number, number, number])
  const avisos = useRef({ aoFicarPronto, aoFalhar, aoPerder })
  avisos.current = { aoFicarPronto, aoFalhar, aoPerder }
  useImperativeHandle(controle, () => ({
    pose: (...p) => { pose.current = p; motor.current?.pose(...p) },
    apertar: (i, sim) => motor.current?.apertar(i, sim),
  }), [])

  useEffect(() => {
    const el = tela.current!, corpo = aparelho.current!, palco = el.parentElement!
    let gl: WebGLRenderer
    try { gl = new WebGLRenderer({ canvas: el, alpha: true, antialias: true, powerPreference: 'low-power' }) } catch { avisos.current.aoFalhar(); return }
    gl.toneMapping = NeutralToneMapping
    gl.transmissionResolutionScale = 0.6
    const cena = new Scene(), camera = new PerspectiveCamera(40, 1, 200, 2600), peca = new Group()
    cena.add(peca)
    const sala = estudio(), pmrem = new PMREMGenerator(gl), ambiente = pmrem.fromScene(sala, 0.025)
    cena.environment = ambiente.texture
    cena.environmentIntensity = 1.15
    for (const [f, x, y, z] of [[2.6, -6, 5, 6], [1.6, 7, 3, 3], [1.4, -2, -7, 3], [1.6, 0, 4, -8]]) { const l = new DirectionalLight('#ffffff', f); l.position.set(x, y, z); cena.add(l) }

    // Materiais
    const plastico = new MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.04, ior: 1.48 })
    const vidro = new MeshPhysicalMaterial({ color: '#020203', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02 })
    const quadroPreto = new MeshPhysicalMaterial({ color: '#08080a', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 })
    const bandeja = new MeshStandardMaterial({ color: '#4a4a4d', roughness: 0.75, metalness: 0 })
    const tecla = new MeshPhysicalMaterial({ roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.12 })
    const teclaViva = new MeshPhysicalMaterial({ color: '#f25c00', emissive: '#ff3c00', emissiveIntensity: 0.12, roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.12 })
    const vao = new MeshStandardMaterial({ color: '#020203', roughness: 0.7 }), marca = new MeshStandardMaterial({ color: '#d8dae0', roughness: 0.5 })
    const metal = new MeshStandardMaterial({ color: '#d5d8df', roughness: 0.35, metalness: 0.6 }), preto = new MeshStandardMaterial({ color: '#0a0a0b', roughness: 0.6 })
    const cinza = new MeshStandardMaterial({ color: '#6a6a6c', roughness: 0.6, metalness: 0 }), cobre = new MeshStandardMaterial({ color: '#c8743f', roughness: 0.4, metalness: 0.4 })

    // Corpo: borda da frente fina, lateral cheia e costas bem arredondadas, como um seixo.
    const frente = quarto(12, (t) => [0.022 * (1 - Math.sin(t)), -0.034 - 0.07 * (1 - Math.cos(t))] as [number, number])
    const moldura = quarto(12, (t) => [0.02 + 0.042 * (1 - Math.sin(t)), -0.036 * (1 - Math.cos(t))] as [number, number])
    const costas = quarto(18, (t) => [0.15 * (1 - Math.cos(t)), -0.15 - 0.16 * Math.sin(t)] as [number, number])
    const malhas: Mesh<BufferGeometry, Material>[] = [
      new Mesh(casca([...frente, [0, -0.12], [0, -0.135], ...costas], false), plastico),
      new Mesh(casca([[0.0665, 0], [0.0635, -0.0012], [0.062, -0.004], [0.062, -0.02]], true), vidro),
      new Mesh(casca([...moldura, [0.03, -0.05]], false), quadroPreto),
    ]
    const dentro = new Group()
    const miolo = new Mesh(casca([[0.05, -0.052], [0.046, -0.06], [0.046, -0.21], [0.07, -0.25], [0.13, -0.28]], false), bandeja)
    dentro.add(miolo)
    malhas.push(miolo)
    peca.add(malhas[0], malhas[1], malhas[2], dentro)
    /** Peças soltas: guardam o lugar e acompanham a borda quando o aparelho estica para a conversa. */
    const soltas: { o: Group; x: number; y: number; sobe?: boolean }[] = []
    const presa = (p: { x: number; y: number; nx: number; ny: number }, recuo: number, z: number, pai: Group) => {
      const o = new Group(), x = p.x - p.nx * recuo, y = p.y - p.ny * recuo
      // O eixo x da peça aponta para fora da lateral, o y corre pela borda e o z é a espessura.
      o.rotation.z = Math.atan2(p.ny, p.nx)
      o.position.set(x, y, z + FUNDO / 2)
      soltas.push({ o, x, y })
      pai.add(o)
      return o
    }
    const cubo = new BoxGeometry(1, 1, 1)
    const chip = (i: number, z: number, l: number, e: number, m: Material, alto = 0.016) => { const o = new Mesh(cubo, m); o.scale.set(alto, l, e); presa(CONTORNO[i % PONTOS], 0.04, z, dentro).add(o) }
    // Placa, bateria, chips, flat e parafusos em volta de todo o miolo.
    for (let i = 0; i < PONTOS; i += 8) {
      const k = (i * 7919) % 97 / 97, q = (i * 104729) % 89 / 89
      chip(i, -0.085 - q * 0.02, 0.04 + k * 0.05, 0.03 + q * 0.025, [preto, cinza, preto, cinza][(i / 8) % 4])
      chip(i + 4, -0.165 - k * 0.04, 0.05 + q * 0.05, 0.05 + k * 0.04, [cinza, preto, preto][(i / 8) % 3], 0.014 + q * 0.01)
    }
    chip(110, -0.14, 0.17, 0.085, preto, 0.028)
    chip(100, -0.14, 0.012, 0.1, cobre, 0.03)
    chip(122, -0.1, 0.04, 0.03, metal, 0.026)
    const rosca = new CylinderGeometry(0.011, 0.011, 0.03, 20)
    for (const i of [14, 34, 62, 80, 110, 130, 158, 178]) { const o = new Mesh(rosca, metal); o.rotation.x = Math.PI / 2; presa(CONTORNO[i], 0.034, -0.062, dentro).add(o) }

    // Conector e alto-falante embaixo.
    const porta = presa(naBorda('baixo', 0), 0, -0.14, peca)
    const fenda = new Mesh(new CapsuleGeometry(0.011, 0.055, 6, 16), vao), aro = new Mesh(new CapsuleGeometry(0.015, 0.057, 6, 16), metal)
    aro.scale.x = 0.12; fenda.scale.x = 0.2
    porta.add(aro, fenda)
    const furo = new SphereGeometry(0.0062, 12, 8)
    for (const lado of [-1, 1]) for (let i = 0; i < 4; i++) presa(naBorda('baixo', lado * (0.1 + i * 0.024)), 0, -0.14, peca).add(new Mesh(furo, vao))

    // Botões de verdade: cada um tem o seu vão e afunda nele.
    const botoes = BOTOES.map((b) => {
      const o = presa(naBorda(b.lado < 0 ? 'esq' : 'dir', b.y), 0, -0.125, peca), corpoDele = new Group(), r = 0.034
      // Ficam sempre juntos, presos à metade de cima.
      soltas.at(-1)!.sobe = true
      const buraco = new Mesh(new CapsuleGeometry(r + 0.006, b.c - 2 * r, 8, 28), vao)
      buraco.scale.x = 0.09
      const topo = new Mesh(new CapsuleGeometry(r, b.c - 2 * r, 12, 32), b.viva ? teclaViva : tecla)
      topo.scale.x = 1.08
      corpoDele.add(topo)
      o.add(buraco, corpoDele)
      return { o: corpoDele, base: o, alvo: 0, agora: 0, c: b.c }
    })
    // Relevos: mais, menos e um anel no botão de início.
    const risco = (i: number, deitado: boolean) => { const m = new Mesh(cubo, marca); m.scale.set(0.003, deitado ? 0.004 : 0.022, deitado ? 0.022 : 0.004); m.position.x = 0.0354; botoes[i].o.add(m) }
    risco(0, true); risco(0, false); risco(1, true)
    const anel = new Mesh(new TorusGeometry(0.0125, 0.0022, 8, 28), marca)
    anel.rotation.y = Math.PI / 2; anel.position.x = 0.036
    botoes[3].o.add(anel)
    // Do lado que fica para trás, um pouco mais saliente, para a ponta aparecer.
    botoes[3].base.scale.x = 1.35

    let nitidez = 1, ritmo = 16, ultima = 0, descanso: ReturnType<typeof setTimeout> | undefined, quadro = 0, antes = 0, largo = 0, extraX = -1, extraY = -1, vivo = true
    const canto = new Vector3()
    const medir = () => {
      const L = palco.clientWidth, A = palco.clientHeight, w = parseFloat(getComputedStyle(corpo).getPropertyValue('--w')) || corpo.offsetWidth
      if (!L || !A || !w) return
      const d = Math.min(2, devicePixelRatio || 1) * nitidez
      if (el.width !== Math.floor(L * d) || el.height !== Math.floor(A * d)) { gl.setPixelRatio(d); gl.setSize(L, A, false) }
      camera.aspect = L / A
      camera.fov = (2 * Math.atan(A / 2 / PERSPECTIVA) * 180) / Math.PI
      camera.position.z = PERSPECTIVA
      camera.updateProjectionMatrix()
      largo = w
      peca.scale.setScalar(w)
      peca.position.set(corpo.offsetLeft + corpo.offsetWidth / 2 - L / 2, A / 2 - corpo.offsetTop - corpo.offsetHeight / 2, (-FUNDO / 2) * w)
      const ex = (corpo.offsetWidth / w - 1) / 2, ey = (corpo.offsetHeight / w - ALTURA) / 2
      if (Math.abs(ex - extraX) > 1e-4 || Math.abs(ey - extraY) > 1e-4) {
        // Estica só o meio dos lados: os cantos continuam com a mesma curva.
        extraX = ex; extraY = ey
        for (const m of malhas) {
          const base = m.geometry.userData.base as Float32Array, a = m.geometry.attributes.position as BufferAttribute, v = a.array as Float32Array
          for (let i = 0; i < v.length; i += 3) { v[i] = base[i] + Math.sign(base[i]) * ex; v[i + 1] = base[i + 1] + Math.sign(base[i + 1]) * ey }
          a.needsUpdate = true
          m.geometry.computeBoundingSphere()
        }
        for (const s of soltas) s.o.position.set(s.x + Math.sign(Math.round(s.x * 50)) * ex, s.y + (s.sobe ? 1 : Math.sign(Math.round(s.y * 50))) * ey, s.o.position.z)
      }
    }
    /** Leva cada área de toque para onde o botão aparece agora. */
    const seguir = () => {
      const alvos = toques.current?.children
      if (!alvos) return
      const L = palco.clientWidth, A = palco.clientHeight, meio = L / 2 + peca.position.x
      botoes.forEach((b, i) => {
        const a = alvos[i] as HTMLElement | undefined
        if (!a) return
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
        for (const px of [0, 0.036]) for (const py of [-b.c / 2, b.c / 2]) for (const pz of [-0.03, 0.03]) {
          canto.set(px, py, pz)
          b.base.localToWorld(canto).project(camera)
          const x = ((canto.x + 1) / 2) * L, y = ((1 - canto.y) / 2) * A
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
        }
        // Virado para trás do corpo, não recebe toque; de perfil ainda aparece uma ponta.
        canto.set(1, 0, 0).transformDirection(b.base.matrixWorld)
        const some = canto.z < -0.62
        // Pelo menos 44 px, crescendo para fora do aparelho e não por cima da tela.
        const alarga = Math.max(8, 44 - (x1 - x0)), fora = (x0 + x1) / 2 < meio ? -1 : 1
        if (fora < 0) { x0 = Math.max(0, x0 - alarga); x1 = Math.max(x1, x0 + 44) } else { x1 = Math.min(L, x1 + alarga); x0 = Math.min(x0, x1 - 44) }
        const altoMin = Math.max(0, 44 - (y1 - y0)) / 2
        a.style.cssText = `left:${x0.toFixed(1)}px;top:${(y0 - altoMin).toFixed(1)}px;width:${(x1 - x0).toFixed(1)}px;height:${(y1 - y0 + altoMin * 2).toFixed(1)}px;${some ? 'pointer-events:none' : ''}`
      })
    }
    const desenhar = () => {
      if (!largo) medir()
      if (!largo) return
      const [rx, ry, rz] = pose.current, g = Math.PI / 180
      peca.rotation.set(-rx * g, ry * g, -rz * g, 'ZXY')
      botoes.forEach((b) => { b.o.position.x = -0.02 * b.agora })
      gl.render(cena, camera)
      seguir()
    }
    const passo = (agora: number) => {
      const k = 1 - Math.exp(-Math.min(0.05, (agora - antes) / 1000) * 38)
      antes = agora
      let mexe = false
      for (const b of botoes) { b.agora += (b.alvo - b.agora) * k; if (Math.abs(b.alvo - b.agora) < 0.01) b.agora = b.alvo; else mexe = true }
      quadro = mexe ? requestAnimationFrame(passo) : 0
      desenhar()
    }
    const pedir = () => { if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo) } }
    motor.current = {
      pose() {
        // Girando num aparelho lento, baixa a nitidez para acompanhar o dedo; parado, volta ao máximo.
        const agora = performance.now(), passou = agora - ultima
        ultima = agora
        if (passou < 250) ritmo += (passou - ritmo) * 0.3
        else ritmo = 16
        if (ritmo > 28 && nitidez > 0.5) { nitidez *= 0.7; ritmo = 16; medir() }
        desenhar()
        clearTimeout(descanso)
        if (nitidez < 1) descanso = setTimeout(() => { nitidez = 1; medir(); desenhar() }, 300)
      },
      apertar(i, sim) { if (botoes[i]) { botoes[i].alvo = sim ? 1 : 0; pedir() } },
      acender(sim) { teclaViva.emissiveIntensity = sim ? 1.6 : 0.12; pedir() },
      vestir(c) {
        const [, , base, sombra] = CAPAS[c], fume = c === 'fume'
        plastico.color.set(fume ? '#b4b4b8' : base)
        plastico.roughness = fume ? 0.24 : 0.32
        plastico.transmission = fume ? 1 : 0
        plastico.thickness = fume ? 0.02 : 0
        plastico.needsUpdate = true
        dentro.visible = fume
        tecla.color.set(fume || c === 'preto' ? '#6c6d71' : sombra)
        tecla.metalness = fume || c === 'preto' ? 0.6 : 0
        pedir()
      },
    }
    const olho = new ResizeObserver(() => { medir(); desenhar() })
    olho.observe(palco)
    olho.observe(corpo)
    const perdeu = (e: Event) => { e.preventDefault(); if (vivo) avisos.current.aoPerder() }
    el.addEventListener('webglcontextlost', perdeu)
    medir()
    motor.current.vestir(capa)
    desenhar()
    avisos.current.aoFicarPronto()
    return () => {
      vivo = false
      cancelAnimationFrame(quadro)
      clearTimeout(descanso)
      olho.disconnect()
      el.removeEventListener('webglcontextlost', perdeu)
      motor.current = null
      for (const c of [cena, sala]) c.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as Material).dispose() } })
      ambiente.dispose()
      pmrem.dispose()
      gl.dispose()
    }
    // A cor e a luz entram pelos efeitos abaixo, sem remontar tudo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aparelho, toques])
  useEffect(() => { motor.current?.vestir(capa) }, [capa])
  useEffect(() => { motor.current?.acender(ouvindo) }, [ouvindo])
  return <canvas ref={tela} className="solido" aria-hidden />
}
