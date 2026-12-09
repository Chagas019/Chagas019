// Tutoriais por software de câmera, desafios e glossário.
// Tutoriais são organizados pelo APP de câmera + versão do sistema, nunca por "Android genérico".

export const TUTORIAL_PLATFORMS = [
  { id: 'ios', name: 'App Câmera da Apple', appliesTo: (d) => d.brand === 'apple', versions: 'iOS 17 ou posterior', ref: { label: 'Manual do Usuário do iPhone (Apple)', url: 'https://support.apple.com/guide/iphone/welcome/ios' } },
  { id: 'oneui', name: 'Samsung Câmera (One UI)', appliesTo: (d) => d.brand === 'samsung' && /one ui [5-9]/i.test(d.os), versions: 'One UI 5 ou posterior', ref: { label: 'Suporte Samsung', url: 'https://www.samsung.com/br/support/' } },
  { id: 'pixel', name: 'Pixel Câmera (Google)', appliesTo: (d) => d.brand === 'google', versions: 'Pixel Câmera recente', ref: { label: 'Ajuda do Pixel Câmera (Google)', url: 'https://support.google.com/pixelcamera' } },
];

// steps: caminhos de menu. compat: o que precisa existir no aparelho.
export const TUTORIALS = [
  { id: 'grade', title: 'Como ativar a grade', level: 'Iniciante', minutes: 2, free: true,
    desc: 'Linhas que dividem o visor em terços para alinhar horizonte e assunto.',
    result: 'O visor mostra linhas 3×3 em todas as fotos.', tip: 'Use a linha inferior para posicionar o horizonte em paisagens com céu sem graça.',
    byPlatform: {
      ios: ['Abra Ajustes.', 'Toque em Câmera.', 'Ative "Grade".'],
      oneui: ['Abra o app Câmera.', 'Toque no ícone de engrenagem (Configurações).', 'Toque em "Linhas de grade" e escolha 3×3.'],
      pixel: ['Abra o Pixel Câmera.', 'Toque no ícone de configurações no visor.', 'Em "Tipo de grade", escolha 3 × 3.'],
    } },
  { id: 'exposicao', title: 'Como controlar a exposição', level: 'Iniciante', minutes: 3, free: true,
    desc: 'Clarear ou escurecer a imagem antes de fotografar.',
    result: 'Altas luzes preservadas e sombras no brilho que você escolheu.', tip: 'Em céus claros, reduza a exposição até as nuvens aparecerem.',
    byPlatform: {
      ios: ['Toque no assunto para focar.', 'Arraste para cima ou para baixo o ícone de sol ao lado do quadro de foco.', 'Para ajuste fixo: toque na seta no topo do visor e use o controle de Exposição (±).'],
      oneui: ['Toque no assunto para focar.', 'Use a barra de brilho que aparece ao lado do ponto de foco.', 'No modo Pro, ajuste o valor EV.'],
      pixel: ['Toque no assunto.', 'Use o controle de brilho que aparece na tela após o toque.'],
    } },
  { id: 'foco', title: 'Como travar foco e exposição', level: 'Iniciante', minutes: 2, free: true,
    desc: 'Manter foco e exposição enquanto recompõe o quadro.',
    result: 'Foco e brilho não mudam quando você move o celular.', tip: 'Trave em uma área de tom médio, não no ponto mais claro.',
    byPlatform: {
      ios: ['Toque e segure no assunto até aparecer "Bloqueio AE/AF".', 'Toque em outro ponto para desbloquear.'],
      oneui: ['Toque e segure no assunto até o ícone de cadeado aparecer.'],
      pixel: ['Toque no assunto; o ponto fica travado até você tocar em outro lugar ou a cena mudar muito.'],
    } },
  { id: 'hdr', title: 'Como ativar ou ajustar o HDR', level: 'Iniciante', minutes: 3, free: true,
    desc: 'Equilibrar céu claro e sombras escuras.',
    result: 'Cena de alto contraste com detalhe nas duas pontas.', tip: 'Em contraluz intencional, prefira reduzir a exposição.',
    byPlatform: {
      ios: ['Em modelos recentes, o Smart HDR é automático e não há chave dedicada.', 'Em modelos que exibem a opção, ela fica em Ajustes › Câmera.'],
      oneui: ['Abra Configurações do app Câmera.', 'Procure "Opções de captura avançadas" › "HDR automático" (o nome pode variar entre versões).'],
      pixel: ['O HDR+ é automático no Pixel Câmera.', 'Ajuste brilho e sombras pelos controles exibidos após tocar na tela.'],
    } },
  { id: 'retrato', title: 'Como usar o modo Retrato', level: 'Iniciante', minutes: 4, free: true,
    desc: 'Desfoque simulado de fundo com detecção de profundidade.',
    result: 'Pessoa nítida com fundo desfocado.', tip: 'Afaste a pessoa do fundo e revise cabelos ampliando a foto.',
    byPlatform: {
      ios: ['Deslize até o modo "Retrato".', 'Mantenha a distância indicada na tela.', 'Toque em "ƒ" para ajustar a profundidade (modelos compatíveis).'],
      oneui: ['Deslize até "Retrato".', 'Ajuste a intensidade do desfoque na barra exibida.'],
      pixel: ['Deslize até "Retrato".', 'Depois, ajuste o desfoque na edição do Google Fotos.'],
    } },
  { id: 'noite', title: 'Como fotografar à noite', level: 'Intermediário', minutes: 4, free: false,
    desc: 'Modos noturnos e cuidados com apoio e lente.',
    result: 'Foto noturna nítida com pouco ruído.', tip: 'Limpe a lente antes; gordura cria halos nas luzes.',
    compat: (d) => !!d.photo.concat(d.software).join(' ').match(/noite|night/i),
    byPlatform: {
      ios: ['Em ambientes escuros o ícone do Modo Noite (lua) aparece amarelo.', 'Toque nele para ajustar o tempo.', 'Fique imóvel durante a contagem.'],
      oneui: ['Deslize até "Mais" › "Noite" ou deixe o Otimizador de cena decidir.', 'Segure firme durante a captura.'],
      pixel: ['A Visão Noturna é ativada automaticamente quando necessário.', 'Apoie o aparelho para tempos maiores.'],
    } },
  { id: 'resolucao', title: 'Como configurar a resolução', level: 'Iniciante', minutes: 3, free: false,
    desc: 'Escolher entre resolução padrão e máxima.',
    result: 'Fotos na resolução adequada ao uso.', tip: 'Resolução máxima é útil para recortes; ocupa mais espaço.',
    byPlatform: {
      ios: ['Em modelos com 48 MP: Ajustes › Câmera › Formatos › "Controle de Resolução" ou "Modo Foto" (o nome varia por versão do iOS).'],
      oneui: ['No visor, toque no ícone de proporção/resolução.', 'Escolha 3:4 e a opção de MP máxima disponível.'],
      pixel: ['Configurações do app › Resolução (modelos Pro permitem 50 MP).'],
    } },
  { id: 'zoom', title: 'Como usar o zoom corretamente', level: 'Iniciante', minutes: 3, free: true,
    desc: 'Diferença entre trocar de câmera e recortar.',
    result: 'Você sabe quando o zoom é óptico e quando é digital.', tip: 'Use os botões fixos (0,5×, 1×, 2×…) — eles correspondem às câmeras reais ou a recortes otimizados.',
    byPlatform: {
      ios: ['Toque nos números acima do disparador (0,5×, 1×, 2×, 3× ou 5×, conforme o modelo).', 'Segure e arraste para zoom contínuo.'],
      oneui: ['Toque nos ícones de folha/árvore ou números acima do disparador.', 'Pince para zoom contínuo.'],
      pixel: ['Toque nos números acima do disparador.', 'Pince para ajustar.'],
    } },
  { id: 'video', title: 'Como configurar a gravação de vídeo', level: 'Intermediário', minutes: 4, free: false,
    desc: 'Resolução e taxa de quadros.',
    result: 'Vídeo na qualidade escolhida.', tip: '24 ou 30 qps para aspecto natural; 60 qps para movimento; câmera lenta acima disso.',
    byPlatform: {
      ios: ['Ajustes › Câmera › Gravar Vídeo.', 'Ou toque no indicador de resolução/qps no canto do visor em modo Vídeo.'],
      oneui: ['Modo Vídeo › ícone de resolução no visor.', 'Taxa de quadros nas configurações do app.'],
      pixel: ['Modo Vídeo › toque nas configurações do visor para resolução e qps.'],
    } },
  { id: 'raw', title: 'Como fotografar em RAW', level: 'Avançado', minutes: 5, free: false,
    desc: 'Ativar formatos RAW quando o aparelho permitir.',
    result: 'Arquivos DNG prontos para edição.', tip: 'RAW ocupa muito espaço; ative só quando for editar.',
    compat: (d) => (d.formats || []).join(' ').match(/raw|dng/i),
    byPlatform: {
      ios: ['Somente modelos com ProRAW (12 Pro em diante): Ajustes › Câmera › Formatos › ative "Apple ProRAW" (ou "ProRAW e Controle de Resolução").', 'No visor, toque em "RAW" para ligar.'],
      oneui: ['Modo Pro: Configurações › Opções de formato › salvar RAW.', 'Modelos com Expert RAW usam o app Expert RAW (Galaxy Store).'],
      pixel: ['Configurações do app › Avançado/Formatos › ative RAW + JPEG (nome varia por versão).'],
    } },
  { id: 'pro', title: 'Como usar o modo profissional', level: 'Avançado', minutes: 6, free: false,
    desc: 'Controle manual de ISO, velocidade, foco e balanço de branco.',
    result: 'Exposição totalmente controlada por você.', tip: 'Ajuste um parâmetro por vez e observe o medidor.',
    compat: (d) => !!d.photo.concat(d.software).join(' ').match(/pro|manua/i),
    byPlatform: {
      ios: ['O app Câmera nativo não tem modo manual completo; use apps compatíveis com controle manual.'],
      oneui: ['Deslize até "Mais" › "Pro".', 'Ajuste ISO, velocidade, EV, foco e WB nos controles inferiores.'],
      pixel: ['Em modelos com Controles Pro (Pixel 8 Pro em diante), toque no ícone de controles no visor.'],
    } },
];

