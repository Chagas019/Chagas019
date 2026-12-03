// CARROSSEL: "Nem toda porta fechada é uma derrota." (7 cards)
// Referências que Chagas_catolico mandou para ESTE post, com os elementos delas (estilo/referencias/05, 06, 08 a 11):
//   05 THE WAVE: grade, feixe preto, título preto com contorno branco, selo amarelo de borda rasgada.        -> card 1
//   08 NOKIA: papel azul amassado, tela verde-limão de celular antigo, fonte pixel, sinal/envelope/hora/bateria,
//      "Menu" e "Back" embaixo, a régua de cores no canto.                                                -> cards 2 e 7
//   09 TELEFONE: a mão com o telefone retrô (recortada), os raios amarelos, frasezinhas amarelas.             -> card 3
//   10 THE ALGORITHM: fundo vermelho de ondas, janela com 3 bolinhas, título branco com volume preto, brilhos. -> card 4
//   11 THE MISTAKE: fundo laranja, ilustração chapada de contorno preto, texto dentro da forma, sombra, seta.  -> card 5
//   06 HACKATHON: janela branca com barra limão e X, pílula limão, explosão, cursor pixelado, palavra no fundo. -> card 6
// Fontes: as dele (KHGummi -> Kanit 900 itálico; Insert -> Rubik Mono One), Inter Tight e a pixel da ref 08 (Pixelify Sans).
// Logos e nomes das marcas das referências ficam de fora. Sem foto: a porta é ilustração no traço da ref 11.
// contraste-baixo: o conferir mede o texto das etiquetas e das telas contra o que está atrás delas, não contra o fundo próprio.
const AZUL = '#1d3be0', LIMAO = '#dcf78c', AMARELO = '#ffe81a', TINTA = '#0b1b33', LCD = '#c9cf2c';
const IMG = (arq) => '../imagens/porta/' + arq;
const img = (arq, x, y, w, rot, extra = {}) => ({ tipo: 'imagem', arq: IMG(arq), x, y, w, rot, ...extra });
const cheio = (arq) => img(arq, 0, 0, 1080, 0, { camada: 'atras' });
const tx = (texto, x, y, tam, o = {}) => ({ tipo: 'texto', texto, x, y, tam, fonte: 'Inter Tight', peso: 600, cor: '#ffffff', ...o });
let semente = 11;
const sorte = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; };
const rasgo = (n = 14, f = 2.2) => {
  const p = [];
  for (let i = 0; i <= n; i++) p.push(`${(100 * i / n).toFixed(1)}% ${(sorte() * f * 2).toFixed(1)}%`);
  for (let i = 0; i <= 4; i++) p.push(`${(100 - sorte() * f).toFixed(1)}% ${(25 * i).toFixed(1)}%`);
  for (let i = n; i >= 0; i--) p.push(`${(100 * i / n).toFixed(1)}% ${(100 - sorte() * f * 2).toFixed(1)}%`);
  for (let i = 4; i >= 0; i--) p.push(`${(sorte() * f).toFixed(1)}% ${(25 * i).toFixed(1)}%`);
  return `polygon(${p.join(',')})`;
};
const contornado = (html) => `<span style="color:#000;-webkit-text-stroke:16px #fff;paint-order:stroke fill;filter:drop-shadow(5px 0 0 #000) drop-shadow(-5px 0 0 #000) drop-shadow(0 5px 0 #000) drop-shadow(0 -5px 0 #000)">${html}</span>`;
// título branco com volume preto (THE ALGORITHM)
const volume = (html) => `<span style="color:#fff;-webkit-text-stroke:7px #111;paint-order:stroke fill;text-shadow:${Array.from({ length: 14 }, (_, i) => `${i + 1}px ${i + 1}px 0 #111`).join(',')}">${html}</span>`;
const arroba = (x = 96, y = 1236, cor = '#fff') => tx('@chagas_catolico', x, y, 30, { peso: 700, cor });
const numero = (n, cor = '#fff') => tx(`${n}/7`, 930, 1236, 30, { peso: 700, cor });
// a tela do celular antigo (ref 08)
const nokia = (corpo, esq, dir, y = 190) => tx(`<div style="width:860px;height:840px;background:${LCD};border-radius:90px/60px;box-shadow:inset 0 0 40px rgba(0,0,0,.18);position:relative;font-family:'Pixelify Sans';color:#121212;white-space:normal">
  <div style="position:absolute;left:56px;top:34px;font-size:40px;font-weight:700;letter-spacing:2px">▂▄▆█ ✉</div>
  <div style="position:absolute;right:56px;top:34px;font-size:40px;font-weight:700">11:11 ▭</div>
  <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:58px;line-height:1.12;font-weight:500;padding:0 70px">${corpo}</div>
  <div style="position:absolute;left:50px;bottom:34px;font-size:44px;font-weight:700">${esq}</div>
  <div style="position:absolute;right:50px;bottom:34px;font-size:44px;font-weight:700">${dir}</div></div>`, 110, y, 40, { cor: '#121212' });
