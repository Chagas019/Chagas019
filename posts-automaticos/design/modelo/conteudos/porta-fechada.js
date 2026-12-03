// CARROSSEL: "Nem toda porta fechada é uma derrota." (7 cards)
// Regra de Chagas_catolico (2026-12-03): usar AS IMAGENS QUE ELE MANDOU, sem criar arte nova. Cada card é uma das
// referências inteira (design/imagens/porta/base-*.png = a referência com o texto original apagado, logos e @ de
// outras marcas fora); só o texto dele entra, no lugar e no jeito do texto original.
//   1 05 The Wave | 2 e 7 08 Nokia | 3 09 telefone | 4 10 The Algorithm | 5 11 The Mistake | 6 06 Hackathon
// Fontes: as mais parecidas com as de cada referência que o Google Fonts tem (as originais não baixam daqui).
const IMG = (arq) => '../imagens/porta/' + arq;
const fundo = (arq) => ({ tipo: 'imagem', arq: IMG(arq), x: 0, y: 0, w: 1080, camada: 'atras' });
const tx = (texto, x, y, tam, o = {}) => ({ tipo: 'texto', texto, x, y, tam, fonte: 'Poppins', peso: 600, cor: '#ffffff', ...o });
const NAVY = '#0b1b33';
// The Wave: letra preta com contorno branco largo e fio preto por fora
const wave = (h) => `<span style="color:#000;-webkit-text-stroke:22px #fff;paint-order:stroke fill;filter:drop-shadow(5px 0 0 #000) drop-shadow(-5px 0 0 #000) drop-shadow(0 5px 0 #000) drop-shadow(0 -5px 0 #000)">${h}</span>`;
// The Algorithm: branco, contorno preto e volume preto para baixo
const algo = (h, d = 16) => `<span style="color:#fff;-webkit-text-stroke:9px #000;paint-order:stroke fill;text-shadow:${Array.from({ length: d }, (_, i) => `${Math.round(i * 0.35)}px ${i + 2}px 0 #000`).join(',')}">${h}</span>`;
// Nokia: o texto da tela, centralizado
const tela = (h) => tx(h, 188, 520, 54, { fonte: 'Pixelify Sans', peso: 500, cor: '#141414', w: 700, alinha: 'centro', quebra: true, altura: 1.12 });
const tecla = (t, x, alinha) => tx(t, x, 958, 38, { fonte: 'Pixelify Sans', peso: 700, cor: '#141414', w: 300, alinha });
const arrobaNokia = tx('@CHAGAS_CATOLICO', 700, 1262, 26, { peso: 500, w: 284, alinha: 'direita' });

