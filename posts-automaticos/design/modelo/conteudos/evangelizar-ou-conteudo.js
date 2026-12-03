// CARROSSEL: "Estamos evangelizando ou apenas produzindo conteúdo religioso?" (7 cards)
// Referências que Chagas_catolico mandou para ESTE post (estilo/referencias/04 a 07), usadas com os elementos delas:
//   04 BERGWERK: azul chapado, título branco em grotesca larga, o computador granulado com o fio cromado (recortado).
//   05 THE WAVE: grade clara, feixe preto na diagonal, título preto com contorno branco, etiquetas de borda rasgada
//      preta e amarela (o selo amarelo da data).
//   06 HACKATHON: janela de sistema branca com barra verde-limão e X, pílula limão com contorno, explosão limão,
//      cursor pixelado, palavra repetida clara no fundo.
//   07 KEEP GOING: palavra larga branca + etiqueta amarela torta com letra azul, o notebook granulado e o mouse (recortados),
//      setas amarelas, balõezinhos brancos com letra azul, cabo USB.
// Fontes Y2K escolhidas por ele: KHGummi -> Kanit 900 itálico; Insert -> Rubik Mono One. Texto: Inter Tight.
// Logos e nomes das marcas das referências ficam de fora.
// contraste-baixo: o conferir mede o texto das etiquetas contra o que está atrás delas, não contra o fundo próprio.
const AZUL = '#1d3be0', LIMAO = '#dcf78c', AMARELO = '#ffe81a', TINTA = '#0b1b33';
const IMG = (arq) => '../imagens/evangelizar/' + arq;
const img = (arq, x, y, w, rot, extra = {}) => ({ tipo: 'imagem', arq: IMG(arq), x, y, w, rot, ...extra });
const fundoGrade = img('grade.png', 0, 0, 1080, 0, { camada: 'atras', decorativo: true });
const tx = (texto, x, y, tam, o = {}) => ({ tipo: 'texto', texto, x, y, tam, fonte: 'Inter Tight', peso: 600, cor: '#ffffff', ...o });
// borda rasgada (as etiquetas do THE WAVE e do KEEP GOING)
let semente = 7;
const sorte = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; };
const rasgo = (n = 14, f = 2.2) => {
  const p = [];
  for (let i = 0; i <= n; i++) p.push(`${(100 * i / n).toFixed(1)}% ${(sorte() * f * 2).toFixed(1)}%`);
  for (let i = 0; i <= 4; i++) p.push(`${(100 - sorte() * f).toFixed(1)}% ${(25 * i).toFixed(1)}%`);
  for (let i = n; i >= 0; i--) p.push(`${(100 * i / n).toFixed(1)}% ${(100 - sorte() * f * 2).toFixed(1)}%`);
  for (let i = 4; i >= 0; i--) p.push(`${(sorte() * f).toFixed(1)}% ${(25 * i).toFixed(1)}%`);
  return `polygon(${p.join(',')})`;
};
const etiqueta = (html, x, y, o = {}) => tx(`<span style="display:inline-block;background:${o.fundo || '#000'};padding:${o.respiro || '14px 30px'};clip-path:${rasgo()};line-height:${o.altura || 1.05}">${html}</span>`, x, y, o.tam || 48, { rot: o.rot || 0, fonte: o.fonte || 'Inter Tight', peso: o.peso || 700, italico: o.italico, cor: o.cor || '#fff' });
// título preto com contorno branco e contorno preto por fora (THE WAVE)
const contornado = (html) => `<span style="color:#000;-webkit-text-stroke:16px #fff;paint-order:stroke fill;filter:drop-shadow(5px 0 0 #000) drop-shadow(-5px 0 0 #000) drop-shadow(0 5px 0 #000) drop-shadow(0 -5px 0 #000)">${html}</span>`;
// letra azul com contorno preto (o "GOING" do KEEP GOING)
const azulContorno = (html) => `<span style="color:${AZUL};-webkit-text-stroke:2px #000;paint-order:stroke fill">${html}</span>`;
// balãozinho branco com letra azul (KEEP GOING)
const balao = (t, x, y, rot = 0) => tx(`<span style="display:inline-block;background:#fff;color:${AZUL};padding:8px 18px;border-radius:4px">${t}</span>`, x, y, 30, { peso: 700, rot });
// janela de sistema (HACKATHON)
const janela = (x, y, w, topo, corpo, rot = 0) => tx(`<div style="width:${w}px;background:#f7f7f7;border:3px solid ${TINTA};border-radius:14px;box-shadow:6px 8px 0 ${TINTA};overflow:hidden;white-space:normal">
  <div style="background:${LIMAO};border-bottom:3px solid ${TINTA};padding:14px 28px;display:flex;justify-content:space-between;align-items:center;font:800 34px 'Inter Tight';color:${AZUL};letter-spacing:-0.04em">${topo}<span style="font-weight:400;font-size:52px;line-height:0.8">×</span></div>
  <div style="padding:34px 40px 38px;color:${TINTA}">${corpo}</div></div>`, x, y, 30, { rot, cor: TINTA });
