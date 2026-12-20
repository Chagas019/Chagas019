// Tudo o que é da marca e se troca sem mexer no código: nomes, preços, textos, cores e listas.

export const MARCA = {
  nome: 'Rajada',
  descricao: 'Energético',
  frase: 'Toma e vai.',
  email: 'oi@rajada.exemplo',
  ano: '2026',
};

// cores da cena de cada sabor: pintura da lata (o metal que aparece onde o rótulo é transparente), degradê do painel
// (alto → baixo) e miniatura. Os ids (tradicional, cafe, guarana) ligam o 3D, os adesivos e as fotos: não mude.
export const SABORES = [
  {
    id: 'tradicional', nome: 'Original', preco: 'R$ 89,90', titulo: ['Original', 'sem freio'],
    base: ['Energético', 'cítrico'],
    coluna1: ['Cafeína e taurina', 'Com vitaminas do complexo B e um fundo de laranja-baía'],
    coluna2: ['Com pressa', 'Para quem já devia ter saído'],
    pintura: '#ff4a1c', fundo: ['#ff6a2a', '#c32d08', '#3a0a00'], brilho: '#ffe0c8', mini: ['#ff4a1c', '#ffb48f'],
  },
  {
    id: 'cafe', nome: 'Zero', preco: 'R$ 89,90', titulo: ['Zero', 'sem açúcar'],
    base: ['Energético', 'zero açúcar'],
    coluna1: ['Zero açúcar', 'A mesma cafeína do Original, adoçado com sucralose'],
    coluna2: ['Sem desculpa', 'Para a terceira reunião do dia'],
    pintura: '#d9dbe0', fundo: ['#9aa0ad', '#3b3f4a', '#0f1014'], brilho: '#f1f2f6', mini: ['#a7abb5', '#e3e5ea'],
  },
  {
    id: 'guarana', nome: 'Tropical', preco: 'R$ 92,90', titulo: ['Tropical', 'sem férias'],
    base: ['Energético', 'manga e maracujá'],
    coluna1: ['Manga e maracujá', 'O Original com fruta, para o calor de fevereiro'],
    coluna2: ['Com sol', 'A praia fica para depois'],
    pintura: '#ff2e88', fundo: ['#ff4b9a', '#b0105a', '#2e0016'], brilho: '#ffd6ea', mini: ['#ff2e88', '#ff9cc6'],
  },
];

export const PRODUTOS = [
  { id: 'tradicional', nome: 'Original', medida: '12 × 355 ml', preco: 'R$ 89,90', alt: 'Lata laranja de Rajada Original em fundo claro' },
  { id: 'cafe', nome: 'Zero', medida: '12 × 355 ml', preco: 'R$ 89,90', alt: 'Lata prateada de Rajada Zero em fundo claro' },
  { id: 'guarana', nome: 'Tropical', medida: '12 × 355 ml', preco: 'R$ 92,90', alt: 'Lata rosa de Rajada Tropical em fundo claro' },
  { id: 'sortida', nome: 'Pack Sortido', medida: '12 × 355 ml', preco: 'R$ 94,90', alt: 'Latas laranja, prateada e rosa de Rajada juntas', selo: 'Mais pedido' },
];

export const INGREDIENTES = [
  { nome: 'Cafeína', texto: '32 mg a cada 100 ml: cerca de 114 mg na lata, pouco mais que um café coado.' },
  { nome: 'Taurina', texto: 'Um aminoácido. O nome é complicado, o efeito não.' },
  { nome: 'Vitaminas B', texto: 'B3, B5, B6 e B12, as que entram em todo energético.' },
  { nome: 'Mais nada', texto: 'Açúcar de cana na laranja e na rosa. Sucralose na prateada. Sem corante artificial.' },
];

// depoimentos de exemplo da marca fictícia
export const RELATOS = [
  { id: 'dora', nome: 'Dora M.', papel: 'Arquiteta, Belo Horizonte', produto: 'tradicional', texto: 'Abri a lata às três da tarde. Às três e cinco eu já tinha respondido o e-mail de março.', alt: 'Lata laranja de Rajada numa cena escura, com luz quente' },
  { id: 'caio', nome: 'Caio T.', papel: 'Ciclista, Goiânia', produto: 'guarana', texto: 'Fui buscar pão e voltei de Pirenópolis. A culpa é da rosa.', alt: 'Lata rosa de Rajada Tropical numa cena escura' },
  { id: 'lia', nome: 'Lia N.', papel: 'Professora, Florianópolis', produto: 'cafe', texto: 'A prateada me fez corrigir quarenta provas. Os alunos não agradecem.', alt: 'Lata prateada de Rajada Zero numa cena escura' },
];

// quatro perguntas, para a seção caber numa tela; cada uma tem um adesivo do Raio reagindo a ela
// (public/img/adesivos/perguntas/<adesivo>.webp, feitos pelo gerador/)
export const PERGUNTAS = [
  { titulo: ['Como funciona', 'a assinatura?'], adesivo: 'assinatura', resposta: 'Você escolhe os sabores e o dia. O pack chega todo mês com 10% de desconto, e dá para pausar sem falar com ninguém.' },
  { titulo: ['Dá para abastecer', 'a empresa inteira?'], adesivo: 'firma', resposta: 'Dá. Acima de dez packs, conte a data e a cidade em <a href="mailto:oi@rajada.exemplo">oi@rajada.exemplo</a> e mandamos o preço de evento.' },
  { titulo: ['Quanta cafeína', 'tem em cada lata?'], adesivo: 'cafeina', resposta: 'Cerca de 114 mg nas três, 32 mg a cada 100 ml. Um café coado tem por volta de 90 mg.' },
  { titulo: ['Afinal, por que', 'Rajada?'], adesivo: 'asas', resposta: 'Porque ninguém toma uma lata destas para ficar parado. Abriu, já foi.' },
];

// [texto, destino]: o id de uma seção da página, ou um endereço (https://…, mailto:…), que abre como link; as redes
// ainda não têm endereço
export const RODAPE = [
  { titulo: 'Loja', itens: [['Latas', 'sabores'], ['Pack sortido', 'produtos'], ['Assinatura', 'perguntas']] },
  { titulo: 'Empresa', itens: [['Quem bebe', 'relatos'], ['O que vai dentro', 'ingredientes'], ['Perguntas', 'perguntas']] },
  { titulo: 'Por onde anda', itens: [['Instagram', 'topo'], ['TikTok', 'topo'], ['YouTube', 'topo'], ['LinkedIn', 'topo']], fora: true },
];
