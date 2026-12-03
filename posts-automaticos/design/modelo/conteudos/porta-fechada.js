// CARROSSEL: "Nem toda porta fechada é uma derrota." (7 cards), versão 3.
// Regra de Chagas_catolico (2026-12-03): cada card é A PRÓPRIA imagem que ele mandou, inteira e centralizada
// (design/imagens/porta/base-*.png, feitas por ferramentas/bases-porta-fechada.py: só o texto original apagado,
// logos e @ de outras marcas fora). O texto dele entra NO LUGAR, NO TAMANHO, NO EIXO e NO GIRO do texto original
// (medidas tiradas da referência e passadas para 1080 x 1350), na fonte do Google Fonts que ficou mais igual no teste
// lado a lado (estilo/medidas/fontes-*.png):
//   08 Nokia: tela Handjet; Menu/Back Fira Sans Condensed 800   | 09 telefone: Barlow Condensed 800
//   12 Break the pattern (capa): Archivo 700 larga, estourada; rodapé Inter Tight   | 10 The Algorithm: Gabarito 900
//   11 The Mistake: Bagel Fat One esticada na sola; pé Poppins    | 06 Hackathon: Inter Tight
// conferencia: o @ e as frases pequenas ficam no tamanho e no canto em que as referências têm (pé do Nokia, topo do telefone).
const IMG = (arq) => '../imagens/porta/' + arq;
const fundo = (arq) => ({ tipo: 'imagem', arq: IMG(arq), x: 0, y: 0, w: 1080, camada: 'atras' });
const tx = (texto, x, y, tam, o = {}) => ({ tipo: 'texto', texto, x, y, tam, fonte: 'Poppins', peso: 600, cor: '#ffffff', ...o });
// caixa centrada num ponto (cx, cy): o texto fica no centro dela, e o giro é em volta do centro
const caixa = (html, cx, cy, w, h, tam, o = {}) => tx(`<div style="width:${w}px;height:${h}px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;white-space:nowrap">${html}</div>`, Math.round(cx - w / 2), Math.round(cy - h / 2), tam, { w, ...o });
// Letra estourada e granulada da ref 12: borra a borda, mistura com ruído e corta de novo (como tinta em papel).
const SANGRA = `<svg width="0" height="0" style="position:absolute"><filter id="sangra" x="-5%" y="-5%" width="110%" height="110%">
<feGaussianBlur in="SourceAlpha" stdDeviation="6" result="b"/>
<feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="7" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.4 0 0 0 -0.2" result="na"/>
<feComposite in="b" in2="na" operator="arithmetic" k1="0" k2="1" k3="0.5" k4="-0.3" result="m"/>
<feComponentTransfer in="m" result="t"><feFuncA type="linear" slope="7" intercept="-2.4"/></feComponentTransfer>
<feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="1" seed="2" result="p"/>
<feColorMatrix in="p" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -12 0 0 0 8.2" result="pa"/>
<feComposite in="t" in2="pa" operator="in" result="g"/>
<feFlood flood-color="#e4eafb"/><feComposite in2="g" operator="in"/></filter></svg>`;
const linhas = (ls) => `<div style="filter:url(#sangra)">${ls.map(([t, lado]) => `<div style="text-align:${lado === 'dir' ? 'right' : 'left'}">${t}</div>`).join('')}</div>`;
const NAVY = '#0b1b33';
const wave = (h) => `<span style="color:#000;-webkit-text-stroke:26px #fff;word-spacing:0.12em;paint-order:stroke fill;filter:drop-shadow(5px 0 0 #000) drop-shadow(-5px 0 0 #000) drop-shadow(0 5px 0 #000) drop-shadow(0 -5px 0 #000)">${h}</span>`;
const algo = (h, d = 18) => `<span style="color:#fff;-webkit-text-stroke:9px #000;paint-order:stroke fill;text-shadow:${Array.from({ length: d }, (_, i) => `${Math.round(i * 0.3)}px ${i + 2}px 0 #000`).join(',')}">${h}</span>`;
const estica = (t, sx, sy) => `<span style="display:inline-block;transform:scale(${sx},${sy})">${t}</span>`;
// Nokia (ref 08, x 1,4674): tela centrada em (546, 671); teclas com o topo em 986, Menu a partir de 183, Back terminando em 902
const tela = (h) => caixa(h, 546, 671, 780, 560, 74, { fonte: 'Handjet', peso: 500, cor: '#141414', altura: 1.08 });
const teclaE = (t) => tx(t, 183, 978, 46, { fonte: 'Fira Sans Condensed', peso: 800, cor: '#141414' });
const teclaD = (t) => tx(t, 602, 978, 46, { fonte: 'Fira Sans Condensed', peso: 800, cor: '#141414', w: 300, alinha: 'direita' });
const arrobaNokia = tx('@CHAGAS_CATOLICO', 730, 1306, 20, { fonte: 'Poppins', peso: 500, w: 300, alinha: 'direita' });