export const CHALLENGES = [
  { id: 'tercos', title: 'Regra dos terços', level: 'Fácil', free: true, desc: 'Posicione o assunto em uma interseção da grade.', goal: 'Criar uma foto equilibrada sem centralizar o assunto.', guide: ['Ative a grade.', 'Escolha um assunto simples.', 'Coloque-o em uma interseção.', 'Deixe espaço na direção do olhar ou do movimento.'], example: 'tercos' },
  { id: 'minimalista', title: 'Fotografia minimalista', level: 'Fácil', free: true, desc: 'Um assunto, muito espaço vazio.', goal: 'Comunicar com o mínimo de elementos.', guide: ['Procure um fundo liso (céu, parede).', 'Deixe o assunto pequeno.', 'Evite qualquer elemento extra.'], example: 'minimal' },
  { id: 'contraluz', title: 'Contraluz', level: 'Médio', free: true, desc: 'Fotografe contra a fonte de luz.', goal: 'Criar uma silhueta ou contorno luminoso.', guide: ['Posicione o sol atrás do assunto.', 'Toque no céu para expor para ele.', 'Reduza a exposição até a silhueta ficar sólida.'], example: 'contraluz' },
  { id: 'retrato', title: 'Retrato com janela', level: 'Médio', free: true, desc: 'Retrato usando só a luz de uma janela.', goal: 'Luz lateral suave no rosto.', guide: ['Coloque a pessoa de lado para a janela.', 'Use 2× se disponível.', 'Foque nos olhos.'], example: 'retrato' },
  { id: 'noturna', title: 'Fotografia noturna', level: 'Médio', free: false, desc: 'Cena urbana à noite.', goal: 'Foto nítida em pouca luz.', guide: ['Limpe a lente.', 'Apoie o celular.', 'Use o modo noturno do aparelho.'], example: 'noturna' },
  { id: 'reflexos', title: 'Reflexos', level: 'Médio', free: false, desc: 'Use poças, vidros ou espelhos.', goal: 'Duplicar a cena de forma criativa.', guide: ['Abaixe o celular perto da poça.', 'Foque no reflexo.', 'Experimente inverter a foto.'], example: 'reflexos' },
  { id: 'sombras', title: 'Sombras', level: 'Fácil', free: true, desc: 'A sombra é o assunto.', goal: 'Criar uma imagem gráfica com sombras.', guide: ['Procure luz dura (sol baixo).', 'Exponha para as altas luzes.', 'Enquadre os padrões.'], example: 'sombras' },
  { id: 'perspectiva', title: 'Perspectiva', level: 'Difícil', free: false, desc: 'Mude radicalmente o ponto de vista.', goal: 'Mostrar algo comum de forma nova.', guide: ['Fotografe do chão.', 'Depois de cima.', 'Escolha o ângulo mais surpreendente.'], example: 'perspectiva' },
];