const regua = { tipo: 'texto', texto: '<span style="display:inline-flex"><i style="width:34px;height:16px;background:#28a8f0"></i><i style="width:34px;height:16px;background:#ff2fa0"></i><i style="width:34px;height:16px;background:#ffe81a"></i><i style="width:34px;height:16px;background:#111"></i></span>', x: 96, y: 1246, tam: 26, cor: '#fff' };
const janela = (x, y, w, topo, corpo) => tx(`<div style="width:${w}px;background:#f7f7f7;border:3px solid ${TINTA};border-radius:14px;box-shadow:6px 8px 0 ${TINTA};overflow:hidden;white-space:normal">
  <div style="background:${LIMAO};border-bottom:3px solid ${TINTA};padding:14px 28px;display:flex;justify-content:space-between;align-items:center;font:800 34px 'Inter Tight';color:${AZUL};letter-spacing:-0.04em">${topo}<span style="font-weight:400;font-size:52px;line-height:0.8">×</span></div>
  <div style="padding:34px 40px 38px;color:${TINTA}">${corpo}</div></div>`, x, y, 30, { cor: TINTA });
const pilula = (t) => `<span style="display:inline-block;background:${LIMAO};border:3px solid ${TINTA};border-radius:14px;padding:12px 22px;font:800 32px/1.15 'Inter Tight';text-transform:uppercase;letter-spacing:-0.02em">${t}</span>`;

