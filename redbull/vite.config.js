import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MARCA, SABORES, PRODUTOS, INGREDIENTES, RELATOS, PERGUNTAS, RODAPE } from './src/config.js';

// Uma seção por arquivo: <!-- @secao hero --> no index.html vira o conteúdo de src/secoes/hero.html.
// Nos HTML, %marca:campo% lê MARCA do config.js e <!-- @lista nome --> monta as listas que vêm dele.
const ler = (p) => readFileSync(resolve(import.meta.dirname, p), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const svg = (nome) => ler(`src/marca/${nome}.svg`).replace(/<svg /, '<svg aria-hidden="true" focusable="false" ');

const cartao = (p, classe = '') => `<button class="cartao ${classe}" type="button" data-cartao="${p.id}" aria-label="Comprar ${esc(p.nome)}, 12 latas, ${esc(p.preco)}">
  <span class="cartao__foto"><img src="./img/mini/${p.id}.webp" alt="" width="260" height="260" decoding="async"></span>
  <span class="cartao__linha"><span class="corte"><span data-cartao-nome>${esc(p.nome)}</span></span><span class="corte fraco"><span>12 latas</span></span></span>
  <span class="cartao__linha"><span class="corte"><span data-cartao-preco>${esc(p.preco)}</span></span><span class="corte fraco"><span data-cartao-acao>Pedir</span></span></span>
</button>`;

// os adesivos dos sabores entram tortos, cada um de um jeito
const GIRO = [-6, 5, -3];

// os adesivos colados no "Sumiço" da hero (public/img/adesivos/hero/, recortados de fonte/adesivos/hero/folha-a.png):
// [arquivo, centro x e y em % da caixa do letreiro, largura em % da largura dele, giro em graus]. Ficam nas bordas das
// letras e longe do meio de baixo, onde a lata passa na frente (de 22% a 78% da largura, da metade da altura para baixo,
// na tela em pé); o guaraná sozinho é o pingo do i.
const ADESIVOS_HERO = [
  ['sol', 3, 14, 7.5, -14], ['touro', 7, 84, 9.5, 8], ['cafeina', 15.5, 70, 5.5, -10], ['raio', 31.5, 10, 4.2, 12],
  ['asa', 44.5, 30, 8, -8], ['gelo', 63, 12, 5.2, 14], ['lata', 79, 18, 7, -6], ['touro-esq', 94, 72, 9.5, -10],
];
const TAMANHO = { sol: [348, 348], touro: [368, 247], 'touro-esq': [368, 248], cafeina: [348, 348], asa: [428, 198], gelo: [288, 288], raio: [225, 368], lata: [388, 228] };
// os adesivos das perguntas (public/img/adesivos/perguntas/, recortados de fonte/adesivos/perguntas/folha-a.png): o
// tamanho de cada arquivo e o giro com que ele fica colado ao lado da pergunta
const ADESIVO_PERGUNTA = { assinatura: [304, 280], firma: [304, 274], cafeina: [307, 298], asas: [304, 298] };
const GIRO_PERGUNTA = [-6, 5, -4, 7];

const listas = {
  'adesivos-hero': () => ADESIVOS_HERO.map(([n, x, y, w, g], i) => `<img class="hero__adesivo" src="./img/adesivos/hero/${n}.webp" alt="" width="${TAMANHO[n][0]}" height="${TAMANHO[n][1]}" decoding="async" draggable="false" style="--x:${x}%;--y:${y}%;--w:${w}%;--giro:${g}deg;--i:${i}">`).join(''),
  'pedido-hero': () => { const p = PRODUTOS.find((x) => x.id === 'sortida'); return `<button class="hero__miudo hero__pedido" type="button" data-pedido="${p.id}" aria-label="Comprar ${esc(p.nome)}, 12 latas, ${esc(p.preco)}"><span class="corte"><span>${esc(p.nome)}</span></span><span class="corte"><span>12 latas · ${esc(p.preco)}</span></span><span class="corte hero__pedir"><span data-pedido-acao>Pedir</span></span></button>`; },
  'sabores-hero': () => SABORES.map((s, i) => `<a href="#sabores" data-sabor-hero="${i}"><span class="corte"><span>${esc(s.nome)}</span></span></a>`).join(''),
  'cartao-sabor': () => cartao(PRODUTOS[0], 'cartao--sabor'),
  'cartao-relato': () => cartao(PRODUTOS[0], 'cartao--relato'),
  tipos: () => SABORES.map((s, i) => `<button class="tipo" type="button" role="tab" aria-selected="${i === 0}" aria-label="${esc(s.nome)}" data-sabor="${s.id}" style="--giro:${GIRO[i]}deg"><span class="tipo__adesivo"><img src="./img/adesivos/sabor-${s.id}.webp" alt="" width="400" height="400" decoding="async" draggable="false"></span></button>`).join(''),
  miniaturas: () => SABORES.map((s, i) => `<button class="mini" type="button" role="tab" aria-selected="${i === 0}" aria-label="${esc(s.nome)}" data-sabor="${s.id}" style="--c1:${s.mini[0]};--c2:${s.mini[1]}"><img src="./img/mini/${s.id}-solta.webp" alt="" width="260" height="260" decoding="async"></button>`).join(''),
  produtos: () => PRODUTOS.map((p) => `<li class="produto"><a class="produto__elo" href="#produtos" draggable="false">
    <span class="produto__fotos"><img class="produto__foto" src="./img/produtos/${p.id}.webp" alt="${esc(p.alt)}" width="840" height="1064" loading="lazy" decoding="async" draggable="false"><img class="produto__foto produto__foto--uso" src="./img/produtos/${p.id}-uso.webp" alt="" width="840" height="1064" loading="lazy" decoding="async" draggable="false">${p.selo ? `<span class="produto__selo"><i></i>${esc(p.selo)}</span>` : ''}</span>
    <span class="produto__linha"><span>${esc(p.nome)}</span><span>${esc(p.medida)}</span></span><span class="produto__preco">${esc(p.preco)}</span></a></li>`).join(''),
  ingredientes: () => INGREDIENTES.map((i) => `<li class="ingrediente"><h3>${esc(i.nome)}</h3><p>${esc(i.texto)}</p></li>`).join(''),
  relatos: () => RELATOS.map((r, i) => `<figure class="relato" data-relato="${i}" ${i ? 'aria-hidden="true"' : ''}>
    <figcaption class="relato__nome"><span><small>${String(i + 1).padStart(2, '0')}</small> ${esc(r.nome)}</span></figcaption>
    <img class="relato__retrato" src="./img/relatos/${r.id}-retrato.webp" alt="" width="240" height="288" loading="lazy" decoding="async">
    <blockquote class="relato__texto">${esc(r.texto)}</blockquote><p class="relato__papel">${esc(r.papel)}</p></figure>`).join(''),
  fundos: () => RELATOS.map((r, i) => `<picture class="relatos__fundo" data-fundo="${i}"><source media="(max-width: 767px)" srcset="./img/relatos/${r.id}-m.webp" width="900" height="1200"><img src="./img/relatos/${r.id}.webp" alt="${esc(r.alt)}" width="2000" height="1333" loading="lazy" decoding="async"></picture>`).join(''),
  'mini-relatos': () => RELATOS.map((r, i) => `<button class="mini mini--relato" type="button" role="tab" aria-selected="${i === 0}" aria-label="Relato de ${esc(r.nome)}" data-ir="${i}"><img src="./img/relatos/${r.id}-retrato.webp" alt="" width="240" height="288" loading="lazy" decoding="async"><span class="mini__nome"><small>${String(i + 1).padStart(2, '0')}</small>${esc(r.nome)}</span></button>`).join(''),
  perguntas: () => PERGUNTAS.map((p, i) => `<li class="pergunta" style="--giro:${GIRO_PERGUNTA[i % GIRO_PERGUNTA.length]}deg;--i:${i}"><h3><button class="pergunta__botao" type="button" aria-expanded="false" aria-controls="resposta-${i}"><img class="pergunta__adesivo" src="./img/adesivos/perguntas/${p.adesivo}.webp" alt="" width="${(ADESIVO_PERGUNTA[p.adesivo] ?? [320, 320])[0]}" height="${(ADESIVO_PERGUNTA[p.adesivo] ?? [320, 320])[1]}" loading="lazy" decoding="async" draggable="false"><span class="pergunta__titulo">${p.titulo.map(esc).join('<br>')}</span><span class="pergunta__sinal" aria-hidden="true"></span></button></h3><div class="pergunta__resposta" id="resposta-${i}" aria-hidden="true"><div><p>${p.resposta}</p></div></div></li>`).join(''),
  rodape: () => RODAPE.map((c) => `<div class="rodape__coluna"><h3>${esc(c.titulo)}</h3><ul>${c.itens.map(([t, d]) => `<li><a href="${/^(https?:|mailto:)/.test(d) ? d : `#${d}`}"${/^https?:/.test(d) ? ' target="_blank" rel="noopener"' : ''}>${esc(t)}${c.fora ? ' <span class="seta" aria-hidden="true">↗</span>' : ''}</a></li>`).join('')}</ul></div>`).join(''),
};

const SECAO = /<!--\s*@secao\s+([\w-]+)\s*-->/g;
const inclui = (html) => html.replace(SECAO, (_, n) => inclui(ler(`src/secoes/${n}.html`)));
const monta = (html) => inclui(html)
  .replace(/<!--\s*@lista\s+([\w-]+)\s*-->/g, (_, n) => listas[n]())
  .replace(/<!--\s*@svg\s+([\w-]+)\s*-->/g, (_, n) => svg(n))
  .replace(/%marca:([\w-]+)%/g, (_, c) => esc(MARCA[c] ?? ''));

export default defineConfig({
  plugins: [{
    name: 'secoes',
    transformIndexHtml: { order: 'pre', handler: monta },
    handleHotUpdate({ file, server }) {
      if (file.includes('/src/secoes/') || file.endsWith('/src/config.js') || file.includes('/src/marca/')) server.ws.send({ type: 'full-reload' });
    },
  }],
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
