// Conteúdo aprofundado das aulas (parte 1: Fundamentos e Fotografia mobile).
// Cada aula: objetivo, aprofundamento, passo a passo no celular, erros comuns e quiz.
// Texto editorial da Camera Academy. Valores técnicos citados são de física óptica/fotográfica geral.

export const EXTRA_1 = {
  introducao: {
    goal: 'Entender o que é uma fotografia do ponto de vista físico e quais decisões dependem de você, não do aparelho.',
    deep: [
      'Uma câmera tem quatro partes essenciais: a lente, que reúne a luz; o diafragma, que controla quanta luz passa; o obturador, que controla por quanto tempo; e o sensor, que transforma luz em sinal elétrico. No celular essas partes existem em miniatura, e o software decide boa parte dos ajustes sozinho.',
      'Por isso, o que mais diferencia fotógrafos com o mesmo aparelho é a leitura da luz (de onde vem, se é dura ou suave, qual a cor) e a composição (o que entra no quadro e como os elementos se organizam). A técnica vem para executar essas decisões com intenção.',
    ],
    steps: ['Limpe a lente do celular com um pano macio: digitais deixam a imagem leitosa.', 'Ative a grade (linhas de composição) nas configurações da câmera.', 'Antes de fotografar, pergunte: de onde vem a luz? O que é o assunto principal?', 'Toque no assunto para focar e ajustar a exposição nele.', 'Faça várias versões mudando só uma coisa de cada vez (posição, ângulo ou distância).'],
    mistakes: ['Fotografar com a lente suja.', 'Usar zoom digital em vez de se aproximar.', 'Colocar o assunto sempre no centro sem pensar no resto do quadro.'],
    quiz: { q: 'Qual destes fatores mais diferencia duas fotos feitas com o mesmo celular?', options: ['A resolução em megapixels', 'A leitura da luz e a composição', 'O formato do arquivo'], answer: 1, why: 'Com o mesmo equipamento, o que muda são as decisões de luz, momento e enquadramento.' },
  },
  iso: {
    goal: 'Saber quando aumentar o ISO e reconhecer o custo dele (ruído) na imagem.',
    deep: [
      'O sensor converte fótons em elétrons. Com pouca luz, chegam poucos fótons e o sinal é fraco; aumentar o ISO amplifica esse sinal, mas amplifica junto o ruído eletrônico e a variação natural da luz (ruído de fóton). É por isso que fotos noturnas com ISO alto ficam granuladas, principalmente nas sombras.',
      'Celulares compensam com processamento: juntam vários quadros em sequência (empilhamento) e aplicam redução de ruído. O resultado parece limpo, mas detalhes finos como cabelo e textura de tecido podem virar "pintura". Saber disso ajuda a decidir quando vale usar tripé e ISO baixo em vez de ISO alto.',
    ],
    steps: ['Abra o modo Pro/Manual, se o seu aparelho tiver.', 'Fixe a velocidade em 1/60 s.', 'Comece em ISO 100 e suba até a foto atingir o brilho desejado.', 'Amplie a foto em 100% e observe as áreas escuras.', 'Repita apoiando o celular numa superfície e usando velocidade mais lenta com ISO baixo; compare.'],
    mistakes: ['Subir o ISO quando dava para apoiar o celular e usar velocidade mais lenta.', 'Avaliar ruído só na tela pequena, sem ampliar.', 'Clarear demais na edição uma foto escura feita com ISO alto, o que multiplica o ruído.'],
    quiz: { q: 'Você dobra o ISO de 400 para 800. O que acontece com a exposição?', options: ['Fica 1 ponto (stop) mais clara', 'Fica 2 pontos mais clara', 'Não muda; só o ruído aumenta'], answer: 0, why: 'Cada dobro do ISO equivale a 1 ponto de luz a mais na imagem final.' },
  },
  obturador: {
    goal: 'Usar a velocidade do obturador para congelar ou mostrar movimento de forma intencional.',
    deep: [
      'Existem dois tipos de tremido: o do assunto (ele se moveu) e o da câmera (sua mão se moveu). Para a mão, uma referência clássica é usar no mínimo 1/(distância focal equivalente) — com a lente principal de um celular (cerca de 24–26 mm equivalentes), algo como 1/30 s já é arriscado sem estabilização. A estabilização óptica (OIS) ajuda com a mão, mas não congela um assunto em movimento.',
      'Velocidades típicas: pessoas caminhando pedem 1/250 s; esportes, 1/1000 s ou mais; água sedosa, 1/2 s a vários segundos com o celular apoiado. O "modo noite" e a "exposição longa" do iPhone (Live Photo) simulam tempos longos juntando vários quadros.',
    ],
    steps: ['No modo Pro, escolha a velocidade (S ou "obturador").', 'Para congelar: 1/500 s ou mais e boa luz.', 'Para borrar água ou faróis: apoie o celular, use 1/4 s ou mais e ISO baixo.', 'Use o temporizador de 3 s para não tremer ao tocar no botão.', 'Compare as duas versões lado a lado.'],
    mistakes: ['Usar velocidade lenta segurando o celular na mão.', 'Achar que estabilização óptica congela pessoas em movimento.', 'Esquecer de baixar o ISO em exposições longas e estourar a foto.'],
    quiz: { q: 'Para congelar uma criança correndo, qual velocidade é mais adequada?', options: ['1/15 s', '1/60 s', '1/1000 s'], answer: 2, why: 'Movimentos rápidos precisam de tempos curtos; 1/1000 s congela a maioria das ações do dia a dia.' },
  },
  diafragma: {
    goal: 'Entender a escala de f-números e o que a abertura muda na luz e no fundo.',
    deep: [
      'O f-número é a razão entre a distância focal e o diâmetro da abertura. Por isso f/2 é uma abertura grande e f/8 é pequena. A escala padrão (f/1.4, f/2, f/2.8, f/4, f/5.6, f/8, f/11…) é feita de passos em que cada um deixa passar metade da luz do anterior.',
      'Na maioria dos celulares a abertura é fixa: você não a ajusta, e o desfoque de fundo vem principalmente da distância até o assunto e do "modo retrato", que é um desfoque calculado por software. Alguns modelos tiveram abertura variável; quando o seu não tem, a lição continua útil para entender câmeras e o modo retrato.',
    ],
    steps: ['Verifique na ficha técnica do seu celular a abertura da lente principal.', 'Fotografe um objeto bem perto (15–20 cm) com fundo distante.', 'Fotografe o mesmo objeto a 1,5 m.', 'Compare o desfoque do fundo nas duas fotos.', 'Agora use o modo retrato e observe as bordas do objeto.'],
    mistakes: ['Achar que f/8 é "maior" que f/2.', 'Esperar desfoque forte de fundo com o assunto longe e o fundo perto.', 'Não conferir bordas de cabelo e óculos no modo retrato.'],
    quiz: { q: 'Qual abertura deixa entrar mais luz?', options: ['f/1.8', 'f/4', 'f/11'], answer: 0, why: 'Quanto menor o f-número, maior a abertura e mais luz entra.' },
  },
  exposicao: {
    goal: 'Ler o brilho de uma foto, usar o histograma e corrigir exposição na hora do clique.',
    deep: [
      'Exposição é a quantidade de luz que forma a imagem. Uma foto subexposta perde detalhes nas sombras; uma superexposta "estoura" os realces, e o que estourou vira branco puro sem informação para recuperar. Em geral é mais seguro proteger os realces (céu, rostos claros) e clarear sombras depois.',
      'O histograma mostra quantos pixels há em cada nível de brilho, do preto (esquerda) ao branco (direita). Uma montanha colada na borda direita indica realces estourados. Não existe histograma "correto": uma cena na neve tem tudo à direita, e uma foto noturna tem tudo à esquerda.',
    ],
    steps: ['Toque no assunto e, sem soltar, arraste o ícone de sol para baixo ou para cima.', 'Em cenas com céu claro, baixe a exposição até o céu ter cor.', 'Use AE/AF Lock (toque longo) para travar e recompor.', 'Se o app tiver histograma, ative-o.', 'Confira os realces antes de sair do lugar.'],
    mistakes: ['Deixar o céu branco para clarear um rosto em contraluz.', 'Confiar só no brilho da tela no sol forte.', 'Achar que o histograma ideal é sempre "no meio".'],
    quiz: { q: 'No histograma, uma grande quantidade de pixels colada na borda direita indica…', options: ['Sombras sem detalhe', 'Realces estourados', 'Cores saturadas'], answer: 1, why: 'A borda direita é o branco puro; pixels acumulados ali perderam informação.' },
  },
  triangulo: {
    goal: 'Equilibrar ISO, velocidade e abertura e saber o efeito colateral de cada escolha.',
    deep: [
      'Os três controles medem a luz na mesma unidade: o ponto (stop). Tirar um ponto de um lado e colocar no outro mantém o brilho. Exemplo: f/2 · 1/125 s · ISO 100 tem a mesma exposição que f/2 · 1/250 s · ISO 200. O que muda são os efeitos: movimento, profundidade de campo e ruído.',
      'Pense na ordem das prioridades da cena. Esporte: velocidade primeiro. Paisagem: profundidade de campo e ISO baixo. Noite sem tripé: velocidade mínima segura e ISO o quanto for preciso. No Camera Lab da plataforma você pode testar essas trocas e ver o valor de exposição (EV) calculado.',
    ],
    steps: ['Abra o Camera Lab → Triângulo da exposição.', 'Defina um ponto de partida: f/2, 1/125 s, ISO 100.', 'Dobre a velocidade (1/250 s) e compense dobrando o ISO.', 'Observe que o EV final se mantém.', 'Repita no modo Pro do celular, numa cena real.'],
    mistakes: ['Mudar dois controles ao mesmo tempo e não saber qual teve efeito.', 'Ignorar o efeito colateral (ruído, tremido) ao compensar.', 'Decorar valores em vez de entender as trocas.'],
    quiz: { q: 'f/2 · 1/125 s · ISO 100. Se mudar para 1/500 s, quanto precisa compensar no ISO para manter o brilho?', options: ['ISO 200', 'ISO 400', 'ISO 800'], answer: 1, why: '1/125 → 1/500 são 2 pontos a menos de luz; ISO 100 → 400 devolve 2 pontos.' },
  },
  foco: {
    goal: 'Colocar o foco exatamente onde o olhar do espectador deve ir.',
    deep: [
      'Celulares usam autofoco por detecção de fase (pixels especiais no sensor) e, em alguns modelos, sensores de profundidade ou LiDAR para focar no escuro. Mesmo assim, o aparelho não sabe o que é importante para você: ele adivinha, geralmente escolhendo o rosto mais próximo ou o objeto no centro.',
      'Em retratos, o olho mais próximo da câmera precisa estar nítido. Em produtos, o logotipo ou detalhe principal. Em macro, a área de foco é tão fina que um milímetro de movimento muda tudo — por isso vale fazer várias fotos.',
    ],
    steps: ['Toque no ponto exato que precisa ficar nítido.', 'Para travar, mantenha o dedo até aparecer AE/AF Lock (ou equivalente).', 'Recomponha sem mudar a distância até o assunto.', 'Em close, faça uma sequência curta para garantir uma nítida.', 'Amplie para conferir o foco antes de seguir.'],
    mistakes: ['Deixar o celular focar no fundo em vez do rosto.', 'Mudar a distância depois de travar o foco.', 'Chegar perto demais da distância mínima de foco da lente.'],
    quiz: { q: 'Num retrato com o rosto em três quartos, onde o foco deve estar?', options: ['Na ponta do nariz', 'No olho mais próximo da câmera', 'Na orelha'], answer: 1, why: 'O olho mais próximo é o ponto que o espectador procura primeiro.' },
  },
  'distancia-focal': {
    goal: 'Escolher entre ultra-angular, principal e teleobjetiva pelo efeito que cada uma produz.',
    deep: [
      'Distância focal define o ângulo de visão. Nos celulares ela é informada em "equivalente a 35 mm": cerca de 13–16 mm para a ultra-angular, 23–28 mm para a principal e 50–120 mm ou mais para as teleobjetivas, conforme o modelo. Os números exatos de cada aparelho estão na ficha técnica da biblioteca.',
      'A perspectiva (o tamanho relativo entre objetos perto e longe) depende da sua posição, não da lente. A teleobjetiva parece "comprimir" porque obriga você a se afastar; a ultra-angular "exagera" porque você chega perto. Em retratos, lentes de 50 mm equivalentes ou mais evitam narizes aumentados.',
    ],
    steps: ['Fique parado e fotografe com as três lentes (0,5x, 1x e 2x/3x/5x).', 'Agora mantenha o rosto do mesmo tamanho no quadro trocando de lente e de distância.', 'Compare o fundo: na tele ele parece maior e mais próximo.', 'Prefira lentes ópticas ao zoom digital entre elas.', 'Anote qual lente funcionou melhor para cada tipo de cena.'],
    mistakes: ['Fazer retrato bem de perto com a ultra-angular.', 'Usar zoom digital achando que é óptico.', 'Achar que a lente muda a perspectiva sem você se mover.'],
    quiz: { q: 'O que realmente muda a perspectiva de uma foto?', options: ['Trocar de lente parado no mesmo lugar', 'Mudar a sua posição em relação ao assunto', 'Aplicar zoom digital'], answer: 1, why: 'A perspectiva depende da distância câmera–assunto; a lente só recorta o ângulo de visão.' },
  },
  profundidade: {
    goal: 'Controlar quanto da cena fica nítido à frente e atrás do ponto de foco.',
    deep: [
      'Profundidade de campo é a faixa que parece nítida. Ela fica mais rasa com abertura maior, com o assunto mais perto e com distância focal maior (para o mesmo enquadramento, o efeito da distância domina). Sensores pequenos têm profundidade de campo naturalmente grande, por isso celulares deixam quase tudo nítido em paisagens.',
      'Hiperfocal é a distância de foco que deixa nítido de metade dela até o infinito — útil em paisagens. O Camera Lab da plataforma calcula a profundidade de campo e a hiperfocal a partir da distância focal, abertura e tamanho do sensor.',
    ],
    steps: ['Para fundo desfocado: aproxime-se do assunto e afaste-o do fundo.', 'Use a tele (2x ou mais) e um fundo distante.', 'Para tudo nítido: use a ultra-angular ou principal e foque a cerca de um terço da cena.', 'Teste no Camera Lab a calculadora de profundidade de campo.', 'Compare com o modo retrato (desfoque por software).'],
    mistakes: ['Colocar o assunto encostado na parede e esperar fundo desfocado.', 'Focar no infinito numa paisagem com primeiro plano.', 'Exagerar o desfoque do modo retrato até ficar artificial.'],
    quiz: { q: 'Qual mudança deixa o fundo MAIS desfocado?', options: ['Afastar-se do assunto', 'Aproximar-se do assunto e afastá-lo do fundo', 'Usar a ultra-angular'], answer: 1, why: 'Distância curta até o assunto e fundo distante reduzem a profundidade de campo.' },
  },
  'balanco-branco': {
    goal: 'Fazer o branco parecer branco — ou escolher conscientemente uma cor quente ou fria.',
    deep: [
      'Cada fonte de luz tem uma cor, medida em kelvin (K): luz de vela fica perto de 1.900 K, lâmpada incandescente em torno de 2.700–3.000 K, luz do dia ao meio-dia perto de 5.500 K e sombra em dia aberto acima de 7.000 K. O balanço de branco compensa essa cor.',
      'Quando há duas fontes de cor diferentes (janela azulada e lâmpada amarela), nenhuma correção deixa tudo neutro. Escolha a fonte principal, apague a outra ou aceite o contraste de cores como parte da estética.',
    ],
    steps: ['Fotografe uma folha branca sob luz amarela no modo automático.', 'No modo Pro, ajuste o WB para cerca de 3.000 K e repita.', 'Faça o mesmo perto da janela, com 5.500 K.', 'Teste uma luz mista e decida qual fonte priorizar.', 'Em RAW, o balanço de branco pode ser ajustado depois sem perda.'],
    mistakes: ['Deixar pele alaranjada sob lâmpada incandescente.', 'Corrigir tanto o pôr do sol que ele perde o tom dourado.', 'Misturar luzes de cores diferentes sem perceber.'],
    quiz: { q: 'Sob uma lâmpada incandescente (≈ 2.800 K), a foto saiu laranja. Qual ajuste corrige?', options: ['Aumentar o WB para 6.500 K', 'Baixar o WB para cerca de 2.800–3.000 K', 'Aumentar a saturação'], answer: 1, why: 'Definir o WB próximo da temperatura da fonte faz a câmera compensar o laranja.' },
  },
  iphone: {
    goal: 'Dominar os controles nativos da câmera do iPhone sem apps extras.',
    deep: [
      'O app Câmera do iPhone esconde vários controles atrás de toques: tocar e segurar trava foco e exposição; arrastar o sol ajusta o brilho; a seta no topo (ou o deslize para cima) abre estilos, proporção, temporizador, Live e modo noite. Em modelos com suporte, há ProRAW e Estilos Fotográficos — os recursos variam por modelo e versão do iOS.',
      'O processamento combina vários quadros automaticamente (fusão de imagens). Isso melhora a faixa dinâmica, mas pode deixar sombras claras demais. Estilos Fotográficos e a exposição negativa ajudam a manter o contraste. Os tutoriais por aparelho detalham onde cada opção fica no seu modelo.',
    ],
    steps: ['Ajustes → Câmera: ative Grade e, se houver, Nível.', 'Toque e segure no assunto até aparecer "Bloqueio AE/AF".', 'Arraste o sol para baixo em céus claros.', 'Use Live Photo → Exposição Longa para água e trânsito (apoiando o iPhone).', 'Teste as lentes 0,5x, 1x e tele no mesmo lugar.'],
    mistakes: ['Fotografar sempre com o brilho automático em contraluz.', 'Usar zoom com pinça entre as lentes em vez dos botões de lente.', 'Esquecer o modo noite ligado em cenas com movimento.'],
    quiz: { q: 'Como travar foco e exposição no app Câmera do iPhone?', options: ['Tocar duas vezes no botão de disparo', 'Tocar e segurar no assunto até aparecer o bloqueio', 'Agitar o celular'], answer: 1, why: 'O toque longo ativa o Bloqueio AE/AF.' },
  },
  android: {
    goal: 'Encontrar e usar o modo Pro e os recursos equivalentes nos principais Android.',
    deep: [
      'Cada fabricante tem sua interface: Samsung (One UI) oferece o modo Pro e, em alguns modelos, o app Expert RAW; Google Pixel aposta em processamento computacional e oferece controles manuais básicos nos modelos recentes; Xiaomi, Motorola e outros têm modos "Pro" com ISO, velocidade, foco e WB.',
      'Antes de buscar um app de terceiros, explore o app nativo: ele costuma ter acesso melhor às lentes e ao processamento do fabricante. A seção de tutoriais mostra caminhos específicos para One UI e Pixel.',
    ],
    steps: ['Abra a câmera e procure "Mais" ou deslize os modos até "Pro".', 'Ative a grade nas configurações (ícone de engrenagem).', 'No modo Pro, teste ISO, velocidade e WB numa mesma cena.', 'Verifique se há opção de salvar em RAW/DNG.', 'Confira qual lente o modo Pro permite usar no seu modelo.'],
    mistakes: ['Instalar apps de câmera sem antes explorar o nativo.', 'Deixar o "otimizador de cena" alterar cores sem perceber.', 'Usar RAW sem ter onde editar.'],
    quiz: { q: 'Onde costumam ficar os controles manuais na câmera de um Android?', options: ['No modo Pro/Manual do app nativo', 'Somente em apps pagos', 'Nas configurações de tela do sistema'], answer: 0, why: 'A maioria dos fabricantes oferece um modo Pro no app de câmera nativo.' },
  },
  configuracoes: {
    goal: 'Deixar o app de câmera configurado para fotografar melhor desde o primeiro clique.',
    deep: [
      'Algumas configurações valem para qualquer celular: grade ligada, nível para horizonte reto, formato de arquivo adequado (HEIF/HEIC economiza espaço com boa qualidade; JPEG é mais compatível; RAW é para editar), proporção 4:3 para aproveitar o sensor inteiro e localização conforme sua preferência de privacidade.',
      'A proporção 16:9 ou 1:1 em geral recorta o sensor, perdendo pixels. Se a publicação for em outro formato, é melhor fotografar em 4:3 e recortar depois, mantendo margem para ajustes.',
    ],
    steps: ['Ative a grade e o nível.', 'Escolha 4:3 como proporção padrão.', 'Defina HEIF/HEIC ou JPEG conforme sua necessidade de compatibilidade.', 'Ative "manter configurações" para o app lembrar do último modo usado.', 'Revise a privacidade de localização nas fotos.'],
    mistakes: ['Fotografar em 16:9 e perder parte do sensor.', 'Deixar filtros ativos sem perceber.', 'Compartilhar fotos com localização exata sem querer.'],
    quiz: { q: 'Por que fotografar em 4:3 na maioria dos celulares?', options: ['Porque deixa a foto mais nítida por software', 'Porque usa a área inteira do sensor', 'Porque é o único formato aceito em redes sociais'], answer: 1, why: 'A maioria dos sensores de celular tem proporção 4:3; outros formatos recortam a imagem.' },
  },
  raw: {
    goal: 'Saber quando o RAW compensa e como editar um arquivo RAW.',
    deep: [
      'O arquivo RAW (DNG) guarda os dados do sensor com pouco processamento e mais bits por cor. Isso dá margem para recuperar realces, abrir sombras e mudar o balanço de branco sem perder qualidade. O JPEG/HEIF já sai processado, com cores e contraste "assados".',
      'Formatos como Apple ProRAW e Expert RAW combinam múltiplos quadros e entregam um DNG já com fusão computacional — mais limpo que um RAW de quadro único, mas pesado (dezenas de megabytes). Use RAW em cenas difíceis de luz ou quando a foto for editada com cuidado.',
    ],
    steps: ['Ative RAW/ProRAW/Expert RAW se o seu aparelho oferecer.', 'Fotografe a mesma cena com contraste alto em JPEG e em RAW.', 'Abra os dois num editor (Lightroom, Snapseed ou o nativo).', 'Baixe realces e suba sombras nos dois; compare.', 'Desative o RAW quando não precisar, para economizar espaço.'],
    mistakes: ['Deixar RAW sempre ligado e lotar a memória.', 'Achar que RAW sem edição fica melhor que JPEG.', 'Publicar RAW sem converter.'],
    quiz: { q: 'Qual a principal vantagem do RAW?', options: ['Arquivo menor', 'Mais margem de edição de exposição e cor', 'Cores mais vivas direto da câmera'], answer: 1, why: 'O RAW guarda mais informação, permitindo ajustes maiores sem degradar a imagem.' },
  },
  hdr: {
    goal: 'Entender quando o HDR ajuda e quando deixa a foto artificial.',
    deep: [
      'Faixa dinâmica é a diferença entre a parte mais clara e a mais escura que o sensor registra com detalhe. Um céu ensolarado e uma sombra profunda podem passar dessa faixa. O HDR combina exposições diferentes para manter detalhes nos dois extremos.',
      'Nos celulares atuais o HDR costuma ser automático e constante. O excesso aparece como halos ao redor de prédios, sombras sem profundidade e céu acinzentado. Reduzir a exposição e deixar parte da cena escura muitas vezes produz uma foto mais natural.',
    ],
    steps: ['Fotografe uma janela clara a partir de dentro de um cômodo.', 'Compare a foto com HDR automático e (se possível) sem HDR.', 'Baixe a exposição até a janela ter detalhe e observe o interior.', 'Procure halos nas bordas de contraste.', 'Decida: detalhe em tudo ou contraste dramático?'],
    mistakes: ['Usar HDR em cenas com movimento (fantasmas).', 'Aplicar HDR forte na edição e criar halos.', 'Eliminar todas as sombras e perder volume.'],
    quiz: { q: 'O que o HDR faz?', options: ['Aumenta a resolução', 'Combina exposições para registrar detalhes em claros e escuros', 'Desfoca o fundo'], answer: 1, why: 'HDR significa alta faixa dinâmica: junta exposições diferentes.' },
  },
  'retratos-mobile': {
    goal: 'Fazer retratos naturais e favoráveis usando lente, luz e modo retrato.',
    deep: [
      'Distância e lente definem as proporções do rosto. Fotografar de muito perto com a lente principal aumenta o nariz e afasta as orelhas. Use a tele (2x ou 3x) e afaste-se alguns passos. A altura da câmera também importa: na altura dos olhos é neutro; acima, a pessoa parece menor; abaixo, mais imponente.',
      'O modo retrato calcula um mapa de profundidade e desfoca o fundo. Ele erra em cabelo, óculos e objetos vazados. Ajustar a "abertura" virtual para algo moderado (f/4 a f/5.6) costuma parecer mais natural do que o máximo.',
    ],
    steps: ['Posicione a pessoa de frente para uma janela, de lado para a parede.', 'Use a lente 2x ou 3x a cerca de 1,5–2 m.', 'Foque no olho mais próximo.', 'Converse e fotografe em sequência para pegar expressões naturais.', 'Ajuste o desfoque do modo retrato depois, na galeria.'],
    mistakes: ['Usar a ultra-angular perto do rosto.', 'Colocar a pessoa de costas para a luz sem compensar.', 'Deixar o desfoque no máximo e cortar fios de cabelo.'],
    quiz: { q: 'Qual lente deixa as proporções do rosto mais naturais?', options: ['Ultra-angular bem perto', 'Tele (2x–3x) a uma distância maior', 'Qualquer uma, desde que use o modo retrato'], answer: 1, why: 'Afastar-se com a tele evita a distorção de perspectiva no rosto.' },
  },
  paisagens: {
    goal: 'Criar paisagens com profundidade, céu bem exposto e horizonte reto.',
    deep: [
      'Paisagens fortes têm três camadas: primeiro plano (pedras, flores, uma pessoa), plano médio e fundo. Esse arranjo cria sensação de profundidade numa imagem plana. A ultra-angular ajuda a incluir o primeiro plano, mas exige chegar bem perto dele.',
      'O horário define a foto: no meio do dia a luz é dura e as cores ficam lavadas; na hora dourada (logo após o nascer e antes do pôr do sol) as sombras são longas e a luz é quente. Aplicativos de previsão do sol ajudam a planejar.',
    ],
    steps: ['Ative o nível e alinhe o horizonte.', 'Procure um elemento de primeiro plano interessante.', 'Coloque o horizonte numa linha da grade (terço superior ou inferior).', 'Baixe a exposição até o céu ter cor.', 'Fotografe também na hora dourada e compare.'],
    mistakes: ['Horizonte torto.', 'Céu branco estourado.', 'Foto sem primeiro plano, parecendo "achatada".'],
    quiz: { q: 'O que mais ajuda a dar profundidade a uma paisagem?', options: ['Aumentar a saturação', 'Incluir um primeiro plano interessante', 'Usar zoom digital'], answer: 1, why: 'Camadas (primeiro plano, meio e fundo) criam a sensação de profundidade.' },
  },
  noturna: {
    goal: 'Fotografar à noite com nitidez, pouco ruído e luzes controladas.',
    deep: [
      'À noite o celular escolhe entre ISO alto (ruído) e velocidade lenta (tremido). O modo noite resolve parte disso juntando vários quadros durante alguns segundos; quanto mais firme o celular, mais tempo ele pode usar — com tripé, alguns aparelhos permitem exposições bem mais longas.',
      'Luzes fortes (postes, letreiros) estouram com facilidade e criam reflexos (flare) na lente. Limpar a lente, baixar a exposição e evitar fontes de luz bem no centro reduzem esses problemas.',
    ],
    steps: ['Limpe a lente — à noite, digitais viram halos.', 'Apoie o celular ou use um mini-tripé.', 'Use o modo noite e não mexa até terminar a captura.', 'Baixe a exposição para preservar letreiros e postes.', 'Fotografe na hora azul, logo após o pôr do sol, para ter céu com cor.'],
    mistakes: ['Mover o celular antes do fim da captura noturna.', 'Usar flash para paisagens noturnas.', 'Clarear demais e perder o clima da noite.'],
    quiz: { q: 'Por que a hora azul é boa para fotos de cidade?', options: ['Porque não há luz artificial', 'Porque o céu ainda tem cor e equilibra com as luzes da cidade', 'Porque o ISO fica automaticamente baixo'], answer: 1, why: 'Na hora azul o céu tem brilho e cor próximos das luzes urbanas, reduzindo o contraste.' },
  },
  'eventos-mobile': {
    goal: 'Registrar eventos com o celular sem perder momentos importantes.',
    deep: [
      'Eventos misturam luz difícil (palco, ambientes escuros) e momentos que não se repetem. A prioridade é velocidade suficiente para congelar gestos — muitas vezes vale aceitar um pouco de ruído. O modo noite e Live Photos podem atrasar o disparo; em ação, prefira o modo foto padrão ou rajada.',
      'Antecipe: discursos, brindes e entradas têm um roteiro. Posicione-se antes, com a luz a favor, e fotografe reações do público, não só o palco.',
    ],
    steps: ['Desative o flash e o modo noite para momentos rápidos.', 'Use rajada (segurar o disparo ou arrastar o botão, conforme o aparelho).', 'Posicione-se antes dos momentos-chave.', 'Fotografe detalhes: mãos, decoração, convidados.', 'Faça backup das fotos no fim do evento.'],
    mistakes: ['Usar flash no palco e achatar a cena.', 'Ficar sempre no mesmo lugar.', 'Fotografar só o palco e esquecer as pessoas.'],
    quiz: { q: 'Num momento rápido em ambiente escuro, o que priorizar?', options: ['ISO baixo a qualquer custo', 'Velocidade suficiente para congelar o gesto', 'Modo noite com exposição longa'], answer: 1, why: 'Um pouco de ruído é aceitável; um momento borrado geralmente não.' },
  },
};
