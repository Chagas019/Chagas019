// POST DE TESTE: "3 erros que apagam a sua foto da missa" (gancho de lista de erros, aprovado no teste da voz).
// Estilo: estilo/visual.md (colagem pop + Y2K). Capa-base: ref 02 (papel, palavra condensada azul gigante, frase serifada,
// adesivos girados) + da ref 01: a mistura da palavra com fonte pixel e as pílulas com contorno embaixo.
// Sem objeto recortado: falta uma foto real do Chagas (ex.: coroa do Advento). Quando vier, entra como `assunto`.
// contraste-baixo: o conferir mede o texto das etiquetas contra o que está atrás delas, não contra o fundo próprio (visto no zoom).
const P = { fonte: 'Inter Tight', peso: 700, tam: 30, cor: '#242323', fundo: 'transparent', borda: '3px solid #242323', raio: 999, respiro: '8px 28px' };
const micro = (n) => [{ onde: 'topo-esq', texto: '@chagas_catolico', nome: true }, { onde: 'base-dir', texto: n + '/5' }];
const pilulas = [{ tipo: 'etiqueta', texto: 'pascom', x: 96, y: 1150, ...P }, { tipo: 'etiqueta', texto: 'foto', x: 300, y: 1150, ...P }, { tipo: 'etiqueta', texto: 'fé', x: 452, y: 1150, ...P }];
const balao = (t, y) => ({ tipo: 'etiqueta', texto: t, x: 560, y, rot: -4, fonte: 'Comic Neue', peso: 700, tam: 40, cor: '#ffffff', fundo: '#242323', raio: 18, respiro: '10px 24px' });
const erro = (n, x, y, rot) => ({ tipo: 'etiqueta', texto: 'ERRO ' + n, x, y, rot, fonte: 'Exo 2', peso: 900, italico: true, tam: 56, cor: '#242323', fundo: '#fdf34c', raio: 10, respiro: '4px 24px' });
window.CARROSSEL = {
  nome: 'erros-foto-missa',
  conferencia: { palavraSangra: true, ignorar: ['contraste-baixo'] },
  legenda: 'Bora fotografar a missa do jeito certo? 📸\n\nQuase toda foto de celebração sai escura, tremida ou estourada, e quase sempre é um destes 3 erros.\nDesliga o flash, chega perto com respeito e toca na parte mais clara para o celular acertar a luz.\n\nComenta qual desses você já cometeu e reposta pra sua Pascom. Que Deus abençoe 🙏\n\n#pascom #fotografiacatolica #igrejacatolica',
  slides: [
    {
      tipo: 'capa-editorial',
      micro: micro(1),
      acima: { texto: '3 erros que', x: 96, y: 210, alinha: 'esquerda', fonte: 'Instrument Serif', tam: 92, peso: 400 },
      palavra: { texto: 'APAGAM', y: 330, largura: 1000, alinha: 'esquerda', x: 90 },
      elementos: [
        { tipo: 'texto', texto: 'a sua foto', x: 96, y: 640, fonte: 'Silkscreen', peso: 700, tam: 96, cor: '#242323' },
        { tipo: 'texto', texto: 'da <em>missa</em>', x: 96, y: 730, fonte: 'Instrument Serif', peso: 400, tam: 130, cor: '#242323' },
        { tipo: 'etiqueta', texto: 'olha isso!', x: 690, y: 790, rot: -9, fonte: 'Caveat Brush', peso: 400, tam: 54, cor: '#015cf4', fundo: '#f1f0ec', borda: '4px solid #242323', raio: 16, respiro: '6px 22px' },
        { tipo: 'etiqueta', texto: 'de celular', x: 760, y: 245, rot: 7, fonte: 'Inter Tight', peso: 800, tam: 36, cor: '#ffffff', fundo: '#e8317a', raio: 6, respiro: '6px 18px' },
        { tipo: 'etiqueta', texto: 'pascom', x: 96, y: 1150, ...P },
        { tipo: 'etiqueta', texto: 'foto', x: 300, y: 1150, ...P },
        { tipo: 'etiqueta', texto: 'fé', x: 452, y: 1150, ...P },
      ],
    },
    {
      tipo: 'miolo-editorial', micro: micro(2), y: 440,
      titulo: 'Ligar o <em>flash</em>',
      texto: 'O flash apaga a luz das velas e deixa o altar chapado. <b>Desliga</b> e deixa a luz da igreja trabalhar.',
      tituloTam: 150, textoTam: 52,
      elementos: [erro(1, 96, 330, -4), balao('FAZ ASSIM:<br>FLASH OFF', 900), ...pilulas],
    },
    {
      tipo: 'miolo-editorial', micro: micro(3), y: 440, tituloTam: 130,
      titulo: 'Fotografar de <em>longe</em>',
      texto: 'O zoom do celular deixa a foto granulada. <b>Chega perto</b> com respeito, sem atrapalhar a celebração.',
      textoTam: 52,
      elementos: [erro(2, 96, 330, 3), balao('FAZ ASSIM:<br>CHEGA PERTO', 1010), ...pilulas],
    },
    {
      tipo: 'miolo-editorial', micro: micro(4), y: 410, x: 104, tituloTam: 130,
      titulo: 'Deixar o celular <em>escolher a luz</em>',
      texto: 'Toca na parte mais clara, a vela ou o altar, e o celular acerta a luz. <b>Nada estourado.</b>',
      textoTam: 52,
      elementos: [erro(3, 96, 330, -3), balao('FAZ ASSIM:<br>TOCA NA VELA', 1110), ...pilulas],
    },
    {
      tipo: 'capa-editorial',
      micro: micro(5),
      acima: { texto: 'Comenta qual erro<br>você já cometeu e', x: 96, y: 200, alinha: 'esquerda', fonte: 'Instrument Serif', tam: 80, peso: 400 },
      palavra: { texto: 'REPOSTA', y: 420, largura: 1000, alinha: 'esquerda', x: 90 },
      elementos: [
        { tipo: 'texto', texto: 'pra sua', x: 96, y: 720, fonte: 'Silkscreen', peso: 700, tam: 96, cor: '#242323' },
        { tipo: 'texto', texto: '<em>Pascom</em>', x: 106, y: 810, fonte: 'Instrument Serif', peso: 400, tam: 140, cor: '#242323' },
        { tipo: 'etiqueta', texto: 'que Deus abençoe', x: 640, y: 880, rot: -7, fonte: 'Caveat Brush', peso: 400, tam: 46, cor: '#015cf4', fundo: '#f1f0ec', borda: '4px solid #242323', raio: 16, respiro: '6px 20px' },
      ],
    },
  ],
};
