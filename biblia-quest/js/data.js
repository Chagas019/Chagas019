/* BÍBLIA QUEST — banco de conteúdo
 * Bíblia Católica (73 livros, incluindo os deuterocanônicos).
 * Abreviações e numeração seguem o padrão das edições católicas em português.
 * Em perguntas de múltipla escolha, a PRIMEIRA alternativa de "a" é a correta
 * (o jogo embaralha antes de mostrar).
 */
window.BQ = window.BQ || {};

BQ.DATA = {};

/* ---------- JOGO 1 — QUEM SOU EU? ---------- */
BQ.DATA.personagens = [
  { id: 'jesus', nome: 'Jesus', pistas: [
    'Jejuei quarenta dias e quarenta noites no deserto.',
    'Cresci em Nazaré, na Galileia, e era conhecido como o carpinteiro.',
    'Transformei água em vinho nas bodas de Caná.'],
    ref: 'Mt 4,2 · Mc 6,3 · Jo 2,1-11',
    exp: 'Em Caná, a pedido de Maria, Jesus realizou o primeiro dos seus sinais, e os discípulos creram nele (Jo 2,11).' },
  { id: 'maria', nome: 'Maria', pistas: [
    'Morava em Nazaré, uma cidade da Galileia.',
    'Fui às pressas às montanhas de Judá para visitar minha parenta Isabel.',
    'Respondi ao anjo Gabriel: “Eis aqui a serva do Senhor”.'],
    ref: 'Lc 1,26-38 · Lc 1,39-56',
    exp: 'Na Anunciação, Maria acolheu o plano de Deus com seu “sim”: “Faça-se em mim segundo a tua palavra” (Lc 1,38).' },
  { id: 'pedro', nome: 'São Pedro', pistas: [
    'Eu era pescador no mar da Galileia, junto com meu irmão André.',
    'Andei sobre as águas, mas tive medo e comecei a afundar.',
    'Neguei conhecer Jesus três vezes antes de o galo cantar.'],
    ref: 'Mt 4,18 · Mt 14,28-31 · Lc 22,54-62',
    exp: 'Depois da Ressurreição, Jesus perguntou três vezes a Pedro “Tu me amas?” e lhe confiou: “Apascenta as minhas ovelhas” (Jo 21,15-17).' },
  { id: 'paulo', nome: 'São Paulo', pistas: [
    'Fabricava tendas para me sustentar.',
    'Escrevi cartas aos Romanos, aos Coríntios e aos Gálatas.',
    'Fiquei cego no caminho de Damasco depois de ver uma luz do céu.'],
    ref: 'At 18,3 · At 9,1-9',
    exp: 'Saulo perseguia os cristãos até encontrar Jesus ressuscitado no caminho de Damasco. Tornou-se o grande Apóstolo dos gentios.' },
  { id: 'moises', nome: 'Moisés', pistas: [
    'Fui criado no palácio do faraó, como filho da filha dele.',
    'Vi uma sarça que ardia no fogo e não se consumia.',
    'Recebi as tábuas da Lei no monte Sinai.'],
    ref: 'Ex 2,10 · Ex 3,2 · Ex 31,18',
    exp: 'Deus chamou Moisés na sarça ardente para libertar Israel do Egito e, no Sinai, deu ao povo os Dez Mandamentos.' },
  { id: 'davi', nome: 'Davi', pistas: [
    'Era o filho mais novo de Jessé e cuidava das ovelhas.',
    'Tocava harpa para acalmar o rei Saul.',
    'Venci o gigante Golias com uma funda e uma pedra.'],
    ref: '1Sm 16,11 · 1Sm 16,23 · 1Sm 17,49-50',
    exp: 'Davi enfrentou Golias “em nome do Senhor dos exércitos” (1Sm 17,45). Mais tarde tornou-se rei de Israel.' },
  { id: 'noe', nome: 'Noé', pistas: [
    'Fui considerado justo e íntegro em minha geração.',
    'Meus filhos se chamavam Sem, Cam e Jafé.',
    'Construí uma arca por ordem de Deus.'],
    ref: 'Gn 6,9-14',
    exp: 'Depois do dilúvio, Deus fez aliança com Noé e pôs o arco nas nuvens como sinal (Gn 9,13).' },
  { id: 'daniel', nome: 'Daniel', pistas: [
    'Fui levado ainda jovem para a Babilônia, no tempo do exílio.',
    'Interpretei os sonhos do rei Nabucodonosor.',
    'Fui lançado na cova dos leões e saí sem nenhum ferimento.'],
    ref: 'Dn 1,1-6 · Dn 2 · Dn 6,17-24',
    exp: 'Daniel continuou rezando três vezes ao dia, mesmo proibido. Deus enviou seu anjo e fechou a boca dos leões (Dn 6,23).' },
  { id: 'ester', nome: 'Ester', pistas: [
    'Fui criada por meu primo Mardoqueu.',
    'Tornei-me rainha do rei Assuero, na Pérsia.',
    'Arrisquei a vida diante do rei para salvar meu povo do plano de Amã.'],
    ref: 'Est 2,7 · Est 2,17 · Est 4–7',
    exp: 'O texto católico de Ester inclui partes gregas, como a bela oração da rainha antes de se apresentar ao rei.' },
  { id: 'judite', nome: 'Judite', pistas: [
    'Eu era uma viúva piedosa da cidade de Betúlia.',
    'Repreendi os chefes da cidade por porem um prazo para Deus agir.',
    'Entrei no acampamento assírio e venci o general Holofernes.'],
    ref: 'Jdt 8 · Jdt 8,11-17 · Jdt 13',
    exp: 'O livro de Judite é deuterocanônico. Ela confiou em Deus e libertou seu povo; todos a bendisseram (Jdt 15,9).' },
  { id: 'abraao', nome: 'Abraão', pistas: [
    'Deus me mandou deixar minha terra e a casa de meu pai.',
    'Minha esposa Sara deu à luz um filho em sua velhice.',
    'Fui chamado pai de uma multidão de nações.'],
    ref: 'Gn 12,1 · Gn 21,2 · Gn 17,5',
    exp: 'Abraão é chamado “nosso pai na fé”: acreditou na promessa de Deus mesmo quando parecia impossível.' },
  { id: 'jose_egito', nome: 'José do Egito', pistas: [
    'Era o filho preferido de meu pai Jacó.',
    'Meus irmãos me venderam como escravo.',
    'Interpretei os sonhos do faraó sobre as vacas gordas e as magras.'],
    ref: 'Gn 37,3 · Gn 37,28 · Gn 41',
    exp: 'José perdoou os irmãos: “Vós planejastes o mal contra mim, mas Deus o transformou em bem” (Gn 50,20).' },
  { id: 'sao_jose', nome: 'São José', pistas: [
    'Sou descendente da casa de Davi.',
    'Jesus era chamado “o filho do carpinteiro”.',
    'Um anjo me avisou em sonho para fugir para o Egito com o Menino e sua mãe.'],
    ref: 'Mt 1,20 · Mt 13,55 · Mt 2,13-14',
    exp: 'José, homem justo, obedeceu a Deus em silêncio e protegeu a Sagrada Família.' },
  { id: 'joao_batista', nome: 'João Batista', pistas: [
    'Meus pais foram Zacarias e Isabel.',
    'Vivia no deserto, vestia pelos de camelo e comia gafanhotos e mel silvestre.',
    'Batizei Jesus no rio Jordão.'],
    ref: 'Lc 1,57-63 · Mt 3,4 · Mt 3,13-17',
    exp: 'João preparou o caminho do Senhor e apontou Jesus: “Eis o Cordeiro de Deus” (Jo 1,29).' },
  { id: 'elias', nome: 'Elias', pistas: [
    'Fui alimentado por corvos junto à torrente de Carit.',
    'Desafiei os profetas de Baal no monte Carmelo.',
    'Fui levado ao céu num carro de fogo.'],
    ref: '1Rs 17,2-6 · 1Rs 18 · 2Rs 2,11',
    exp: 'Elias aparece ao lado de Moisés na Transfiguração de Jesus (Mt 17,3).' },
  { id: 'jonas', nome: 'Jonas', pistas: [
    'Deus me enviou para pregar em Nínive.',
    'Tentei fugir num navio que ia para Társis.',
    'Passei três dias e três noites no ventre de um grande peixe.'],
    ref: 'Jn 1,1-3 · Jn 2,1',
    exp: 'Nínive se converteu com a pregação de Jonas, e Deus teve misericórdia da cidade (Jn 3,10).' },
  { id: 'sansao', nome: 'Sansão', pistas: [
    'Fui consagrado nazireu desde o ventre de minha mãe.',
    'Despedacei um leão com as próprias mãos.',
    'Dalila descobriu o segredo da minha força: meu cabelo.'],
    ref: 'Jz 13,5 · Jz 14,6 · Jz 16,17-19',
    exp: 'Sansão foi juiz de Israel. Sua força vinha de Deus e estava ligada ao voto de nazireu.' },
  { id: 'salomao', nome: 'Salomão', pistas: [
    'Fui filho do rei Davi e de Betsabeia.',
    'Pedi a Deus sabedoria em vez de riquezas.',
    'Construí o Templo de Jerusalém.'],
    ref: '2Sm 12,24 · 1Rs 3,9-12 · 1Rs 6',
    exp: 'Deus agradou-se do pedido de Salomão e lhe deu um coração sábio e inteligente (1Rs 3,12).' },
  { id: 'tobias', nome: 'Tobias', pistas: [
    'Meu pai, Tobit, ficou cego.',
    'Viajei acompanhado do anjo Rafael sem saber quem ele era.',
    'Curei os olhos de meu pai com o fel de um peixe.'],
    ref: 'Tb 2,10 · Tb 5,4 · Tb 11,11-13',
    exp: 'O livro de Tobias é deuterocanônico. Rafael revela: “Eu sou Rafael, um dos sete anjos que estão diante do Senhor” (Tb 12,15).' },
  { id: 'rute', nome: 'Rute', pistas: [
    'Eu era uma moabita, estrangeira em Israel.',
    'Disse à minha sogra: “Teu povo será o meu povo, e teu Deus será o meu Deus”.',
    'Casei-me com Booz e fui bisavó do rei Davi.'],
    ref: 'Rt 1,4 · Rt 1,16 · Rt 4,13-17',
    exp: 'A fidelidade de Rute a Noemi a colocou na genealogia de Jesus (Mt 1,5).' },
  { id: 'zaqueu', nome: 'Zaqueu', pistas: [
    'Eu era chefe dos cobradores de impostos em Jericó.',
    'Era rico e de baixa estatura.',
    'Subi num sicômoro para ver Jesus passar.'],
    ref: 'Lc 19,1-10',
    exp: 'Jesus se hospedou na casa de Zaqueu, que se converteu: “Hoje a salvação entrou nesta casa” (Lc 19,9).' },
  { id: 'madalena', nome: 'Maria Madalena', pistas: [
    'Jesus expulsou de mim sete demônios.',
    'Estive junto à cruz de Jesus.',
    'Fui a primeira a ver Jesus ressuscitado, perto do sepulcro.'],
    ref: 'Lc 8,2 · Jo 19,25 · Mc 16,9 · Jo 20,11-18',
    exp: 'Maria Madalena é chamada “apóstola dos apóstolos”: anunciou aos discípulos “Vi o Senhor!” (Jo 20,18).' },
  { id: 'macabeu', nome: 'Judas Macabeu', pistas: [
    'Meu pai foi o sacerdote Matatias.',
    'Liderei Israel na luta contra os exércitos do rei Antíoco.',
    'Purifiquei o Templo e o dediquei novamente ao Senhor.'],
    ref: '1Mc 2,1-4 · 1Mc 3 · 1Mc 4,36-59',
    exp: 'Os livros dos Macabeus são deuterocanônicos. A festa da Dedicação, citada em Jo 10,22, recorda essa purificação do Templo.' },
  { id: 'estevao', nome: 'Santo Estêvão', pistas: [
    'Fui escolhido como um dos sete para servir às mesas.',
    'Cheio de graça e poder, fazia prodígios e grandes sinais entre o povo.',
    'Fui apedrejado enquanto um jovem chamado Saulo guardava as vestes.'],
    ref: 'At 6,1-8 · At 7,58-60',
    exp: 'Estêvão é o primeiro mártir. Morreu perdoando: “Senhor, não lhes leves em conta este pecado” (At 7,60).' },
  { id: 'lazaro', nome: 'Lázaro', pistas: [
    'Morava em Betânia com minhas irmãs, Marta e Maria.',
    'Jesus chorou por mim.',
    'Fiquei quatro dias no túmulo até Jesus me chamar para fora.'],
    ref: 'Jo 11,1 · Jo 11,35 · Jo 11,39-44',
    exp: 'Antes do sinal, Jesus disse a Marta: “Eu sou a ressurreição e a vida” (Jo 11,25).' }
];

