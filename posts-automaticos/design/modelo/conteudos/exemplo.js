// Conteúdo de exemplo: "Arte bonita é ORDEM, não efeito" (6 slides). Sem foto de ninguém: o assunto da capa e da
// chamada é um celular desenhado em código, mostrando o próprio post. Copie este arquivo para começar um carrossel novo
// (o nome do arquivo é o nome do conteúdo: conteudos/2026-10-23-meu-post.js -> c=2026-10-23-meu-post).
//
// Ordem dos fundos, com intenção: a capa na cor da marca; os de dentro alternando escuro e claro; a chamada volta à
// cor da marca para fechar onde a capa abriu.
// Coordenadas (x, y) do slide inteiro: 1080 x 1350, 0,0 no canto de cima à esquerda.
window.CARROSSEL = {
  nome: 'exemplo',
  marca: { perfil: '@seuperfil', nome: 'Sua marca', inicial: 'S', selo: '@seuperfil' },
  // Moldura: janela arredondada, os controles (o traço e o ×), o cabeçalho, as réguas e o trilho. Desligue o que não usar.
  visual: { janela: true, controles: true, topo: true, reguas: false, trilho: true },
  capas: ['marca'],          // capas extras (ex.: ['marca', 'escuro', 'claro']) só quando pedirem variação
  palavra: 'ORDEM',
  legenda: 'Comenta ORDEM que eu te mando a lista das 5 etapas no direct!\nArte bonita não nasce cheia de efeito. Nasce do mínimo bem feito, e o efeito só entra com motivo.\nQual etapa você mais pula?',
  slides: [
    // 1. Capa. Lida de cima para baixo é uma frase só: "arte bonita é / ORDEM / não efeito".
    // Por que cada coisa: cor da marca (é a capa, reconhecimento no feed); o celular mostrando o post (o assunto é o
    // próprio post); ele passa NA FRENTE da palavra (profundidade) e chega até a borda de baixo (o corte é da imagem,
    // não um corte reto dentro da janela). Efeitos (etapa 3): a luz de fundo atrás do celular é a fonte da luz na borda
    // dele; o fim da palavra e a parte de baixo do celular desfocam (estão fora do plano de foco); o coração passa perto
    // da câmera (é a curtida que o post busca). A notificação é a prova e fica em cima da parte menos importante da tela.
    {
      tipo: 'capa', tema: 'marca', luzX: '50%', luzY: '44%',
      luz: { x: 540, y: 600, r: 1000 },
      titulo: {
        pre: 'arte <span class="serifa">bonita</span> é',
        script: 'O', scriptTam: 360, condensada: 'RDEM', tam: 290, y: 250, encaixe: -0.16,
        foco: { esq: 0, dir: 14, centro: [0.3, 0.7] },
        pos: 'não <span class="serifa">efeito</span>', posTam: 48,
      },
      assunto: {
        forma: 'celular', x: 262, y: 478, w: 470, rot: -4, sombraX: 34, sombraY: 30,
        tela: { tipo: 'post', linha: 'arte bonita é', palavra: 'ORDEM' },
        foco: { angulo: 180, de: 0.72, ate: 1, max: 5 },
      },
      notificacao: { y: 1120, icone: 'marca', app: 'Sua marca', quando: 'agora', texto: 'Arte pronta: 6 slides, revisados com zoom ✓' },
      voando: [{ forma: 'coracao', x: -70, y: 1000, tam: 300, rot: -16, blur: 18, cor: '#ff4d6a' }],
      selo: { aponta: '.pos-titulo .serifa', ponto: [0.62, 0.92] },
    },

    // 2. O contexto, com o vocativo e a prova: o pedido e a resposta.
    {
      tipo: 'miolo', tema: 'escuro',
      rotulo: 'Olha só,', vocativo: true,
      titulo: 'Arte bonita não nasce <span class="serifa">cheia</span> de efeito.',
      texto: 'Nasce do <b>mínimo bem feito</b>. O efeito vem depois, e só se tiver motivo.',
      prova: {
        tipo: 'conversa',
        eu: 'Faz a capa com tudo: brilho, vidro, flare e textura.',
        ia: 'Primeiro eu faço sem efeito nenhum e te mostro. Depois a gente põe só o que tiver motivo.',
      },
    },

    // 3. Etapa 1, com a lista do que conferir.
    {
      tipo: 'miolo', tema: 'claro',
      rotulo: 'etapa 1',
      titulo: 'Primeiro, o <span class="serifa">mínimo</span> bem feito.',
      texto: 'Sem efeito e sem textura. Só o texto, o assunto e o espaço no lugar certo.',
      prova: {
        tipo: 'lista',
        itens: [
          { marcador: 'check', t: 'Título num eixo só', sub: 'nada torto, nada solto' },
          { marcador: 'check', t: 'Margem larga', sub: 'nada importante colado na borda' },
          { marcador: 'check', t: 'Um assunto por slide', sub: 'e uma prova' },
        ],
      },
    },

    // 4. Etapa 3. Os "números" aqui são a regra, não uma estatística (número de pesquisa só se for real e com fonte).
    {
      tipo: 'miolo', tema: 'escuro',
      rotulo: 'etapa 3',
      titulo: 'Depois, efeito com <span class="serifa">motivo</span>.',
      texto: 'Luz que vem de algum lugar. Desfoque no que está perto da câmera. Sombra no chão, não contorno.',
      prova: {
        tipo: 'numeros',
        itens: [{ v: '1', t: 'motivo para cada efeito' }, { v: '0', t: 'efeito sem motivo', fraco: true }],
        pe: 'a regra vale para todo slide',
      },
    },

    // 5. Etapa 5: as revisões empilhadas, uma levando à outra.
    {
      tipo: 'miolo', tema: 'claro',
      rotulo: 'etapa 5',
      titulo: 'Por último, a <span class="serifa">textura</span>.',
      texto: 'Meio-tom bem fraco e grão de filme. Se dá para notar de longe, passou do ponto.',
      prova: {
        tipo: 'notificacoes',
        itens: [
          { icone: 'check', app: 'Etapa 1', quando: 'revisada', texto: 'Diagramação no lugar' },
          { icone: 'check', app: 'Etapa 3', quando: 'revisada', texto: 'Cada efeito com motivo' },
          { icone: 'marca', app: 'Arte final', quando: 'agora', texto: 'Pronta para postar' },
        ],
      },
    },

    // 6. Chamada: "comenta" + a palavra gigante; o celular (agora com os comentários chegando) passa na frente da base
    // do fim da palavra, sem matar a leitura; o que a pessoa recebe num bloco sólido; o selo na palavra. Volta à cor da
    // marca: fecha onde abriu. Sem o coração aqui: ele já contou a história na capa, repetir seria enfeite.
    {
      tipo: 'chamada', tema: 'marca', luzX: '62%', luzY: '40%',
      luz: { x: 720, y: 560, r: 950 },
      titulo: { pre: 'comenta', condensada: 'ORDEM', x: 104, y: 262, tam: 300 },
      assunto: {
        forma: 'celular', x: 575, y: 492, w: 430, rot: 7, sombraX: 30, sombraY: 26,
        tela: { tipo: 'comentarios', itens: [
          { nome: 'ana', texto: 'ORDEM' },
          { nome: 'joão', texto: 'ORDEM!', quando: '1 min', cor: 'linear-gradient(140deg,#8ea2ff,#3355ff)' },
          { nome: 'bia', texto: 'ORDEM', quando: '2 min', cor: 'linear-gradient(140deg,#ffd36b,#ff8a3d)' },
        ] },
      },
      blocos: [{
        x: 110, y: 1040, w: 860, tam: 38,
        html: 'que eu te mando a <span class="serifa" style="font-size:50px">lista das 5 etapas</span> no direct<small>o que conferir em cada etapa, com zoom</small>',
      }],
      selo: { aponta: '.palavra-chamada', ponto: [0.03, 0.97] },
    },
  ],
};
