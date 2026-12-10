// Exemplo do ESTILO DA PESSOA (tipos capa-editorial e miolo-editorial): a capa de uma nail designer fictícia, a Ana,
// feita a partir das referências dela (capas de revista de luxo: serifa fina itálica que clareia no fim, a mão
// atravessando a palavra, micro textos nos cantos, quadrado tracejado num detalhe). Copie este arquivo para começar um
// post novo (o nome do arquivo é o nome do conteúdo: conteudos/2026-10-23-meu-post.js -> c=2026-10-23-meu-post).
//
// O ESTILO DESTE EXEMPLO vem de `fontes` e `estilo`, logo abaixo, só para ele funcionar sozinho no kit. No post de
// verdade, APAGUE `fontes` e `estilo`: o estilo da pessoa mora em design/modelo/estilo.css (a ficha em código) e vale
// para todos os posts. Use `estilo` num conteúdo só para uma exceção com motivo (uma capa escura numa série clara).
//
// Por que cada coisa está onde está: a capa-base da Ana são as referências 02 e 03 (fundo quase branco, a palavra no
// meio, a frase de cima no centro, a de baixo alinhada à direita da palavra, um objeto atravessando a palavra) mais o
// quadrado tracejado das referências 01 e 04. Nada de janela, selo, cartão ou caixa alta: nenhuma referência tem.
// Coordenadas (x, y, w, h) do slide inteiro: 1080 x 1350, 0,0 no canto de cima à esquerda.
window.CARROSSEL = {
  nome: 'exemplo-editorial',
  fontes: 'family=Bodoni+Moda:ital,opsz,wght@1,6..96,400;1,6..96,500&family=Montserrat:wght@300;400;500;600;700',
  estilo: {
    '--ed-fundo': '#ece7e1', '--ed-fundo-luz': '#f6f3ef', '--ed-fundo-borda': '#ddd6cf',
    '--ed-fonte-palavra': "'Bodoni Moda', serif", '--ed-palavra-estilo': 'italic', '--ed-palavra-espaco': '-0.035em',
    '--ed-palavra-altura': 0.88, '--ed-palavra-ajustes': "'opsz' 30",
    '--ed-palavra-cor': '#1c1715', '--ed-palavra-cor-2': '#8f8782', '--ed-palavra-degrade': '45%',
    '--ed-fonte-texto': "'Montserrat', sans-serif", '--ed-apoio-tam': '34px', '--ed-texto-peso': 300, '--ed-texto-espaco': '-0.03em',
    '--ed-tinta': '#2a2421', '--ed-apoio-cor-2': '#6f6863', '--ed-apoio-degrade': '40%', '--ed-apoio-altura': 1.08,
    '--ed-micro-altura': 1.75, '--ed-micro-peso': 400, '--ed-micro-espaco': '-0.01em', '--ed-tinta-suave': '#5f5853',
    '--ed-nome-espaco': '0.5em', '--ed-nome-desce': '10px', '--ed-margem-x': '107px', '--ed-margem-y': '104px',
    '--ed-marca-cor': 'rgba(42, 36, 33, 0.72)', '--ed-marca-traco': '9 7', '--ed-rotulo-tam': '13px', '--ed-rotulo-espaco': '0.2em',
    '--ed-titulo-estilo': 'italic', '--ed-titulo-tam': '92px', '--ed-titulo-espaco': '-0.03em', '--ed-lado': '107px',
    '--ed-divisor': 'rgba(42, 36, 33, 0.16)', '--ed-num-cor': '#8f8782', '--ed-grao': 0.08,
  },
  palavra: 'FORMATO',
  legenda: 'Me conta como é a sua rotina que eu te ajudo a escolher o formato da unha 💅\nAmendoada, quadrada ou redonda: cada uma combina com um jeito de viver.\nQual é a sua?',
  slides: [
    // 1. Capa. Lida de cima para baixo é uma frase só: "Qual o melhor / Formato / de unha para a sua rotina?"
    {
      tipo: 'capa-editorial',
      // Micro textos de revista nos cantos de cima (refs 01, 02, 03): o tema, o nome espaçado, o serviço.
      micro: [
        { onde: 'topo-esq', texto: 'formatos de unha para<br>a sua rotina' },
        { onde: 'topo-centro', texto: 'Ana Lourenço', nome: true },
        { onde: 'topo-dir', texto: 'nail design<br>em gel' },
      ],
      // A frase de cima no centro e a de baixo alinhada à direita da palavra (ref 03); "distancia" é o espaço até as
      // letras (o modelo mede a tinta das letras, não a caixa da fonte).
      acima: { texto: 'Qual o melhor', alinha: 'centro', distancia: 34 },
      // A palavra ocupa 80% da largura, como nas referências (largura: 0.8 ajusta o tamanho da letra sozinho).
      palavra: { texto: 'Formato', y: 300, largura: 0.8 },
      abaixo: { texto: 'de unha para<br>a <b>sua rotina?</b>', alinha: 'direita', distancia: 22 },
      // A mão passa NA FRENTE da palavra (as 5 referências têm o objeto cruzando a palavra) e é cortada pela borda.
      // O recorte saiu de ferramentas/recortar.mjs; a sombra suave dá chão (etapa 3).
      assunto: { arq: 'exemplo/maos-recorte.png', x: 0, y: 210, w: 900 },
      // O quadrado tracejado marca o detalhe da tese: a ponta amendoada (refs 01 e 04 marcam uma unha assim).
      marca: { x: 262, y: 700, w: 190, h: 150, rotulo: 'amendoada' },
    },

    // 2. Slide de dentro: o mesmo sistema tipográfico, sem cartão. Título na fonte da palavra, texto na de apoio.
    {
      tipo: 'miolo-editorial',
      micro: [{ onde: 'topo-centro', texto: 'Ana Lourenço', nome: true }, { onde: 'base-dir', texto: '02 / 04' }],
      rotulo: 'para a sua rotina',
      titulo: 'Cada formato combina com um jeito de viver',
      texto: 'Me conta como é o seu dia que eu te ajudo a escolher. É sobre <b>se priorizar</b>, até na unha.',
      y: 330,
      // A mesma mão, menor e embaixo, liga este slide à capa (o objeto que atravessa a história).
      assunto: { arq: 'exemplo/maos-recorte.png', x: 430, y: 760, w: 620 },
    },

    // 3. A lista, sem cartão: o número na fonte da palavra, um fio fino entre os itens.
    {
      tipo: 'miolo-editorial',
      micro: [{ onde: 'topo-centro', texto: 'Ana Lourenço', nome: true }, { onde: 'base-dir', texto: '03 / 04' }],
      rotulo: 'os três que eu mais faço',
      titulo: 'Qual é o seu?',
      lista: { itens: [
        { t: 'Amendoada', sub: 'alonga os dedos e quase não enrosca' },
        { t: 'Quadrada', sub: 'para quem digita o dia todo' },
        { t: 'Redonda', sub: 'a mais fácil de manter' },
      ] },
      y: 300,
    },

    // 4. Chamada: a mesma estrutura da capa, com a PALAVRA do "Comenta" no lugar da palavra grande.
    {
      tipo: 'capa-editorial',
      micro: [
        { onde: 'topo-esq', texto: 'formatos de unha para<br>a sua rotina' },
        { onde: 'topo-centro', texto: 'Ana Lourenço', nome: true },
        { onde: 'topo-dir', texto: 'nail design<br>em gel' },
      ],
      acima: { texto: 'comenta', alinha: 'centro', distancia: 34 },
      palavra: { texto: 'Formato', y: 300, largura: 0.8 },
      abaixo: { texto: 'que eu te ajudo a<br>escolher <b>o seu</b>', alinha: 'direita', distancia: 22 },
      // A mão desce um pouco: a frase de baixo fica livre (nenhum texto de apoio encosta no objeto).
      assunto: { arq: 'exemplo/maos-recorte.png', x: -40, y: 330, w: 900 },
    },
  ],
};