/* ---------- PERGUNTAS (Corrida, Sobrevivência e Duelos) ----------
 * d: 1 fácil · 2 médio · 3 difícil · deutero: envolve livro deuterocanônico */
BQ.DATA.perguntas = [
  // ---- Fáceis
  { id: 'q1', d: 1, q: 'Quantos dias e noites choveu sobre a terra no dilúvio?', a: ['40 dias e 40 noites', '7 dias e 7 noites', '12 dias e 12 noites', '100 dias e 100 noites'], ref: 'Gn 7,12', exp: 'A chuva caiu sobre a terra durante quarenta dias e quarenta noites.' },
  { id: 'q2', d: 1, q: 'Quem foi engolido por um grande peixe?', a: ['Jonas', 'Elias', 'Pedro', 'Tobias'], ref: 'Jn 2,1', exp: 'Jonas ficou três dias e três noites no ventre do peixe — sinal que Jesus aplica à sua Ressurreição (Mt 12,40).' },
  { id: 'q3', d: 1, q: 'Em que cidade Jesus nasceu?', a: ['Belém', 'Nazaré', 'Jerusalém', 'Cafarnaum'], ref: 'Lc 2,4-7 · Mt 2,1', exp: 'José subiu com Maria a Belém, a cidade de Davi, por causa do recenseamento.' },
  { id: 'q4', d: 1, q: 'Qual é o primeiro livro da Bíblia?', a: ['Gênesis', 'Êxodo', 'Salmos', 'Mateus'], ref: 'Gn 1,1', exp: 'Gênesis significa “origem”: começa com a criação do mundo.' },
  { id: 'q5', d: 1, q: 'Quantos apóstolos Jesus escolheu?', a: ['Doze', 'Sete', 'Setenta', 'Dez'], ref: 'Mc 3,14', exp: 'Jesus constituiu os Doze para ficarem com ele e para enviá-los a pregar.' },
  { id: 'q6', d: 1, q: 'Quem traiu Jesus por trinta moedas de prata?', a: ['Judas Iscariotes', 'Pedro', 'Tomé', 'Barrabás'], ref: 'Mt 26,14-16', exp: 'Judas combinou com os sumos sacerdotes entregar Jesus por trinta moedas de prata.' },
  { id: 'q7', d: 1, q: 'O que Deus criou no primeiro dia?', a: ['A luz', 'Os animais', 'O ser humano', 'O sol e a lua'], ref: 'Gn 1,3-5', exp: '“Deus disse: Faça-se a luz! E a luz foi feita.”' },
  { id: 'q8', d: 1, q: 'Qual anjo anunciou a Maria que ela seria a mãe do Salvador?', a: ['Gabriel', 'Miguel', 'Rafael', 'Uriel'], ref: 'Lc 1,26-31', exp: 'O anjo Gabriel foi enviado por Deus a Nazaré, a uma virgem chamada Maria.' },
  { id: 'q9', d: 1, q: 'Por qual mar Moisés conduziu o povo a pé enxuto?', a: ['Mar Vermelho', 'Mar Morto', 'Mar da Galileia', 'Mar Mediterrâneo'], ref: 'Ex 14,21-22', exp: 'O Senhor dividiu as águas, e os israelitas passaram pelo meio do mar em terra seca.' },
  { id: 'q10', d: 1, q: 'Quantos livros tem a Bíblia católica?', a: ['73', '66', '72', '80'], ref: 'Cânon católico', exp: 'São 46 livros do Antigo Testamento (incluindo os deuterocanônicos) e 27 do Novo.' },
  { id: 'q11', d: 1, q: 'Qual oração Jesus ensinou aos discípulos?', a: ['Pai-Nosso', 'Ave-Maria', 'Credo', 'Salve-Rainha'], ref: 'Mt 6,9-13 · Lc 11,2-4', exp: 'Quando os discípulos pediram “ensina-nos a rezar”, Jesus ensinou o Pai-Nosso.' },
  { id: 'q12', d: 1, q: 'Em qual rio Jesus foi batizado?', a: ['Jordão', 'Nilo', 'Eufrates', 'Tigre'], ref: 'Mc 1,9', exp: 'Jesus veio de Nazaré e foi batizado por João no Jordão.' },
  { id: 'q13', d: 1, q: 'Quantos são os mandamentos que Deus deu a Moisés?', a: ['Dez', 'Sete', 'Doze', 'Cinco'], ref: 'Ex 20,1-17 · Dt 5', exp: 'O Decálogo — as “dez palavras” — foi escrito em duas tábuas de pedra.' },
  { id: 'q14', d: 1, q: 'Quantos dias Jesus jejuou no deserto?', a: ['40', '7', '3', '12'], ref: 'Mt 4,1-2', exp: 'Depois de jejuar quarenta dias e quarenta noites, Jesus foi tentado e venceu o tentador com a Palavra.' },
  { id: 'q15', d: 1, q: 'Quem foi o primeiro homem criado por Deus, segundo o Gênesis?', a: ['Adão', 'Abel', 'Noé', 'Set'], ref: 'Gn 2,7 · Gn 2,20', exp: 'Deus formou o homem do pó da terra e soprou em suas narinas o sopro da vida.' },
  { id: 'q16', d: 1, q: 'Qual é o último livro da Bíblia?', a: ['Apocalipse', 'Atos dos Apóstolos', 'Malaquias', 'Judas'], ref: 'Ap 22,20-21', exp: 'O Apocalipse termina com a súplica: “Vem, Senhor Jesus!”' },
  { id: 'q17', d: 1, q: 'Quem construiu a arca para escapar do dilúvio?', a: ['Noé', 'Abraão', 'Moisés', 'Jacó'], ref: 'Gn 6,13-14', exp: 'Deus mandou Noé construir uma arca e entrar nela com a família e os animais.' },
  { id: 'q18', d: 1, q: 'Quem venceu o gigante Golias?', a: ['Davi', 'Saul', 'Sansão', 'Josué'], ref: '1Sm 17,50', exp: 'Davi venceu o filisteu com uma funda e uma pedra.' },

  // ---- Médias
  { id: 'q19', d: 2, deutero: true, q: 'Quantos livros deuterocanônicos completos há no Antigo Testamento católico?', a: ['7', '5', '10', '3'], ref: 'Cânon católico', exp: 'Tobias, Judite, 1 e 2 Macabeus, Sabedoria, Eclesiástico e Baruc — além de partes de Ester e Daniel.' },
  { id: 'q20', d: 2, q: 'Qual era a profissão de Mateus quando Jesus o chamou?', a: ['Cobrador de impostos', 'Pescador', 'Carpinteiro', 'Pastor'], ref: 'Mt 9,9', exp: 'Jesus viu Mateus sentado na coletoria de impostos e disse: “Segue-me!”' },
  { id: 'q21', d: 2, q: 'Quem foi o pai de João Batista?', a: ['Zacarias', 'José', 'Simeão', 'Joaquim'], ref: 'Lc 1,13', exp: 'O anjo anunciou ao sacerdote Zacarias que Isabel lhe daria um filho chamado João.' },
  { id: 'q22', d: 2, q: 'Em que cidade nasceu São Paulo?', a: ['Tarso', 'Damasco', 'Antioquia', 'Roma'], ref: 'At 22,3', exp: '“Eu sou judeu, nascido em Tarso da Cilícia”, disse Paulo.' },
  { id: 'q23', d: 2, deutero: true, q: 'Qual anjo acompanhou Tobias em sua viagem?', a: ['Rafael', 'Gabriel', 'Miguel', 'Querubim'], ref: 'Tb 5,4 · Tb 12,15', exp: 'Rafael significa “Deus cura”. Ele guiou Tobias e trouxe a cura para Tobit.' },
  { id: 'q24', d: 2, deutero: true, q: 'Qual general assírio Judite venceu?', a: ['Holofernes', 'Golias', 'Senaqueribe', 'Nabucodonosor'], ref: 'Jdt 13,6-8', exp: 'Holofernes, general de Nabucodonosor, cercava Betúlia. Judite o venceu e salvou o povo.' },
  { id: 'q25', d: 2, q: 'Quem substituiu Judas Iscariotes no grupo dos Doze?', a: ['Matias', 'Barnabé', 'Paulo', 'Estêvão'], ref: 'At 1,26', exp: 'Os apóstolos rezaram, tiraram a sorte e ela caiu sobre Matias.' },
  { id: 'q26', d: 2, q: 'Com qual rei persa Ester se casou?', a: ['Assuero', 'Ciro', 'Dario', 'Nabucodonosor'], ref: 'Est 2,16-17', exp: 'O rei amou Ester mais que todas as mulheres e a fez rainha.' },
  { id: 'q27', d: 2, q: 'Quantos pães e peixes o menino tinha na multiplicação narrada por João?', a: ['5 pães e 2 peixes', '7 pães e 3 peixes', '2 pães e 5 peixes', '12 pães e 1 peixe'], ref: 'Jo 6,9', exp: '“Há aqui um menino que tem cinco pães de cevada e dois peixes.” Sobraram doze cestos.' },
  { id: 'q28', d: 2, q: 'Qual apóstolo só acreditou na Ressurreição depois de ver Jesus?', a: ['Tomé', 'Pedro', 'André', 'Filipe'], ref: 'Jo 20,24-29', exp: 'Tomé confessou: “Meu Senhor e meu Deus!”' },
  { id: 'q29', d: 2, q: 'Onde Maria e José encontraram Jesus aos doze anos?', a: ['No Templo de Jerusalém', 'Na sinagoga de Nazaré', 'Na casa de Isabel', 'No rio Jordão'], ref: 'Lc 2,41-50', exp: 'Jesus estava no Templo, sentado entre os doutores, ouvindo-os e fazendo perguntas.' },
  { id: 'q30', d: 2, q: 'Em que monte Moisés recebeu os Dez Mandamentos?', a: ['Sinai', 'Carmelo', 'Tabor', 'Sião'], ref: 'Ex 19,20 · Ex 20', exp: 'O Senhor desceu sobre o monte Sinai e chamou Moisés ao cume.' },
  { id: 'q31', d: 2, q: 'Por quantas moedas de prata José foi vendido pelos irmãos?', a: ['20', '30', '10', '50'], ref: 'Gn 37,28', exp: 'Venderam José aos ismaelitas por vinte moedas de prata.' },
  { id: 'q32', d: 2, q: 'Qual profeta foi levado ao céu num carro de fogo?', a: ['Elias', 'Eliseu', 'Isaías', 'Jeremias'], ref: '2Rs 2,11', exp: 'Um carro de fogo separou Elias e Eliseu, e Elias subiu ao céu num redemoinho.' },
  { id: 'q33', d: 2, q: 'Quem lavou as mãos diante da multidão no julgamento de Jesus?', a: ['Pôncio Pilatos', 'Herodes', 'Caifás', 'Barrabás'], ref: 'Mt 27,24', exp: 'Pilatos lavou as mãos dizendo: “Sou inocente do sangue deste homem”.' },
  { id: 'q34', d: 2, q: 'Em que festa o Espírito Santo desceu sobre os apóstolos?', a: ['Pentecostes', 'Páscoa', 'Tabernáculos', 'Dedicação'], ref: 'At 2,1-4', exp: 'Apareceram línguas como de fogo, e todos ficaram cheios do Espírito Santo.' },
  { id: 'q35', d: 2, q: 'Em que povoado moravam Marta, Maria e Lázaro?', a: ['Betânia', 'Betsaida', 'Belém', 'Emaús'], ref: 'Jo 11,1', exp: 'Betânia ficava perto de Jerusalém. Jesus era amigo dessa família.' },
  { id: 'q36', d: 2, q: 'Qual rei sonhou com uma estátua de ouro, prata, bronze, ferro e barro?', a: ['Nabucodonosor', 'Dario', 'Salomão', 'Herodes'], ref: 'Dn 2,31-35', exp: 'Daniel interpretou o sonho: uma pedra destruía a estátua e se tornava uma grande montanha.' },
  { id: 'q37', d: 2, q: 'Quem sucedeu Moisés na liderança do povo de Israel?', a: ['Josué', 'Arão', 'Calebe', 'Gedeão'], ref: 'Dt 34,9 · Js 1,1-2', exp: 'Josué, filho de Num, conduziu o povo à Terra Prometida.' },
  { id: 'q38', d: 2, q: 'Como se chamava o alimento que caía do céu no deserto?', a: ['Maná', 'Codorniz', 'Pão ázimo', 'Mel'], ref: 'Ex 16,15.31', exp: 'Os israelitas o chamaram maná; tinha gosto de bolo de mel.' },
  { id: 'q39', d: 2, q: 'Em que cidade as muralhas caíram ao som das trombetas?', a: ['Jericó', 'Jerusalém', 'Hai', 'Nínive'], ref: 'Js 6,20', exp: 'O povo gritou ao som das trombetas, e a muralha desabou.' },
  { id: 'q40', d: 2, q: 'Quem subiu num sicômoro para ver Jesus?', a: ['Zaqueu', 'Natanael', 'Nicodemos', 'Bartimeu'], ref: 'Lc 19,4', exp: 'Zaqueu era baixo e subiu na árvore. Jesus o chamou pelo nome.' },
  { id: 'q41', d: 2, q: 'Quem era a sogra de Rute?', a: ['Noemi', 'Sara', 'Raquel', 'Ana'], ref: 'Rt 1,3-4', exp: 'Rute permaneceu fiel a Noemi depois da morte do marido.' },
  { id: 'q42', d: 2, q: 'Quantos salmos tem o livro dos Salmos?', a: ['150', '100', '120', '73'], ref: 'Livro dos Salmos', exp: 'São 150 salmos. As edições católicas costumam indicar duas numerações, como Sl 23(22).' },
  { id: 'q43', d: 2, q: 'Quem disse ao anjo: “Faça-se em mim segundo a tua palavra”?', a: ['Maria', 'Isabel', 'Ana', 'Sara'], ref: 'Lc 1,38', exp: 'O “sim” de Maria abriu caminho para a Encarnação do Filho de Deus.' },
  { id: 'q44', d: 2, q: 'Quem era o pai do rei Davi?', a: ['Jessé', 'Booz', 'Saul', 'Obed'], ref: '1Sm 16,1.11-13', exp: 'Samuel foi à casa de Jessé, em Belém, e ungiu o mais novo dos filhos: Davi.' },
  { id: 'q45', d: 2, q: 'Quem foi o primeiro rei de Israel?', a: ['Saul', 'Davi', 'Salomão', 'Samuel'], ref: '1Sm 10,1', exp: 'Samuel ungiu Saul como chefe do povo do Senhor.' },
  { id: 'q46', d: 2, q: 'Quem ajudou Jesus a carregar a cruz?', a: ['Simão de Cirene', 'Simão Pedro', 'José de Arimateia', 'João'], ref: 'Mc 15,21', exp: 'Os soldados obrigaram Simão de Cirene, que voltava do campo, a carregar a cruz.' },

  // ---- Difíceis
  { id: 'q47', d: 3, q: 'Segundo a tradição, quem escreveu os Atos dos Apóstolos?', a: ['São Lucas', 'São Pedro', 'São João', 'São Marcos'], ref: 'Lc 1,1-4 · At 1,1', exp: 'Atos é a continuação do Evangelho de Lucas: os dois livros são dedicados a Teófilo.' },
  { id: 'q48', d: 3, q: 'Qual sumo sacerdote disse que convinha “um só homem morrer pelo povo”?', a: ['Caifás', 'Eli', 'Arão', 'Melquisedec'], ref: 'Jo 11,49-50 · Jo 18,14', exp: 'Caifás era sumo sacerdote naquele ano; sem saber, profetizou a morte salvadora de Jesus.' },
  { id: 'q49', d: 3, deutero: true, q: 'Como Daniel provou a inocência de Susana?', a: ['Interrogando os dois anciãos separadamente', 'Pedindo um sinal do céu', 'Lançando a sorte', 'Chamando testemunhas do jardim'], ref: 'Dn 13,51-59', exp: 'Separados, os anciãos deram respostas contraditórias sobre a árvore do jardim, e a mentira foi descoberta.' },
  { id: 'q50', d: 3, deutero: true, q: 'Que animal acompanhou Tobias e o anjo na viagem?', a: ['Um cão', 'Um jumento', 'Um camelo', 'Uma ovelha'], ref: 'Tb 6,1 · Tb 11,4', exp: 'O cão de Tobias saiu com ele e o anjo, e voltou com eles no fim da viagem.' },
  { id: 'q51', d: 3, deutero: true, q: 'Quem era o pai de Judas Macabeu?', a: ['Matatias', 'Eleazar', 'Simão', 'Jônatas'], ref: '1Mc 2,1-4', exp: 'O sacerdote Matatias recusou-se a sacrificar aos ídolos e iniciou a resistência; seus filhos continuaram a luta.' },
  { id: 'q52', d: 3, deutero: true, q: 'Que festa recorda a nova consagração do Templo feita por Judas Macabeu?', a: ['Dedicação', 'Pentecostes', 'Purim', 'Tabernáculos'], ref: '1Mc 4,56-59 · Jo 10,22', exp: 'A Dedicação (Hanucá) durava oito dias. Jesus estava no Templo durante essa festa (Jo 10,22).' },
  { id: 'q53', d: 3, deutero: true, q: 'Qual livro diz: “As almas dos justos estão nas mãos de Deus”?', a: ['Sabedoria', 'Provérbios', 'Eclesiastes', 'Jó'], ref: 'Sb 3,1', exp: 'O livro da Sabedoria, deuterocanônico, fala da esperança na imortalidade junto de Deus.' },
  { id: 'q54', d: 3, deutero: true, q: 'Qual livro também é chamado de Sirácida?', a: ['Eclesiástico', 'Eclesiastes', 'Sabedoria', 'Cântico dos Cânticos'], ref: 'Eclo, prólogo', exp: 'Eclesiástico foi escrito por Jesus, filho de Sirac — daí o nome Sirácida. Não confunda com Eclesiastes.' },
  { id: 'q55', d: 3, deutero: true, q: 'Quem era o secretário de Jeremias que dá nome a um livro deuterocanônico?', a: ['Baruc', 'Esdras', 'Neemias', 'Abdias'], ref: 'Jr 36,4 · Br 1,1', exp: 'Baruc escrevia o que Jeremias ditava. O livro de Baruc faz parte do cânon católico.' },
  { id: 'q56', d: 3, deutero: true, q: 'Em 2 Macabeus 7, quantos irmãos foram martirizados junto com a mãe?', a: ['Sete', 'Três', 'Doze', 'Cinco'], ref: '2Mc 7', exp: 'Os sete irmãos e a mãe preferiram morrer a desobedecer à Lei de Deus, professando fé na ressurreição.' },
  { id: 'q57', d: 3, q: 'Quem batizou o eunuco etíope no caminho de Gaza?', a: ['Filipe', 'Pedro', 'Paulo', 'Barnabé'], ref: 'At 8,26-38', exp: 'Filipe explicou Isaías ao eunuco e o batizou na água que encontraram no caminho.' },
  { id: 'q58', d: 3, q: 'Qual centurião romano foi batizado com sua casa após a visita de Pedro?', a: ['Cornélio', 'Júlio', 'Longino', 'Cláudio Lísias'], ref: 'At 10', exp: 'O Espírito Santo desceu sobre os pagãos na casa de Cornélio, e Pedro mandou batizá-los.' },
  { id: 'q59', d: 3, q: 'Em que ilha Paulo chegou depois de um naufrágio?', a: ['Malta', 'Chipre', 'Creta', 'Patmos'], ref: 'At 28,1', exp: 'Em Malta, Paulo foi picado por uma víbora e nada sofreu (At 28,3-6).' },
  { id: 'q60', d: 3, q: 'Qual rei de Salém ofereceu pão e vinho a Abraão?', a: ['Melquisedec', 'Abimelec', 'Ciro', 'Jetro'], ref: 'Gn 14,18', exp: 'Melquisedec, sacerdote do Deus Altíssimo, é figura de Cristo sacerdote (Hb 7).' },
  { id: 'q61', d: 3, q: 'Segundo a carta aos Colossenses, qual era a profissão de Lucas?', a: ['Médico', 'Escriba', 'Pescador', 'Soldado'], ref: 'Cl 4,14', exp: '“Saúda-vos Lucas, o médico amado.”' },
  { id: 'q62', d: 3, q: 'Quantos anos viveu Matusalém?', a: ['969', '930', '777', '1000'], ref: 'Gn 5,27', exp: 'Matusalém é o personagem de vida mais longa citado na Bíblia.' },
  { id: 'q63', d: 3, q: 'Qual menino ouviu Deus chamá-lo à noite no santuário?', a: ['Samuel', 'Davi', 'Isaac', 'José'], ref: '1Sm 3,1-10', exp: 'Eli ensinou-o a responder: “Fala, Senhor, que teu servo escuta”.' },
  { id: 'q64', d: 3, q: 'Como se chamava o servo do sumo sacerdote que teve a orelha cortada?', a: ['Malco', 'Barrabás', 'Onésimo', 'Ananias'], ref: 'Jo 18,10', exp: 'Simão Pedro cortou a orelha direita de Malco; Jesus mandou guardar a espada.' },
  { id: 'q65', d: 3, q: 'Qual rainha visitou Salomão para pô-lo à prova com enigmas?', a: ['Rainha de Sabá', 'Rainha Ester', 'Rainha Jezabel', 'Rainha Vasti'], ref: '1Rs 10,1', exp: 'A rainha de Sabá ficou admirada com a sabedoria de Salomão.' },
  { id: 'q66', d: 3, deutero: true, q: 'Que ídolo Daniel desmascarou espalhando cinza no chão do templo?', a: ['Bel', 'Baal', 'Dagon', 'Moloc'], ref: 'Dn 14,1-22', exp: 'As pegadas na cinza revelaram que os sacerdotes entravam por uma porta secreta para comer as oferendas.' },
  { id: 'q67', d: 3, q: 'Quem pediu a Pilatos o corpo de Jesus para sepultá-lo?', a: ['José de Arimateia', 'Nicodemos', 'Simão de Cirene', 'Lázaro'], ref: 'Mc 15,43', exp: 'José de Arimateia, membro ilustre do Conselho, teve a coragem de pedir o corpo.' },
  { id: 'q68', d: 3, deutero: true, q: 'O que o anjo mandou Tobias guardar do peixe para curar seu pai?', a: ['O fel', 'As escamas', 'O coração', 'As espinhas'], ref: 'Tb 6,9 · Tb 11,11-13', exp: 'O fel aplicado aos olhos de Tobit tirou as manchas brancas, e ele voltou a enxergar.' },
  { id: 'q69', d: 3, q: 'Em que monte Elias enfrentou os profetas de Baal?', a: ['Carmelo', 'Sinai', 'Horeb', 'Nebo'], ref: '1Rs 18,19-39', exp: 'O fogo do Senhor consumiu o holocausto, e o povo exclamou: “O Senhor é Deus!”' },
  { id: 'q70', d: 3, q: 'Em que monte Moisés morreu depois de avistar a Terra Prometida?', a: ['Nebo', 'Sinai', 'Carmelo', 'Tabor'], ref: 'Dt 34,1-5', exp: 'Do monte Nebo, o Senhor mostrou a Moisés toda a terra prometida aos patriarcas.' }
];

