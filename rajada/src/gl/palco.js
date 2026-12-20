// Palco da lata: um canvas transparente por cima do hero e dos sabores.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { SABORES } from '../config.js';
import { aCadaQuadro, tela } from '../motion/rolagem.js';
import { amortece, clamp, dpr, estreito, faixa, lerp, suave, REDUZIDO } from '../motion/util.js';
import { estudio, florestaEnv } from './estudio.js';
import { orvalho } from './orvalho.js';
import { montaLata, ambiente } from './lata.js';
import { criaIngredientes } from './ingredientes.js';

const ALTURA = 10, ABRE = 18;             // altura do mundo em z = 0 e abertura da câmera (graus)
const LATA_MM = 1.223;                    // altura da malha (122,3 mm)
const VOLTA = Math.PI * 2;

export async function criaPalco(canvas, { aoCarregar = () => {} } = {}) {
  const fino = estreito();
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(ABRE, 1, 5, 80);
  camera.position.z = ALTURA / 2 / Math.tan((ABRE / 2) * Math.PI / 180);

  // na hero a lata reflete a floresta de estúdio; nos sabores, o estúdio de caixas de luz (misturados pela rolagem)
  const env = estudio(renderer);
  ambiente.envB.value = florestaEnv(renderer);
  const chave = new THREE.DirectionalLight(0xfff4e2, 1.5); chave.position.set(-4, 6, 8); cena.add(chave);
  const contra = new THREE.DirectionalLight(0xffffff, 1.2); contra.position.set(7, 2, -5); cena.add(contra);
  const ceu = new THREE.HemisphereLight(0xffffff, 0x334438, 0.55); cena.add(ceu);
  // na hero a luz é a do set da floresta (branca, um pouco verde, de cima) e passa para a do estúdio com a rolagem
  const LUZ = { chave: [new THREE.Color(0xfff4e2), new THREE.Color(0xf1f8f1), 1.5, 1.45], contra: [new THREE.Color(0xffffff), new THREE.Color(0xd5f0e2), 1.2, 1.6], ceu: [new THREE.Color(0xffffff), new THREE.Color(0xe4f3ea), 0.55, 0.62] };
  const luz = (l, [estudioC, frioC, estudioI, frioI], f) => { l.color.copy(estudioC).lerp(frioC, f); l.intensity = estudioI + (frioI - estudioI) * f; };

  // carregamento com progresso
  const ger = new THREE.LoadingManager(); let feito = 0; const total = fino ? 16 : 16;
  const passo = () => aoCarregar(Math.min(1, ++feito / total));
  const gl = new GLTFLoader(ger); gl.setMeshoptDecoder(MeshoptDecoder);
  const modelo = (n) => gl.loadAsync(`./3d/${n}.json`).then((g) => (passo(), g));
  const tl = new THREE.TextureLoader(ger);
  const textura = (n, cor = true) => tl.loadAsync(`./3d/${n}.webp`).then((t) => { if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; passo(); return t; });
  const sufixo = fino ? '-m' : '';
  const [lataG, grao, casca, guarana, contornos, folha, folhaN, folhaG, folhaGN, rodela, rodelaN, ...rotulos] = await Promise.all([
    modelo('lata'), modelo('grao'), modelo('casca'), modelo('guarana'),
    textura('contornos', false), textura('folha'), textura('folha-n', false), textura('folha-g'), textura('folha-g-n', false), textura('rodela'), textura('rodela-n', false),
    ...SABORES.map((s) => textura(`rotulo-${s.id}${sufixo}`)),
  ]);
  contornos.wrapS = THREE.RepeatWrapping;
  for (const t of rotulos) t.wrapS = THREE.RepeatWrapping;
  const gotas = orvalho(renderer, { largura: fino ? 1024 : 2048, quantas: 1 });
  const lata = montaLata(lataG, { env, contornos, gotas });
  cena.add(lata.base);
  const ing = criaIngredientes({ env, texturas: { folha, folhaN, folhaG, folhaGN, rodela, rodelaN }, modelos: { grao, casca, guarana } });
  cena.add(ing.grupo);

  const pausaEl = document.querySelector('.cena__pausa');   // o trecho em que os sabores ficam presos
  // estado que o resto da página mexe
  const est = {
    sabor: 0, anterior: 0, troca: 1,       // índice atual, anterior e progresso da troca (0..1)
    giroExtra: 0,                            // voltas dadas por clique/troca
    entra: 0,                                // subida da abertura (0..1)
    ativo: true,
  };
  const pinta = (u, i, j) => { u.tA.value = rotulos[i]; u.tB.value = rotulos[j]; u.uPA.value.set(SABORES[i].pintura); u.uPB.value.set(SABORES[j].pintura); };

  let W = 0, H = 0, fimTipos = 0, topoHero = 0.31;
  // no celular a lata dos sabores mora no vão entre os adesivos e o pé da tela: mede onde os adesivos acabam
  const secaoSab = document.querySelector('.sabores'), tiposEl = document.querySelector('.sabores__tipos');
  // na hero a lata fica na frente do "Sumiço", com o topo na metade da altura dele; no celular, logo abaixo da linha de
  // rótulos que fica embaixo do letreiro (medidas de layout, relativas à hero, que tem a altura da tela)
  const nomeEl = document.querySelector('.hero__nome'), linhaEl = document.querySelector('.hero__lado--esq');
  const medeTipos = () => {
    fimTipos = secaoSab && tiposEl ? tiposEl.getBoundingClientRect().bottom - secaoSab.getBoundingClientRect().top : 0;
    const h = canvas.clientHeight || innerHeight;
    // (no celular, 40 px de folga: a tampa, inclinada para a câmera, aparece acima da altura da lata)
    if (nomeEl?.offsetHeight) topoHero = (innerWidth < 768 && linhaEl?.offsetHeight ? linhaEl.offsetTop + linhaEl.offsetHeight + 40 : nomeEl.offsetTop + nomeEl.offsetHeight * 0.5) / h;
  };
  document.fonts?.ready.then(medeTipos);
  function ajusta() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === W && h === H)) return;
    W = w; H = h; renderer.setPixelRatio(dpr(fino ? 1.75 : 1.8)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    medeTipos();
  }

  const mx = { x: 0, y: 0 }, centro = new THREE.Vector3();
  let pSuave = 0, primeira = true;
  const ponteiro = { x: 9, y: 9, prop: 1, vel: 0, ativo: false };

  function poses() {
    // [x, y] em fração da tela, altura da lata em fração da altura da tela, inclinação (rad)
    const prop = W / H;
    // nos sabores a lata fica grande, à direita (no celular, embaixo dos adesivos)
    if (W < 768) {
      const topo = Math.max(0.3, (fimTipos + 14) / H), pe = 1 - 34 / H, hB = Math.min(0.44, 0.95 * prop, (pe - topo) * 0.94);
      const hA = Math.min(0.66, prop * 1.38, 1.02 - topoHero);
      return { a: { x: 0.5, y: 1.02 - hA / 2, h: hA, r: 0 }, m: { x: 0.55, y: 0.6, r: 0.16 }, b: { x: 0.56, y: (topo + pe) / 2 + 0.01, h: hB, r: -0.1 } };
    }
    // hero: do meio do letreiro até um pouco além do pé da tela (na tela em pé, no máximo 66% da altura, para não cobrir
    // os adesivos de baixo do letreiro, que lá é menor). Sabores: a lata ocupa a
    // altura; tela em pé (tablet): mais baixa, no vão entre os adesivos e a ficha
    const hA = clamp(1.02 - topoHero, 0.5, prop < 1 ? 0.66 : 0.75), hB = prop < 1.25 ? Math.min(0.48, 0.7 * prop) : Math.min(0.64, 0.4 * prop);
    const yB = prop < 1.25 ? lerp(0.58, 0.52, clamp((prop - 0.75) / 0.5)) : 0.52;
    return { a: { x: 0.5, y: topoHero + hA / 2, h: hA, r: 0 }, m: { x: 0.62, y: 0.6, r: 0.2 }, b: { x: 0.69, y: yB, h: hB, r: -0.15 } };
  }


  function quadro(tempo, dt) {
    ajusta(); if (!W) return;
    // a parte parada da pausa: o resto dela (uma tela) é a subida dos produtos por cima, quando a lata vai embora (q)
    const pausa = Math.max(0, (pausaEl?.offsetHeight ?? 0) - tela.h);
    const P = poses(), aspecto = W / H;
    const alvo = clamp(tela.y / tela.h, 0, 3);
    pSuave = primeira ? alvo : amortece(pSuave, alvo, 16, dt); primeira = false;
    const p = clamp(pSuave), q = clamp(pSuave - 1 - pausa / tela.h);

    // caminho da lata: sobe, inclina para um lado e assenta para o outro
    const s = suave(p);
    const x = lerp(lerp(P.a.x, P.m.x, p), lerp(P.m.x, P.b.x, p), p);
    const y = lerp(P.a.y, P.b.y, suave(faixa(p, 0, 0.94)));
    const h = lerp(P.a.h, P.b.h, s);
    const inclina = P.m.r * Math.sin(Math.PI * faixa(p, 0.2, 0.86)) ** 1.5 + P.b.r * suave(faixa(p, 0.66, 1));
    // subida da abertura
    const e = est.entra, eS = 1 - (1 - e) ** 3;
    const desce = (1 - eS) * 0.62;

    mx.x = amortece(mx.x, tela.temMouse ? tela.px - 0.5 : Math.sin(tempo * 0.4) * 0.16, 4, dt);
    mx.y = amortece(mx.y, tela.temMouse ? tela.py - 0.5 : 0, 4, dt);

    const alt = h * ALTURA, k = alt / LATA_MM;
    centro.set((x - 0.5) * ALTURA * aspecto, (0.5 - y - desce) * ALTURA, 0);
    centro.y += Math.sin(tempo * 1.1) * 0.035 * (0.4 + p);
    lata.base.position.copy(centro);
    lata.base.scale.setScalar(k);
    lata.base.rotation.set(0.085 + mx.y * 0.1, 0, inclina + (1 - eS) * -0.5 - mx.x * 0.03);
    const volta = VOLTA * (0.5 - 0.5 * Math.cos(Math.PI * faixa(p, 0.02, 1)));
    lata.giro.rotation.y = lerp(0.06, -0.16, p) + volta + q * 2.5 + est.giroExtra + mx.x * 0.42 - (1 - eS) * 2.2;

    // no hero a lata é sempre a primeira; no painel, o sabor escolhido
    // na hero, o metal reflete a floresta de estúdio e pega a luz dela; nos sabores, o estúdio
    ambiente.uEnvMix.value = 1 - suave(faixa(p, 0.12, 0.6));
    const set = ambiente.uEnvMix.value;
    luz(chave, LUZ.chave, set); luz(contra, LUZ.contra, set); luz(ceu, LUZ.ceu, set);
    const u = lata.u;
    if (est.troca < 1) { pinta(u, est.anterior, est.sabor); u.uTroca.value = est.troca; }
    else { pinta(u, 0, est.sabor); u.uTroca.value = est.sabor === 0 ? 1 : faixa(p, 0.12, 0.62); }
    u.uBase.value.makeScale(1 / (alt * 0.27), 1 / (alt * 0.5), 1).multiply(new THREE.Matrix4().makeRotationZ(-lata.base.rotation.z)).multiply(new THREE.Matrix4().makeTranslation(-centro.x, -centro.y, 0));

    ponteiro.x = tela.px * 2 - 1; ponteiro.y = 1 - tela.py * 2; ponteiro.prop = aspecto; ponteiro.vel = Math.hypot(tela.vx, tela.vy); ponteiro.ativo = tela.temMouse && p > 0.6 && q < 0.6;
    // espalhamento dos ingredientes em volta da lata: no celular e na tela em pé, mais junto na vertical (longe da ficha)
    const estica = W < 768 ? [0.6, H < 720 ? 0.64 : 0.72] : [Math.min(1, aspecto / 1.32), lerp(0.64, 1, clamp((aspecto - 1) / 0.3))];
    const comum = { tempo, dt, centro, alt, estica, camera, ponteiro, saida: q };
    const entrada = faixa(p, 0.36, 1);
    SABORES.forEach((sab, i) => {
      if (i === est.sabor) ing.anima(sab.id, { ...comum, entrada, orbita: est.troca < 1 ? (1 - suave(est.troca)) * -2.5 : q * 0.8, presenca: est.troca < 1 ? faixa(est.troca, 0.3, 1) : 1 });
      else if (i === est.anterior && est.troca < 1) ing.anima(sab.id, { ...comum, entrada, orbita: suave(est.troca) * 2.5, presenca: 1 - faixa(est.troca, 0.1, 0.62) });
      else ing.conjuntos[sab.id].g.visible = false;
    });
    renderer.render(cena, camera);
  }

  pinta(lata.u, 0, 0);
  ajusta();
  renderer.compile(cena, camera);
  // as texturas dos ingredientes sobem para a placa de vídeo agora, embaixo da abertura: senão subiam no primeiro quadro em
  // que a lata deixa a hero (uns 25 ms de envio e decodificação, um tranco logo no começo da passagem para os sabores)
  for (const t of [contornos, folha, folhaN, folhaG, folhaGN, rodela, rodelaN]) renderer.initTexture(t);
  // e os ingredientes dos três sabores são desenhados uma vez no lugar deles (malhas e o pipeline de cada material), para o
  // primeiro desenho de verdade não cair no meio da passagem da hero para os sabores
  {
    const P = poses(), alt = P.b.h * ALTURA, c = new THREE.Vector3((P.b.x - 0.5) * ALTURA * (W / H || 1.6), (0.5 - P.b.y) * ALTURA, 0);
    for (const sab of SABORES) ing.anima(sab.id, { tempo: 0, dt: 1 / 60, centro: c, alt, estica: [1, 1], camera, ponteiro, saida: 0, entrada: 1, orbita: 0, presenca: 1 });
    renderer.render(cena, camera);
    for (const sab of SABORES) ing.conjuntos[sab.id].g.visible = false;
  }
  // desenha enquanto a cena aparece: a hero (uma tela) e a pausa, cuja última tela é a subida dos produtos por cima dos
  // sabores; em tela.h + pausa eles cobrem a cena inteira. Até 2026-11-26 o limite era o fim da cena (2,05 telas + a
  // pausa), de quando ela saía rolando: com os capítulos, a lata era desenhada por mais uma tela embaixo dos produtos
  aCadaQuadro((t, dt) => { if (est.ativo && tela.y < tela.h * 1.05 + (pausaEl?.offsetHeight ?? 0)) quadro(t, dt); });
  return { est, renderer, quadro };
}
