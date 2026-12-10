// Exemplo do CARROSSEL INFINITO no estilo da pessoa: os 4 cards são fatias de uma tela só (4320 x 1350), e o que está
// nela continua de um card para o outro. É o mesmo estilo do exemplo-editorial (a Ana, nail designer fictícia), agora
// com profundidade: uma cena contínua atrás do texto, a mão atravessando a divisa, um elemento perto da lente fora de
// foco, um aviso fora de foco, vinheta e uma anotação à mão. As opções estão explicadas no começo de modelo/larga.js e
// no LEIA.md ("Carrossel infinito e profundidade").
//
// Exportar: node ferramentas/exportar.mjs exemplo-infinito   (sai também a larga.png, a tela inteira, para conferir a
// emenda). Copie este arquivo para começar um carrossel infinito novo.
//
// O ESTILO DESTE EXEMPLO vem de `fontes` e `estilo`, logo abaixo, só para ele sair igual em qualquer projeto, mesmo com
// o `estilo.css` da pessoa trocado: o `estilo` traz TODAS as variáveis --ed-* (fontes, pesos, cores, margens), não só as
// que mudam, senão uma variável que o estilo da pessoa define (um peso, a fonte do título) vazaria para ele. No post de
// verdade, APAGUE os dois: o estilo da pessoa mora em design/modelo/estilo.css. O fundo aqui é liso (as três cores do
// fundo iguais): num carrossel infinito, a luz do fundo de cada card deixaria uma emenda na divisa.
//
// Coordenadas: dentro de cada slide, as do slide (1080 x 1350). No `panorama` e na `travessia`, as da TELA LARGA: x de
// 0 a 4320 (4 cards); o card k começa em C(k) = (k - 1) * 1080; a divisa entre o 1 e o 2 é x = 1080.
(() => {
  const C = (k) => (k - 1) * 1080; // onde começa o card k na tela larga
  const MAO = 'exemplo/maos-recorte.png'; // 1472 x 2208, recorte de ferramentas/recortar.mjs
  // A mão pelo CENTRO dela (cx, cy), porque o giro é em volta do centro. O recorte tem dois cortes retos (a manga, na
  // borda esquerda e na de baixo). Com 40 graus de giro, a ponta de cima do corte fica 0,24 da largura abaixo do
  // centro: por isso cy = 1350 - 0,24 * w + uns 12 px, e os dois cortes saem pela borda de baixo do slide.
  // O que atravessa a divisa chega até o fim: corte reto do recorte não pode aparecer em card nenhum (olhe a larga.png).
  const mao = (cx, cy, w, rot, extra = {}) => ({ arq: MAO, x: Math.round(cx - w / 2), y: Math.round(cy - (w * 1.5) / 2), w, rot, ...extra });
  // Formas em código (svg): entram como imagem e ganham desfoque, cor e giro como qualquer outra.
  // A unha amendoada (a tese do post é o formato da unha): um esmalte nude com o brilho de cima.
  const UNHA = `<svg viewBox="0 0 200 330"><defs>
      <linearGradient id="u" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e9e2"/><stop offset=".55" stop-color="#e6c7bd"/><stop offset="1" stop-color="#d3aa9f"/></linearGradient>
      <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path d="M100 6C150 62 184 150 180 246c-2 46-36 78-80 78s-78-32-80-78C16 150 50 62 100 6z" fill="url(#u)"/>
    <path d="M92 40c-22 34-40 86-44 150" fill="none" stroke="url(#b)" stroke-width="16" stroke-linecap="round"/></svg>`;
  // A cena contínua: uma pincelada larga de esmalte e um fio fino, que correm pelos 4 cards atrás do texto.
  const PINCELADA = `<svg viewBox="0 0 4320 1350"><defs>
      <linearGradient id="p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3d6cb"/><stop offset=".5" stop-color="#e6d3cb"/><stop offset="1" stop-color="#dccbc0"/></linearGradient></defs>
    <path d="M-120 1040C420 760 900 1190 1500 980S2520 500 3120 760s820 330 1320 40" fill="none" stroke="url(#p)" stroke-width="230" stroke-linecap="round" opacity=".8"/>
    <path d="M-120 860C520 560 980 1040 1560 800S2600 330 3180 590s780 300 1260 20" fill="none" stroke="#b9a99c" stroke-width="1.6" opacity=".8"/></svg>`;

  // A mesma vinheta nos 4 cards (escurece igual dos dois lados de cada divisa: não deixa emenda). Em fundo claro, uma
  // cor quente em modo multiplicar; preto puro sujaria o fundo.
  const VINHETA = { forca: 0.2, de: 0.45, cor: '#7a5f4e', mistura: 'multiply' };

  window.CARROSSEL = {
    nome: 'exemplo-infinito',
    fontes: 'family=Bodoni+Moda:ital,opsz,wght@1,6..96,400;1,6..96,500&family=Montserrat:wght@300;400;500;600;700',
    estilo: {
      '--ed-fundo': '#ece7e1',
      '--ed-fundo-luz': '#ece7e1',
      '--ed-fundo-borda': '#ece7e1',
      '--ed-luz-x': '60%',
      '--ed-luz-y': '35%',
      '--ed-fonte-palavra': "'Bodoni Moda', serif",
      '--ed-palavra-peso': '400',
      '--ed-palavra-estilo': 'italic',
      '--ed-palavra-caixa': 'none',
      '--ed-palavra-espaco': '-0.035em',
      '--ed-palavra-altura': '0.88',
      '--ed-palavra-ajustes': "'opsz' 30",
      '--ed-palavra-cor': '#1c1715',
      '--ed-palavra-cor-2': '#8f8782',
      '--ed-palavra-degrade': '45%',
      '--ed-palavra-angulo': '90deg',
      '--ed-contorno': '2px #1f1a17',
      '--ed-palavra-sombra': 'none',
      '--ed-fonte-texto': "'Montserrat', sans-serif",
      '--ed-apoio-tam': '34px',
      '--ed-texto-peso': '300',
      '--ed-negrito-peso': '700',
      '--ed-texto-espaco': '-0.03em',
      '--ed-texto-caixa': 'none',
      '--ed-tinta': '#2a2421',
      '--ed-negrito-cor': 'var(--ed-tinta)',
      '--ed-apoio-altura': '1.08',
      '--ed-apoio-cor-2': '#6f6863',
      '--ed-apoio-degrade': '40%',
      '--ed-apoio-negrito-cor': 'transparent',
      '--ed-fonte-destaque': 'var(--ed-fonte-palavra)',
      '--ed-destaque-estilo': 'italic',
      '--ed-destaque-cor': 'var(--ed-tinta)',
      '--ed-fonte-micro': 'var(--ed-fonte-texto)',
      '--ed-micro-tam': '14px',
      '--ed-micro-altura': '1.75',
      '--ed-micro-peso': '400',
      '--ed-micro-espaco': '-0.01em',
      '--ed-micro-caixa': 'none',
      '--ed-tinta-suave': '#5f5853',
      '--ed-nome-tam': '15px',
      '--ed-nome-peso': '500',
      '--ed-nome-espaco': '0.5em',
      '--ed-nome-caixa': 'uppercase',
      '--ed-nome-desce': '10px',
      '--ed-margem-x': '107px',
      '--ed-margem-y': '104px',
      '--ed-marca-cor': 'rgba(43, 36, 32, 0.75)',
      '--ed-marca-traco': '8 6',
      '--ed-rotulo-tam': '14px',
      '--ed-rotulo-peso': '600',
      '--ed-rotulo-espaco': '0.18em',
      '--ed-rotulo-caixa': 'uppercase',
      '--ed-fonte-titulo': 'var(--ed-fonte-palavra)',
      '--ed-titulo-peso': 'var(--ed-palavra-peso)',
      '--ed-titulo-estilo': 'italic',
      '--ed-titulo-caixa': 'none',
      '--ed-titulo-espaco': '-0.03em',
      '--ed-titulo-tam': '92px',
      '--ed-titulo-cor': 'var(--ed-palavra-cor)',
      '--ed-texto-tam': '32px',
      '--ed-lado': '107px',
      '--ed-divisor': 'rgba(42, 36, 33, 0.16)',
      '--ed-num-cor': '#8f8782',
      '--ed-sombra': '0.22',
      '--ed-grao': '0.08',
      '--ed-grao-modo': 'multiply',
      '--ed-meio-tom': '0',
    },
    palavra: 'FORMATO',
    legenda: 'Me conta como é a sua rotina que eu te ajudo a escolher o formato da unha 💅\nAmendoada, quadrada ou redonda: cada uma combina com um jeito de viver.\nQual é a sua?',

    // ATRÁS do texto, por dentro dos cards: a cena contínua.
    panorama: [
      { svg: PINCELADA, x: 0, y: 0, w: 4320 },
      // Duas unhas lá no fundo (z negativo): pequenas, desfocadas e um pouco mais escuras (luz abaixo de 1).
      { svg: UNHA, x: 150, y: 930, w: 120, rot: 24, z: -0.7, luz: 0.9, op: 0.8 },
      { svg: UNHA, x: C(3) + 880, y: 420, w: 100, rot: -150, z: -1, luz: 0.88, op: 0.75 },
    ],
    // NA FRENTE do conteúdo: o que atravessa de um card para o outro.
    travessia: [
      // A mão do card 1 para o 2, no plano do foco (z 0: nítida). Sobe da borda de baixo e passa por cima da divisa:
      // as unhas ficam na capa, os dedos com o anel e a manga chegam no card 2.
      mao(880, 1100, 1100, -40, { z: 0 }),
      // Perto da lente, entre o card 2 e o 3: uma unha grande e fora de foco (z 0,8 = 24 px de desfoque). É composição:
      // dá para adivinhar, não é para olhar.
      { svg: UNHA, x: C(3) - 200, y: -300, w: 400, rot: 100, z: 0.8, acima: true },
      // O aviso fora de foco: a ponta dele fica por cima da ponta da caixa de texto do card 3 e desfoca a caixa junto.
      // Fica inteiro no card 3 (o desfoque do fundo não continua de um card para o outro).
      { vidro: true, x: C(3) + 540, y: 932, w: 380, h: 118, rot: -5, icone: '💅', titulo: 'Ana Lourenço', texto: 'Seu horário está confirmado', acima: true },
      // A mão do card 3 para o 4, espelhada: fecha no card da chamada o gesto que abriu na capa.
      mao(C(4) + 290, 1146, 900, 40, { z: 0, espelho: true }),
    ],

    slides: [
      // 1. Capa. "Qual o melhor / Formato / de unha para a sua rotina?"
      {
        tipo: 'capa-editorial',
        vinheta: VINHETA,
        micro: [
          { onde: 'topo-esq', texto: 'formatos de unha para<br>a sua rotina' },
          { onde: 'topo-centro', texto: 'Ana Lourenço', nome: true },
          { onde: 'topo-dir', texto: 'nail design<br>em gel' },
        ],
        acima: { texto: 'Qual o melhor', alinha: 'centro', distancia: 34 },
        palavra: { texto: 'Formato', y: 300, largura: 0.8 },
        abaixo: { texto: 'de unha para<br>a <b>sua rotina?</b>', alinha: 'esquerda', distancia: 22 },
      },

      // 2. O slide de dentro. A outra metade da mão chega pelo canto de baixo, e a anotação aponta para ela.
      {
        tipo: 'miolo-editorial',
        vinheta: VINHETA,
        micro: [{ onde: 'topo-centro', texto: 'Ana Lourenço', nome: true }, { onde: 'base-dir', texto: '02 / 04' }],
        rotulo: 'para a sua rotina',
        titulo: 'Cada formato combina com um jeito de viver',
        texto: 'Me conta como é o seu dia que eu te ajudo a escolher. É sobre <b>se priorizar</b>, até na unha.',
        y: 300,
        // A anotação à mão: um recado pequeno, num vazio, nunca em cima de texto.
        anotacoes: [{ texto: 'amendoada,\na mais pedida', x: 480, y: 940, tam: 44, rot: -5, op: 0.6, seta: 160 }],
      },

      // 3. A lista e a caixa de texto. O aviso fora de foco passa por cima da ponta da caixa.
      {
        tipo: 'miolo-editorial',
        vinheta: VINHETA,
        micro: [{ onde: 'topo-centro', texto: 'Ana Lourenço', nome: true }, { onde: 'base-esq', texto: '03 / 04' }],
        rotulo: 'os três que eu mais faço',
        titulo: 'Qual é o seu?',
        lista: { itens: [
          { t: 'Amendoada', sub: 'alonga os dedos e quase não enrosca' },
          { t: 'Quadrada', sub: 'para quem digita o dia todo' },
          { t: 'Redonda', sub: 'a mais fácil de manter' },
        ] },
        y: 300,
        elementos: [{ tipo: 'etiqueta', texto: 'agenda de dezembro aberta', x: 107, y: 950, fundo: '#1c1715', cor: '#f6f3ef', raio: 60, respiro: '26px 40px', tam: 30, peso: 400 }],
      },

      // 4. A chamada: a mesma estrutura da capa, com a PALAVRA do "Comenta" no lugar da palavra grande.
      {
        tipo: 'capa-editorial',
        vinheta: VINHETA,
        micro: [
          { onde: 'topo-esq', texto: 'formatos de unha para<br>a sua rotina' },
          { onde: 'topo-centro', texto: 'Ana Lourenço', nome: true },
          { onde: 'topo-dir', texto: 'nail design<br>em gel' },
        ],
        acima: { texto: 'comenta', alinha: 'centro', distancia: 34 },
        palavra: { texto: 'Formato', y: 300, largura: 0.8 },
        abaixo: { texto: 'que eu te ajudo a<br>escolher <b>o seu</b>', alinha: 'direita', distancia: 22 },
      },
    ],
  };
})();