/* ---------- VERDADEIRO OU FALSO (Sobrevivência) ---------- */
BQ.DATA.vf = [
  { id: 'vf1', d: 1, s: 'Moisés entrou na Terra Prometida.', v: false, ref: 'Dt 34,4-5', exp: 'Moisés viu a terra do alto do monte Nebo, mas morreu antes de entrar nela.' },
  { id: 'vf2', d: 1, deutero: true, s: 'O livro de Judite faz parte da Bíblia católica.', v: true, ref: 'Cânon católico', exp: 'Judite é um dos sete livros deuterocanônicos do Antigo Testamento.' },
  { id: 'vf3', d: 1, s: 'Jesus ressuscitou Lázaro em Betânia.', v: true, ref: 'Jo 11,1.43-44', exp: 'Jesus gritou: “Lázaro, vem para fora!”, e o morto saiu.' },
  { id: 'vf4', d: 1, s: 'Davi foi o primeiro rei de Israel.', v: false, ref: '1Sm 10,1', exp: 'O primeiro rei foi Saul. Davi foi o segundo.' },
  { id: 'vf5', d: 2, s: 'Paulo foi um dos Doze escolhidos por Jesus durante a vida pública.', v: false, ref: 'Mc 3,13-19 · At 9', exp: 'Paulo foi chamado depois da Ressurreição, no caminho de Damasco. É apóstolo, mas não um dos Doze.' },
  { id: 'vf6', d: 2, deutero: true, s: 'O anjo Rafael aparece no livro de Tobias.', v: true, ref: 'Tb 12,15', exp: 'Rafael se revela como um dos sete anjos que estão diante do Senhor.' },
  { id: 'vf7', d: 2, s: 'A arca de Noé pousou sobre os montes de Ararat.', v: true, ref: 'Gn 8,4', exp: 'No sétimo mês, a arca repousou sobre os montes de Ararat.' },
  { id: 'vf8', d: 1, s: 'Jonas foi enviado para pregar na Babilônia.', v: false, ref: 'Jn 1,2', exp: 'Jonas foi enviado a Nínive, a grande cidade.' },
  { id: 'vf9', d: 1, s: 'Maria visitou Isabel quando já esperava Jesus.', v: true, ref: 'Lc 1,39-45', exp: 'Ao ouvir a saudação de Maria, o menino pulou de alegria no ventre de Isabel.' },
  { id: 'vf10', d: 2, s: 'Pedro foi o primeiro mártir narrado nos Atos dos Apóstolos.', v: false, ref: 'At 7,58-60', exp: 'O primeiro mártir foi Estêvão.' },
  { id: 'vf11', d: 2, deutero: true, s: 'Eclesiástico e Sabedoria são livros deuterocanônicos.', v: true, ref: 'Cânon católico', exp: 'Ambos estão na Bíblia católica e na tradução grega dos Setenta.' },
  { id: 'vf12', d: 1, s: 'Ester foi rainha do Egito.', v: false, ref: 'Est 1,1 · Est 2,17', exp: 'Ester foi rainha da Pérsia, esposa do rei Assuero.' },
  { id: 'vf13', d: 1, s: 'Golias era filisteu.', v: true, ref: '1Sm 17,4', exp: 'Golias, de Gat, era o campeão do exército filisteu.' },
  { id: 'vf14', d: 1, s: 'Abel matou seu irmão Caim.', v: false, ref: 'Gn 4,8', exp: 'Foi Caim quem matou Abel.' },
  { id: 'vf15', d: 3, s: 'Na Bíblia, o livro de Daniel termina com as histórias de Susana e de Bel e o dragão.', v: true, ref: 'Dn 13–14', exp: 'Os capítulos 13 e 14 de Daniel são partes deuterocanônicas presentes na Bíblia católica.', deutero: true },
  { id: 'vf16', d: 3, s: 'Jesus estava no Templo durante a festa da Dedicação.', v: true, ref: 'Jo 10,22-23', exp: 'Jesus andava no pórtico de Salomão durante a Dedicação, festa ligada aos Macabeus.' },
  { id: 'vf17', d: 2, s: 'Os discípulos de Emaús reconheceram Jesus ao partir o pão.', v: true, ref: 'Lc 24,30-31.35', exp: 'Seus olhos se abriram quando Jesus tomou o pão, abençoou, partiu e lhes deu.' },
  { id: 'vf18', d: 3, s: 'Melquisedec era rei de Nínive.', v: false, ref: 'Gn 14,18', exp: 'Melquisedec era rei de Salém e sacerdote do Deus Altíssimo.' }
];

