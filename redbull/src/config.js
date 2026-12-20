// Tudo o que é da marca e se troca sem mexer no código: nomes, preços, textos, cores e listas.

export const MARCA = {
  nome: 'Red Bull',
  descricao: 'Energy drink',
  frase: 'Te dá asas.',
  email: '[preencher]',
  ano: '2026',
};

// cores da cena de cada sabor: pintura da lata (o metal que aparece onde o rótulo é transparente), degradê do painel
// (alto → baixo) e miniatura. Os ids (tradicional, cafe, guarana) ligam o 3D, os adesivos e as fotos: não mude.
export const SABORES = [
  {
    id: 'tradicional', nome: 'Original', preco: '[preencher]', titulo: ['Original', 'sem freio'],
    base: ['Energy drink', 'desde 1987'],
    coluna1: ['Cafeína e taurina', '80 mg de cafeína por lata de 250 ml, com taurina e vitaminas do complexo B'],
    coluna2: ['Com pressa', 'Para quem já devia ter saído'],
    pintura: '#c4c8cf', fundo: ['#2a3c9e', '#121c5c', '#050a24'], brilho: '#cdd8ff', mini: ['#1b2a78', '#8f9fd8'],
  },
  {
    id: 'cafe', nome: 'Sugarfree', preco: '[preencher]', titulo: ['Sugarfree', 'sem açúcar'],
    base: ['Energy drink', 'sem açúcar'],
    coluna1: ['Zero açúcar', 'A mesma cafeína do original, adoçado com aspartame e acessulfame K'],
    coluna2: ['Sem desculpa', 'Para a terceira reunião do dia'],
    pintura: '#c4c8cf', fundo: ['#3d95e0', '#16508f', '#061a33'], brilho: '#d6ecff', mini: ['#2f86d6', '#9cc8ef'],
  },
  {
    id: 'guarana', nome: 'Tropical', preco: '[preencher]', titulo: ['Tropical', 'sem férias'],
    base: ['Energy drink', 'frutas tropicais'],
    coluna1: ['Fruta tropical', 'O mesmo Red Bull, com sabor de frutas tropicais'],
    coluna2: ['Com sol', 'A praia fica para depois'],
    pintura: '#c4c8cf', fundo: ['#f2b705', '#a35f00', '#2a1400'], brilho: '#fff0b8', mini: ['#e0a800', '#f6d873'],
  },
];

export const PRODUTOS = [
  { id: 'tradicional', nome: 'Original', medida: '12 × 250 ml', preco: '[preencher]', alt: 'Lata azul e prata de Red Bull Energy Drink em fundo claro' },
  { id: 'cafe', nome: 'Sugarfree', medida: '12 × 250 ml', preco: '[preencher]', alt: 'Lata azul-clara de Red Bull Sugarfree em fundo claro' },
  { id: 'guarana', nome: 'Tropical', medida: '12 × 250 ml', preco: '[preencher]', alt: 'Lata amarela de Red Bull Tropical em fundo claro' },
  { id: 'sortida', nome: 'Pack Sortido', medida: '12 × 250 ml', preco: '[preencher]', alt: 'Latas de Red Bull Original, Sugarfree e Tropical juntas', selo: 'Mais pedido' },
];

export const INGREDIENTES = [
  { nome: 'Cafeína', texto: '80 mg por lata de 250 ml, mais ou menos o de uma xícara de café.' },
  { nome: 'Taurina', texto: 'Um aminoácido. Não, não vem do touro.' },
  { nome: 'Vitaminas B', texto: 'Niacina, ácido pantotênico, B6 e B12.' },
  { nome: 'Açúcares', texto: 'Sacarose e glicose no Original e no Tropical. Nenhum na lata azul-clara, a Sugarfree.' },
];

// depoimentos: só de clientes reais, com autorização. Até chegarem, ficam marcados para preencher.
export const RELATOS = [
  { id: 'dora', nome: '[preencher]', papel: '[profissão, cidade]', produto: 'tradicional', texto: '[preencher: depoimento real de cliente, em uma ou duas frases.]', alt: 'Lata de Red Bull gelada, coberta de gotas, sob luz quente' },
  { id: 'caio', nome: '[preencher]', papel: '[profissão, cidade]', produto: 'guarana', texto: '[preencher: segundo depoimento real, curto.]', alt: 'Lata de Red Bull Tropical numa cena escura' },
  { id: 'lia', nome: '[preencher]', papel: '[profissão, cidade]', produto: 'cafe', texto: '[preencher: terceiro depoimento real.]', alt: 'Lata de Red Bull com gotas, num fundo azul-escuro' },
];

// quatro perguntas, para a seção caber numa tela; cada uma tem um adesivo do touro reagindo a ela
// (public/img/adesivos/perguntas/<adesivo>.webp, feitos pelo gerador/)
export const PERGUNTAS = [
  { titulo: ['Como funciona', 'a assinatura?'], adesivo: 'assinatura', resposta: 'Você escolhe os sabores e o dia, e o pack chega todo mês. Desconto e regras de pausa: [preencher].' },
  { titulo: ['Dá para abastecer', 'a empresa inteira?'], adesivo: 'firma', resposta: 'Dá. Para pedidos grandes, escreva para [preencher e-mail] com a data e a cidade, e mandamos o preço.' },
  { titulo: ['Quanta cafeína', 'tem em cada lata?'], adesivo: 'cafeina', resposta: '80 mg na lata de 250 ml, nos três sabores. Um café coado tem por volta de 90 mg.' },
  { titulo: ['Afinal, Red Bull', 'te dá asas?'], adesivo: 'asas', resposta: 'É modo de dizer. Asas de verdade, não. Mas a reunião das quatro passa mais depressa.' },
];

// [texto, destino]: o id de uma seção da página, ou um endereço (https://…, mailto:…), que abre como link; as redes
// ainda não têm endereço
export const RODAPE = [
  { titulo: 'Loja', itens: [['Latas', 'sabores'], ['Pack sortido', 'produtos'], ['Assinatura', 'perguntas']] },
  { titulo: 'Empresa', itens: [['Quem bebe', 'relatos'], ['O que vai dentro', 'ingredientes'], ['Perguntas', 'perguntas']] },
  { titulo: 'Por onde anda', itens: [['Instagram', 'topo'], ['TikTok', 'topo'], ['YouTube', 'topo'], ['LinkedIn', 'topo']], fora: true },
];
