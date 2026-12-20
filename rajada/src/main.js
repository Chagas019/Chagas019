import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$ } from './motion/util.js';
import { lenis } from './motion/rolagem.js';
import { ligaNavega, ligaCapitulos } from './motion/navega.js';
import { criaAbertura } from './motion/abertura.js';
import { preparaHero, entraHero, ligaHero } from './motion/hero.js';
import { ligaCartoes } from './motion/cartao.js';
import { ligaSabores } from './motion/sabores.js';
import { ligaTopo } from './motion/topo.js';
import { ligaProdutos } from './motion/produtos.js';
import { ligaRelatos } from './motion/relatos.js';
import { ligaPerguntas } from './motion/perguntas.js';
import { criaPalco } from './gl/palco.js';
import { criaFloresta } from './gl/floresta.js';

window.__vivo = true; window.__lenis = lenis;
scrollTo(0, 0); lenis?.stop();

const fontes = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
await fontes;
const abertura = criaAbertura();
ligaCapitulos(); preparaHero(); ligaTopo(); ligaCartoes(); ligaPerguntas(); ligaRelatos();

// o cenário da hero: a floresta de estúdio (floresta.js)
const fundoHero = criaFloresta($('.papeis'), { titulo: $('.hero__titulo'), rotulos: $$('.hero__lado, .hero__pedido, .hero__sabores') }).catch((e) => { console.error(e); return null; });
let palco;
try { palco = await criaPalco($('.palco__tela'), { aoCarregar: (v) => abertura.progresso(v * 0.96) }); }
catch (e) { console.error(e); document.documentElement.classList.add('sem-3d'); palco = { est: { sabor: 0, anterior: 0, troca: 1, giroExtra: 0, entra: 1 } }; }
const papeis = await fundoHero;
window.__fundo = papeis;
const sabores = ligaSabores(palco); ligaHero(sabores); ligaProdutos();
abertura.progresso(1);
await Promise.resolve(abertura.sai(() => { entraHero(palco); papeis?.entra(); lenis?.start(); }));
if (document.documentElement.classList.contains('reduzido')) { entraHero(palco); papeis?.entra(); lenis?.start(); }
document.documentElement.classList.remove('abrindo'); document.documentElement.classList.add('pronto');
ScrollTrigger.refresh();
ligaNavega();
window.__palco = palco;

// as cenas de baixo só carregam quando chegam perto
const perto = (sel, f) => { const el = $(sel); if (!el) return; const o = new IntersectionObserver((es) => { if (es[0].isIntersecting) { o.disconnect(); f(el); } }, { rootMargin: '120% 0px' }); o.observe(el); };
perto('.ingredientes', async () => { const { criaFio } = await import('./gl/fio.js'); window.__fio = criaFio($('.ingredientes__fio')); });
perto('.rodape', async (el) => { el.classList.add('perto'); const { criaGotas } = await import('./gl/gotas.js'); window.__gotas = await criaGotas(el); });
