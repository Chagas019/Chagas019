// POST DE TESTE: "3 erros que apagam a sua foto da missa" (gancho de lista de erros, aprovado no teste da voz).
// Estilo: estilo/visual.md (colagem pop + Y2K). Capa-base: ref 02 (papel, palavra condensada azul gigante, frase serifada,
// adesivos girados) + da ref 01: a mistura da palavra com fonte pixel e as pílulas com contorno embaixo.
// Sem objeto recortado: falta uma foto real do Chagas (ex.: coroa do Advento). Quando vier, entra como `assunto`.
// contraste-baixo: o conferir mede o texto das etiquetas contra o que está atrás delas, não contra o fundo próprio (visto no zoom).
const P = { fonte: 'Inter Tight', peso: 700, tam: 30, cor: '#242323', fundo: 'transparent', borda: '3px solid #242323', raio: 999, respiro: '8px 28px' };
// contorno branco em volta da letra (os adesivos de texto das refs 02 e 03)
const S = (t, px) => `<span style="-webkit-text-stroke:${px}px #fff;paint-order:stroke fill">${t}</span>`;
const A = (arq, x, y, w, rot) => ({ tipo: 'imagem', arq: '../imagens/adesivos/' + arq, x, y, w, rot });
const micro = (n) => [{ onde: 'topo-esq', texto: '@chagas_catolico', nome: true }, { onde: 'base-dir', texto: n + '/5' }];
const pilulas = [{ tipo: 'etiqueta', texto: 'pascom', x: 96, y: 1150, ...P }, { tipo: 'etiqueta', texto: 'foto', x: 300, y: 1150, ...P }, { tipo: 'etiqueta', texto: 'fé', x: 452, y: 1150, ...P }];
const balao = (t, y) => ({ tipo: 'texto', texto: S(t, 12), x: 500, y, rot: -4, fonte: 'Comic Neue', peso: 700, tam: 56, cor: '#242323', altura: 1.05 });
const erro = (n, x, y, rot) => ({ tipo: 'etiqueta', texto: 'ERRO ' + n, x, y, rot, fonte: 'Exo 2', peso: 900, italico: true, tam: 56, cor: '#242323', fundo: '#fdf34c', raio: 10, respiro: '4px 24px' });
window.CARROSSEL = {
  nome: 'erros-foto-missa',
  conferencia: { palavraSangra: true, ignorar: ['contraste-baixo'] },
  legenda: 'Bora fotografar a missa do jeito certo? 📸\n\nQuase toda foto de celebração sai escura, tremida ou estourada, e quase sempre é um destes 3 erros.\nDesliga o flash, chega perto com respeito e toca na parte mais clara para o celular acertar a luz.\n\nComenta qual desses você já cometeu e reposta pra sua Pascom. Que Deus abençoe 🙏\n\n#pascom #fotografiacatolica #igrejacatolica',
  slides: [
    // CAPA no esquema da ref 02 (TV): frase serifada em cima, palavra condensada azul em 2 linhas com ",,", o objeto em
    // meio-tom (câmera antiga, desenhada e passada no meio-tom: design/imagens/camera-meio-tom.png) atravessando a base
    // da palavra pela esquerda, @ em serifa itálica com contorno branco girado, e o fecho em letra de gibi com contorno.
    {
      tipo: 'capa-editorial',
      micro: [{ onde: 'base-dir', texto: '1/5' }],
      acima: { texto: 'Se a sua foto da<br><em>missa</em> sai', x: 96, y: 150, alinha: 'esquerda', fonte: 'Instrument Serif', tam: 92, peso: 400 },
      palavra: { texto: 'APA<br>GADA,,', y: 360, largura: 1000, alinha: 'esquerda', x: 90 },
      assunto: { arq: 'camera-meio-tom.png', x: -170, y: 880, w: 860, rot: -9, sombra: false },
      elementos: [
        { tipo: 'texto', texto: S('@chagas<br>_catolico', 12), x: 690, y: 150, rot: -10, fonte: 'Instrument Serif', italico: true, peso: 400, tam: 64, cor: '#015cf4', altura: 0.9 },
        { tipo: 'texto', texto: S('VOCÊ <span style="color:#015cf4">PRECISA</span><br>SABER DISSO.', 14), x: 470, y: 1110, rot: -3, fonte: 'Comic Neue', peso: 700, tam: 66, cor: '#242323', altura: 1.05 },
        A('olhos.png', 640, 930, 160, 12),
        A('mao-paz-verde.png', 880, 300, 150, -14),
      ],
    },
    {
      tipo: 'miolo-editorial', micro: micro(2), y: 440,
      titulo: 'Ligar o <em>flash</em>',
      texto: 'O flash apaga a luz das velas e deixa o altar chapado. <b>Desliga</b> e deixa a luz da igreja trabalhar.',
      tituloTam: 150, textoTam: 52,
      elementos: [erro(1, 96, 330, -4), A('fogo.png', 820, 160, 150, 10), balao('FAZ ASSIM: <span style="color:#015cf4">FLASH</span><br>DESLIGADO.', 900)],
    },
    {
      tipo: 'miolo-editorial', micro: micro(3), y: 440, tituloTam: 130,
      titulo: 'Fotografar de <em>longe</em>',
      texto: 'O zoom do celular deixa a foto granulada. <b>Chega perto</b> com respeito, sem atrapalhar a celebração.',
      textoTam: 52,
      elementos: [erro(2, 96, 330, 3), A('olhos.png', 820, 170, 160, -8), balao('FAZ ASSIM: <span style="color:#015cf4">CHEGA</span><br>PERTO.', 1010)],
    },
    {
      tipo: 'miolo-editorial', micro: micro(4), y: 410, x: 104, tituloTam: 130,
      titulo: 'Deixar o celular <em>escolher a luz</em>',
      texto: 'Toca na parte mais clara, a vela ou o altar, e o celular acerta a luz. <b>Nada estourado.</b>',
      textoTam: 52,
      elementos: [erro(3, 96, 330, -3), A('globo-olhos.png', 820, 160, 170, 8), balao('FAZ ASSIM: <span style="color:#015cf4">TOCA</span><br>NA VELA.', 1110)],
    },
    {
      tipo: 'capa-editorial',
      micro: micro(5),
      acima: { texto: 'Comenta qual erro<br>você já cometeu e', x: 96, y: 200, alinha: 'esquerda', fonte: 'Instrument Serif', tam: 80, peso: 400 },
      palavra: { texto: 'REPOSTA', y: 420, largura: 1000, alinha: 'esquerda', x: 90 },
      assunto: { arq: 'camera-meio-tom.png', x: 430, y: 960, w: 820, rot: 8, sombra: false },
      elementos: [
        { tipo: 'texto', texto: 'pra sua', x: 96, y: 720, fonte: 'Silkscreen', peso: 700, tam: 96, cor: '#242323' },
        { tipo: 'texto', texto: '<em>Pascom</em>', x: 106, y: 810, fonte: 'Instrument Serif', peso: 400, tam: 140, cor: '#242323' },
        { tipo: 'texto', texto: S('que Deus<br>abençoe', 12), x: 700, y: 170, rot: -10, fonte: 'Instrument Serif', italico: true, peso: 400, tam: 60, cor: '#015cf4', altura: 0.95 },
        A('mao-paz-lilas.png', 560, 800, 155, 10),
      ],
    },
  ],
};