export const ACHIEVEMENTS = [
  { id: 'primeira-aula', title: 'Primeira aula', test: (s) => s.lessons >= 1 },
  { id: 'dez-aulas', title: '10 aulas concluídas', test: (s) => s.lessons >= 10 },
  { id: 'fundamentos', title: 'Fundamentos completos', test: (s) => s.modulesDone.includes('fundamentos') },
  { id: 'primeiro-desafio', title: 'Primeiro desafio', test: (s) => s.challenges >= 1 },
  { id: 'quatro-desafios', title: '4 desafios', test: (s) => s.challenges >= 4 },
  { id: 'colecionador', title: '3 celulares favoritos', test: (s) => s.favorites >= 3 },
];

export const GLOSSARY = [
  ['Abertura', 'Tamanho do orifício por onde a luz entra na lente, indicado por f/número. Menor número = abertura maior.'],
  ['Balanço de branco', 'Ajuste que compensa a cor da luz para que o branco pareça branco.'],
  ['Bokeh', 'Qualidade estética das áreas desfocadas.'],
  ['DNG', 'Formato RAW aberto, criado pela Adobe, usado por muitos celulares.'],
  ['Distância focal equivalente', 'Distância focal convertida para o padrão 35 mm, permitindo comparar ângulos de visão entre câmeras.'],
  ['EV', 'Valor de exposição. Cada 1 EV equivale a dobrar ou reduzir pela metade a luz.'],
  ['Estabilização óptica (OIS)', 'Mecanismo físico que move lente ou sensor para compensar tremores.'],
  ['Estabilização eletrônica (EIS)', 'Compensação de tremores por recorte e processamento, comum em vídeo.'],
  ['HDR', 'Alta faixa dinâmica: combinação de exposições para registrar altas luzes e sombras.'],
  ['HEIF', 'Formato de imagem com compressão mais eficiente que o JPEG.'],
  ['Histograma', 'Gráfico da distribuição de tons da imagem, do preto ao branco.'],
  ['ISO', 'Amplificação do sinal do sensor. Mais ISO = mais brilho e mais ruído.'],
  ['Pixel binning', 'Combinação de pixels vizinhos do sensor em um só, trocando resolução por sensibilidade.'],
  ['Profundidade de campo', 'Faixa de distâncias que aparece nítida na imagem.'],
  ['RAW', 'Arquivo com dados do sensor pouco processados, com mais margem de edição.'],
  ['Ruído', 'Variação aleatória de brilho e cor, visível em sombras e ISO alto.'],
  ['Stop (ponto)', 'Unidade que representa dobrar ou reduzir pela metade a luz.'],
  ['Teleobjetiva', 'Lente com ângulo de visão estreito, que aproxima e comprime planos.'],
  ['Ultra-angular', 'Lente com ângulo de visão muito amplo (geralmente 0,5× nos celulares).'],
  ['Velocidade do obturador', 'Tempo em que o sensor recebe luz.'],
  ['Zoom óptico', 'Aproximação feita por outra lente, sem recorte.'],
  ['Zoom digital', 'Aproximação por recorte e ampliação da imagem.'],
];
