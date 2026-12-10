// TESTE NUBANK (estudo, nao e peca oficial). Refeito no modelo do kit a partir do carrossel em posts/teste-nubank/.
// Ficha: medida em posts/teste-nubank/medidas/01-celular-cartao-folha.jpg (uma referencia so, 720 px: medida fraca).
//   fundo cinza #868384 clareando em cima a esquerda (#c9c8cb); destaque roxo #9a44eb; luz de cima a esquerda;
//   tudo nitido; sem vinheta; sem grao. A referencia nao tem texto: Manrope (grotesca pesada) e escolha do estudo.
// Como nao e o estilo da pessoa, o estilo fica aqui (excecao por post), nao no estilo.css.
// PLANOS: 0 fundo com luz | 2 palavra | 3 o cartao (assunto) cruzando a base da palavra | luz de cima a esquerda,
// sombra suave do cartao para baixo e para a direita. Cards separados. Um elemento por card: o cartao.
window.CARROSSEL = {
  nome: 'teste-nubank',
  fontes: 'family=Manrope:wght@400;500;600;700;800',
  estilo: {
    '--ed-fundo': '#9d9b9e', '--ed-fundo-luz': '#c9c8cb', '--ed-fundo-borda': '#8c898e', '--ed-luz-x': '10%', '--ed-luz-y': '0%',
    '--ed-fonte-palavra': "'Manrope', sans-serif", '--ed-palavra-peso': 800, '--ed-palavra-espaco': '-0.055em', '--ed-palavra-altura': 0.92,
    '--ed-palavra-cor': '#1d1a20', '--ed-palavra-cor-2': '#1d1a20',
    '--ed-fonte-texto': "'Manrope', sans-serif", '--ed-apoio-tam': '50px', '--ed-texto-peso': 500, '--ed-negrito-peso': 800, '--ed-texto-espaco': '-0.02em',
    '--ed-tinta': '#1d1a20', '--ed-negrito-cor': '#6a1bb5', '--ed-destaque-cor': '#6a1bb5', '--ed-destaque-estilo': 'normal',
    '--ed-micro-tam': '22px', '--ed-micro-peso': 700, '--ed-micro-espaco': '0.22em', '--ed-micro-caixa': 'uppercase', '--ed-tinta-suave': '#26232a',
    '--ed-nome-tam': '22px', '--ed-nome-peso': 700, '--ed-nome-espaco': '0.22em', '--ed-nome-desce': '0px',
    '--ed-margem-x': '96px', '--ed-margem-y': '64px',
    '--ed-rotulo-tam': '26px', '--ed-rotulo-peso': 800, '--ed-rotulo-espaco': '0.22em',
    '--ed-titulo-estilo': 'normal', '--ed-titulo-tam': '96px', '--ed-titulo-espaco': '-0.04em', '--ed-titulo-cor': '#1d1a20',
    '--ed-texto-tam': '40px', '--ed-lado': '96px', '--ed-divisor': 'rgba(29,26,32,.18)', '--ed-num-cor': '#6a1bb5',
    '--ed-sombra': 0.3, '--ed-grao': 0, '--ed-meio-tom': 0,
  },
  palavra: 'FATURA',
  slides: [
    // 1. CAPA. Frase so: "Deixe o seu / cartao a favor / e nao contra voce". O cartao passa na frente da base de "a favor"
    // e sai pela borda direita (corte fora do slide). Sombra suave para baixo e para a direita (luz de cima a esquerda).
    {
      tipo: 'capa-editorial',
      micro: [{ onde: 'topo-esq', texto: 'Nubank', nome: true }, { onde: 'topo-dir', texto: 'Guia rápido' },
              { onde: 'base-esq', texto: 'arraste' }, { onde: 'base-dir', texto: '1/5' }],
      acima: { texto: 'Deixe o seu', alinha: 'esquerda', distancia: 30 },
      palavra: { texto: 'cartão<br>a favor', y: 330, largura: 0.72, alinha: 'esquerda', x: 96 },
      abaixo: { texto: 'e não <b>contra você</b>', alinha: 'esquerda', distancia: 24 },
      assunto: { arq: 'cartao-roxo.png', x: 540, y: 620, w: 820, sombra: { x: 30, y: 40, blur: 40, forca: 0.35 } },
    },
    // 2-4. MIOLO: um passo por card, rotulo + titulo com uma parte em roxo + uma prova (texto ou lista).
    {
      tipo: 'miolo-editorial',
      micro: [{ onde: 'topo-esq', texto: 'Nubank', nome: true }, { onde: 'base-dir', texto: '2/5' }],
      rotulo: 'Passo 1', titulo: 'Pague a fatura <em>inteira</em>',
      texto: 'Pagar só o mínimo joga o resto para o <b>rotativo</b>, um dos juros mais caros do crédito.', y: 330,
    },
    {
      tipo: 'miolo-editorial',
      micro: [{ onde: 'topo-esq', texto: 'Nubank', nome: true }, { onde: 'base-dir', texto: '3/5' }],
      rotulo: 'Passo 2', titulo: 'O limite não é <em>o seu salário</em>',
      texto: 'Gaste pensando no que você <b>já tem na conta</b>, não no que o app deixa passar.', y: 330,
    },
    {
      tipo: 'miolo-editorial',
      micro: [{ onde: 'topo-esq', texto: 'Nubank', nome: true }, { onde: 'base-dir', texto: '4/5' }],
      rotulo: 'Passo 3', titulo: 'Deixe o app <em>te avisar</em>',
      lista: { itens: [{ t: 'Notificação a cada compra' }, { t: 'Data da fatura no calendário' }, { t: 'Cartão virtual para compras online' }], numerada: true },
      y: 330,
    },
    // 5. CHAMADA: a estrutura da capa, no roxo da marca (fecha forte; o cinza fica no miolo).
    {
      tipo: 'capa-editorial',
      fundo: { cor: '#8a35dd', luz: '#b06cf0', borda: '#6a1bb5' },
      estilo: { '--ed-palavra-cor': '#ffffff', '--ed-palavra-cor-2': '#ffffff', '--ed-tinta': '#ffffff', '--ed-negrito-cor': '#ffffff', '--ed-tinta-suave': 'rgba(255,255,255,.85)' },
      micro: [{ onde: 'topo-esq', texto: 'Nubank', nome: true }, { onde: 'base-dir', texto: '5/5' }],
      acima: { texto: 'Salva este post', alinha: 'esquerda', distancia: 30 },
      palavra: { texto: 'lembra<br>da fatura', y: 360, largura: 0.8, alinha: 'esquerda', x: 96 },
      abaixo: { texto: 'no <b>dia de pagar</b>', alinha: 'direita', distancia: 40 },
    },
  ],
};