window.CARROSSEL = {
  nome: 'porta-fechada',
  fontes: 'family=Archivo:wdth,wght@100..125,700..800&family=Poppins:wght@500;600&family=Luckiest+Guy&family=Handjet:wght@500&family=Fira+Sans+Condensed:wght@800&family=Barlow+Condensed:ital,wght@0,800;1,700&family=Gabarito:wght@900&family=Bagel+Fat+One&family=Inter+Tight:wght@500;700;800',
  estilo: { '--ed-fundo': '#1d3be0', '--ed-fundo-luz': '#1d3be0', '--ed-fundo-borda': '#1d3be0', '--ed-tinta': '#ffffff', '--ed-grao': 0 },
  conferencia: { palavraSangra: true, ignorar: ['contraste-baixo', 'texto-pequeno', 'texto-colado-na-borda'] },
  legenda: 'Nem toda porta fechada é uma derrota. 🙏\n\nÀs vezes você bate, espera, insiste… e ela continua fechada. Dói, eu sei.\nMas o "não" de hoje pode ser o cuidado de Deus te levando para outro caminho.\n\n"Eis que pus diante de ti uma porta aberta, que ninguém pode fechar." (Ap 3,8)\n\nComenta "AMÉM" se você precisava ler isso hoje e reposta pra quem está diante de uma porta fechada. Que Deus abençoe.\n\n#pascom #fe #igrejacatolica',
  slides: [
    // 1. Capa (ref 12 "Break the pattern", trocada a pedido dele em 2026-12-03): o papel azul granulado dele, sem o
    //    texto original; o título no mesmo jeito (grotesca larga, caixa alta, linhas coladas, umas encostadas à
    //    esquerda e outras empurradas para a direita, letra estourada e granulada) e o rodapé de 3 itens na mesma altura.
    { tipo: 'capa-editorial', elementos: [
      fundo('base-capa.png'),
      tx(SANGRA + linhas([['NEM', 0], ['TODA', 0], ['PORTA', 'dir'], ['FECHADA', 0], ['É UMA', 0], ['DERROTA.', 'dir']]), 96, 226, 158, { fonte: 'Archivo', peso: 800, cor: '#e4eafb', w: 888, altura: 0.84, ajustes: "'wdth' 112" }),
      tx('ARRASTA ➜<span style="display:inline-block;width:70px"></span><b style="font-weight:800">CHAGAS | PASCOM</b><span style="display:inline-block;width:70px"></span>chagas_catolico', 96, 1296, 24, { fonte: 'Inter Tight', peso: 500, cor: '#e4eafb', w: 888, alinha: 'centro' }),
    ] },
    // 2. Nokia
    { tipo: 'capa-editorial', elementos: [
      fundo('base-nokia.png'),
      tela('Você bateu, esperou,<br>insistiu... e a porta<br>continuou fechada.'),
      teclaE('Menu'), teclaD('Voltar'), arrobaNokia,
    ] },
    // 3. Telefone (x 3,303, corte 73 em cima): frases amarelas no lugar e no giro das originais; tela centrada em (700, 819), giro 25.
    { tipo: 'capa-editorial', elementos: [
      fundo('base-telefone.png'),
      caixa('dói quando não abre!', 330, 52, 400, 60, 42, { fonte: 'Barlow Condensed', peso: 700, italico: true, cor: '#f2d23c', rot: 8 }),
      caixa('mas pode ser cuidado ;)', 318, 462, 400, 60, 42, { fonte: 'Barlow Condensed', peso: 700, italico: true, cor: '#f2d23c', rot: -14 }),
      caixa('o “não”<br>de Deus<br>protege', 700, 815, 360, 300, 92, { fonte: 'Barlow Condensed', peso: 800, cor: '#1c1712', altura: 0.92, rot: 25 }),
    ] },
    // 4. The Algorithm: linha pequena no lugar do "The" (centro 500, 598) e a grande no do "Algorithm" (centro 545, 700), giro -4.
    { tipo: 'capa-editorial', elementos: [
      fundo('base-algoritmo.png'),
      caixa(algo('o não de hoje', 12), 470, 616, 700, 110, 80, { fonte: 'Gabarito', peso: 900, rot: -4, espaco: '-0.02em' }),
      caixa(algo('abre o sim'), 540, 722, 900, 190, 160, { fonte: 'Gabarito', peso: 900, rot: -4, espaco: '-0.03em' }),
    ] },
    // 5. The Mistake: uma palavra em cada faixa da sola, esticada como THE / MIS / TAKE; pé no lugar dos ícones e do site.
    { tipo: 'capa-editorial', elementos: [
      fundo('base-sapato.png'),
      caixa(estica('OLHA', 0.78, 2.6), 768, 372, 330, 260, 92, { fonte: 'Bagel Fat One', peso: 400, cor: '#2b2b2b', rot: 9 }),
      caixa(estica('PRO', 1, 2.6), 735, 616, 330, 260, 100, { fonte: 'Bagel Fat One', peso: 400, cor: '#2b2b2b', rot: 13 }),
      caixa(estica('LADO', 0.72, 1.95), 630, 840, 340, 220, 96, { fonte: 'Bagel Fat One', peso: 400, cor: '#2b2b2b', rot: 22 }),
      tx('A porta fechada te fez olhar pro outro lado.<br>E foi ali que você encontrou outro caminho.', 100, 1212, 24, { peso: 600, altura: 1.3 }),
      tx('@chagas_catolico', 685, 1228, 30, { peso: 600, w: 300, alinha: 'direita' }),
    ] },
    // 6. Hackathon (x 0,9, corte 316): tudo encostado na margem da janela (x 115 e 950), nas alturas do original.
    { tipo: 'capa-editorial', elementos: [
      fundo('base-hackathon.png'),
      tx('ANTES DE DESISTIR,', 115, 398, 40, { fonte: 'Inter Tight', peso: 800, cor: '#1d4fd8', espaco: '-0.04em' }),
      tx('PERGUNTE', 106, 512, 154, { fonte: 'Inter Tight', peso: 800, cor: NAVY, espaco: '-0.04em', altura: 1 }),
      tx('O QUE ESSA PORTA<br>ME ENSINOU?', 140, 712, 31, { fonte: 'Inter Tight', peso: 700, cor: NAVY, altura: 1.08 }),
      tx('PARA ONDE DEUS<br>ESTÁ ME LEVANDO?', 600, 700, 26, { fonte: 'Inter Tight', peso: 700, cor: NAVY, w: 350, alinha: 'direita', altura: 1.05 }),
      tx('ESTOU CONFIANDO<br>OU SÓ ESPERANDO?', 115, 826, 26, { fonte: 'Inter Tight', peso: 700, cor: NAVY, altura: 1.05 }),
      tx('DEUS NÃO TE<br>DEIXA DE FORA.', 600, 826, 26, { fonte: 'Inter Tight', peso: 800, cor: '#1d4fd8', w: 350, alinha: 'direita', altura: 1.05 }),
    ] },
    // 7. Nokia
    { tipo: 'capa-editorial', elementos: [
      fundo('base-nokia.png'),
      tela('“Eis que pus diante de ti<br>uma porta aberta, que<br>ninguém pode fechar.”<br><br>Ap 3,8'),
      teclaE('Comenta'), teclaD('Reposta'), arrobaNokia,
    ] },
  ],
};
