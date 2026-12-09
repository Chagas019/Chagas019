// Conteúdo aprofundado das aulas (parte 2: Composição, Iluminação, Edição e Avançada).

export const EXTRA_2 = {
  tercos: {
    goal: 'Usar a grade de terços para posicionar assunto e horizonte com equilíbrio.',
    deep: [
      'A regra dos terços divide o quadro em nove partes iguais. Colocar o assunto num dos cruzamentos e o horizonte numa das linhas costuma gerar imagens mais dinâmicas que o centro, porque cria espaço e tensão entre o assunto e o resto da cena.',
      'É uma ferramenta, não uma lei: simetria, retratos frontais e composições minimalistas muitas vezes funcionam melhor no centro. O importante é decidir a posição, e não deixar que ela aconteça por acaso.',
    ],
    steps: ['Ative a grade da câmera.', 'Coloque o olho do retratado no cruzamento superior.', 'Deixe espaço na direção do olhar ou do movimento.', 'Posicione o horizonte no terço superior (chão interessante) ou inferior (céu interessante).', 'Faça uma versão centralizada e compare.'],
    mistakes: ['Horizonte cortando a foto ao meio sem intenção.', 'Assunto olhando para a borda mais próxima, sem espaço.', 'Seguir a regra mesmo quando a simetria pede o centro.'],
    quiz: { q: 'Num retrato com a pessoa olhando para a direita, onde deixar mais espaço?', options: ['À esquerda dela', 'À direita dela, na direção do olhar', 'Acima da cabeça'], answer: 1, why: 'O espaço na direção do olhar dá "respiro" e conduz o olhar do espectador.' },
  },
  linhas: {
    goal: 'Usar linhas da cena para conduzir o olhar até o assunto.',
    deep: [
      'Estradas, trilhos, cercas, muros e rios são linhas-guia. Quando partem da borda do quadro e apontam para o assunto, levam o olhar até ele. Linhas diagonais transmitem movimento; horizontais, calma; verticais, força e altura.',
      'A ultra-angular e uma posição baixa exageram as linhas que saem do primeiro plano. Linhas que convergem para um ponto de fuga criam forte sensação de profundidade.',
    ],
    steps: ['Encontre uma linha (calçada, corrimão, estrada).', 'Abaixe o celular para perto do chão.', 'Faça a linha começar num canto inferior.', 'Coloque o assunto onde a linha termina.', 'Teste a ultra-angular para exagerar o efeito.'],
    mistakes: ['Linhas que levam o olhar para fora da foto.', 'Linhas que atravessam o assunto.', 'Ignorar linhas tortas que deveriam ser retas.'],
    quiz: { q: 'Que tipo de linha costuma transmitir movimento?', options: ['Horizontal', 'Diagonal', 'Nenhuma'], answer: 1, why: 'Diagonais criam dinamismo e sensação de deslocamento.' },
  },
  simetria: {
    goal: 'Criar imagens simétricas precisas e saber quando quebrar a simetria.',
    deep: [
      'Simetria funciona em arquitetura, reflexos e padrões. Ela exige precisão: o celular centralizado, nivelado e paralelo ao assunto. Um pequeno desvio faz a imagem parecer errada em vez de intencional.',
      'Uma quebra deliberada — uma pessoa num lado, uma janela acesa — dá um ponto de interesse dentro da ordem.',
    ],
    steps: ['Centralize-se exatamente no eixo do assunto.', 'Use a grade e o nível.', 'Mantenha o celular reto (sem inclinar para cima).', 'Em reflexos, abaixe a câmera perto da água.', 'Procure um elemento que quebre a simetria.'],
    mistakes: ['Ficar um pouco fora do eixo.', 'Inclinar o celular e criar linhas convergentes.', 'Simetria sem nenhum ponto de interesse.'],
    quiz: { q: 'O que mais estraga uma composição simétrica?', options: ['Usar a grade', 'Estar levemente fora do eixo', 'Fotografar arquitetura'], answer: 1, why: 'A simetria depende de precisão; pequenos desvios parecem erro.' },
  },
  perspectiva: {
    goal: 'Mudar a altura e o ângulo da câmera para contar histórias diferentes.',
    deep: [
      'O ponto de vista muda a relação de poder e a leitura da cena. De baixo, prédios e pessoas parecem grandes; de cima, mostra padrões e contexto; na altura dos olhos, cria proximidade.',
      'A maioria das fotos é feita na altura do peito, o que as torna previsíveis. Abaixar-se, subir em algo ou fotografar de cima (flat lay) são formas simples de surpreender.',
    ],
    steps: ['Fotografe o mesmo assunto de três alturas: chão, olhos e de cima.', 'Teste a ultra-angular bem perto do chão.', 'Para crianças e animais, abaixe-se ao nível deles.', 'Compare a sensação de cada versão.', 'Escolha a que melhor conta a história.'],
    mistakes: ['Fotografar tudo na altura do peito.', 'Fotografar crianças de cima para baixo.', 'Inclinar sem intenção e entortar verticais.'],
    quiz: { q: 'Fotografar de baixo para cima tende a…', options: ['Diminuir o assunto', 'Engrandecer o assunto', 'Não mudar nada'], answer: 1, why: 'O ângulo baixo faz o assunto parecer maior e mais imponente.' },
  },
  enquadramento: {
    goal: 'Usar molduras naturais para isolar e destacar o assunto.',
    deep: [
      'Portas, janelas, arcos, galhos e túneis criam um "quadro dentro do quadro". A moldura direciona o olhar e adiciona profundidade, porque cria uma camada à frente do assunto.',
      'A moldura pode estar escura ou desfocada; o importante é que ela não dispute atenção com o assunto.',
    ],
    steps: ['Procure uma abertura (porta, janela, galhos).', 'Posicione o assunto dentro dela.', 'Exponha para o assunto, não para a moldura.', 'Teste a moldura desfocada, bem perto da lente.', 'Verifique se a moldura não corta partes importantes.'],
    mistakes: ['Moldura mais chamativa que o assunto.', 'Exposição feita na moldura escura, estourando o assunto.', 'Moldura torta.'],
    quiz: { q: 'Qual o papel da moldura natural?', options: ['Decorar a borda', 'Direcionar o olhar para o assunto e criar profundidade', 'Esconder defeitos'], answer: 1, why: 'Ela conduz o olhar e adiciona uma camada à cena.' },
  },
  'profundidade-comp': {
    goal: 'Construir camadas para transformar cenas planas em imagens com volume.',
    deep: [
      'Uma foto é bidimensional; a sensação de profundidade vem de pistas: sobreposição de objetos, diferença de tamanho, nitidez variável, perspectiva aérea (o fundo mais claro e azulado pela atmosfera) e linhas convergentes.',
      'Combinar um primeiro plano próximo, um assunto no plano médio e um fundo distante é a forma mais confiável de criar volume.',
    ],
    steps: ['Procure algo para o primeiro plano.', 'Coloque o assunto no plano médio.', 'Inclua um fundo que dê contexto.', 'Aproxime-se do primeiro plano com a ultra-angular.', 'Verifique se as camadas não se misturam.'],
    mistakes: ['Tudo no mesmo plano.', 'Primeiro plano sem relação com a cena.', 'Camadas sobrepostas confusas.'],
    quiz: { q: 'Qual destas é uma pista de profundidade?', options: ['Objetos se sobrepondo', 'Aumentar a nitidez geral', 'Usar formato 1:1'], answer: 0, why: 'Sobreposição indica o que está na frente e atrás.' },
  },
  'espaco-negativo': {
    goal: 'Usar áreas vazias para dar destaque, calma e respiro ao assunto.',
    deep: [
      'Espaço negativo é a área ao redor do assunto sem elementos que chamem atenção: céu, parede, água, neblina. Quanto mais espaço, mais o assunto pequeno se destaca e mais a imagem comunica isolamento ou tranquilidade.',
      'Esse tipo de composição também é útil para quem cria conteúdo: o espaço vazio pode receber texto em capas e anúncios.',
    ],
    steps: ['Escolha um assunto simples.', 'Procure um fundo limpo.', 'Deixe o assunto ocupar uma parte pequena do quadro.', 'Coloque-o num terço, olhando para o espaço.', 'Simplifique: retire tudo o que distrai.'],
    mistakes: ['Fundo com pequenos detalhes que distraem.', 'Assunto pequeno demais a ponto de sumir.', 'Espaço vazio sem intenção.'],
    quiz: { q: 'O espaço negativo serve principalmente para…', options: ['Preencher a foto', 'Destacar o assunto e dar respiro', 'Aumentar a nitidez'], answer: 1, why: 'O vazio ao redor faz o assunto chamar atenção.' },
  },
  'luz-natural': {
    goal: 'Ler a luz do dia: direção, qualidade e cor em cada horário.',
    deep: [
      'Luz dura vem de uma fonte pequena em relação ao assunto (sol direto) e cria sombras marcadas. Luz suave vem de uma fonte grande (céu nublado, janela grande, sombra aberta) e cria transições graduais. A suavidade depende do tamanho aparente da fonte, não da potência.',
      'Ao longo do dia a luz muda: dourada e lateral após o nascer e antes do pôr do sol; dura e de cima ao meio-dia; azul e suave depois do pôr do sol. Fotografar o mesmo lugar em horários diferentes é um ótimo exercício.',
    ],
    steps: ['Observe as sombras: marcadas (luz dura) ou suaves?', 'Ao meio-dia, leve o retratado para a sombra aberta.', 'Use uma janela grande como fonte de luz suave.', 'Fotografe o mesmo local às 8h, 12h e 17h.', 'Compare cor, sombras e textura.'],
    mistakes: ['Retratos ao meio-dia sob sol direto.', 'Achar que nublado é sempre ruim.', 'Ignorar a direção da luz.'],
    quiz: { q: 'O que torna uma luz suave?', options: ['Ser fraca', 'Vir de uma fonte grande em relação ao assunto', 'Ser amarela'], answer: 1, why: 'Fontes grandes envolvem o assunto e criam sombras graduais.' },
  },
  'luz-artificial': {
    goal: 'Aproveitar lâmpadas, LEDs e letreiros como fonte de luz criativa.',
    deep: [
      'Luz artificial varia muito em cor e qualidade. Lâmpadas de baixa qualidade podem ter índice de reprodução de cor (IRC/CRI) baixo e deixar a pele esverdeada ou sem vida. Lâmpadas fluorescentes e alguns LEDs piscam e podem causar faixas na foto em velocidades altas.',
      'Letreiros e neons criam cor e clima. Painéis de LED com ajuste de temperatura são uma boa primeira compra para retratos e produtos em casa.',
    ],
    steps: ['Identifique a cor de cada lâmpada do ambiente.', 'Apague as luzes que conflitam com a principal.', 'Aproxime o assunto da fonte para suavizar e clarear.', 'Se surgirem faixas, use velocidade mais lenta (1/50 ou 1/60 s).', 'Ajuste o balanço de branco para a fonte principal.'],
    mistakes: ['Misturar luzes de cores muito diferentes sem intenção.', 'Usar a luz do teto, que cria sombras nos olhos.', 'Ignorar faixas de cintilação.'],
    quiz: { q: 'Faixas horizontais escuras na foto sob LED geralmente indicam…', options: ['Lente suja', 'Cintilação da luz com velocidade alta', 'Pouca memória'], answer: 1, why: 'Muitas lâmpadas piscam; velocidades altas capturam essas variações.' },
  },
  contraluz: {
    goal: 'Fotografar contra a luz criando silhuetas, contornos luminosos e brilho.',
    deep: [
      'No contraluz a fonte está atrás do assunto. Exponha para o céu e o assunto vira silhueta; exponha para o assunto e o céu estoura — a menos que você ilumine a frente (rebatedor, flash suave ou luz ambiente).',
      'Contraluz baixo, na hora dourada, cria um contorno de luz nos cabelos (rim light) e um brilho atmosférico. O flare da lente pode ser bonito ou atrapalhar; mudar um pouco o ângulo controla isso.',
    ],
    steps: ['Coloque o sol atrás do assunto.', 'Para silhueta, toque no céu e baixe a exposição.', 'Para ver o rosto, toque no rosto e aceite o céu claro, ou use um rebatedor.', 'Esconda parte do sol atrás do assunto para reduzir o flare.', 'Busque formas reconhecíveis para as silhuetas.'],
    mistakes: ['Silhuetas com formas sobrepostas e confusas.', 'Expor para o meio-termo e ficar sem céu e sem rosto.', 'Olhar diretamente para o sol pela câmera por muito tempo.'],
    quiz: { q: 'Para criar uma silhueta, você deve expor para…', options: ['O assunto', 'O céu', 'O chão'], answer: 1, why: 'Expondo para o céu claro, o assunto fica escuro, formando a silhueta.' },
  },
  'luz-lateral': {
    goal: 'Usar a luz de lado para revelar textura, volume e dramatismo.',
    deep: [
      'Quando a luz chega de lado, cada relevo projeta sombra. Isso revela textura (pedra, madeira, pele) e dá volume ao rosto. Quanto mais rasante, mais textura aparece.',
      'Em retratos, luz lateral pura divide o rosto ao meio (split light). Girar a pessoa um pouco em direção à luz suaviza o efeito.',
    ],
    steps: ['Coloque o assunto ao lado de uma janela.', 'Fotografe com a luz a 90° em relação à câmera.', 'Gire o assunto aos poucos em direção à luz.', 'Use um papel branco do lado oposto para clarear as sombras.', 'Compare com a luz frontal.'],
    mistakes: ['Sombras tão escuras que escondem o olho.', 'Luz frontal em superfícies texturizadas (fica tudo plano).', 'Fundo mais iluminado que o assunto.'],
    quiz: { q: 'Por que a luz lateral revela textura?', options: ['Porque é mais forte', 'Porque cada relevo projeta sombra', 'Porque é mais quente'], answer: 1, why: 'A sombra de cada saliência torna a textura visível.' },
  },
  temperatura: {
    goal: 'Usar a cor da luz para criar clima: quente, frio ou contraste entre os dois.',
    deep: [
      'Cores quentes (laranja, amarelo) transmitem aconchego e nostalgia; cores frias (azul, ciano), calma, distância ou solidão. A hora azul combina céu frio com luzes quentes da cidade, um contraste complementar muito usado.',
      'Corrigir tudo para neutro nem sempre é o melhor: o tom quente do pôr do sol é parte da cena. Decida se a cor deve ser fiel ou expressiva.',
    ],
    steps: ['Fotografe a mesma cena no pôr do sol com WB automático e com WB fixo em luz do dia.', 'Fotografe na hora azul com luzes da cidade.', 'Teste deixar um retrato um pouco mais quente.', 'Observe como a cor muda a emoção.', 'Mantenha a pele com aparência saudável.'],
    mistakes: ['Neutralizar o pôr do sol até ele perder a cor.', 'Pele azulada por WB frio demais.', 'Mudar a temperatura de cada foto de uma série.'],
    quiz: { q: 'Que sensação tons frios costumam transmitir?', options: ['Aconchego', 'Calma ou distância', 'Urgência'], answer: 1, why: 'Azuis e cianos são associados a calma, frio e distância.' },
  },
  sombras: {
    goal: 'Tratar as sombras como parte da composição, não como defeito.',
    deep: [
      'Sombras criam forma, mistério e padrões. Luz dura do sol gera sombras nítidas que podem virar o assunto da foto: grades, folhas, pessoas projetadas na parede.',
      'Para que a sombra apareça bem, exponha para as áreas iluminadas e deixe a sombra escura. Clarear demais as sombras na edição elimina o contraste que dá força à imagem.',
    ],
    steps: ['Procure padrões de sombra em paredes e escadas no fim da tarde.', 'Exponha para a parte iluminada.', 'Inclua uma pessoa passando pela luz.', 'Converta uma versão para preto e branco.', 'Compare a força do contraste.'],
    mistakes: ['Subir sombras até a foto ficar cinza.', 'Expor para a sombra e estourar a luz.', 'Ignorar sombras que cruzam rostos sem intenção.'],
    quiz: { q: 'Para destacar um padrão de sombras, você deve expor para…', options: ['A área iluminada', 'A sombra', 'O céu'], answer: 0, why: 'Assim a luz fica com detalhe e a sombra permanece escura e marcada.' },
  },
  'retratos-luz': {
    goal: 'Reconhecer e reproduzir os principais esquemas de luz para retratos.',
    deep: [
      'Esquemas clássicos com uma luz: frontal/borboleta (luz à frente e acima, sombra pequena sob o nariz); loop (luz a cerca de 30–45°, pequena sombra do nariz voltada para a bochecha); Rembrandt (luz a cerca de 45° e acima, formando um triângulo de luz na bochecha do lado da sombra); e split (luz a 90°, metade do rosto iluminada).',
      'Todos podem ser feitos com uma janela: basta mudar a posição da pessoa em relação a ela. Um rebatedor (papel, isopor, parede clara) controla a profundidade das sombras.',
    ],
    steps: ['Coloque a pessoa de frente para a janela: luz borboleta.', 'Gire-a cerca de 30°: loop.', 'Gire até ver o triângulo de luz na bochecha: Rembrandt.', 'Gire até 90°: split.', 'Use um rebatedor do lado da sombra e compare.'],
    mistakes: ['Luz do teto criando olheiras.', 'Sem brilho nos olhos (catchlight).', 'Sombras tão duras que escondem expressão.'],
    quiz: { q: 'Qual esquema forma um pequeno triângulo de luz na bochecha do lado da sombra?', options: ['Borboleta', 'Rembrandt', 'Split'], answer: 1, why: 'O triângulo de luz é a marca da iluminação Rembrandt.' },
  },
  'ed-exposicao': {
    goal: 'Ajustar exposição, realces, sombras, brancos e pretos na edição.',
    deep: [
      'Exposição move todo o histograma. Realces e sombras atuam em faixas específicas. Brancos e pretos definem os pontos extremos e, com eles, o contraste global. Uma ordem prática: exposição → realces → sombras → brancos/pretos.',
      'Arquivos JPEG/HEIF têm pouca margem: puxar muito as sombras revela ruído e faixas. Com RAW a margem é maior. Edite olhando o histograma e desconfie da tela com brilho máximo.',
    ],
    steps: ['Abra a foto no editor e ative o histograma, se houver.', 'Ajuste a exposição geral.', 'Baixe os realces para recuperar o céu.', 'Suba as sombras com moderação.', 'Defina brancos e pretos até a imagem ter "corpo".'],
    mistakes: ['Subir sombras ao máximo (efeito HDR artificial).', 'Editar com o brilho da tela no máximo.', 'Recuperar realces que já estouraram na captura.'],
    quiz: { q: 'Qual ajuste recupera detalhes num céu claro?', options: ['Subir sombras', 'Baixar realces', 'Subir saturação'], answer: 1, why: 'O controle de realces atua nas áreas claras da imagem.' },
  },
  contraste: {
    goal: 'Controlar contraste global e local para dar força e clareza à imagem.',
    deep: [
      'Contraste global é a diferença entre claros e escuros na foto inteira. Contraste local (claridade, textura, estrutura) atua em bordas e detalhes médios. Exagerar no local cria halos e aparência "crocante".',
      'No preto e branco o contraste é ainda mais importante, porque a cor deixa de separar os elementos.',
    ],
    steps: ['Aumente o contraste global aos poucos.', 'Teste textura/claridade em +10 a +20.', 'Compare com o original (antes/depois).', 'Faça uma versão em preto e branco.', 'Reduza se aparecerem halos.'],
    mistakes: ['Claridade no máximo em retratos.', 'Contraste alto que esmaga sombras.', 'Não comparar com o original.'],
    quiz: { q: 'O que o controle de "claridade" ajusta principalmente?', options: ['A cor', 'O contraste nos tons médios e bordas', 'A resolução'], answer: 1, why: 'Claridade é um contraste local nos meios-tons.' },
  },
  curvas: {
    goal: 'Usar a ferramenta de curvas para ajustar tons com precisão.',
    deep: [
      'A curva relaciona o brilho de entrada (eixo horizontal) com o de saída (vertical). Uma curva em "S" suave aumenta o contraste; levantar o ponto preto cria o aspecto "desbotado"; ajustar canais RGB separados muda a cor por faixa tonal.',
      'Pequenos movimentos já causam grande efeito. Use pontos para travar áreas que não devem mudar.',
    ],
    steps: ['Abra Curvas no editor (Lightroom, Snapseed, VSCO ou nativo).', 'Crie um S suave: abaixe as sombras e suba os realces.', 'Levante levemente o ponto preto para um visual mate.', 'No canal azul, suba as sombras para esfriá-las.', 'Compare antes e depois.'],
    mistakes: ['Curvas extremas que criam faixas.', 'Mudar canais de cor sem referência neutra.', 'Usar curva e contraste fortes ao mesmo tempo.'],
    quiz: { q: 'Uma curva em "S" suave produz…', options: ['Menos contraste', 'Mais contraste', 'Foto em preto e branco'], answer: 1, why: 'Escurece sombras e clareia realces, aumentando o contraste.' },
  },
  hsl: {
    goal: 'Ajustar matiz, saturação e luminância de cores específicas.',
    deep: [
      'HSL separa cada faixa de cor (vermelho, laranja, amarelo, verde, azul…) em três controles: matiz (que cor é), saturação (intensidade) e luminância (claridade). Dá para escurecer só o azul do céu ou suavizar só o verde da vegetação.',
      'Em retratos, os tons de pele ficam principalmente no laranja. Mexa nele com cuidado: pequenas mudanças alteram muito a aparência da pele.',
    ],
    steps: ['Abra a ferramenta HSL/Cor.', 'Escureça a luminância do azul para dar peso ao céu.', 'Reduza a saturação do verde se estiver artificial.', 'Ajuste levemente o laranja em retratos.', 'Compare com o original.'],
    mistakes: ['Saturação geral no máximo.', 'Pele laranja ou acinzentada.', 'Céu escurecido com halos nas bordas.'],
    quiz: { q: 'Qual canal mais afeta o tom de pele?', options: ['Azul', 'Laranja', 'Verde'], answer: 1, why: 'A maioria dos tons de pele está na faixa do laranja.' },
  },
  'color-grading': {
    goal: 'Criar uma identidade de cor aplicando tons diferentes em sombras, meios-tons e realces.',
    deep: [
      'Color grading é dar uma intenção estética à cor, depois da correção. Uma combinação clássica do cinema é sombras frias e realces quentes (azul-petróleo e laranja), porque a pele fica quente sobre um fundo frio.',
      'Para manter consistência em uma série, salve o ajuste como predefinição (preset) e aplique em todas as fotos, corrigindo só a exposição de cada uma.',
    ],
    steps: ['Corrija primeiro exposição e balanço de branco.', 'Na ferramenta de gradação, aplique um tom frio nas sombras.', 'Aplique um tom quente nos realces.', 'Ajuste o equilíbrio entre os dois.', 'Salve como predefinição.'],
    mistakes: ['Fazer gradação antes de corrigir a cor.', 'Aplicar intensidade alta e deixar a pele artificial.', 'Usar um estilo diferente em cada foto da série.'],
    quiz: { q: 'Qual a diferença entre correção de cor e color grading?', options: ['Nenhuma', 'Correção torna a cor fiel; grading dá uma intenção estética', 'Grading só funciona em vídeo'], answer: 1, why: 'Primeiro se corrige, depois se cria o estilo.' },
  },
  'ed-temperatura': {
    goal: 'Corrigir dominantes de cor com temperatura e matiz na edição.',
    deep: [
      'Temperatura ajusta o eixo azul–amarelo; matiz (tint), o eixo verde–magenta. Luzes fluorescentes deixam a cena esverdeada, e telas e LEDs baratos podem puxar para o magenta. O conta-gotas de balanço de branco, clicado numa área neutra (cinza ou branca), resolve a maior parte dos casos.',
      'Neve, papel e paredes brancas são ótimas referências. Em JPEG o ajuste tem limite; em RAW você pode escolher a temperatura como se tivesse definido na captura.',
    ],
    steps: ['Use o conta-gotas numa área branca ou cinza.', 'Ajuste a temperatura para o clima desejado.', 'Corrija o matiz se a pele estiver verde ou magenta.', 'Compare com uma foto de referência da mesma cena.', 'Aplique o mesmo ajuste às fotos da mesma luz.'],
    mistakes: ['Neve azulada ou amarelada sem intenção.', 'Clicar o conta-gotas numa área colorida.', 'Ignorar o matiz e deixar a pele esverdeada.'],
    quiz: { q: 'Uma foto sob luz fluorescente ficou esverdeada. Qual controle corrige?', options: ['Temperatura', 'Matiz (tint) em direção ao magenta', 'Nitidez'], answer: 1, why: 'O matiz controla o eixo verde–magenta.' },
  },
  nitidez: {
    goal: 'Aplicar nitidez na medida certa, conforme o destino da foto.',
    deep: [
      'Nitidez por software aumenta o contraste nas bordas; ela não cria detalhes que não foram registrados. Celulares já aplicam nitidez no processamento, então a edição deve ser moderada.',
      'A quantidade ideal depende do destino: telas pequenas pedem um pouco mais; impressão pede ajuste avaliado em 100%. Use máscara para aplicar nitidez só nas bordas e não no ruído do céu ou da pele.',
    ],
    steps: ['Amplie a foto em 100%.', 'Aplique nitidez aos poucos.', 'Use a máscara (se houver) para proteger áreas lisas.', 'Avalie no tamanho de exibição final.', 'Reduza se surgirem halos brancos nas bordas.'],
    mistakes: ['Nitidez forte em pele.', 'Tentar salvar uma foto fora de foco.', 'Avaliar só na tela pequena.'],
    quiz: { q: 'A nitidez na edição consegue recuperar uma foto fora de foco?', options: ['Sim, totalmente', 'Não; ela só aumenta o contraste nas bordas existentes', 'Só em RAW'], answer: 1, why: 'Detalhe que não foi registrado não pode ser criado pela nitidez.' },
  },
  exportacao: {
    goal: 'Exportar no tamanho, formato e qualidade certos para cada uso.',
    deep: [
      'Para redes sociais, exporte no tamanho usado pela plataforma (o lado maior geralmente entre 1080 e 2048 px) para evitar recompressão agressiva. Para impressão, a referência comum é 300 pixels por polegada no tamanho final.',
      'JPEG com qualidade entre 80% e 90% equilibra tamanho e qualidade. Use o espaço de cor sRGB para internet; outros perfis podem deixar as cores apagadas em navegadores e apps.',
    ],
    steps: ['Defina o destino (rede social, site ou impressão).', 'Escolha o tamanho do lado maior.', 'Exporte em JPEG, qualidade 80–90%, sRGB.', 'Para impressão, calcule: centímetros ÷ 2,54 × 300 = pixels.', 'Confira a foto exportada no aparelho de destino.'],
    mistakes: ['Enviar arquivos enormes e deixar a plataforma comprimir.', 'Exportar em perfil de cor amplo para a web.', 'Imprimir com resolução baixa.'],
    quiz: { q: 'Quantos pixels são necessários no lado maior para imprimir 15 cm a 300 ppi?', options: ['Cerca de 600 px', 'Cerca de 1.770 px', 'Cerca de 4.500 px'], answer: 1, why: '15 ÷ 2,54 × 300 ≈ 1.772 pixels.' },
  },
  eventos: {
    goal: 'Planejar e executar a cobertura de um evento do início ao fim.',
    deep: [
      'Uma boa cobertura conta a história: ambiente e detalhes, chegada das pessoas, momentos principais, reações e encerramento. Fale com o organizador antes para conhecer o roteiro e as fotos obrigatórias.',
      'Prepare o equipamento: bateria carregada, carregador portátil, espaço livre e lente limpa. Em locais escuros, aproxime-se da luz disponível em vez de subir o ISO ao extremo.',
    ],
    steps: ['Peça o roteiro e a lista de fotos obrigatórias.', 'Chegue cedo e fotografe o ambiente vazio.', 'Durante o evento, alterne planos gerais, médios e detalhes.', 'Antecipe os momentos-chave e posicione-se antes.', 'Faça backup no mesmo dia.'],
    mistakes: ['Chegar em cima da hora.', 'Fotografar só planos gerais.', 'Não fazer backup.'],
    quiz: { q: 'Qual a melhor forma de não perder momentos-chave?', options: ['Fotografar sem parar', 'Conhecer o roteiro e se posicionar antes', 'Usar sempre zoom digital'], answer: 1, why: 'Antecipação é mais eficaz que volume de fotos.' },
  },
  arquitetura: {
    goal: 'Fotografar construções com verticais retas e composição limpa.',
    deep: [
      'Inclinar o celular para cima faz as linhas verticais convergirem, e o prédio parece cair para trás. Para evitar, mantenha o celular nivelado e afaste-se, ou corrija a perspectiva na edição (ferramenta de geometria/perspectiva), lembrando que a correção recorta a imagem.',
      'Luz lateral revela volume e textura da fachada. Céu limpo ou nuvens com textura ajudam a destacar a silhueta do prédio.',
    ],
    steps: ['Mantenha o celular reto (use o nível).', 'Afaste-se para caber o prédio sem inclinar.', 'Fotografe quando o sol bater de lado na fachada.', 'Corrija verticais na edição, se necessário.', 'Procure detalhes: padrões, texturas e repetições.'],
    mistakes: ['Prédios "caindo" para trás.', 'Fotografar com sol frontal e achatar o volume.', 'Ultra-angular com distorção nas bordas sem corrigir.'],
    quiz: { q: 'Por que as verticais convergem em fotos de prédios?', options: ['Defeito da lente', 'Porque o celular foi inclinado para cima', 'Por causa do HDR'], answer: 1, why: 'Inclinar a câmera em relação às verticais cria a convergência.' },
  },
  produtos: {
    goal: 'Fotografar produtos com luz controlada, fundo limpo e cores fiéis.',
    deep: [
      'Para produtos, o objetivo é mostrar forma, textura e cor reais. Fundo branco ou neutro, luz suave e grande (janela com cortina ou softbox) e um rebatedor resolvem a maioria dos casos. Objetos brilhantes refletem tudo ao redor: controle os reflexos posicionando superfícies brancas e pretas.',
      'Use a lente tele (2x) para reduzir distorção e mantenha a mesma luz e ângulo em toda a linha de produtos, para dar consistência ao catálogo.',
    ],
    steps: ['Monte um fundo infinito com uma cartolina curvada.', 'Posicione o produto perto de uma janela com luz suave.', 'Coloque um rebatedor branco do lado oposto.', 'Use a tele, o celular apoiado e o temporizador.', 'Ajuste o balanço de branco com uma referência branca.'],
    mistakes: ['Ultra-angular perto do produto (distorção).', 'Cores diferentes das reais.', 'Reflexos de objetos do ambiente no produto.'],
    quiz: { q: 'Qual lente distorce menos um produto pequeno?', options: ['Ultra-angular bem perto', 'Tele (2x) um pouco mais afastada', 'Câmera frontal'], answer: 1, why: 'Afastar-se e usar a tele reduz a distorção de perspectiva.' },
  },
  'retratos-av': {
    goal: 'Dirigir pessoas e combinar luz, pose e fundo em retratos profissionais.',
    deep: [
      'Direção é tão importante quanto técnica. Dê instruções simples e positivas, mostre a pose você mesmo e mantenha a conversa. Pequenos ajustes fazem diferença: peso numa perna, ombros levemente virados, queixo um pouco à frente e para baixo.',
      'Escolha o fundo antes: ele deve complementar a pessoa em cor e contraste. Distância entre pessoa e fundo ajuda a separar e permite iluminar os dois de forma independente.',
    ],
    steps: ['Escolha o fundo e a luz antes de posicionar a pessoa.', 'Dê instruções curtas e demonstre as poses.', 'Varie planos: rosto, meio corpo e corpo inteiro.', 'Fotografe entre as poses para pegar momentos naturais.', 'Revise e mostre algumas fotos para gerar confiança.'],
    mistakes: ['Silêncio durante a sessão.', 'Cortar pessoas nas articulações (pulsos, joelhos).', 'Fundo com elementos "saindo" da cabeça.'],
    quiz: { q: 'Onde evitar cortar uma pessoa no enquadramento?', options: ['No meio da coxa', 'Nas articulações, como joelhos e pulsos', 'Acima da cabeça'], answer: 1, why: 'Cortes nas articulações dão a impressão de membros amputados.' },
  },
  documental: {
    goal: 'Contar histórias reais com ética, discrição e sequência.',
    deep: [
      'A fotografia documental busca registrar a realidade sem encenar. Isso exige tempo, proximidade e respeito. Em muitos lugares, publicar a imagem de alguém identificável exige autorização, principalmente para uso comercial; em situações sensíveis, pergunte antes ou preserve a identidade.',
      'Uma história se conta em sequência: planos de contexto, personagens, detalhes e momentos de ação. Pense em ensaios de 8 a 12 fotos.',
    ],
    steps: ['Escolha um tema próximo de você.', 'Passe tempo no local antes de fotografar.', 'Peça autorização quando a pessoa for o foco da imagem.', 'Fotografe contexto, personagens, detalhes e ação.', 'Edite uma sequência de 8 a 12 fotos.'],
    mistakes: ['Encenar e apresentar como espontâneo.', 'Publicar imagens sensíveis sem consentimento.', 'Mostrar fotos soltas sem narrativa.'],
    quiz: { q: 'O que diferencia um ensaio documental de fotos soltas?', options: ['A resolução', 'A sequência que conta uma história', 'O uso de filtros'], answer: 1, why: 'O ensaio organiza imagens numa narrativa coerente.' },
  },
  criativa: {
    goal: 'Experimentar técnicas criativas com intenção: movimento, reflexos e exposições longas.',
    deep: [
      'Técnicas criativas incluem movimento intencional da câmera (ICM), panning (acompanhar o assunto com velocidade lenta), reflexos em poças e vidros, fotografar através de objetos (vidro, tecido, plástico) e exposições longas com luz.',
      'O segredo é a repetição: essas técnicas têm alta taxa de erro. Faça muitas tentativas e escolha poucas.',
    ],
    steps: ['Panning: acompanhe uma bicicleta com 1/30 s.', 'ICM: mova o celular na vertical durante uma exposição longa em árvores.', 'Reflexo: abaixe o celular perto de uma poça.', 'Fotografe através de um copo ou plástico perto da lente.', 'Escolha as 3 melhores de cada técnica.'],
    mistakes: ['Desistir depois de poucas tentativas.', 'Usar a técnica sem relação com o assunto.', 'Movimento sem nenhuma área de referência.'],
    quiz: { q: 'No panning, o que deve ficar relativamente nítido?', options: ['O fundo', 'O assunto em movimento', 'Nada'], answer: 1, why: 'A câmera acompanha o assunto, que fica nítido sobre um fundo borrado.' },
  },
  identidade: {
    goal: 'Construir um estilo reconhecível e um portfólio coerente.',
    deep: [
      'Identidade visual vem de escolhas repetidas: temas, cores, tipo de luz, enquadramentos e edição. Fotógrafos reconhecíveis limitam essas escolhas de propósito.',
      'Um portfólio forte tem poucas imagens excelentes e coerentes entre si, não muitas imagens boas e desconectadas. Revise com frequência e retire o que não representa mais o seu trabalho.',
    ],
    steps: ['Separe suas 30 fotos favoritas.', 'Identifique padrões: temas, cores e luz.', 'Crie uma predefinição de edição baseada nesses padrões.', 'Monte uma seleção de 12 fotos coerentes.', 'Peça opinião e revise a cada três meses.'],
    mistakes: ['Usar um filtro diferente em cada foto.', 'Portfólio grande demais e irregular.', 'Copiar o estilo de outra pessoa sem adaptar.'],
    quiz: { q: 'O que torna um portfólio mais forte?', options: ['Muitas fotos variadas', 'Poucas fotos excelentes e coerentes', 'Fotos com filtros diferentes'], answer: 1, why: 'Coerência e qualidade comunicam um estilo.' },
  },
};
