// Dados da marca: o site inteiro lê daqui (sabores, produtos, relatos, perguntas).
// O que é dado comercial e não veio do cliente fica "[preencher]".

export const MARCA = {
  nome: 'Red Bull',
  frase: 'Te dá asas.',
  email: '[preencher]',
  loja: '#', // link da loja de verdade para o botão "Pedir"
};

// Cores da lata (corpo, faixa metálica) e da cena (painel de fundo e acento).
export const SABORES = [
  {
    id: 'original',
    nome: 'Energy Drink',
    titulo: ['Original', 'sem freio'],
    selo: 'Original',
    preco: '[preencher]',
    lata: { corpo: '#1c2a7a', faixa: '#c9cdd6', texto: '#d6103a' },
    cena: { fundo: '#13205e', fundo2: '#0a1133', acento: '#f6c400' },
    ficha: [
      ['Cafeína', '80 mg por lata'],
      ['Lata', '250 ml'],
      ['Sabor', 'o de sempre'],
    ],
    ingredientes: ['#f6c400', '#d6103a', '#dfe6ee'],
  },
  {
    id: 'sugarfree',
    nome: 'Sugarfree',
    titulo: ['Sugarfree', 'sem açúcar'],
    selo: 'Sugarfree',
    preco: '[preencher]',
    lata: { corpo: '#2f7fd0', faixa: '#d9dee6', texto: '#d6103a' },
    cena: { fundo: '#1f5fa6', fundo2: '#0c2950', acento: '#bfe3ff' },
    ficha: [
      ['Cafeína', '80 mg por lata'],
      ['Açúcar', 'zero'],
      ['Desculpa', 'nenhuma'],
    ],
    ingredientes: ['#bfe3ff', '#ffffff', '#2f7fd0'],
  },
  {
    id: 'tropical',
    nome: 'Tropical',
    titulo: ['Tropical', 'sem férias'],
    selo: 'Tropical',
    preco: '[preencher]',
    lata: { corpo: '#f2b705', faixa: '#cfd3da', texto: '#d6103a' },
    cena: { fundo: '#c98a00', fundo2: '#5a3300', acento: '#ffe37a' },
    ficha: [
      ['Cafeína', '80 mg por lata'],
      ['Sabor', 'frutas tropicais'],
      ['Praia', 'não incluída'],
    ],
    ingredientes: ['#ffd23a', '#ff8a1f', '#7ac943'],
  },
  {
    id: 'melancia',
    nome: 'Melancia',
    titulo: ['Melancia', 'sem caroço'],
    selo: 'Melancia',
    preco: '[preencher]',
    lata: { corpo: '#c8102e', faixa: '#d3d7de', texto: '#ffffff' },
    cena: { fundo: '#a30d27', fundo2: '#3d0410', acento: '#ff9fb0' },
    ficha: [
      ['Cafeína', '80 mg por lata'],
      ['Sabor', 'melancia'],
      ['Sementes', 'nenhuma'],
    ],
    ingredientes: ['#ff4b6b', '#2f9e44', '#1a1a1a'],
  },
];

export const PRODUTOS = [
  { sabor: 'original', nome: 'Energy Drink', qtd: '4 × 250 ml', preco: '[preencher]' },
  { sabor: 'sugarfree', nome: 'Sugarfree', qtd: '4 × 250 ml', preco: '[preencher]' },
  { sabor: 'tropical', nome: 'Tropical', qtd: '4 × 250 ml', preco: '[preencher]' },
  { sabor: 'melancia', nome: 'Pack Sortido', qtd: '12 × 250 ml', preco: '[preencher]', destaque: 'Mais pedido' },
];

// Depoimentos: só de clientes reais. Até lá, ficam marcados para preencher.
export const RELATOS = [
  { texto: '[preencher: depoimento real de cliente, uma ou duas frases.]', nome: '[preencher]', onde: '[cidade]', foto: 'img/lata-close.jpg' },
  { texto: '[preencher: segundo depoimento real, curto e direto.]', nome: '[preencher]', onde: '[cidade]', foto: 'img/lata-estudio.jpg' },
  { texto: '[preencher: terceiro depoimento real, de preferência engraçado.]', nome: '[preencher]', onde: '[cidade]', foto: 'img/lata-close.jpg' },
];