window.CARROSSEL = {
  nome: 'porta-fechada',
  fontes: 'family=Kanit:ital,wght@0,900;1,800;1,900&family=Rubik+Mono+One&family=Pixelify+Sans:wght@400;500;600;700',
  estilo: { '--ed-fundo': AZUL, '--ed-fundo-luz': AZUL, '--ed-fundo-borda': AZUL, '--ed-tinta': '#ffffff', '--ed-grao': 0.1 },
  conferencia: { palavraSangra: true, ignorar: ['contraste-baixo'] },
  legenda: 'Nem toda porta fechada é uma derrota. 🙏\n\nÀs vezes você bate, espera, insiste… e ela continua fechada. Dói, eu sei.\nMas o "não" de hoje pode ser o cuidado de Deus te levando para outro caminho.\n\n"Eis que pus diante de ti uma porta aberta, que ninguém pode fechar." (Ap 3,8)\n\nComenta "AMÉM" se você precisava ler isso hoje e reposta pra quem está diante de uma porta fechada. Que Deus abençoe.\n\n#pascom #fe #igrejacatolica',
  slides: [
    // 1. CAPA (THE WAVE + a porta no traço do THE MISTAKE)
    {
      tipo: 'capa-editorial',
      elementos: [
        cheio('grade.png'),
        img('feixe-preto.png', 0, 0, 1080, 0, { camada: 'atras' }),
        tx(contornado('NEM TODA<br>PORTA<br>FECHADA'), 110, 120, 112, { fonte: 'Rubik Mono One', peso: 400, altura: 1.02, rot: -3 }),
        img('porta-fechada.png', 560, 560, 440, 0),
        tx(`<span style="display:inline-block;background:${AMARELO};color:#000;padding:18px 34px;clip-path:${rasgo(16, 1.6)};box-shadow:0 0 60px ${AMARELO};line-height:0.92">É UMA<br>DERROTA.</span>`, 96, 820, 104, { fonte: 'Kanit', peso: 900, italico: true, cor: '#000', rot: -4 }),
        arroba(), tx('1/7', 96, 1180, 30, { peso: 700 }),
      ],
    },
    // 2. O PESO (NOKIA)
    {
      tipo: 'capa-editorial',
      elementos: [
        cheio('papel-azul.png'),
        nokia('Você bateu,<br>esperou,<br>insistiu...<br><br>e a porta continuou<br>fechada.', 'Menu', 'Voltar', 200),
        regua, numero(2),
      ],
    },
    // 3. O CUIDADO (TELEFONE RETRÔ)
    {
      tipo: 'capa-editorial',
      elementos: [
        cheio('papel-azul.png'),
        tx('Às vezes,<br>o “não” de Deus<br>é <span style="color:' + AMARELO + '">proteção</span>.', 96, 120, 84, { fonte: 'Kanit', peso: 900, italico: true, altura: 1.0 }),
        tx('O que parecia perda<br>pode ser cuidado.', 96, 470, 44, { peso: 700, altura: 1.12 }),
        img('ref-telefone-mao.png', 590, 670, 490, 0),
        tx('Deus<br>também<br>responde<br>com um não', 822, 905, 34, { fonte: 'Kanit', peso: 900, italico: true, cor: '#1a1a1a', altura: 0.98, rot: 26 }),
        tx('dói, eu sei!', 610, 640, 30, { fonte: 'Kanit', peso: 900, italico: true, cor: AMARELO, rot: -8 }),
        tx('mas confia ;)', 450, 780, 30, { fonte: 'Kanit', peso: 900, italico: true, cor: AMARELO, rot: -8 }),
        numero(3),
      ],
    },
    // 4. O NÃO DE HOJE (THE ALGORITHM)
    {
      tipo: 'capa-editorial',
      elementos: [
        cheio('ondas-vermelhas.png'),
        tx(`<div style="width:780px;border:9px solid #111;border-radius:30px;overflow:hidden;background:#6fe8a8">
          <div style="height:74px;background:#ffe0d9;border-bottom:9px solid #111;display:flex;gap:14px;align-items:center;padding-left:26px">
          <i style="width:34px;height:34px;border-radius:50%;border:7px solid #111;background:#f23a0e"></i><i style="width:34px;height:34px;border-radius:50%;border:7px solid #111;background:#fff"></i><i style="width:34px;height:34px;border-radius:50%;border:7px solid #111;background:#6fe8a8"></i></div>
          <div style="height:330px"></div></div>`, 150, 330, 40, { cor: '#111' }),
        tx(volume('O “não”<br>de hoje'), 120, 470, 150, { fonte: 'Kanit', peso: 900, altura: 0.86, espaco: '-0.03em', rot: -4 }),
        img('brilho.png', 100, 400, 70, 0), img('brilho.png', 860, 760, 80, 0),
        tx('pode ser o caminho que te leva<br>ao <b>sim de amanhã</b>.', 150, 900, 46, { peso: 700, altura: 1.12 }),
        numero(4),
      ],
    },
    // 5. OUTRO CAMINHO (THE MISTAKE)
    {
      tipo: 'capa-editorial',
      estilo: { '--ed-fundo': '#ff5a14', '--ed-fundo-luz': '#ff5a14', '--ed-fundo-borda': '#ff5a14' },
      elementos: [
        tx('A porta fechada te fez<br>olhar para outro lado.', 96, 90, 50, { peso: 800, altura: 1.08 }),
        img('porta-aberta.png', 220, 230, 640, 0),
        tx('OUTRO<br>CAMI<br>NHO', 474, 400, 64, { fonte: 'Kanit', peso: 900, cor: '#111', altura: 0.86, rot: 0 }),
        tx('E foi ali que você encontrou<br>um caminho que nem imaginava.', 96, 1150, 38, { peso: 700, altura: 1.12 }),
        img('seta.png', 880, 1000, 110, 0),
        numero(5),
      ],
    },
    // 6. ANTES DE DESISTIR (HACKATHON)
    {
      tipo: 'capa-editorial',
      elementos: [
        cheio('fundo-porta.png'),
        img('explosao-limao.png', 560, 120, 560, 10),
        tx('ANTES DE<br>DESISTIR', 100, 110, 110, { fonte: 'Rubik Mono One', peso: 400, altura: 0.95 }),
        janela(80, 400, 920, 'pergunte a você', [
          'O que essa porta fechada me <span style="color:#1d3be0">ensinou</span>?',
          'Para onde <span style="color:#1d3be0">Deus</span> está me levando?',
          'Estou <span style="color:#1d3be0">confiando</span> ou só esperando?',
        ].map((q) => `<div style="display:flex;gap:22px;align-items:flex-start;font:700 42px/1.15 'Inter Tight';letter-spacing:-0.02em;margin-bottom:26px"><span style="flex:none;width:40px;height:40px;border:4px solid ${TINTA};border-radius:6px;margin-top:3px"></span><span>${q}</span></div>`).join('') + `<div style="margin-top:12px">${pilula('Deus não fecha uma porta para<br>te deixar do lado de fora.')}</div>`),
        img('cursor-pixel.png', 870, 960, 150, 0),
        arroba(), numero(6),
      ],
    },
    // 7. A PORTA ABERTA (NOKIA)
    {
      tipo: 'capa-editorial',
      elementos: [
        cheio('papel-azul.png'),
        tx('Nem toda porta fechada<br>é uma derrota.', 110, 70, 50, { fonte: 'Kanit', peso: 900, italico: true, altura: 1.0 }),
        nokia('“Eis que pus<br>diante de ti uma<br>porta aberta,<br>que ninguém<br>pode fechar.”<br><br>Ap 3,8', 'Comenta', 'Reposta', 230),
        regua, arroba(700, 1236),
      ],
    },
  ],
};