/* ---------- ORDENE OS ACONTECIMENTOS (Sobrevivência) ---------- */
BQ.DATA.ordem = [
  { id: 'o1', d: 1, t: 'Ordene a história da salvação', itens: ['Criação do mundo', 'Dilúvio', 'Chamado de Abraão', 'Êxodo do Egito'], ref: 'Gn 1 · Gn 7 · Gn 12 · Ex 12–14', exp: 'Da criação ao êxodo: Deus vai formando o seu povo.' },
  { id: 'o2', d: 2, t: 'Ordene os reis e acontecimentos', itens: ['Saul é ungido rei', 'Davi se torna rei', 'Salomão constrói o Templo', 'Exílio na Babilônia'], ref: '1Sm 10 · 2Sm 5 · 1Rs 6 · 2Rs 25', exp: 'O Templo construído por Salomão foi destruído quando o povo foi levado para a Babilônia.' },
  { id: 'o3', d: 1, t: 'Ordene a vida de Jesus', itens: ['Anunciação', 'Nascimento em Belém', 'Batismo no Jordão', 'Bodas de Caná'], ref: 'Lc 1–2 · Mc 1,9 · Jo 2,1-11', exp: 'Caná acontece depois do Batismo e marca o início dos sinais de Jesus.' },
  { id: 'o4', d: 2, t: 'Ordene a Páscoa de Jesus', itens: ['Última Ceia', 'Crucificação', 'Ressurreição', 'Ascensão', 'Pentecostes'], ref: 'Lc 22–24 · At 1–2', exp: 'Quarenta dias após a Páscoa, a Ascensão; cinquenta dias, Pentecostes.' },
  { id: 'o5', d: 2, t: 'Ordene a missão de Moisés', itens: ['Sarça ardente', 'Pragas do Egito', 'Travessia do mar', 'Dez Mandamentos no Sinai'], ref: 'Ex 3 · Ex 7–12 · Ex 14 · Ex 20', exp: 'Deus chama, liberta e faz aliança com o seu povo.' },
  { id: 'o6', d: 2, t: 'Ordene a vida de José do Egito', itens: ['Sonhos com os irmãos', 'Vendido como escravo', 'Interpreta os sonhos do faraó', 'Reencontra os irmãos'], ref: 'Gn 37 · Gn 41 · Gn 42–45', exp: 'Deus transformou em bem o mal que os irmãos planejaram.' },
  { id: 'o7', d: 3, t: 'Ordene a vida de São Paulo', itens: ['Assiste ao apedrejamento de Estêvão', 'Conversão a caminho de Damasco', 'Viagens missionárias', 'Naufrágio em Malta'], ref: 'At 7,58 · At 9 · At 13–20 · At 27–28', exp: 'De perseguidor a apóstolo que levou o Evangelho até Roma.' },
  { id: 'o8', d: 3, t: 'Ordene a história de Tobias', itens: ['Tobit fica cego', 'Tobias parte com Rafael', 'Casamento com Sara', 'Cura de Tobit'], ref: 'Tb 2 · Tb 5 · Tb 7 · Tb 11', exp: 'Livro deuterocanônico que mostra Deus cuidando da família que reza.', deutero: true }
];