window.CARROSSEL = {
  nome: 'porta-fechada',
  fontes: 'family=Poppins:wght@500;600;700&family=Black+Ops+One&family=Pixelify+Sans:wght@400;500;600;700&family=Jost:ital,wght@0,800;1,700;1,800&family=Rubik:wght@900&family=Anton',
  estilo: { '--ed-fundo': '#1d3be0', '--ed-fundo-luz': '#1d3be0', '--ed-fundo-borda': '#1d3be0', '--ed-tinta': '#ffffff', '--ed-grao': 0 },
  conferencia: { palavraSangra: true, ignorar: ['contraste-baixo'] },
  legenda: 'Nem toda porta fechada é uma derrota. 🙏\n\nÀs vezes você bate, espera, insiste… e ela continua fechada. Dói, eu sei.\nMas o "não" de hoje pode ser o cuidado de Deus te levando para outro caminho.\n\n"Eis que pus diante de ti uma porta aberta, que ninguém pode fechar." (Ap 3,8)\n\nComenta "AMÉM" se você precisava ler isso hoje e reposta pra quem está diante de uma porta fechada. Que Deus abençoe.\n\n#pascom #fe #igrejacatolica',
  slides: [
    // 1. The Wave
    { tipo: 'capa-editorial', elementos: [
      fundo('base-wave.png'),
      tx(wave('NEM TODA<br>PORTA<br>FECHADA'), 100, 290, 132, { fonte: 'Black Ops One', peso: 400, altura: 0.98, rot: -2 }),
      tx('é uma derrota.', 500, 712, 34, { w: 250 }),
      tx('arrasta ➜', 640, 768, 34, { w: 190 }),
      tx('PRA VOCÊ<br>QUE ESPERA', 560, 935, 44, { fonte: 'Black Ops One', peso: 400, cor: '#000', altura: 1.0 }),
      tx('@chagas_catolico', 531, 1092, 32, { peso: 500 }),
    ] },
    // 2. Nokia
    { tipo: 'capa-editorial', elementos: [
      fundo('base-nokia.png'),
      tela('Você bateu,<br>esperou, insistiu...<br>e a porta continuou<br>fechada.'),
      tecla('Menu', 183, 'esquerda'), tecla('Voltar', 602, 'direita'),
      arrobaNokia,
    ] },
    // 3. Telefone
    { tipo: 'capa-editorial', elementos: [
      fundo('base-telefone.png'),
      tx('dói quando ela não abre!', 118, 104, 40, { fonte: 'Jost', peso: 800, italico: true, cor: '#f5d531', rot: -8 }),
      tx('mas pode ser proteção ;)', 118, 467, 40, { fonte: 'Jost', peso: 800, italico: true, cor: '#f5d531', rot: -12 }),
      tx('o “não”<br>de Deus<br>é proteção', 610, 697, 62, { fonte: 'Jost', peso: 800, cor: '#1c1712', altura: 0.95, rot: 14 }),
    ] },
    // 4. The Algorithm
    { tipo: 'capa-editorial', elementos: [
      fundo('base-algoritmo.png'),
      tx(algo('o “não” de hoje', 10), 250, 560, 76, { fonte: 'Rubik', peso: 900, rot: -4 }),
      tx(algo('abre o sim'), 110, 630, 166, { fonte: 'Rubik', peso: 900, rot: -4, espaco: '-0.02em' }),
    ] },
    // 5. The Mistake
    { tipo: 'capa-editorial', elementos: [
      fundo('base-sapato.png'),
      tx('OU', 640, 250, 210, { fonte: 'Anton', peso: 400, cor: '#2b2b2b', rot: 14 }),
      tx('TRO', 590, 470, 230, { fonte: 'Anton', peso: 400, cor: '#2b2b2b', rot: 16 }),
      tx('LADO', 480, 720, 210, { fonte: 'Anton', peso: 400, cor: '#2b2b2b', rot: 22 }),
      tx('A porta fechada te fez olhar pro outro lado.<br>E foi ali que você encontrou outro caminho.', 96, 1170, 28, { peso: 600, altura: 1.25 }),
      tx('@chagas_catolico', 694, 1236, 28, { peso: 600, w: 290, alinha: 'direita' }),
    ] },
    // 6. Hackathon
    { tipo: 'capa-editorial', elementos: [
      fundo('base-hackathon.png'),
      tx('ANTES DE DESISTIR,', 118, 398, 40, { fonte: 'Inter Tight', peso: 800, cor: '#1d4fd8', espaco: '-0.03em' }),
      tx('PERGUNTE', 112, 514, 150, { fonte: 'Inter Tight', peso: 800, cor: NAVY, espaco: '-0.03em' }),
      tx('DEUS NÃO FECHA UMA PORTA<br>PRA TE DEIXAR DE FORA.', 138, 710, 27, { fonte: 'Inter Tight', peso: 700, cor: NAVY, altura: 1.1 }),
      tx('PARA ONDE DEUS<br>ESTÁ ME LEVANDO?', 650, 708, 26, { fonte: 'Inter Tight', peso: 700, cor: NAVY, w: 300, alinha: 'direita', altura: 1.05 }),
      tx('O QUE ESSA PORTA<br>ME ENSINOU?', 115, 830, 26, { fonte: 'Inter Tight', peso: 700, cor: NAVY, altura: 1.05 }),
      tx('ESTOU CONFIANDO<br>OU SÓ ESPERANDO?', 650, 772, 26, { fonte: 'Inter Tight', peso: 700, cor: NAVY, w: 300, alinha: 'direita', altura: 1.05 }),
    ] },
    // 7. Nokia
    { tipo: 'capa-editorial', elementos: [
      fundo('base-nokia.png'),
      tela('“Eis que pus diante<br>de ti uma porta<br>aberta, que ninguém<br>pode fechar.”<br><br>Ap 3,8'),
      tecla('Comenta', 183, 'esquerda'), tecla('Reposta', 602, 'direita'),
      arrobaNokia,
    ] },
  ],
};
