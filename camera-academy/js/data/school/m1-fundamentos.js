// Módulo 01 — Fundamentos da fotografia com celular.
// Formato de cada aula: ver js/data/school/index.js.
import { q } from './helpers.js';

export default {
  id: 'fundamentos', n: '01', title: 'Fundamentos da fotografia com celular', desc: 'Como a câmera do seu celular transforma luz em foto — e quais controles você tem na mão: toque, brilho, lentes, modo Pro e cor.',
  lessons: [
    {
      id: 'introducao', title: 'Fotografia com celular: o que depende de você', minutes: 14, level: 'Iniciante', free: true,
      goal: 'Entender o que o celular faz sozinho ao fotografar e quais decisões continuam sendo suas: luz, momento, lente, distância e enquadramento.',
      intro: [
        'A palavra fotografia vem do grego e significa “escrever com a luz”. Antes de existir qualquer câmera, já se conhecia a câmara escura: um quarto ou caixa fechada com um pequeno furo, por onde a luz entra e projeta na parede oposta uma imagem invertida da cena lá fora. Toda câmera — inclusive a do seu celular — continua sendo uma câmara escura, só que com uma lente no lugar do furo e um sensor no lugar da parede.',
        'O que mudou ao longo de quase dois séculos foi o material que registra a luz. Em 1826–1827, Nicéphore Niépce fez a fotografia mais antiga que se conhece, com horas de exposição. Em 1839 o daguerreótipo tornou o processo público; depois vieram o negativo em papel, o filme em rolo (que popularizou a fotografia com câmeras portáteis) e, a partir dos anos 1970–1990, os sensores digitais. Em 2000 surgiram os primeiros celulares com câmera e, em pouco mais de uma década, eles se tornaram as câmeras mais usadas do planeta.',
      ],
      technical: [
        'Quando você toca no botão, o celular já fez muito trabalho: mediu a luz da cena, escolheu ISO e velocidade, focou e, em muitos casos, gravou vários quadros antes e depois do toque. Depois ele junta esses quadros, reduz ruído, equilibra céu e sombras (HDR) e aplica cor e nitidez. Isso se chama fotografia computacional.',
        'O que o celular não decide por você: de onde vem a luz (você pode mudar de lugar ou esperar outro horário), o momento do clique, qual câmera usar (0,5x, 1x ou tele), a distância até o assunto, a altura do aparelho e o que entra ou fica fora do quadro. São essas escolhas que fazem duas pessoas, com o mesmo celular, fazerem fotos completamente diferentes.',
        'Os controles mais importantes já estão na tela da câmera, sem precisar de modo Pro: tocar no assunto (foco e medição de luz), arrastar o controle de brilho, tocar e segurar para travar (AE/AF Lock), trocar de lente nos botões 0,5x/1x/2x e ativar a grade. Este curso ensina a usar cada um deles e, depois, o modo Pro para quem quiser controle total.',
      ],
      concepts: [
        [
          'Câmara escura',
          'Caixa fechada com uma abertura que projeta a imagem invertida da cena. É o princípio de toda câmera.',
        ],
        [
          'Exposição',
          'Quantidade de luz que forma a imagem, resultado de abertura, tempo e sensibilidade.',
        ],
        ['Composição', 'Organização dos elementos dentro do quadro.'],
        [
          'Fotografia computacional',
          'Uso de processamento (vários quadros, algoritmos) para criar a imagem final, típico dos celulares.',
        ],
      ],
      applications: [
        'Entender por que a mesma cena muda tanto conforme o horário.',
        'Saber o que o celular faz sozinho e o que depende de você.',
        'Ler qualquer foto perguntando: onde está a luz, qual é o assunto, o que foi deixado de fora.',
      ],
      diagram: 'camara-escura',
      phone: [
        [
          'Lente limpa',
          'Passe um pano de microfibra antes de fotografar: gordura do dedo deixa a foto leitosa e cria halos em luzes.',
        ],
        [
          'Grade',
          'iPhone: Ajustes → Câmera → Grade. Android: ícone de engrenagem dentro da câmera → Linhas de grade.',
        ],
        ['Toque para focar', 'Toque no assunto principal: o celular foca e mede a luz nele.'],
        [
          'Brilho',
          'Depois do toque, arraste o ícone de sol (iPhone) ou a barra de brilho (Android) para clarear ou escurecer antes de fotografar.',
        ],
        [
          'Abrir rápido',
          'iPhone: deslize para a esquerda na tela bloqueada. Muitos Android: toque duas vezes no botão lateral.',
        ],
      ],
      pro: [
        'Antes de clicar, descreva em uma frase o que a foto quer mostrar. Se não consegue, o quadro ainda está confuso.',
        'Faça várias versões mudando uma coisa por vez (distância, altura, ângulo). Comparar é a forma mais rápida de aprender.',
        'Observe a luz antes do assunto: muitas fotos boas nascem de uma luz bonita onde ainda não há nada.',
      ],
      mistakes: [
        ['Lente suja', 'Limpe a lente sempre antes de fotografar; o bolso e a mão deixam gordura nela.'],
        [
          'Usar zoom com os dedos em vez de se aproximar',
          'Dê alguns passos à frente ou troque para a lente tele; o zoom digital só recorta a imagem.',
        ],
        [
          'Assunto sempre no centro sem pensar no resto',
          'Olhe as bordas do quadro antes de clicar e decida o que deve ficar de fora.',
        ],
      ],
      exercise: { title: 'A mesma cena, dez fotos', deliver: 'dez fotos do mesmo objeto em posições diferentes em relação à janela', steps: [
        'Escolha um objeto simples (uma xícara, uma fruta).',
        'Coloque-o perto de uma janela, sem sol direto.',
        'Faça uma foto com a janela atrás do objeto, uma de lado e uma de frente.',
        'Repita mudando a altura do celular: de cima, na altura do objeto e de baixo.',
        'Compare as dez fotos e escolha a melhor.',
        'Escreva em uma frase por que ela é a melhor.',
      ] },
      challenge: 'Faça uma foto de um objeto comum da sua casa em que a luz seja a protagonista.',
      quiz: [
        q('O que significa “fotografia” na origem grega?', ['Imagem rápida', 'Escrever com a luz', 'Desenho exato'], 1, 'Foto (luz) + grafia (escrita): escrever com a luz.'),
        q('Qual é o princípio físico presente em toda câmera?', ['A câmara escura', 'O efeito estufa', 'A refração do som'], 0, 'A luz entra por uma abertura e projeta a imagem numa superfície; a lente e o sensor apenas aperfeiçoam isso.'),
        q('Quais três controles definem a exposição?', ['Foco, zoom e flash', 'Abertura, velocidade e ISO', 'Cor, contraste e nitidez'], 1, 'Abertura (quanta luz), velocidade (por quanto tempo) e ISO (quanto amplificar).'),
        q('Com o mesmo celular, o que mais diferencia duas fotos?', ['Os megapixels', 'As decisões de luz, momento e composição', 'O formato do arquivo'], 1, 'O equipamento é igual; as escolhas do fotógrafo mudam o resultado.'),
        q('O que é fotografia computacional?', ['Fotografar a tela do computador', 'Combinar quadros e algoritmos para gerar a imagem', 'Editar no computador'], 1, 'Celulares juntam vários quadros e aplicam processamento para criar a foto final.'),
      ],
      summary: [
        'Toda câmera é uma câmara escura com lente e sensor.',
        'Exposição = abertura + velocidade + ISO.',
        'Luz, momento e composição são as decisões mais importantes.',
        'O celular automatiza a técnica, mas não as escolhas.',
      ],
      resources: [
        ['Simulador do triângulo da exposição', '#/lab/triangulo'],
        ['Glossário fotográfico', '#/lab/glossario'],
        ['Câmara escura (Wikipedia)', 'https://pt.wikipedia.org/wiki/C%C3%A2mara_escura'],
      ],
    },
    {
      id: 'sensores', title: 'Como funciona a câmera do celular', minutes: 16, level: 'Iniciante', free: true,
      goal: 'Saber o que existe dentro do módulo de câmera do celular e entender por que o sensor pequeno explica ruído, céu estourado e fundo sempre nítido.',
      intro: [
        'Dentro do módulo de câmera de um celular há, em poucos milímetros, as mesmas peças de uma câmera grande: um conjunto de lentes, uma abertura, um sensor e um processador de imagem. A luz atravessa as lentes, é focada sobre o sensor e cada ponto do sensor mede quanta luz recebeu.',
        'Entender esse caminho explica limitações que você vai encontrar todos os dias: por que a foto noturna fica granulada, por que o céu estoura, por que o fundo não desfoca como numa câmera profissional e por que o celular precisa juntar vários quadros.',
      ],
      technical: [
        'Cada câmera traseira do celular é um conjunto completo: lentes minúsculas, uma abertura fixa, um sensor de poucos milímetros e, muitas vezes, estabilização óptica. Um processador de imagem (ISP) e a inteligência do sistema transformam o sinal do sensor em foto. Por isso a mesma cena sai diferente em celulares com o mesmo sensor: o processamento pesa muito.',
        'O sensor é uma grade de milhões de pixels que medem luz. Para registrar cor, cada pixel tem um filtro vermelho, verde ou azul (padrão Bayer) e o processador calcula as cores que faltam. Sensores de celular são pequenos; para coletar mais luz, muitos aparelhos juntam 4 ou 9 pixels vizinhos num só (pixel binning). É por isso que um celular de 48, 50 ou 200 MP entrega fotos de 12 MP no modo padrão.',
        'Sensor pequeno exige lentes de distância focal real muito curta (poucos milímetros), o que deixa quase tudo nítido. O desfoque forte de fundo, então, vem de chegar perto do assunto ou do modo Retrato, que desfoca por software. A câmera principal costuma ter o maior sensor do aparelho; ultra-angular e tele geralmente têm sensores menores e rendem menos em pouca luz.',
      ],
      concepts: [
        ['Fotodiodo (pixel)', 'Elemento do sensor que converte luz em sinal elétrico.'],
        [
          'Filtro Bayer',
          'Mosaico de filtros vermelho, verde e azul sobre o sensor que permite registrar cor.',
        ],
        ['Pixel binning', 'Junção de pixels vizinhos para coletar mais luz, com menos resolução.'],
        [
          'Fator de corte',
          'Relação entre a diagonal de um sensor full frame e a do sensor usado; serve para calcular a focal equivalente.',
        ],
        [
          'Faixa dinâmica',
          'Diferença entre o mais claro e o mais escuro que o sensor registra com detalhe.',
        ],
      ],
      applications: [
        'Entender as fichas técnicas da Biblioteca (tamanho de sensor, pixels, abertura).',
        'Saber quando o modo noite ou o empilhamento de quadros vai ajudar.',
        'Escolher se vale fotografar em 12 MP ou no modo de alta resolução.',
      ],
      diagram: 'sensor-bayer',
      phone: [
        [
          'Resolução',
          'Use o modo padrão (12 MP com binning) no dia a dia e em pouca luz. O modo 48/50/200 MP só vale em boa luz, quando for recortar ou imprimir grande.',
        ],
        [
          'iPhone',
          'Ajustes → Câmera → Formatos → Controle de Resolução, para mostrar o botão 24/48 MP na câmera (em modelos compatíveis).',
        ],
        ['Android', 'Na câmera, procure o ícone 12M/50M ou a proporção “3:4 50MP”.'],
        ['Pouca luz', 'Prefira a câmera 1x: ela tem o maior sensor. Aproxime-se em vez de usar a tele.'],
        [
          'Ficha técnica',
          'Veja na Biblioteca o tamanho do sensor e a abertura de cada câmera do seu modelo.',
        ],
      ],
      pro: [
        'Para comparar celulares, compare o tamanho do sensor e a abertura de cada câmera, não só os megapixels.',
        'Em pouca luz, prefira a câmera principal mesmo que precise se aproximar: ela costuma ter o maior sensor.',
        'Fotos de alta resolução em pouca luz costumam ter mais ruído; teste os dois modos no seu aparelho.',
      ],
      mistakes: [
        [
          'Achar que mais megapixels sempre é melhor',
          'Compare sensor e abertura; em pouca luz, menos pixels maiores rendem melhor.',
        ],
        [
          'Usar a tele ou a ultra-angular no escuro',
          'Use a câmera principal, que geralmente tem o maior sensor e a maior abertura.',
        ],
        [
          'Usar o modo de alta resolução em tudo',
          'Reserve para boa luz e quando precisar recortar ou imprimir grande.',
        ],
      ],
      exercise: { title: 'Principal × alta resolução', deliver: 'quatro fotos comparando modo padrão e alta resolução em boa luz e em pouca luz', steps: [
        'Ative o modo de alta resolução, se o seu celular tiver.',
        'Fotografe uma cena com texturas sob boa luz, nos dois modos.',
        'Repita a mesma cena num cômodo com pouca luz.',
        'Amplie as quatro fotos no mesmo ponto.',
        'Anote onde a alta resolução ajudou e onde aumentou o ruído.',
      ] },
      challenge: 'Fotografe uma cena de baixa luz com a câmera principal e com a teleobjetiva e explique a diferença de ruído.',
      quiz: [
        q('O que o filtro Bayer faz?', ['Aumenta o zoom', 'Permite que o sensor registre cor', 'Reduz o ruído'], 1, 'Cada pixel recebe um filtro vermelho, verde ou azul; o processador calcula as cores que faltam.'),
        q('Por que sensores maiores costumam ter menos ruído?', ['Porque coletam mais luz no mesmo tempo', 'Porque têm mais megapixels', 'Porque usam ISO mais alto'], 0, 'Mais luz significa sinal mais forte em relação ao ruído.'),
        q('O que é pixel binning?', ['Juntar pixels vizinhos para captar mais luz', 'Apagar pixels defeituosos', 'Aumentar a nitidez'], 0, 'O celular soma pixels vizinhos e entrega uma foto com menos resolução e menos ruído.'),
        q('Por que o celular deixa quase tudo nítido?', ['Por causa do sensor pequeno e da focal real curta', 'Porque o foco é fixo', 'Porque a tela é pequena'], 0, 'Sensor pequeno exige focal real curta, o que aumenta a profundidade de campo.'),
        q('Para que serve o fator de corte?', ['Recortar a foto', 'Converter a focal real em equivalente a 35 mm', 'Medir a luz'], 1, 'É a relação de tamanho com o full frame, usada para a focal equivalente.'),
      ],
      summary: [
        'A luz passa pelas lentes e é medida por milhões de pixels no sensor.',
        'O filtro Bayer permite registrar cor.',
        'Sensor maior = mais luz, menos ruído, mais faixa dinâmica e mais desfoque.',
        'Celulares compensam o sensor pequeno com binning e fusão de quadros.',
      ],
      resources: [
        ['Biblioteca de celulares (fichas técnicas)', '#/biblioteca'],
        [
          'Image sensor format (Wikipedia, em inglês)',
          'https://en.wikipedia.org/wiki/Image_sensor_format',
        ],
        ['Bayer filter (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Bayer_filter'],
      ],
    },
    {
      id: 'iso', title: 'ISO no celular', minutes: 14, level: 'Iniciante', free: true,
      goal: 'Entender como o celular usa o ISO, reconhecer o ruído que ele traz e saber quando fixar o ISO no modo Pro.',
      intro: [
        'ISO é a sensibilidade de trabalho do sensor. Na prática, ele indica quanto o sinal captado é amplificado. Com muita luz, o ISO fica baixo (50 a 100 nos celulares); com pouca luz, ele sobe para manter a foto clara.',
        'O preço do ISO alto é o ruído: grãos e manchas de cor, mais visíveis nas sombras, e perda de detalhes finos. Saber controlar o ISO é saber decidir quando vale a pena aceitar ruído e quando dá para usar outro recurso, como apoiar o celular.',
      ],
      technical: [
        'ISO é quanto o celular amplifica o sinal do sensor. Em dia claro ele fica no mínimo (ISO 25 a 100, conforme o aparelho); num restaurante à noite pode passar de ISO 1600. Cada dobro do ISO clareia a foto em 1 ponto (stop): ISO 400 é 2 pontos mais claro que ISO 100.',
        'O preço do ISO alto é o ruído: granulado e manchas de cor nas sombras, e perda de detalhe em cabelo, grama e tecido. No modo automático, o celular combate isso juntando vários quadros e aplicando redução de ruído, o que às vezes deixa texturas com aspecto “pintado”. A solução de fundo é sempre mais luz: chegar perto da janela, acender uma luz ou usar o modo Noite com o celular parado.',
        'No modo Pro você pode fixar o ISO. Fixar baixo (100) dá a foto mais limpa, mas obriga o celular a usar velocidade lenta — então apoie o aparelho. Fixar alto (800–3200) permite velocidade rápida para congelar movimento no escuro, aceitando ruído. Atenção: em vários aparelhos, o modo Pro desliga parte da fusão de quadros, e a foto pode sair com mais ruído que no automático.',
      ],
      concepts: [
        ['ISO', 'Amplificação do sinal do sensor; cada dobro clareia 1 ponto.'],
        ['Ruído', 'Variação aleatória de brilho e cor, mais visível nas sombras.'],
        ['Ruído de luminância', 'Granulação em tons de cinza.'],
        ['Ruído de cor (croma)', 'Manchas coloridas, geralmente as mais incômodas.'],
        ['ISO base', 'Menor ISO nativo do sensor, com melhor qualidade.'],
      ],
      applications: [
        'Show e festa em ambiente escuro: aceitar ISO alto para congelar o movimento.',
        'Paisagem noturna com celular apoiado: ISO baixo e exposição longa.',
        'Retrato perto da janela ao entardecer: aproximar da luz antes de subir o ISO.',
      ],
      diagram: 'iso-escala',
      compare: 'Mesma cena, mesma luz: ISO 100 com exposição longa (esquerda) e ISO 12800 com exposição curta (direita).',
      phone: [
        [
          'Ver o ISO usado',
          'Na galeria, deslize a foto para cima (iPhone) ou toque em “Detalhes/Informações” (Android): aparecem ISO e velocidade.',
        ],
        [
          'Modo Pro (Android)',
          'Câmera → Mais → Pro (ou Manual). Toque em ISO e escolha o valor; comece em 100.',
        ],
        [
          'iPhone',
          'O app Câmera não tem ISO manual. Para controlar, use apps como Lightroom Mobile (modo Profissional) ou outros apps de câmera manual.',
        ],
        ['Automático', 'Ajude o celular: aproxime o assunto da luz antes de fotografar.'],
        ['Modo Noite', 'Em cena parada, prefira o modo Noite a forçar ISO alto.'],
      ],
      pro: [
        'Primeiro garanta velocidade suficiente para a cena; depois aceite o ISO necessário.',
        'Exponha corretamente na captura: clarear depois aumenta o ruído.',
        'Em preto e branco o ruído de cor desaparece e o grão pode até ajudar a estética.',
        'Faça a redução de ruído na edição de forma moderada para não perder textura.',
      ],
      mistakes: [
        [
          'Subir o ISO quando dava para apoiar o celular',
          'Apoie numa superfície, use o temporizador e uma velocidade mais lenta com ISO baixo.',
        ],
        ['Avaliar o ruído só na tela pequena', 'Amplie para 100% antes de decidir se a foto serve.'],
        [
          'Clarear demais uma foto escura na edição',
          'Corrija a exposição na hora de fotografar; na edição, ajuste pouco.',
        ],
        [
          'Redução de ruído no máximo',
          'Use valores moderados e preserve a textura da pele e de tecidos.',
        ],
      ],
      exercise: { title: 'Teste de ISO do seu celular', deliver: 'quatro fotos da mesma cena com ISO 100, 400, 1600 e 3200 e uma anotação do seu limite de ruído', steps: [
        'Escolha uma cena com pouca luz e áreas escuras (um quarto à noite com um abajur).',
        'Apoie o celular numa mesa ou pilha de livros.',
        'No modo Pro (ou num app manual), fixe ISO 100 e ajuste a velocidade até o brilho ficar bom.',
        'Repita com ISO 400, 1600 e 3200, deixando a velocidade mais rápida para manter o mesmo brilho.',
        'Amplie as quatro fotos nas sombras e anote a partir de qual ISO o ruído incomoda no seu aparelho.',
      ] },
      challenge: 'Fotografe um momento de ação num lugar escuro com ISO alto e explique por que aceitar o ruído foi a melhor escolha.',
      quiz: [
        q('ISO 400 para ISO 800: o que acontece com o brilho?', ['Dobra (1 ponto)', 'Quadruplica', 'Não muda'], 0, 'Cada dobro do ISO equivale a 1 ponto de luz.'),
        q('Onde o ruído aparece mais?', ['Nos realces', 'Nas sombras', 'Só no céu'], 1, 'Nas áreas escuras o sinal é fraco e a amplificação revela o ruído.'),
        q('O ISO alto cria o ruído?', ['Sim, do nada', 'Não; ele amplifica um sinal fraco junto com o ruído existente', 'Só em JPEG'], 1, 'A causa de fundo é pouca luz; o ISO amplifica tudo.'),
        q('Qual alternativa reduz o ruído numa paisagem noturna parada?', ['Subir o ISO', 'Apoiar o celular e usar velocidade lenta com ISO baixo', 'Usar zoom digital'], 1, 'Com a cena parada, tempo de exposição maior substitui a amplificação.'),
        q('Por que clarear muito uma foto escura na edição é ruim?', ['Porque muda a cor', 'Porque aumenta o ruído, como um ISO alto', 'Porque reduz a resolução'], 1, 'Clarear depois também amplifica o sinal fraco e o ruído.'),
      ],
      summary: [
        'ISO é amplificação; cada dobro = 1 ponto.',
        'ISO alto revela ruído, principalmente nas sombras.',
        'A solução de fundo é mais luz: aproxime-se da luz ou use exposição mais longa.',
        'Em ação, aceite ISO alto; em cenas paradas, apoie o celular.',
      ],
      resources: [
        ['Simulador de ISO', '#/lab/iso'],
        ['Film speed / ISO (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Film_speed'],
        ['Image noise (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Image_noise'],
      ],
    },
    {
      id: 'obturador', title: 'Velocidade do obturador no celular', minutes: 14, level: 'Iniciante', free: true,
      goal: 'Usar a velocidade para congelar ou mostrar movimento com o celular e evitar fotos tremidas.',
      intro: [
        'O obturador controla por quanto tempo o sensor recebe luz. Esse tempo — a velocidade — é medido em segundos ou frações: 1/1000 s é muito rápido; 1 s é muito lento.',
        'A velocidade muda a aparência do movimento. Rápida, congela uma gota d’água no ar. Lenta, transforma faróis em riscos de luz e cachoeiras em véus. Também decide se a sua mão vai tremer a foto.',
      ],
      technical: [
        'O celular não tem uma cortina mecânica: o obturador é eletrônico, ou seja, o sensor fica “ligado” por um tempo e depois é lido. Esse tempo é a velocidade, medida em frações de segundo: 1/1000 s congela uma gota; 1/60 s já borra uma criança correndo; 1 s transforma faróis em riscos de luz. Cada vez que o tempo dobra, entra o dobro de luz (1 ponto).',
        'Há dois tipos de borrão. O tremido da mão afeta a foto inteira; a estabilização óptica (OIS) do celular e a fusão de quadros ajudam muito. O borrão do assunto acontece quando ele se move; aí só uma velocidade mais rápida resolve. No automático, em pouca luz, o celular escolhe velocidades lentas — por isso fotos de pessoas se mexendo à noite saem borradas.',
        'O celular também imita velocidades longas: o modo Noite e a Exposição Longa juntam muitos quadros curtos e alinham tudo. Como o sensor é lido linha por linha, objetos muito rápidos (hélices, rodas) podem aparecer tortos e lâmpadas podem criar faixas na tela (efeito rolling shutter). Mudar levemente a velocidade no modo Pro costuma eliminar as faixas.',
      ],
      concepts: [
        ['Velocidade do obturador', 'Tempo de exposição do sensor à luz.'],
        ['Tremido de câmera', 'Borrão causado pelo movimento do celular.'],
        ['Borrão de movimento', 'Rastro causado pelo assunto se movendo.'],
        ['Estabilização (OIS/EIS)', 'Compensa o movimento da mão, não o do assunto.'],
        ['Rolling shutter', 'Distorção causada pela leitura linha a linha do sensor.'],
      ],
      applications: [
        'Esportes e crianças: 1/500 s ou mais.',
        'Pessoas caminhando: cerca de 1/250 s.',
        'Água sedosa e rastros de luz: 1/2 s a vários segundos, com o celular apoiado.',
        'Panning: acompanhar um ciclista a 1/30 s.',
      ],
      diagram: 'velocidade-escala',
      phone: [
        ['Congelar (Android)', 'Modo Pro → Velocidade (S) em 1/500 s ou mais; suba o ISO se escurecer.'],
        [
          'Congelar (automático)',
          'Use o modo Esporte/Ação se existir, ou fotografe em rajada (segure o botão ou deslize-o para o lado).',
        ],
        [
          'Borrar água ou faróis',
          'Apoie o celular, modo Pro com 1/4 s a 2 s e ISO baixo. No iPhone: Live Photo → na galeria, toque em “Live” → Exposição Longa.',
        ],
        [
          'Temporizador',
          'Use 3 s para o toque não tremer a foto. Fone com botão de volume também dispara a câmera.',
        ],
        ['Faixas na tela', 'Sob LED, ajuste a velocidade para 1/50 ou 1/100 s no modo Pro.'],
      ],
      pro: [
        'Na mão, sem estabilização, uma referência é 1/(focal equivalente): com 26 mm, algo como 1/30 s é o limite.',
        'Use rajada em ação: uma das fotos sai com o momento perfeito.',
        'Em exposições longas, procure um elemento parado para servir de referência nítida.',
      ],
      mistakes: [
        [
          'Velocidade lenta segurando o celular na mão',
          'Apoie numa superfície ou use tripé e temporizador.',
        ],
        [
          'Achar que a estabilização congela pessoas',
          'Para assuntos em movimento, aumente a velocidade.',
        ],
        [
          'Exposição longa estourada',
          'Baixe o ISO ao mínimo e, se preciso, fotografe mais tarde, com menos luz.',
        ],
        ['Faixas na foto sob luz de LED', 'Use velocidade igual ou mais lenta que 1/50 ou 1/60 s.'],
      ],
      exercise: { title: 'Congelar × borrar', deliver: 'duas fotos do mesmo movimento: uma congelada e uma borrada de propósito', steps: [
        'Escolha algo em movimento: torneira aberta, ventilador, rua com carros.',
        'Congele: modo Pro a 1/1000 s (ou rajada no automático).',
        'Apoie o celular numa superfície firme.',
        'Borre: modo Pro a 1/4 s com ISO baixo, ou Live Photo com Exposição Longa no iPhone.',
        'Use o temporizador de 3 s nas duas e compare a sensação de cada foto.',
      ] },
      challenge: 'Faça uma foto com rastros de luz de carros à noite com o celular apoiado.',
      quiz: [
        q('Qual velocidade congela melhor uma criança correndo?', ['1/15 s', '1/60 s', '1/1000 s'], 2, 'Movimentos rápidos pedem tempos curtos.'),
        q('De 1/250 s para 1/125 s, a foto fica…', ['1 ponto mais escura', '1 ponto mais clara', 'Igual'], 1, 'O dobro do tempo deixa entrar o dobro de luz.'),
        q('A estabilização óptica resolve o borrão de uma pessoa correndo?', ['Sim', 'Não; ela só compensa a mão', 'Só à noite'], 1, 'A OIS compensa o movimento do celular, não o do assunto.'),
        q('Para transformar faróis em riscos de luz, você precisa de…', ['Velocidade alta', 'Velocidade lenta e celular apoiado', 'Flash'], 1, 'O tempo longo registra o caminho das luzes.'),
        q('Faixas escuras sob luz de LED indicam…', ['Lente suja', 'Velocidade rápida com luz que pisca', 'ISO baixo'], 1, 'Muitas lâmpadas piscam; velocidades altas registram as variações.'),
      ],
      summary: [
        'Velocidade é o tempo de exposição; cada dobro = 1 ponto.',
        'Rápida congela; lenta mostra movimento.',
        'Estabilização ajuda a mão, não o assunto.',
        'Exposição longa exige apoio, ISO baixo e temporizador.',
      ],
      resources: [
        ['Simulador de velocidade', '#/lab/velocidade'],
        ['Shutter speed (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Shutter_speed'],
        ['Rolling shutter (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Rolling_shutter'],
      ],
    },
    {
      id: 'diafragma', title: 'Abertura no celular (e por que ela é fixa)', minutes: 14, level: 'Iniciante', free: true,
      goal: 'Entender o que significa o f/ da ficha técnica do seu celular, por que a abertura não muda e como conseguir fundo desfocado mesmo assim.',
      intro: [
        'Na ficha técnica de todo celular aparece algo como “f/1.8”. Esse número é a abertura da lente: o tamanho do furo por onde a luz passa. Ela controla quanta luz entra e influencia quanto da cena fica nítido.',
        'Na maioria dos celulares a abertura é fixa — você não consegue mudá-la. Entender o que ela significa explica por que a câmera 1x é a melhor no escuro e como o modo Retrato imita o fundo desfocado.',
      ],
      technical: [
        'A abertura é o “furo” por onde a luz passa na lente. Ela é indicada pelo número f: quanto menor o número, maior o furo e mais luz entra. A câmera principal dos celulares atuais costuma ter entre f/1.4 e f/1.9; a ultra-angular e a tele, aberturas menores (f/2.2 a f/3.5). Por isso a câmera 1x é a melhor em pouca luz.',
        'Na quase totalidade dos celulares a abertura é fixa: você não consegue fechar ou abrir o diafragma, como numa câmera grande. Alguns modelos já tiveram abertura variável, mas são exceção. Na prática, o controle de brilho do celular é feito só com ISO e velocidade.',
        'O “f/1.4 a f/16” que aparece no modo Retrato é virtual: ele só escolhe quanto desfoque o software aplica ao fundo. Para ter desfoque óptico de verdade, use a física: aproxime-se do assunto, afaste o assunto do fundo e, se possível, use a tele (2x ou 3x) com o fundo bem distante.',
      ],
      concepts: [
        ['f-número', 'Focal ÷ diâmetro da abertura. Número menor = abertura maior.'],
        ['Ponto (stop)', 'Cada passo da escala dobra ou divide a luz.'],
        ['Bokeh', 'Qualidade estética das áreas desfocadas.'],
        ['Difração', 'Perda de nitidez em aberturas muito pequenas.'],
        ['Abertura virtual', 'Desfoque simulado pelo modo retrato.'],
      ],
      applications: [
        'Retratos com fundo suave (abertura grande ou modo retrato).',
        'Paisagens nítidas do primeiro plano ao fundo (abertura pequena, em câmeras que permitem).',
        'Fotos com pouca luz: abertura grande deixa entrar mais luz.',
      ],
      diagram: 'abertura-escala',
      phone: [
        [
          'Ver a abertura',
          'Na galeria, veja os detalhes da foto: aparece algo como “f/1.8”. A Biblioteca do site mostra a abertura de cada câmera.',
        ],
        [
          'Modo Retrato (iPhone)',
          'Toque no “f” no canto da tela para ajustar o desfoque antes ou depois da foto (Editar → f).',
        ],
        [
          'Modo Retrato (Android)',
          'Procure “Retrato”, “Foco ao vivo” ou “Abertura”; a intensidade do desfoque é ajustada por um controle deslizante.',
        ],
        ['Desfoque real', 'Fique a 15–30 cm do objeto e com o fundo a vários metros.'],
        ['Pouca luz', 'Use a câmera 1x, que tem a maior abertura.'],
      ],
      pro: [
        'No modo Retrato, um desfoque moderado (f/2.8 a f/4 virtuais) costuma parecer mais natural que o máximo (f/1.4).',
        'Confira as bordas de cabelo, óculos e copos: é onde o modo Retrato erra.',
        'Para desfoque real, combine as três coisas: assunto perto, fundo longe e lente tele.',
      ],
      mistakes: [
        [
          'Achar que o “f/16” do modo Retrato muda a luz da foto',
          'Ele só muda o desfoque feito por software; o brilho não muda.',
        ],
        ['Esperar fundo desfocado com o assunto longe', 'Aproxime-se e afaste o assunto do fundo.'],
        ['Desfoque máximo no modo Retrato', 'Reduza a intensidade para esconder erros de recorte.'],
      ],
      exercise: { title: 'Desfoque real × desfoque simulado', deliver: 'três fotos: perto, longe e no modo retrato', steps: [
        'Escolha um objeto pequeno e um fundo com luzes ou folhagem a alguns metros.',
        'Fotografe a 15–20 cm do objeto na câmera principal.',
        'Fotografe a 1,5 m do objeto.',
        'Faça uma foto no modo retrato e ajuste a abertura virtual.',
        'Compare o fundo e as bordas do objeto nas três.',
      ] },
      challenge: 'Faça um retrato no modo retrato em que o recorte do cabelo pareça natural.',
      quiz: [
        q('Na ficha do celular, qual abertura deixa entrar mais luz?', ['f/1.8', 'f/2.4', 'f/3.5'], 0, 'Número f menor = abertura maior = mais luz. Por isso a câmera principal (f/1.8) rende melhor no escuro.'),
        q('O controle “f/1.4 a f/16” do modo Retrato muda…', ['Só a intensidade do desfoque feito por software', 'O tamanho real do furo da lente', 'O ISO'], 0, 'A abertura física é fixa; o controle do modo Retrato é virtual.'),
        q('Por que o número é “inverso” ao tamanho?', ['Porque o f-número é focal ÷ diâmetro', 'Por convenção do fabricante', 'Porque mede o tempo'], 0, 'Com diâmetro maior, a divisão resulta num número menor.'),
        q('O que é difração?', ['Desfoque de fundo bonito', 'Perda de nitidez em aberturas muito pequenas', 'Reflexo na lente'], 1, 'A luz se espalha ao passar por aberturas pequenas.'),
        q('A “abertura” do modo retrato é…', ['Física', 'Virtual, controla o desfoque do software', 'O tamanho do sensor'], 1, 'O celular simula o desfoque com base num mapa de profundidade.'),
      ],
      summary: [
        'f-número = focal ÷ diâmetro; menor número, maior abertura.',
        'Cada passo da escala = 1 ponto de luz.',
        'Abertura grande = mais luz e fundo mais desfocado.',
        'Nos celulares, a abertura é fixa; o modo retrato simula o desfoque.',
      ],
      resources: [
        ['Simulador de abertura', '#/lab/abertura'],
        ['F-number (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/F-number'],
        ['Bokeh (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Bokeh'],
      ],
    },
    {
      id: 'exposicao', title: 'Exposição no celular: toque, trava e brilho', minutes: 16, level: 'Iniciante', free: true,
      goal: 'Controlar o brilho da foto no celular tocando no ponto certo, travando a exposição e protegendo o céu e as luzes de estourarem.',
      intro: [
        'Exposição é a quantidade de luz que forma a imagem. Uma foto subexposta (escura demais) perde detalhes nas sombras; uma superexposta (clara demais) “estoura” os realces, que viram branco puro sem nenhuma informação para recuperar.',
        'Fotometria é a medição da luz. O celular mede a cena o tempo todo e decide o brilho. Ele acerta na maioria das vezes, mas erra em cenas com muito contraste, neve, fundos muito claros ou muito escuros. Saber medir e corrigir resolve esses casos.',
      ],
      technical: [
        'O celular mede a luz da cena e tenta deixar tudo num brilho médio. Isso falha em cenas muito claras ou muito escuras: neve e papel branco saem acinzentados; um palco escuro sai claro demais e com ruído. Você corrige com o controle de brilho (compensação de exposição): para cima em cenas claras, para baixo em cenas escuras ou para preservar o céu.',
        'Tocar na tela faz o celular focar e medir a luz naquele ponto. Tocar no céu escurece a foto; tocar na sombra clareia. Tocar e segurar trava foco e exposição (AE/AF Lock), para você recompor sem que o celular mude o brilho. O HDR automático ajuda equilibrando céu e sombras, mas ainda vale a regra: é mais fácil clarear sombras depois do que recuperar um céu estourado.',
        'O histograma é um gráfico do brilho da foto, do preto (esquerda) ao branco (direita). Muita coisa encostada na borda direita significa partes brancas sem detalhe. Vários modos Pro de Android mostram o histograma e alguns mostram “zebra” (listras nas áreas estouradas). No iPhone, apps como Lightroom Mobile mostram o histograma na captura e na edição.',
      ],
      concepts: [
        ['Exposição', 'Brilho geral resultante de abertura, velocidade e ISO.'],
        ['Fotometria', 'Medição da luz para decidir a exposição.'],
        ['Cinza 18%', 'Tom médio que o fotômetro tenta reproduzir.'],
        ['Compensação de exposição', 'Ajuste manual para clarear ou escurecer o resultado do fotômetro.'],
        ['Histograma', 'Gráfico da distribuição de brilho da imagem.'],
        ['EV', 'Valor de exposição que combina abertura e velocidade.'],
      ],
      applications: [
        'Céu com nuvens: baixar a exposição para manter a cor do céu.',
        'Neve e areia clara: compensar positivamente.',
        'Palco iluminado no escuro: medir no rosto do artista.',
        'Contraluz: decidir entre silhueta ou rosto visível.',
      ],
      diagram: 'histograma',
      compare: 'A mesma árvore superexposta, com exposição correta e subexposta.',
      phone: [
        [
          'Brilho (iPhone)',
          'Toque no assunto e arraste o sol ao lado do quadrado amarelo para cima ou para baixo. Ou toque na seta no topo → ícone ± para ajustar a exposição.',
        ],
        ['Brilho (Android)', 'Toque no assunto e arraste a barra com o sol que aparece ao lado.'],
        ['Travar', 'Toque e segure no assunto até aparecer “AE/AF Lock” ou “Bloqueio AE/AF”.'],
        [
          'Histograma',
          'Modo Pro de Samsung, Xiaomi, Motorola e outros: ative nas opções do modo. No iPhone, use Lightroom Mobile.',
        ],
        ['Manter ajuste (iPhone)', 'Ajustes → Câmera → Preservar Ajustes → Ajuste de Exposição.'],
      ],
      pro: [
        'Proteja os realces: é mais fácil abrir sombras que recuperar branco estourado.',
        'Meça no que importa: em retrato, a pele; em pôr do sol, o céu.',
        'Use o histograma junto com a imagem, não sozinho.',
        'Em cenas difíceis, faça três fotos: −1, 0 e +1.',
      ],
      mistakes: [
        [
          'Céu branco para clarear o rosto',
          'Baixe a exposição até o céu ter cor e ilumine o rosto com um rebatedor ou mude a posição.',
        ],
        ['Neve cinza', 'Aplique compensação +0,7 a +1,3.'],
        [
          'Confiar no brilho da tela ao sol',
          'Use o histograma ou aumente o brilho da tela temporariamente.',
        ],
        ['Achar que o histograma deve ficar no meio', 'Leia o histograma de acordo com a cena.'],
      ],
      exercise: { title: 'Três exposições', deliver: 'três fotos da mesma cena (−1, 0 e +1) e a análise dos histogramas', steps: [
        'Escolha uma cena com céu e sombra.',
        'Toque no céu e baixe a exposição até ver as nuvens: foto 1.',
        'Toque na sombra e deixe o celular clarear: foto 2.',
        'Encontre o meio-termo: foto 3.',
        'Abra as três num editor com histograma.',
        'Anote qual preservou melhor as informações importantes.',
      ] },
      challenge: 'Fotografe uma cena branca (papel, neve, areia) em que o branco pareça branco, não cinza.',
      quiz: [
        q('Pixels colados na borda direita do histograma indicam…', ['Sombras sem detalhe', 'Realces estourados', 'Cores saturadas'], 1, 'A borda direita é o branco puro.'),
        q('Por que a neve sai cinza no automático?', ['Defeito do sensor', 'O fotômetro tenta transformar a cena em tom médio', 'Balanço de branco errado'], 1, 'O fotômetro supõe uma cena média (cinza 18%).'),
        q('Que compensação usar numa cena de neve?', ['Negativa', 'Positiva', 'Nenhuma'], 1, 'É preciso clarear o resultado do fotômetro.'),
        q('Qual é a regra prática em câmeras digitais?', ['Proteger as sombras', 'Proteger os realces', 'Expor sempre no meio'], 1, 'Realces estourados não têm informação para recuperar.'),
        q('O que faz o AE/AF Lock?', ['Desliga o flash', 'Trava foco e exposição para recompor', 'Bloqueia a tela'], 1, 'Mantém a medição enquanto você muda o enquadramento.'),
      ],
      summary: [
        'Exposição é o brilho da foto; fotometria é sua medição.',
        'O fotômetro supõe tom médio: compense em cenas claras ou escuras.',
        'Leia o histograma de acordo com a cena.',
        'Proteja os realces e meça no que importa.',
      ],
      resources: [
        ['Calculadora de exposição (EV)', '#/lab/exposicao'],
        ['Metering mode (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Metering_mode'],
        ['Image histogram (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Image_histogram'],
      ],
    },
    {
      id: 'triangulo', title: 'ISO e velocidade no modo Pro', minutes: 15, level: 'Iniciante', free: true,
      goal: 'Equilibrar ISO e velocidade no modo Pro do celular — o “triângulo da exposição” com a abertura fixa — sabendo o efeito de cada escolha.',
      intro: [
        'ISO, velocidade e abertura controlam a mesma coisa — a luz — mas cada um tem um efeito extra: o ISO traz ruído, a velocidade decide o movimento e a abertura decide a profundidade de campo. O triângulo da exposição é a forma de pensar essas trocas.',
        'Fotógrafos não decoram combinações. Eles decidem primeiro o que é mais importante para a cena e ajustam os outros dois para compensar.',
      ],
      technical: [
        'Numa câmera grande, o brilho depende de três controles: abertura, velocidade e ISO. No celular a abertura é fixa, então o triângulo vira uma gangorra de dois lados: se você deixa a velocidade mais rápida, precisa subir o ISO para manter o brilho; se baixa o ISO, precisa de uma velocidade mais lenta. Cada passo é 1 ponto: 1/125 s com ISO 100 tem o mesmo brilho que 1/250 s com ISO 200.',
        'Para decidir, pergunte o que a cena exige. Ação (criança, esporte, pet) pede velocidade rápida e aceita ISO alto. Paisagem, produto e cena parada pedem ISO baixo, com o celular apoiado se a velocidade ficar lenta. Retrato em pouca luz pede o equilíbrio: cerca de 1/60 s (pessoas paradas) e o ISO que for necessário.',
        'O modo automático tem um quarto recurso: juntar quadros. Ele reduz o ruído sem alongar o tempo de cada quadro, por isso o celular às vezes “pensa” por alguns segundos antes de entregar a foto noturna. Use o modo Pro quando precisar de uma decisão que o automático não toma — congelar uma ação no escuro, borrar água, fixar a exposição numa série — e o automático no resto.',
      ],
      concepts: [
        ['Ponto (stop)', 'Unidade comum de luz: dobrar ou dividir pela metade.'],
        ['Exposição equivalente', 'Combinações diferentes com o mesmo brilho.'],
        ['Prioridade', 'Controle escolhido primeiro conforme a cena.'],
        ['EV', 'Número que resume a combinação de abertura e velocidade.'],
      ],
      applications: [
        'Esporte: velocidade primeiro (1/1000 s), depois ISO.',
        'Paisagem com tripé: ISO 100 e a velocidade que a luz pedir.',
        'Festa: 1/125 s e ISO alto, aceitando ruído.',
        'Retrato: abertura grande (ou modo retrato) e velocidade segura.',
      ],
      diagram: 'triangulo',
      phone: [
        [
          'Abrir o Pro',
          'Android: Câmera → Mais → Pro/Manual. iPhone: use um app com modo manual (Lightroom Mobile → Profissional).',
        ],
        [
          'Prioridade de velocidade',
          'Fixe a velocidade e deixe o ISO em Auto: o celular compensa o brilho.',
        ],
        [
          'Medidor',
          'O indicador de exposição do modo Pro (ex.: “0.0”) mostra se a combinação está clara (+) ou escura (−).',
        ],
        ['Simulador', 'Teste as combinações no Camera Lab antes de ir para a rua.'],
      ],
      pro: [
        'Mude um controle por vez quando estiver aprendendo.',
        'Pense em pontos, não em números: “preciso de 2 pontos a mais”.',
        'Escolha a prioridade pela história: o que não pode dar errado nessa foto?',
      ],
      mistakes: [
        ['Mudar tudo ao mesmo tempo', 'Fixe um controle, ajuste outro e observe.'],
        [
          'Compensar sem pensar no efeito colateral',
          'Antes de subir o ISO ou baixar a velocidade, pergunte o que vai piorar.',
        ],
        ['Decorar receitas', 'Entenda as trocas; cada cena tem sua luz.'],
      ],
      exercise: { title: 'Três combinações, mesma luz', deliver: 'três fotos com exposições equivalentes e combinações diferentes', steps: [
        'Abra o simulador do Camera Lab e fixe f/2 · 1/125 s · ISO 100.',
        'Mude para 1/500 s e compense o ISO; observe o ruído.',
        'No modo Pro do celular, repita numa cena real com movimento.',
        'Faça três fotos equivalentes em brilho.',
        'Compare movimento e ruído entre elas.',
      ] },
      challenge: 'Fotografe uma cena com movimento e explique qual controle você priorizou e por quê.',
      quiz: [
        q('1/125 s · ISO 100. Indo para 1/500 s, qual ISO mantém o brilho?', ['ISO 200', 'ISO 400', 'ISO 800'], 1, '1/125 → 1/500 são 2 pontos a menos de luz; ISO 100 → 400 devolve 2 pontos.'),
        q('Qual o efeito colateral do ISO?', ['Movimento', 'Ruído', 'Profundidade de campo'], 1, 'O ISO amplifica o sinal e o ruído.'),
        q('No celular, 1/125 s · ISO 100 tem o mesmo brilho que…', ['1/250 s · ISO 200', '1/250 s · ISO 100', '1/60 s · ISO 200'], 0, 'Velocidade 1 ponto mais rápida compensada por ISO 1 ponto mais alto.'),
        q('Por que nos celulares o triângulo vira uma gangorra?', ['Porque a abertura costuma ser fixa', 'Porque o ISO é fixo', 'Porque não há obturador'], 0, 'Com abertura fixa, restam ISO e velocidade.'),
        q('f/2 · 1/125 · ISO 100 equivale a…', ['f/2.8 · 1/125 · ISO 200', 'f/2.8 · 1/250 · ISO 100', 'f/4 · 1/125 · ISO 100'], 0, 'f/2.8 perde 1 ponto; ISO 200 devolve 1 ponto.'),
      ],
      summary: [
        'Três controles, uma unidade: o ponto.',
        'Cada controle tem um efeito colateral.',
        'Escolha a prioridade pela cena e compense com os outros.',
        'No celular, ISO e velocidade fazem a maior parte das trocas.',
      ],
      resources: [
        ['Simulador do triângulo da exposição', '#/lab/triangulo'],
        ['Calculadora de exposição (EV)', '#/lab/exposicao'],
        ['Exposure value (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Exposure_value'],
      ],
    },
    {
      id: 'foco', title: 'Foco no celular: toque, trava e foco manual', minutes: 13, level: 'Iniciante', free: true,
      goal: 'Colocar o foco exatamente onde o olhar deve ir, usando o toque, a trava de foco e o foco manual do celular.',
      intro: [
        'O foco define o plano mais nítido da foto. É o primeiro lugar para onde o olhar vai. Uma foto com o foco errado raramente se salva, mesmo com boa luz e boa composição.',
        'O celular foca sozinho muito bem, mas não sabe o que é importante para você. Saber guiar o autofoco, travá-lo e usar o foco manual resolve fotos de produtos, macros, cenas com vidro e situações com pouca luz.',
      ],
      technical: [
        'O celular foca sozinho usando pixels especiais do sensor (detecção de fase), que dizem em que direção mover a lente; alguns modelos usam também laser ou LiDAR para medir a distância no escuro. Ele também reconhece rostos, olhos e animais e prioriza o foco neles. Na maioria das vezes acerta — mas nem sempre no que você queria.',
        'Tocar na tela diz ao celular onde focar. Tocar e segurar trava o foco (e a exposição) naquela distância: útil para recompor, para fotografar várias vezes na mesma distância ou para esperar alguém entrar no quadro. Em retratos, o ponto crítico é o olho mais próximo da câmera. Muito perto, a faixa nítida é finíssima: em fotos macro, um movimento de milímetros tira o foco.',
        'O foco manual (MF) do modo Pro desloca o plano de foco com um controle deslizante, e o focus peaking pinta de cor as bordas nítidas para você conferir. Use quando o automático erra: através de vidro ou grade, no escuro, em macro e em cenas de pouco contraste. Muitos celulares trocam sozinhos para a ultra-angular ao chegar perto (macro automático); se preferir manter a lente 1x, desative essa troca.',
      ],
      concepts: [
        ['Plano de foco', 'Distância da cena que fica mais nítida.'],
        ['Detecção de fase', 'Autofoco rápido usando pixels especiais do sensor.'],
        ['Detecção de contraste', 'Autofoco que busca o maior contraste.'],
        ['Foco contínuo', 'Acompanha o assunto em movimento.'],
        ['Focus peaking', 'Realce colorido das áreas em foco no modo manual.'],
        ['Distância mínima de foco', 'Menor distância em que a lente consegue focar.'],
      ],
      applications: [
        'Retratos: foco no olho mais próximo.',
        'Produtos: foco no logotipo ou no detalhe principal.',
        'Através de janela: foco manual para não focar no vidro.',
        'Macro: várias fotos e escolher a mais nítida.',
      ],
      diagram: 'plano-foco',
      compare: 'Foco seletivo: apenas a flor está no plano de foco.',
      phone: [
        ['Toque', 'Toque exatamente no ponto que deve ficar nítido (o olho, não o nariz).'],
        ['Travar', 'Toque e segure até aparecer AE/AF Lock ou “Bloqueio”.'],
        [
          'Foco manual (Android)',
          'Modo Pro → MF ou ícone de flor/montanha; ative “Focus peaking” nas opções, se houver.',
        ],
        [
          'Macro (iPhone)',
          'Ajustes → Câmera → Controle Macro: mostra o ícone de flor para ligar/desligar a troca automática.',
        ],
        ['Através de vidro', 'Encoste a lente no vidro para evitar reflexos e foco no vidro.'],
      ],
      pro: [
        'Em retratos, use a detecção de olhos e confira ampliando.',
        'Em produtos, faça uma pequena sequência variando o foco.',
        'Recomponha sem mudar a distância depois de travar o foco.',
      ],
      mistakes: [
        ['Foco no fundo em vez do rosto', 'Toque no rosto ou use o modo retrato com detecção de olhos.'],
        ['Mudar a distância depois de travar', 'Trave de novo sempre que se aproximar ou se afastar.'],
        ['Chegar mais perto que a distância mínima', 'Afaste-se um pouco ou use o modo macro.'],
        ['Foco no vidro da janela', 'Use foco manual ou encoste o celular no vidro.'],
      ],
      exercise: { title: 'Três planos', deliver: 'três fotos da mesma cena com o foco em planos diferentes', steps: [
        'Alinhe três objetos em profundidade (perto, meio e longe).',
        'Fotografe tocando no da frente.',
        'Repita tocando no do meio e no do fundo.',
        'Agora use o foco manual para focar no do meio.',
        'Compare como o olhar muda em cada foto.',
      ] },
      challenge: 'Fotografe algo através de uma janela ou grade com o foco no que está do outro lado.',
      quiz: [
        q('Num retrato em três quartos, onde focar?', ['Na orelha', 'No olho mais próximo da câmera', 'No nariz'], 1, 'É o ponto que o espectador procura primeiro.'),
        q('Qual autofoco é o mais rápido nos celulares atuais?', ['Detecção de contraste', 'Detecção de fase', 'Foco fixo'], 1, 'Os pixels de fase indicam direção e distância de imediato.'),
        q('Para que serve o focus peaking?', ['Medir a luz', 'Mostrar as bordas em foco no modo manual', 'Aumentar o zoom'], 1, 'Ele colore as áreas nítidas.'),
        q('Por que travar o foco antes de recompor?', ['Para manter o ponto de foco escolhido', 'Para aumentar o ISO', 'Para ativar o HDR'], 0, 'Sem travar, o celular pode refocar em outro lugar.'),
        q('Fotografando através de um vidro, o celular focou no vidro. Solução?', ['Usar flash', 'Foco manual ou encostar o celular no vidro', 'Usar zoom digital'], 1, 'Assim o autofoco não se confunde com o vidro.'),
      ],
      summary: [
        'O foco define para onde o olhar vai.',
        'Detecção de fase é rápida; contraste é preciso.',
        'Toque, trave e recomponha.',
        'Use o foco manual em vidros, escuro e macro.',
      ],
      resources: [
        ['Autofocus (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Autofocus'],
        ['Tutoriais por aparelho', '#/tutoriais'],
      ],
    },
    {
      id: 'distancia-focal', title: 'Lentes do celular: 0,5x, 1x e tele', minutes: 14, level: 'Iniciante', free: true,
      goal: 'Escolher entre a ultra-angular (0,5x), a principal (1x) e a tele (2x, 3x, 5x) pelo efeito visual que cada uma cria.',
      intro: [
        'A distância focal define o ângulo de visão: quanto da cena cabe na foto. Focais curtas mostram muito (ultra-angular); focais longas mostram pouco e aproximam (teleobjetiva).',
        'Nos celulares cada câmera tem uma focal fixa, informada como “equivalente a 35 mm”. Trocar de câmera é trocar de lente — e isso muda muito mais do que o tamanho do assunto.',
      ],
      technical: [
        'Os botões 0,5x, 1x, 2x/3x/5x não são “zoom”: na maioria dos celulares, cada um troca para uma câmera diferente, com lente própria. Em equivalente a 35 mm, a ultra-angular fica por volta de 13–16 mm (vê muito da cena), a principal entre 23 e 28 mm (parecido com o olhar humano) e as teles de 48 a 120 mm ou mais (recortam e aproximam). A Biblioteca mostra os valores de cada modelo.',
        'A perspectiva depende de onde você está, não da lente. A tele parece “achatar” a cena e trazer o fundo para perto porque obriga você a ficar longe do assunto; a ultra-angular exagera distâncias porque você chega muito perto. Para retratos, a tele (2x/3x) a 1,5 m deixa o rosto natural; a ultra-angular perto do rosto aumenta nariz e queixo.',
        'A ultra-angular curva linhas e estica pessoas nas bordas; o celular corrige parte disso. A tele costuma ter sensor e abertura menores: em pouca luz, alguns celulares trocam a tele por um recorte da principal sem avisar. Valores intermediários (1,5x, 2,5x) geralmente são recorte digital, com menos detalhe.',
      ],
      concepts: [
        ['Distância focal', 'Determina o ângulo de visão da lente.'],
        ['Equivalente a 35 mm', 'Focal convertida para comparar com o padrão full frame.'],
        ['Ângulo de visão', 'Quanto da cena cabe na imagem.'],
        ['Compressão', 'Aparente aproximação de planos com teleobjetiva, causada pela distância.'],
        ['Distorção de borda', 'Estiramento nas bordas de ultra-angulares.'],
      ],
      applications: [
        'Ultra-angular: interiores, arquitetura, paisagens com primeiro plano.',
        'Principal: uso geral, rua, pouca luz.',
        'Tele: retratos, detalhes, isolar elementos distantes, compressão.',
      ],
      diagram: 'focal-angulo',
      phone: [
        ['Trocar de lente', 'Toque nos botões 0,5x / 1x / 2x / 3x / 5x acima do disparador.'],
        [
          'Zoom fino',
          'Segure e deslize sobre os botões para ver a roda de zoom; prefira parar exatamente nos valores ópticos.',
        ],
        [
          'Correção (iPhone)',
          'Ajustes → Câmera → Correção da Lente (deixe ativado na ultra-angular e frontal).',
        ],
        ['Retratos', 'Use 2x ou 3x e afaste-se; evite 0,5x perto de rostos.'],
      ],
      pro: [
        'Para retratos, prefira 2x ou 3x (cerca de 50–77 mm equivalentes) e afaste-se.',
        'Na ultra-angular, mantenha pessoas longe das bordas do quadro.',
        'Use a tele para simplificar o fundo e tirar distrações da foto.',
      ],
      mistakes: [
        ['Retrato bem perto com a ultra-angular', 'Afaste-se e use a principal ou a tele.'],
        ['Usar zoom digital achando que é óptico', 'Use os botões de lente; evite o zoom com pinça.'],
        ['Achar que a lente muda a perspectiva sozinha', 'Mude a sua posição para mudar a perspectiva.'],
      ],
      exercise: { title: 'Mesmo rosto, três lentes', deliver: 'três retratos com o rosto do mesmo tamanho, cada um com uma lente', steps: [
        'Peça a alguém para ficar com um fundo distante atrás.',
        'Com a ultra-angular, aproxime-se até o rosto ocupar metade do quadro.',
        'Repita com a principal, afastando-se.',
        'Repita com a tele, afastando-se mais.',
        'Compare o formato do rosto e o tamanho do fundo.',
      ] },
      challenge: 'Faça uma foto com a tele em que o fundo pareça “colado” ao assunto.',
      quiz: [
        q('O que realmente muda a perspectiva?', ['A lente', 'A posição da câmera', 'O zoom digital'], 1, 'A perspectiva depende da distância entre câmera e assunto.'),
        q('Qual lente favorece retratos?', ['Ultra-angular perto', 'Tele a uma distância maior', 'Câmera frontal perto'], 1, 'Distância maior evita distorção no rosto.'),
        q('Por que se usa “equivalente a 35 mm”?', ['Para comparar câmeras com sensores diferentes', 'Porque todas as lentes têm 35 mm', 'Para medir a luz'], 0, 'É um padrão de comparação.'),
        q('O que acontece nas bordas da ultra-angular?', ['Desfoque total', 'Distorção e estiramento', 'Nada'], 1, 'Linhas curvam e objetos esticam.'),
        q('Selecionar 1,7x na câmera geralmente é…', ['Óptico', 'Recorte digital da principal', 'Ultra-angular'], 1, 'Entre as lentes ópticas, o celular recorta a imagem.'),
      ],
      summary: [
        'Focal define o ângulo de visão.',
        'Perspectiva depende da posição, não da lente.',
        'Ultra-angular exagera; tele comprime e isola.',
        'Use as lentes ópticas, evite o zoom digital.',
      ],
      resources: [
        ['Biblioteca de celulares', '#/biblioteca'],
        ['Focal length (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Focal_length'],
      ],
    },
    {
      id: 'profundidade', title: 'Desfoque de fundo no celular', minutes: 15, level: 'Iniciante', free: true,
      goal: 'Controlar quanto da cena fica nítido com o celular: desfoque real de proximidade, tele e modo Retrato.',
      intro: [
        'Profundidade de campo é a faixa da cena que parece nítida. Rasa, isola o assunto com fundo suave; profunda, deixa tudo nítido, do primeiro plano ao horizonte.',
        'Nos celulares a profundidade de campo é naturalmente grande por causa do sensor pequeno. Saber o que a reduz ajuda a conseguir desfoque real; saber o que a aumenta ajuda em paisagens.',
      ],
      technical: [
        'Profundidade de campo é a faixa da cena que aparece nítida. Ela diminui quando o assunto está mais perto, quando a focal é maior (tele) e quando a abertura é maior. Como a abertura do celular é fixa e o sensor é pequeno, a forma mais forte de desfocar o fundo é a distância: chegar a 15–30 cm de uma flor ou prato e manter o fundo longe.',
        'Para deixar tudo nítido (paisagem, grupo, arquitetura), use a 1x ou a 0,5x e toque num ponto a cerca de um terço da cena. Sensor pequeno e lente curta ajudam: a maior parte das fotos de celular já sai nítida do primeiro plano ao infinito.',
        'O modo Retrato cria um desfoque simulado: o celular estima a distância de cada ponto (com duas câmeras, pixels de fase, LiDAR ou inteligência artificial) e desfoca o que está atrás. Funciona melhor com o assunto a 0,5–2,5 m e fundo distante. Erros aparecem em cabelo solto, óculos, copos de vidro e bordas finas; reduza a intensidade do desfoque para disfarçar.',
      ],
      concepts: [
        ['Profundidade de campo', 'Faixa da cena que parece nítida.'],
        ['Hiperfocal', 'Distância de foco que leva a nitidez até o infinito.'],
        ['Círculo de confusão', 'Tamanho máximo do ponto que ainda parece nítido.'],
        ['Bokeh', 'Aparência do desfoque.'],
        ['Mapa de profundidade', 'Estimativa de distância usada pelo modo retrato.'],
      ],
      applications: [
        'Retratos com fundo suave.',
        'Comida e produtos com detalhe nítido e fundo limpo.',
        'Paisagens nítidas de ponta a ponta.',
      ],
      diagram: 'profundidade-campo',
      compare: 'Profundidade de campo rasa: só uma faixa estreita nítida.',
      phone: [
        ['Desfoque real', 'Aproxime-se (15–30 cm) e afaste o assunto do fundo.'],
        ['Tele', 'Use 2x ou 3x com o fundo bem distante.'],
        [
          'Modo Retrato',
          'Fique na distância indicada na tela (“afaste-se”/“aproxime-se”) e ajuste o desfoque depois, na edição.',
        ],
        [
          'iPhone 15 ou mais novo',
          'Fotos com pessoas, cães ou gatos podem guardar a profundidade automaticamente; ative o desfoque depois na galeria.',
        ],
        ['Tudo nítido', 'Use a 1x e toque a um terço da cena.'],
      ],
      pro: [
        'Para paisagens, foque no primeiro plano e confira o horizonte.',
        'Use a calculadora do Camera Lab para entender a faixa nítida.',
        'Em produtos pequenos, faça fotos com foco em pontos diferentes (empilhamento) se precisar de tudo nítido.',
      ],
      mistakes: [
        ['Assunto encostado na parede esperando fundo desfocado', 'Afaste o assunto do fundo.'],
        ['Focar no infinito numa paisagem com primeiro plano', 'Foque a um terço da cena.'],
        ['Desfoque artificial exagerado', 'Reduza a intensidade do modo retrato.'],
      ],
      exercise: { title: 'Rasa e profunda', deliver: 'duas fotos com profundidade de campo rasa e profunda', steps: [
        'Escolha um assunto com fundo distante.',
        'Faça uma foto bem perto, com fundo desfocado.',
        'Afaste-se, use a ultra-angular e deixe tudo nítido.',
        'Calcule no Camera Lab a profundidade de campo de cada situação.',
        'Compare resultado e cálculo.',
      ] },
      challenge: 'Faça uma foto de comida com o prato nítido e o ambiente suavemente desfocado.',
      quiz: [
        q('Qual mudança deixa o fundo mais desfocado?', ['Afastar-se', 'Aproximar-se do assunto e afastá-lo do fundo', 'Usar a ultra-angular'], 1, 'Distância curta reduz a profundidade de campo.'),
        q('A faixa nítida se estende mais…', ['Para a frente do foco', 'Para trás do foco', 'Igual para os dois lados'], 1, 'Em geral ela é maior atrás do ponto de foco.'),
        q('O que é a distância hiperfocal?', ['Distância mínima de foco', 'Foco que leva a nitidez até o infinito', 'Distância entre lentes'], 1, 'Tudo fica nítido de metade dela ao infinito.'),
        q('Por que celulares deixam quase tudo nítido?', ['Sensor pequeno e focal real curta', 'Foco fixo', 'Abertura f/16'], 0, 'O sensor pequeno aumenta a profundidade de campo.'),
        q('Onde o modo retrato costuma errar?', ['No centro do rosto', 'Em cabelos, óculos e objetos transparentes', 'No céu'], 1, 'As bordas complexas confundem o mapa de profundidade.'),
      ],
      summary: [
        'Abertura, distância e focal controlam a profundidade de campo.',
        'Distância até o assunto é o fator mais forte.',
        'Hiperfocal deixa paisagens nítidas.',
        'O modo retrato simula o desfoque com um mapa de profundidade.',
      ],
      resources: [
        ['Calculadora de profundidade de campo', '#/lab/dof'],
        ['Depth of field (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Depth_of_field'],
        [
          'Hyperfocal distance (Wikipedia, em inglês)',
          'https://en.wikipedia.org/wiki/Hyperfocal_distance',
        ],
      ],
    },
    {
      id: 'balanco-branco', title: 'Balanço de branco no celular', minutes: 13, level: 'Iniciante', free: true,
      goal: 'Fazer o branco parecer branco nas fotos do celular — ou escolher, de propósito, um tom mais quente ou mais frio.',
      intro: [
        'Cada fonte de luz tem uma cor. Nosso cérebro corrige isso automaticamente, mas o celular precisa calcular a correção. Esse cálculo é o balanço de branco.',
        'Quando ele erra, a pele fica laranja sob lâmpada amarela ou azulada na sombra. Quando acerta, as cores parecem naturais. E às vezes o melhor é não corrigir: um pôr do sol neutro perde a emoção.',
      ],
      technical: [
        'Cada luz tem uma cor, medida em kelvin (K): vela ≈ 1.900 K e lâmpada amarela ≈ 2.700–3.000 K são quentes; luz do dia ≈ 5.500 K é neutra; sombra e céu nublado (7.000 K ou mais) são frios. O balanço de branco (WB) automático do celular tenta neutralizar essa cor e acerta bem quando há uma única fonte de luz.',
        'Ele erra em luz mista (janela azulada + lâmpada amarela), em cenas dominadas por uma cor (pôr do sol, parede verde) e quando “corrige demais” a hora dourada. No modo Pro de Android, você fixa o WB em kelvin ou escolhe predefinições (sol, nublado, incandescente, fluorescente). No iPhone, o app Câmera não tem WB manual: os Estilos Fotográficos mudam o tom geral, e apps manuais permitem fixar o kelvin.',
        'Um segundo ajuste, o matiz (tint), corrige o desvio verde–magenta comum em lâmpadas fluorescentes e LEDs baratos. Fotos em RAW (ProRAW, Expert RAW ou o RAW do modo Pro) guardam o WB como uma escolha que pode ser mudada depois sem perda; em JPEG/HEIF a correção tem limites.',
      ],
      concepts: [
        ['Temperatura de cor', 'Cor da luz medida em kelvin.'],
        ['Balanço de branco', 'Correção que neutraliza a cor da luz.'],
        ['Matiz (tint)', 'Correção no eixo verde–magenta.'],
        ['Luz mista', 'Fontes com cores diferentes na mesma cena.'],
      ],
      applications: [
        'Interiores com lâmpada amarela.',
        'Retratos na sombra (tom azulado).',
        'Pôr do sol: manter o tom quente.',
        'Produtos: cor fiel ao real.',
      ],
      diagram: 'kelvin',
      compare: 'Lâmpadas com temperaturas diferentes lado a lado.',
      phone: [
        [
          'Modo Pro (Android)',
          'Toque em WB e escolha a predefinição ou o valor em kelvin (ex.: 3.000 K em casa à noite).',
        ],
        [
          'iPhone',
          'Sem WB manual no app Câmera. Corrija na edição (Editar → Calor e Matiz) ou use Lightroom Mobile no modo Profissional.',
        ],
        ['Conferir', 'Olhe a pele e algo branco na cena antes de clicar.'],
        ['RAW', 'Ative o RAW quando houver luz mista: a correção depois fica sem perda.'],
      ],
      pro: [
        'Para produtos, use um cartão cinza ou papel branco como referência.',
        'Em séries, fixe o WB para manter as cores iguais.',
        'Na dúvida, deixe a pele levemente quente.',
      ],
      mistakes: [
        ['Pele laranja sob lâmpada incandescente', 'Ajuste o WB para cerca de 3.000 K.'],
        ['Pôr do sol neutralizado', 'Use WB de luz do dia ou nublado para manter o calor.'],
        ['Pele esverdeada sob fluorescente', 'Corrija o matiz para o magenta.'],
        ['Luz mista sem controle', 'Desligue uma das fontes ou escolha a principal.'],
      ],
      exercise: { title: 'Folha branca em três luzes', deliver: 'seis fotos de uma folha branca em três luzes, com WB automático e manual', steps: [
        'Fotografe uma folha branca sob lâmpada amarela no automático.',
        'Repita com WB manual em 3.000 K.',
        'Faça o mesmo perto da janela (≈ 5.500 K).',
        'Faça o mesmo na sombra externa (≈ 7.000 K).',
        'Compare quais ficaram neutras.',
      ] },
      challenge: 'Faça um retrato com luz mista em que a pele fique natural.',
      quiz: [
        q('Lâmpada incandescente tem temperatura de cor…', ['Baixa (quente)', 'Alta (fria)', 'Neutra'], 0, 'Cerca de 2.700–3.000 K.'),
        q('A foto saiu laranja sob lâmpada amarela. O que fazer?', ['Subir o WB para 6.500 K', 'Baixar o WB para cerca de 3.000 K', 'Aumentar a saturação'], 1, 'O WB próximo da fonte compensa o laranja.'),
        q('O matiz (tint) corrige…', ['Azul e amarelo', 'Verde e magenta', 'Brilho'], 1, 'É o segundo eixo da correção de cor.'),
        q('Na sombra de um dia ensolarado, a foto tende a ficar…', ['Azulada', 'Alaranjada', 'Esverdeada'], 0, 'A sombra recebe luz do céu azul.'),
        q('Vantagem do RAW para o balanço de branco?', ['Nenhuma', 'Pode ser ajustado depois sem perda', 'Corrige o foco'], 1, 'O RAW guarda os dados antes da correção.'),
      ],
      summary: [
        'Cada luz tem cor, medida em kelvin.',
        'O WB neutraliza essa cor; o matiz corrige verde/magenta.',
        'Luz mista exige escolher uma fonte principal.',
        'Nem toda cena deve ficar neutra.',
      ],
      resources: [
        ['Color temperature (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Color_temperature'],
        ['Color balance (Wikipedia, em inglês)', 'https://en.wikipedia.org/wiki/Color_balance'],
      ],
    },
  ],
};