/* ---------- JOGO 4 — COMPLETE O VERSÍCULO ----------
 * Texto segundo a tradição das traduções católicas em português.
 * As lacunas ficam em palavras que não variam entre as edições.
 * Use [palavra] para marcar lacunas; "extra" são palavras-armadilha. */
BQ.DATA.versiculos = [
  { id: 'v1', ref: 'Jo 3,16', t: 'Deus [amou] tanto o [mundo] que deu o seu [Filho] único, para que todo o que nele crer não pereça, mas tenha a vida eterna.', extra: ['povo', 'servo', 'temeu'], exp: 'Resumo do Evangelho: a salvação nasce do amor de Deus.' },
  { id: 'v2', ref: 'Sl 23(22),1', t: 'O Senhor é meu [pastor], nada me [faltará].', extra: ['rei', 'temerei', 'sobrará'], exp: 'A numeração entre parênteses é a da tradição grega e latina, usada na liturgia.' },
  { id: 'v3', ref: 'Lc 1,38', t: 'Eis aqui a [serva] do Senhor. Faça-se em mim segundo a tua [palavra].', extra: ['filha', 'vontade', 'graça'], exp: 'O “sim” de Maria na Anunciação.' },
  { id: 'v4', ref: 'Mt 16,18', t: 'Tu és [Pedro], e sobre esta [pedra] edificarei a minha [Igreja].', extra: ['rocha', 'casa', 'João'], exp: 'Jesus confia a Pedro uma missão única entre os apóstolos.' },
  { id: 'v5', ref: 'Jo 14,6', t: 'Eu sou o [caminho], a [verdade] e a [vida].', extra: ['luz', 'porta', 'pão'], exp: 'Ninguém vai ao Pai senão por Jesus.' },
  { id: 'v6', ref: 'Fl 4,13', t: 'Tudo [posso] naquele que me [fortalece].', extra: ['quero', 'salva', 'chama'], exp: 'Paulo escreve da prisão: a força vem de Cristo.' },
  { id: 'v7', ref: 'Gn 1,1', t: 'No [princípio], Deus criou o [céu] e a [terra].', extra: ['mar', 'fim', 'homem'], exp: 'As primeiras palavras da Bíblia.' },
  { id: 'v8', ref: 'Jo 1,14', t: 'E o [Verbo] se fez [carne] e habitou entre nós.', extra: ['Espírito', 'luz', 'homem'], exp: 'O mistério da Encarnação: Deus se fez um de nós.' },
  { id: 'v9', ref: 'Mt 5,9', t: 'Bem-aventurados os que promovem a [paz], porque serão chamados [filhos] de Deus.', extra: ['justiça', 'servos', 'amigos'], exp: 'Uma das bem-aventuranças do Sermão da Montanha.' },
  { id: 'v10', ref: 'Jo 2,5', t: 'Fazei [tudo] o que ele vos [disser].', extra: ['nada', 'pedir', 'mostrar'], exp: 'As últimas palavras de Maria registradas nos Evangelhos, nas bodas de Caná.' },
  { id: 'v11', ref: 'Mt 28,20', t: 'Eis que eu estou convosco [todos] os dias, até o [fim] do mundo.', extra: ['alguns', 'começo', 'meio'], exp: 'A promessa de Jesus ressuscitado aos discípulos.' },
  { id: 'v12', ref: '1Jo 4,8', t: 'Quem não ama não conhece a Deus, porque Deus é [amor].', extra: ['luz', 'justiça', 'fogo'], exp: 'A definição mais curta e profunda de Deus.' },
  { id: 'v13', ref: 'Sb 3,1', deutero: true, t: 'As [almas] dos justos estão nas [mãos] de Deus.', extra: ['casas', 'obras', 'portas'], exp: 'Do livro da Sabedoria, deuterocanônico; lido na liturgia dos fiéis defuntos.' },
  { id: 'v14', ref: 'Tb 4,15', deutero: true, t: 'O que não queres que te [façam], não o faças a [ninguém].', extra: ['digam', 'todos', 'teu irmão'], exp: 'Conselho de Tobit ao filho Tobias — livro deuterocanônico.' },
  { id: 'v15', ref: 'Rm 8,31', t: 'Se Deus é por [nós], quem será [contra] nós?', extra: ['eles', 'conosco', 'sobre'], exp: 'Nada pode nos separar do amor de Deus (Rm 8,39).' },
  { id: 'v16', ref: 'Mc 16,15', t: 'Ide por todo o [mundo] e pregai o [Evangelho] a toda criatura.', extra: ['templo', 'povo', 'perdão'], exp: 'O envio missionário dos discípulos.' },
  { id: 'v17', ref: 'Jo 11,25', t: 'Eu sou a [ressurreição] e a [vida].', extra: ['porta', 'cruz', 'paz'], exp: 'Jesus diz isso a Marta antes de ressuscitar Lázaro.' },
  { id: 'v18', ref: 'Jo 6,35', t: 'Eu sou o [pão] da vida; quem vem a mim não terá mais [fome].', extra: ['vinho', 'sede', 'medo'], exp: 'Discurso do Pão da Vida, ligado à Eucaristia.' },
  { id: 'v19', ref: 'Jo 8,32', t: 'Conhecereis a [verdade], e a verdade vos [libertará].', extra: ['luz', 'julgará', 'salvará'], exp: 'A verdade de Cristo liberta do pecado.' },
  { id: 'v20', ref: 'Lc 23,46', t: 'Pai, em tuas [mãos] entrego o meu [espírito].', extra: ['braços', 'corpo', 'coração'], exp: 'Últimas palavras de Jesus na cruz, segundo Lucas.' },
  { id: 'v21', ref: 'Is 7,14', t: 'Eis que a [virgem] conceberá e dará à luz um [filho], e o chamará Emanuel.', extra: ['rainha', 'rei', 'servo'], exp: 'Profecia citada por Mateus (Mt 1,23). Emanuel significa “Deus conosco”.' },
  { id: 'v22', ref: 'Mt 11,28', t: 'Vinde a mim, todos vós que estais [cansados] e fatigados, e eu vos darei [descanso].', extra: ['tristes', 'alegria', 'pão'], exp: 'Jesus acolhe quem está sobrecarregado.' },
  { id: 'v23', ref: 'Eclo 6,14', deutero: true, t: 'Um amigo [fiel] é uma proteção poderosa: quem o encontrou, encontrou um [tesouro].', extra: ['rico', 'reino', 'caminho'], exp: 'Do Eclesiástico (Sirácida), livro deuterocanônico.' },
  { id: 'v24', ref: 'Lc 1,28', t: 'Ave, cheia de [graça], o Senhor é [contigo].', extra: ['glória', 'conosco', 'luz'], exp: 'A saudação do anjo Gabriel, que rezamos na Ave-Maria.' }
];