const pilula = (t) => `<span style="display:inline-block;background:${LIMAO};border:3px solid ${TINTA};border-radius:14px;padding:12px 22px;font:800 34px/1.1 'Inter Tight';text-transform:uppercase;letter-spacing:-0.02em">${t}</span>`;
const fundoPalavra = (p) => tx([0, 1, 2, 3, 4].map(() => p).join('<br>'), -60, -40, 300, { peso: 900, cor: '#ffffff', op: 0.08, altura: 0.92, camada: 'atras', espaco: '-0.04em' });
const arroba = (x = 96, y = 1236) => tx('@chagas_catolico', x, y, 30, { peso: 700 });
const numero = (n) => tx(`${n}/7`, 930, 1236, 30, { peso: 700 });

window.CARROSSEL = {
  nome: 'evangelizar-ou-conteudo',
  fontes: 'family=Kanit:ital,wght@1,800;1,900&family=Rubik+Mono+One',
  estilo: { '--ed-fundo': AZUL, '--ed-fundo-luz': AZUL, '--ed-fundo-borda': AZUL, '--ed-tinta': '#ffffff', '--ed-grao': 0.1 },
  conferencia: { palavraSangra: true, ignorar: ['contraste-baixo'] },
  legenda: 'Nunca tivemos tantas ferramentas para falar de Deus. 📸\n\nMas a pergunta que fica é: estamos evangelizando ou só alimentando um perfil religioso?\nA câmera, o design e o vídeo podem ser instrumentos de missão. Só não podem ocupar o lugar dela.\n\nComenta aqui o que mais te fez pensar e reposta pra sua Pascom. Que Deus abençoe 🙏\n\n#pascom #evangelizacao #comunicacaocatolica',
  slides: [
    // 1. CAPA (BERGWERK + etiqueta do THE WAVE + etiqueta amarela do KEEP GOING)
    {
      tipo: 'capa-editorial',
      elementos: [
        fundoGrade,
        etiqueta('ESTAMOS', 96, 86, { tam: 58, fonte: 'Kanit', peso: 900, italico: true, rot: -4 }),
        tx('EVANGE<br>LIZANDO', 84, 190, 146, { fonte: 'Rubik Mono One', peso: 400, altura: 0.92, espaco: '-0.02em' }),
        img('ref-computador-fio.png', 40, 470, 1000, 0),
        img('ref-cursor-amarelo.png', 890, 150, 120, 0),
        etiqueta(azulContorno('OU APENAS PRODUZINDO<br>CONTEÚDO RELIGIOSO?'), 96, 1020, { fundo: AMARELO, tam: 62, fonte: 'Kanit', peso: 900, italico: true, rot: -3, respiro: '16px 30px' }),
        arroba(), numero(1),
      ],
    },
    // 2. A PROVOCAÇÃO (HACKATHON)
    {
      tipo: 'capa-editorial',
      elementos: [
        img('fundo-ferramentas.png', 0, 0, 1080, 0, { camada: 'atras' }),
        img('explosao-limao.png', 470, 150, 640, 8),
        img('explosao-limao.png', -230, 640, 520, -10),
        janela(80, 280, 920, 'chagas_catolico', `<div style="font:900 92px/0.95 'Inter Tight';letter-spacing:-0.05em;text-transform:uppercase">Nunca tivemos<br>tantas ferramentas</div>
          <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:30px">${pilula('para falar<br>de Deus.')}<div style="font:700 26px/1.2 'Inter Tight';text-align:right;text-transform:uppercase">câmeras · celulares<br>edições · artes<br>vídeos · redes sociais</div></div>`),
        img('cursor-pixel.png', 830, 790, 150, 0),
        tx('Mas será que estamos realmente<br>anunciando o <b>Evangelho</b> ou apenas<br>alimentando um perfil religioso?', 96, 1010, 46, { peso: 600, altura: 1.15 }),
        arroba(), numero(2),
      ],
    },
    // 3. O PROBLEMA (KEEP GOING)
    {
      tipo: 'capa-editorial',
      elementos: [
        tx('MIL<br>VIEWS', 100, 70, 150, { fonte: 'Rubik Mono One', peso: 400, altura: 0.92 }),
        img('ref-notebook.png', 200, 440, 680, 0),
        etiqueta(azulContorno('E NENHUMA<br>TRANSFORMAÇÃO?'), 400, 330, { fundo: AMARELO, tam: 48, fonte: 'Kanit', peso: 900, italico: true, rot: -6 }),
        etiqueta(`<span style="color:${AZUL}">SÓ BONITO?</span>`, 322, 608, { fundo: AMARELO, tam: 50, fonte: 'Rubik Mono One', peso: 400, rot: 4, respiro: '12px 26px' }),
        balao('postei o versículo do dia!', 600, 538, -2),
        balao('bombou nos stories', 100, 788, 2),
        img('ref-cursor-amarelo.png', 60, 470, 120, -60),
        img('ref-cabo-usb.png', 900, 820, 170, 0),
        tx('Evangelizar não é só produzir<br>algo bonito. É anunciar uma<br>mensagem que <b>transforma vidas</b>.', 96, 1090, 44, { peso: 600, altura: 1.12 }),
        numero(3),
      ],
    },
    // 4. A DIFERENÇA (THE WAVE)
    {
      tipo: 'capa-editorial',
      elementos: [
        fundoGrade,
        img('feixe-preto.png', 0, 0, 1080, 0, { camada: 'atras', decorativo: true }),
        tx(contornado('FALAR<br>DE DEUS'), 110, 300, 128, { fonte: 'Rubik Mono One', peso: 400, altura: 1.0, rot: -4 }),
        etiqueta('Produzir conteúdo religioso<br>é falar sobre Deus.', 420, 690, { tam: 40, peso: 700, rot: -2 }),
        tx(`<span style="display:inline-flex;align-items:center;gap:26px;background:${AMARELO};color:#000;padding:22px 36px;clip-path:${rasgo(16, 1.6)};box-shadow:0 0 60px ${AMARELO}"><span style="font:900 italic 92px/0.9 'Kanit'">LEVAR<br>A DEUS</span><span style="width:4px;align-self:stretch;background:#000"></span><span style="font:700 34px/1.15 'Inter Tight'">Evangelizar é<br>ajudar alguém<br>a encontrar Deus.</span></span>`, 300, 880, 40, { cor: '#000' }),
        tx('Ser visto falando de fé é diferente de<br>ser instrumento para que alguém<br>experimente essa fé.', 300, 1150, 32, { peso: 600, altura: 1.15 }),
        numero(4),
      ],
    },
    // 5. A REFLEXÃO (HACKATHON)
    {
      tipo: 'capa-editorial',
      elementos: [
        img('fundo-publicar.png', 0, 0, 1080, 0, { camada: 'atras' }),
        tx('ANTES DE<br>PUBLICAR', 100, 90, 120, { fonte: 'Rubik Mono One', peso: 400, altura: 0.95 }),
        img('explosao-limao.png', 640, 330, 520, 12),
        janela(80, 400, 920, 'pergunte a você', [
          'Minha intenção é alcançar <span style="color:#1d3be0">pessoas</span> ou apenas números?',
          'Meu conteúdo aproxima alguém de <span style="color:#1d3be0">Cristo</span>?',
          'Estou transmitindo o <span style="color:#1d3be0">Evangelho</span> ou buscando reconhecimento?',
        ].map((q) => `<div style="display:flex;gap:22px;align-items:flex-start;font:700 40px/1.15 'Inter Tight';letter-spacing:-0.02em;margin-bottom:26px"><span style="flex:none;width:40px;height:40px;border:4px solid ${TINTA};border-radius:6px;margin-top:2px"></span><span>${q}</span></div>`).join('') + `<div style="margin-top:12px">${pilula('nem toda publicação religiosa<br>é evangelização.')}</div>`),
        img('cursor-pixel.png', 870, 930, 150, 0),
        arroba(), numero(5),
      ],
    },
    // 6. A MUDANÇA (BERGWERK + mouse e cabo do KEEP GOING)
    {
      tipo: 'capa-editorial',
      elementos: [
        tx('A FERRA<br>MENTA NÃO<br>É A MISSÃO', 100, 80, 100, { fonte: 'Rubik Mono One', peso: 400, altura: 0.95 }),
        tx('Não precisamos abandonar a criatividade,<br>a tecnologia ou a excelência. Precisamos<br>entender <b>a quem tudo isso serve</b>.', 96, 470, 38, { peso: 600, altura: 1.15 }),
        etiqueta('A câmera pode ser instrumento de missão.', 96, 660, { tam: 36, rot: -2 }),
        etiqueta(azulContorno('O design pode comunicar esperança.'), 200, 760, { fundo: AMARELO, tam: 36, rot: 2, fonte: 'Inter Tight', peso: 800 }),
        etiqueta('Um vídeo pode despertar a busca por Deus.', 120, 860, { tam: 36, rot: -1 }),
        img('ref-mouse.png', 60, 1000, 255, -8),
        img('ref-cursor-amarelo.png', 900, 880, 120, 10),
        tx('Mas a ferramenta nunca pode<br>ocupar o lugar da missão.', 400, 1080, 40, { peso: 800, altura: 1.1 }),
        numero(6),
      ],
    },
    // 7. ENCERRAMENTO (THE WAVE + KEEP GOING)
    {
      tipo: 'capa-editorial',
      elementos: [
        fundoGrade,
        tx('No final, não se trata de quantas<br>pessoas viram o seu conteúdo.', 96, 110, 44, { peso: 700, altura: 1.12 }),
        tx('Mas de quantas foram convidadas a', 96, 260, 44, { fonte: 'Kanit', peso: 900, italico: true, cor: AMARELO }),
        tx(contornado('SE APRO<br>XIMAR DE<br>CRISTO'), 112, 360, 124, { fonte: 'Rubik Mono One', peso: 400, altura: 1.0, rot: -3 }),
        tx('através dele.', 640, 830, 44, { fonte: 'Kanit', peso: 900, italico: true, cor: AMARELO }),
        etiqueta(azulContorno('SUA CRIATIVIDADE TAMBÉM<br>PODE EVANGELIZAR.'), 96, 960, { fundo: AMARELO, tam: 56, fonte: 'Kanit', peso: 900, italico: true, rot: -3 }),
        balao('comenta 🙏 e reposta pra sua Pascom', 330, 1150, -1),
        img('ref-cursor-amarelo.png', 860, 1060, 120, 0),
        arroba(), numero(7),
      ],
    },
  ],
};
