// TESTE DO ESTILO (ficha de 03/12/2026, estilo/visual.md). Segue a capa-base (ref 02): frase em serifa condensada em
// cima a esquerda com uma palavra em italico azul; a palavra gigante condensada azul quebrada em 2 linhas, sangrando
// a direita; sticker a mao do @ inclinado; sticker de quadrinho fechando a frase. Sem a estrela da ref 03: azul atras de palavra azul mata a leitura (a estrela so com manchete preta).
// Sem objeto recortado ainda: entra quando houver foto/objeto real (o lugar dele e embaixo a esquerda, cobrindo a base).
window.CARROSSEL = {
  nome: 'teste-estilo',
  // contraste-baixo: o conferir mede o texto branco da etiqueta contra o que está atrás da etiqueta (azul/papel), não contra o fundo preto dela.
  // Visto no zoom: branco em #242323, leitura perfeita. Falso positivo, explicado aqui.
  conferencia: { palavraSangra: true, ignorar: ['contraste-baixo'] }, // a palavra sai pela borda de proposito (ref 02)
  slides: [
    {
      tipo: 'capa-editorial',
      acima: { texto: 'Se o seu feed<br>parece com <em>todo mundo</em>', x: 96, y: 190, alinha: 'esquerda', fonte: 'Instrument Serif', tam: 74, peso: 400, espaco: '-0.01em' },
      palavra: { texto: 'IDENTI<br>DADE,,', y: 400, largura: 1000, alinha: 'esquerda', x: 90 },
      elementos: [
        { tipo: 'etiqueta', texto: '@chagas_catolico', x: 590, y: 150, rot: -8, fonte: 'Caveat Brush', peso: 400, tam: 46, cor: '#015cf4', fundo: '#f1f0ec', borda: '4px solid #242323', raio: 16, respiro: '6px 18px' },
        { tipo: 'etiqueta', texto: 'VOCÊ PRECISA<br>LER ISSO.', x: 110, y: 1100, rot: -3, fonte: 'Comic Neue', peso: 700, tam: 52, cor: '#ffffff', fundo: '#242323', raio: 18, respiro: '10px 24px' },
        { tipo: 'etiqueta', texto: 'Y2K', x: 820, y: 1120, rot: 6, fonte: 'Exo 2', peso: 900, italico: true, tam: 64, cor: '#242323', fundo: '#fdf34c', raio: 10, respiro: '4px 22px' },
      ],
    },
  ],
};