/* ---------- JOGO 3 — ENCONTRE AS PISTAS ----------
 * alvo: objetos ligados à história. iscas: objetos que NÃO aparecem nela. */
BQ.DATA.cenas = [
  { id: 'noe', titulo: 'A Arca de Noé', ref: 'Gn 6–9', tema: 'chuva',
    intro: 'As águas baixaram. Encontre os elementos da história de Noé escondidos na paisagem.',
    alvos: [
      { e: '🕊️', n: 'Pomba', exp: 'Noé soltou uma pomba para ver se as águas tinham baixado (Gn 8,8).' },
      { e: '🌿', n: 'Ramo de oliveira', exp: 'A pomba voltou com um ramo novo de oliveira no bico (Gn 8,11).' },
      { e: '🌈', n: 'Arco-íris', exp: 'O arco nas nuvens é o sinal da aliança de Deus com a terra (Gn 9,13).' },
      { e: '🦒', n: 'Animais aos pares', exp: 'Entraram na arca, dois a dois, macho e fêmea (Gn 7,9).' },
      { e: '🪵', n: 'Madeira', exp: 'Deus mandou fazer a arca de madeira resinosa (Gn 6,14).' },
      { e: '🍇', n: 'Uvas', exp: 'Depois do dilúvio, Noé plantou uma vinha (Gn 9,20).' }],
    iscas: ['👑', '🗡️', '🎺', '🪙', '🔥', '🌵', '🏹', '📜', '🐪'] },
  { id: 'davi', titulo: 'Davi e Golias', ref: '1Sm 17', tema: 'vale',
    intro: 'O vale do Terebinto está cheio de objetos. Encontre só os que fazem parte do combate de Davi.',
    alvos: [
      { e: '🪨', n: 'Pedras lisas', exp: 'Davi escolheu cinco pedras lisas da torrente (1Sm 17,40).' },
      { e: '🐑', n: 'Ovelhas', exp: 'Davi era pastor e defendia o rebanho do leão e do urso (1Sm 17,34-35).' },
      { e: '🛡️', n: 'Escudo', exp: 'O escudeiro de Golias ia na frente dele (1Sm 17,7).' },
      { e: '⚔️', n: 'Espada', exp: 'Davi tomou a espada do próprio Golias (1Sm 17,51).' },
      { e: '🪖', n: 'Capacete de bronze', exp: 'Golias tinha um capacete de bronze na cabeça (1Sm 17,5).' },
      { e: '🧀', n: 'Queijos', exp: 'Jessé mandou Davi levar dez queijos ao comandante (1Sm 17,18).' }],
    iscas: ['🌈', '🐟', '🍷', '🔑', '⛵', '🌙', '🕯️', '🐪', '🍇'] },
  { id: 'daniel', titulo: 'Daniel na Cova dos Leões', ref: 'Dn 6', tema: 'noite',
    intro: 'A noite caiu sobre a Babilônia. Encontre as pistas da fidelidade de Daniel.',
    alvos: [
      { e: '🦁', n: 'Leões', exp: 'Daniel foi lançado na cova dos leões (Dn 6,17).' },
      { e: '👑', n: 'Rei Dario', exp: 'O rei não conseguiu dormir e correu à cova de madrugada (Dn 6,19-20).' },
      { e: '🪨', n: 'Pedra da entrada', exp: 'Trouxeram uma pedra e a puseram sobre a boca da cova (Dn 6,18).' },
      { e: '💍', n: 'Anel do rei', exp: 'O rei selou a pedra com o seu anel (Dn 6,18).' },
      { e: '📜', n: 'Decreto', exp: 'O rei assinou o decreto que proibia orar a qualquer deus (Dn 6,10).' },
      { e: '🪟', n: 'Janela aberta', exp: 'Daniel rezava com as janelas abertas na direção de Jerusalém (Dn 6,11).' }],
    iscas: ['🐟', '🍇', '🌈', '⛵', '🧺', '🐑', '🎺', '🌵', '🍞'] },
  { id: 'paes', titulo: 'A Multiplicação dos Pães', ref: 'Jo 6,1-15', tema: 'campo',
    intro: 'Uma grande multidão seguiu Jesus. Encontre o que aparece nesse sinal.',
    alvos: [
      { e: '🍞', n: 'Pães de cevada', exp: 'O menino tinha cinco pães de cevada (Jo 6,9).' },
      { e: '🐟', n: 'Peixes', exp: '…e dois peixes (Jo 6,9).' },
      { e: '🧺', n: 'Cestos', exp: 'Encheram doze cestos com os pedaços que sobraram (Jo 6,13).' },
      { e: '👦', n: 'Menino', exp: '“Há aqui um menino que tem cinco pães…” (Jo 6,9).' },
      { e: '🌾', n: 'Relva', exp: 'Havia muita relva naquele lugar, e o povo se sentou (Jo 6,10).' },
      { e: '⛰️', n: 'Monte', exp: 'Jesus subiu ao monte e sentou-se com os discípulos (Jo 6,3).' }],
    iscas: ['🦁', '👑', '🗡️', '🌈', '🔥', '🐍', '🏺', '🪙', '🛡️'] },
  { id: 'natal', titulo: 'O Nascimento de Jesus', ref: 'Lc 2,1-20 · Mt 2,1-11', tema: 'noite',
    intro: 'Uma noite santa em Belém. Encontre os elementos do Natal narrados nos Evangelhos.',
    alvos: [
      { e: '👶', n: 'Menino Jesus', exp: 'Maria deu à luz o seu filho primogênito (Lc 2,7).' },
      { e: '🌾', n: 'Manjedoura', exp: 'Ela o envolveu em faixas e o deitou numa manjedoura (Lc 2,7).' },
      { e: '🐑', n: 'Pastores e rebanho', exp: 'Pastores guardavam o rebanho durante a noite (Lc 2,8).' },
      { e: '👼', n: 'Anjo', exp: 'O anjo do Senhor anunciou uma grande alegria (Lc 2,9-10).' },
      { e: '⭐', n: 'Estrela', exp: 'Os magos viram a estrela e vieram adorá-lo (Mt 2,2).' },
      { e: '🪙', n: 'Ouro', exp: 'Os magos ofereceram ouro, incenso e mirra (Mt 2,11).' }],
    iscas: ['🦁', '🌈', '🗡️', '🐟', '⛵', '🍇', '🔥', '🏹', '🛡️'] },
  { id: 'judite', titulo: 'Judite e Holofernes', ref: 'Jdt 12–13', tema: 'acampamento', deutero: true,
    intro: 'O acampamento assírio dorme diante de Betúlia. Encontre as pistas da coragem de Judite.',
    alvos: [
      { e: '⛺', n: 'Tenda', exp: 'Judite ficou a sós com Holofernes na tenda dele (Jdt 13,2).' },
      { e: '⚔️', n: 'Espada', exp: 'Ela tomou a espada que estava junto à cabeceira (Jdt 13,6).' },
      { e: '🍷', n: 'Vinho', exp: 'Holofernes bebeu muitíssimo vinho naquela noite (Jdt 12,20).' },
      { e: '👝', n: 'Saco de provisões', exp: 'A serva levava o saco das provisões (Jdt 13,10).' },
      { e: '🏰', n: 'Betúlia', exp: 'Judite voltou às portas de Betúlia e gritou: “Deus está conosco!” (Jdt 13,11).' },
      { e: '🙏', n: 'Oração', exp: 'Antes de agir, Judite rezou: “Senhor, Deus de toda a força…” (Jdt 13,4-7).' }],
    iscas: ['🌈', '🐟', '🦁', '🐑', '🎺', '🕊️', '🪨', '⛵', '🧀'] }
];

/* ---------- JOGO 5 — MISTÉRIO BÍBLICO ----------
 * Cada caso: pistas (a primeira é grátis) + 2 perguntas de dedução. */
BQ.DATA.misterios = [
  { id: 'bel', titulo: 'O Banquete de Bel', ref: 'Dn 14,1-22', deutero: true, icone: '🏛️',
    intro: 'Na Babilônia, o rei Ciro garante que o ídolo Bel come todo dia doze medidas de flor de farinha, quarenta ovelhas e seis medidas de vinho. Daniel duvida. Você vai investigar com ele.',
    pistas: [
      'Todas as noites, o rei deixa a comida diante de Bel, fecha a porta do templo e a sela com o seu anel.',
      'Daniel pede aos servos que espalhem cinza fina por todo o chão do templo, diante só do rei.',
      'De manhã, os selos estão intactos… mas a comida desapareceu.',
      'Daniel ri e mostra o chão: há pegadas de homens, mulheres e crianças.'],
    perguntas: [
      { q: 'Quem comia as oferendas?', a: ['Os setenta sacerdotes de Bel e suas famílias', 'O próprio ídolo Bel', 'Os servos do rei', 'Animais que entravam pelo telhado'] },
      { q: 'Como eles entravam sem romper os selos?', a: ['Por uma porta secreta debaixo da mesa', 'Pela janela do templo', 'Com uma cópia do anel do rei', 'Escondidos desde a tarde'] }],
    solucao: 'Os sacerdotes entravam à noite com as mulheres e os filhos por uma porta escondida debaixo da mesa e comiam tudo (Dn 14,13.21). As pegadas na cinza os denunciaram. Esta história está em uma das partes deuterocanônicas de Daniel.' },
  { id: 'susana', titulo: 'O Julgamento de Susana', ref: 'Dn 13', deutero: true, icone: '⚖️',
    intro: 'Susana, mulher justa e temente a Deus, é acusada por dois anciãos respeitados. A assembleia acredita neles e a condena à morte. Um jovem chamado Daniel grita: “Sou inocente do sangue desta mulher!”',
    pistas: [
      'Os dois anciãos dizem ter visto Susana com um jovem no jardim — mas o jovem “fugiu” e ninguém o viu.',
      'Antes, os anciãos tinham ameaçado Susana no jardim, e ela preferiu clamar a Deus a ceder.',
      'Daniel manda separar os dois anciãos para interrogá-los um de cada vez.',
      'Perguntados sob qual árvore viram o crime, cada um aponta uma árvore diferente.'],
    perguntas: [
      { q: 'Quem estava dizendo a verdade?', a: ['Susana: os anciãos mentiam', 'Os anciãos: Susana era culpada', 'Ninguém viu nada', 'O jovem que fugiu'] },
      { q: 'Qual prova desmascarou a acusação?', a: ['As versões contraditórias sobre a árvore', 'Uma testemunha do jardim', 'Um sinal vindo do céu', 'A confissão espontânea dos anciãos'] }],
    solucao: 'Interrogados separadamente, os anciãos se contradisseram. A assembleia bendisse a Deus, que salva os que nele esperam, e Susana foi libertada (Dn 13,51-62).' },
  { id: 'taca', titulo: 'A Taça na Saca de Benjamim', ref: 'Gn 42–45', icone: '🏺',
    intro: 'Os filhos de Jacó foram ao Egito comprar trigo. O poderoso governador os trata com dureza, mas age de modo estranho. Agora sua taça de prata apareceu na saca de Benjamim, o mais novo.',
    pistas: [
      'Na primeira viagem, o dinheiro do trigo foi devolvido em segredo nas sacas dos irmãos.',
      'O governador quis saber se o pai deles ainda vivia e exigiu ver o irmão mais novo.',
      'Ao ver Benjamim, o governador saiu às pressas e chorou num quarto à parte.',
      'No banquete, ele sentou os irmãos exatamente pela ordem de idade, do mais velho ao mais novo.'],
    perguntas: [
      { q: 'Quem é o governador do Egito?', a: ['José, o irmão que eles venderam', 'Um sacerdote egípcio', 'O próprio faraó', 'Um primo distante'] },
      { q: 'O que o teste da taça revela?', a: ['Se os irmãos abandonariam Benjamim como fizeram com José', 'Se os irmãos eram ladrões', 'Se Benjamim era fiel ao faraó', 'Quanto dinheiro eles tinham'] }],
    solucao: 'Era José. Quando ameaçou ficar com Benjamim como escravo, Judá se ofereceu em lugar do irmão (Gn 44,33). Vendo que tinham mudado, José se revelou: “Eu sou José, vosso irmão” (Gn 45,4).' },
  { id: 'insonia', titulo: 'A Noite em que o Rei Não Dormiu', ref: 'Est 6', icone: '👑',
    intro: 'Amã, o homem mais poderoso da Pérsia, mandou preparar uma forca para Mardoqueu. Mas naquela noite o rei Assuero não conseguiu dormir…',
    pistas: [
      'Sem sono, o rei mandou ler o livro das crônicas do reino.',
      'Leram que Mardoqueu havia denunciado dois eunucos que queriam matar o rei.',
      'O rei descobre que Mardoqueu nunca recebeu nenhuma recompensa por isso.',
      'Bem cedo, Amã chega ao pátio para pedir a morte de Mardoqueu, e o rei lhe pergunta: “Que se deve fazer ao homem que o rei deseja honrar?”'],
    perguntas: [
      { q: 'Em quem Amã pensou ao ouvir a pergunta do rei?', a: ['Nele mesmo', 'Em Mardoqueu', 'Na rainha Ester', 'No chefe da guarda'] },
      { q: 'Quem foi honrado pelas ruas da cidade?', a: ['Mardoqueu, conduzido pelo próprio Amã', 'Amã', 'Os dois eunucos', 'O escriba das crônicas'] }],
    solucao: 'Amã pensou que o rei falava dele e sugeriu honras reais. O rei mandou que Amã fizesse tudo aquilo a Mardoqueu (Est 6,6-11). A soberba de Amã virou humilhação.' },
  { id: 'acan', titulo: 'O Tesouro Escondido de Jericó', ref: 'Js 7', icone: '⛺',
    intro: 'Depois da queda de Jericó, Deus ordenou que nada fosse tomado para si. Mas Israel foi derrotado de forma inesperada na pequena cidade de Hai. Algo está errado no acampamento.',
    pistas: [
      'O Senhor revela a Josué: alguém tomou daquilo que tinha sido consagrado.',
      'Lançam a sorte: primeiro sai a tribo de Judá, depois o clã de Zara.',
      'Da família de Zabdi é apontado um homem, filho de Carmi.',
      'Ele confessa ter cobiçado um belo manto de Senaar, prata e uma barra de ouro.'],
    perguntas: [
      { q: 'Quem tomou os objetos proibidos?', a: ['Acã', 'Calebe', 'Josué', 'Gedeão'] },
      { q: 'Onde estava escondido o tesouro?', a: ['Enterrado debaixo da sua tenda', 'No altar do Senhor', 'Nas muralhas de Jericó', 'Com os sacerdotes'] }],
    solucao: 'Acã escondeu tudo na terra, dentro da sua tenda, com a prata por baixo (Js 7,21). A história mostra como o pecado de um atinge toda a comunidade.' },
  { id: 'maes', titulo: 'As Duas Mães', ref: '1Rs 3,16-28', icone: '👶',
    intro: 'Duas mulheres chegam ao rei Salomão com um bebê. Cada uma jura que o menino vivo é seu filho. Não há testemunhas.',
    pistas: [
      'As duas moravam na mesma casa e deram à luz com três dias de diferença.',
      'Uma delas diz que a outra trocou os bebês durante a noite, depois que o seu morreu.',
      'Salomão pede uma espada e ordena dividir o menino vivo em duas partes.',
      'Uma mulher implora: “Dai-lhe o menino, mas não o mateis!”. A outra diz: “Nem meu nem teu: dividi-o!”'],
    perguntas: [
      { q: 'Como Salomão descobriu a verdadeira mãe?', a: ['Pela compaixão dela pelo filho', 'Pela semelhança com o bebê', 'Por um testemunho', 'Lançando a sorte'] },
      { q: 'A quem o menino foi entregue?', a: ['À mulher que pediu que não o matassem', 'À mulher que pediu para dividi-lo', 'A uma ama do palácio', 'Ao próprio rei'] }],
    solucao: 'A verdadeira mãe preferiu perder o filho a vê-lo morrer. Todo Israel viu que a sabedoria de Deus estava em Salomão (1Rs 3,28).' },
  { id: 'tobit', titulo: 'A Cura do Velho Tobit', ref: 'Tb 6 · Tb 11', deutero: true, icone: '🐟',
    intro: 'Tobit, homem justo, ficou cego. Seu filho Tobias viaja com um guia misterioso chamado Azarias. No caminho, algo estranho acontece no rio Tigre.',
    pistas: [
      'Um grande peixe salta da água e quer devorar o pé de Tobias.',
      'O guia manda pegar o peixe e guardar o fel, o coração e o fígado.',
      'Ele explica: o fel serve para ungir olhos com manchas brancas.',
      'No fim da viagem, o guia revela que é “um dos sete anjos que estão diante do Senhor”.'],
    perguntas: [
      { q: 'O que curou os olhos de Tobit?', a: ['O fel do peixe', 'Água do rio Tigre', 'Um unguento de mirra', 'O fígado do peixe'] },
      { q: 'Quem era o guia Azarias?', a: ['O anjo Rafael', 'O anjo Gabriel', 'Um primo de Tobit', 'Um profeta de Nínive'] }],
    solucao: 'Tobias aplicou o fel nos olhos do pai, e Tobit voltou a ver (Tb 11,11-13). O guia era Rafael, cujo nome significa “Deus cura” (Tb 12,15).' }
];

/* ---------- AVATARES, NÍVEIS E CONQUISTAS ---------- */
BQ.DATA.avatares = ['🦁', '🕊️', '⭐', '🔥', '🐑', '🛡️', '📜', '👑', '🌿', '⛵', '🏹', '🐟'];

BQ.DATA.titulos = ['Iniciante', 'Peregrino', 'Aprendiz', 'Discípulo', 'Servo Fiel', 'Missionário', 'Mensageiro', 'Guardião', 'Profeta', 'Sábio', 'Apóstolo', 'Lenda da Palavra'];

BQ.DATA.jogos = [
  { id: 'quem', nome: 'Quem Sou Eu?', icone: '🎭', cor: '#8b5cf6', desc: 'Três pistas. Um personagem. Quanto antes acertar, mais pontos.' },
  { id: 'corrida', nome: 'Corrida Contra o Tempo', icone: '⏱️', cor: '#ef4444', desc: '10 perguntas, 10 segundos cada. Velocidade vale ouro.' },
  { id: 'pistas', nome: 'Encontre as Pistas', icone: '🔍', cor: '#10b981', desc: 'Cenas ilustradas com objetos escondidos. Ache só os da história.' },
  { id: 'versiculo', nome: 'Complete o Versículo', icone: '📖', cor: '#3b82f6', desc: 'Monte os versículos com as palavras certas.' },
  { id: 'misterio', nome: 'Mistério Bíblico', icone: '🕵️', cor: '#f59e0b', desc: 'Analise pistas e resolva casos das Escrituras.' },
  { id: 'sobrevive', nome: 'Sobreviva ao Desafio', icone: '❤️', cor: '#ec4899', desc: '3 vidas, 15 etapas, dificuldade crescente.' }
];

BQ.DATA.conquistas = [
  { id: 'primeira', ic: '🌱', n: 'Primeiros Passos', d: 'Conclua sua primeira partida.' },
  { id: 'dez', ic: '🎮', n: 'Jogador Assíduo', d: 'Conclua 10 partidas.' },
  { id: 'cinquenta', ic: '🏛️', n: 'Pilar da Comunidade', d: 'Conclua 50 partidas.' },
  { id: 'combo5', ic: '🔥', n: 'Em Chamas', d: 'Acerte 5 seguidas em uma partida.' },
  { id: 'combo10', ic: '⚡', n: 'Imparável', d: 'Acerte 10 seguidas em uma partida.' },
  { id: 'perfeito', ic: '💎', n: 'Perfeição', d: 'Termine a Corrida Contra o Tempo sem errar.' },
  { id: 'sobrevivente', ic: '🛡️', n: 'Sobrevivente', d: 'Chegue ao fim do Sobreviva ao Desafio.' },
  { id: 'explorador', ic: '🗺️', n: 'Explorador', d: 'Complete todas as cenas de Encontre as Pistas.' },
  { id: 'detetive', ic: '🕵️', n: 'Detetive das Escrituras', d: 'Resolva todos os mistérios.' },
  { id: 'deutero', ic: '📚', n: 'Cânon Completo', d: 'Acerte 10 desafios de livros deuterocanônicos.' },
  { id: 'eclético', ic: '🎯', n: 'Eclético', d: 'Jogue as seis modalidades.' },
  { id: 'nivel5', ic: '⭐', n: 'Missionário', d: 'Alcance o nível 5.' },
  { id: 'nivel10', ic: '👑', n: 'Apóstolo', d: 'Alcance o nível 10.' },
  { id: 'rico', ic: '🪙', n: 'Tesouro no Céu', d: 'Junte 1.000 moedas.' },
  { id: 'fiel3', ic: '📅', n: 'Fidelidade', d: 'Jogue 3 dias seguidos.' },
  { id: 'fiel7', ic: '🕯️', n: 'Perseverança', d: 'Jogue 7 dias seguidos.' },
  { id: 'diario', ic: '✅', n: 'Missão Cumprida', d: 'Complete todos os desafios de um dia.' },
  { id: 'duelo', ic: '🤝', n: 'Bom Combate', d: 'Jogue um duelo entre amigos.' }
];
