// Biblioteca de câmeras mobile — dados separados da apresentação.
// Regra editorial: só entram valores conhecidos. Campo desconhecido = null
// e a interface mostra "Não confirmado". Nada de valores estimados.
// Cada aparelho aponta a fonte oficial onde o dado deve ser conferido.

export const SOURCES = {
  apple: { label: 'Apple — Especificações técnicas (índice oficial)', url: 'https://support.apple.com/specs' },
  samsung: { label: 'Samsung — Página oficial de smartphones', url: 'https://www.samsung.com/br/smartphones/' },
  google: { label: 'Google — Especificações de hardware do Pixel', url: 'https://support.google.com/pixelphone/answer/7158570' },
  motorola: { label: 'Motorola — Site oficial', url: 'https://www.motorola.com/' },
  xiaomi: { label: 'Xiaomi — Site oficial global', url: 'https://www.mi.com/global/' },
  nokia: { label: 'Nokia Phones — Site oficial', url: 'https://www.nokia.com/phones/' },
  huawei: { label: 'Huawei Consumer — Site oficial', url: 'https://consumer.huawei.com/' },
  sony: { label: 'Sony — Site oficial Xperia', url: 'https://www.sony.com/electronics/xperia' },
};

// Fabricantes e linhas. Linhas sem aparelhos cadastrados aparecem com estado vazio.
export const MANUFACTURERS = [
  { id: 'apple', name: 'Apple', os: 'iOS', lines: ['iPhone'], site: 'https://www.apple.com/' },
  { id: 'samsung', name: 'Samsung', os: 'Android', lines: ['Galaxy S', 'Galaxy A', 'Galaxy J', 'Galaxy M', 'Galaxy Note', 'Galaxy Z', 'Galaxy F'], site: 'https://www.samsung.com/' },
  { id: 'motorola', name: 'Motorola', os: 'Android', lines: ['Moto G', 'Moto E', 'Moto X', 'Moto Z', 'Edge', 'Razr'], site: 'https://www.motorola.com/' },
  { id: 'xiaomi', name: 'Xiaomi', os: 'Android', lines: ['Xiaomi Mi', 'Xiaomi', 'Redmi', 'Redmi Note', 'POCO'], site: 'https://www.mi.com/global/' },
  { id: 'google', name: 'Google', os: 'Android', lines: ['Pixel'], site: 'https://store.google.com/' },
  { id: 'huawei', name: 'Huawei', os: 'Android / HarmonyOS', lines: ['P', 'Mate', 'Nova'], site: 'https://consumer.huawei.com/' },
  { id: 'sony', name: 'Sony', os: 'Android', lines: ['Xperia'], site: 'https://www.sony.com/electronics/xperia' },
  { id: 'nokia', name: 'Nokia', os: 'Vários', lines: ['PureView', 'Lumia', 'Nokia (Android)'], site: 'https://www.nokia.com/phones/' },
  { id: 'oppo', name: 'Oppo', os: 'Android', lines: ['Find', 'Reno', 'A'], site: 'https://www.oppo.com/' },
  { id: 'vivo', name: 'Vivo', os: 'Android', lines: ['X', 'V', 'Y'], site: 'https://www.vivo.com/' },
  { id: 'realme', name: 'Realme', os: 'Android', lines: ['GT', 'Número', 'C'], site: 'https://www.realme.com/' },
  { id: 'oneplus', name: 'OnePlus', os: 'Android', lines: ['OnePlus', 'Nord'], site: 'https://www.oneplus.com/' },
  { id: 'asus', name: 'Asus', os: 'Android', lines: ['Zenfone', 'ROG Phone'], site: 'https://www.asus.com/' },
  { id: 'lg', name: 'LG', os: 'Android', lines: ['G', 'V', 'K'], site: 'https://www.lg.com/' },
  { id: 'tecno', name: 'Tecno', os: 'Android', lines: ['Camon', 'Spark', 'Phantom'], site: 'https://www.tecno-mobile.com/' },
  { id: 'infinix', name: 'Infinix', os: 'Android', lines: ['Note', 'Hot', 'Zero'], site: 'https://www.infinixmobility.com/' },
];

const cam = (mp, aperture = null, extra = {}) => ({ mp, aperture, ois: null, ...extra });

export const DEVICES = [
  // ---------------- APPLE ----------------
  {
    id: 'iphone-2g', brand: 'apple', line: 'iPhone', name: 'iPhone (1ª geração)', variant: 'iPhone 2G', year: 2007,
    os: 'iPhone OS 1.0', category: 'Histórico', display: '3,5" · 320×480', chip: null,
    cameras: { main: cam(2), ultrawide: null, tele: [], front: null },
    video: [], photo: ['Foto em JPEG'], software: ['App Câmera original'], formats: ['JPEG'],
    strengths: ['Marco histórico: popularizou a foto como parte do dia a dia no celular.'],
    limits: ['Sem gravação de vídeo no app nativo.', 'Sem foco automático e sem flash.', 'Sem câmera frontal.'],
    source: 'apple',
  },
  {
    id: 'iphone-3gs', brand: 'apple', line: 'iPhone', name: 'iPhone 3GS', variant: null, year: 2009,
    os: 'iPhone OS 3.0', category: 'Histórico', display: '3,5" · 320×480', chip: null,
    cameras: { main: cam(3, null, { af: true }), ultrawide: null, tele: [], front: null },
    video: ['VGA a 30 qps'], photo: ['Foco automático', 'Toque para focar'], software: ['Primeiro iPhone a gravar vídeo no app nativo'], formats: ['JPEG', 'MOV'],
    strengths: ['Toque para focar, base de qualquer foto bem feita.'],
    limits: ['Sem flash.', 'Sem câmera frontal.', 'Pouca qualidade em baixa luz.'],
    source: 'apple',
  },
  {
    id: 'iphone-4', brand: 'apple', line: 'iPhone', name: 'iPhone 4', variant: null, year: 2010,
    os: 'iOS 4', category: 'Histórico', display: '3,5" Retina · 640×960', chip: 'Apple A4',
    cameras: { main: cam(5, null, { af: true, notes: 'Sensor com iluminação traseira (BSI)' }), ultrawide: null, tele: [], front: cam(0.3, null, { notes: 'VGA' }) },
    video: ['HD 720p a 30 qps'], photo: ['Flash LED', 'HDR (a partir do iOS 4.1)'], software: ['FaceTime na câmera frontal'], formats: ['JPEG', 'MOV'],
    strengths: ['Primeiro iPhone com flash LED e câmera frontal.'],
    limits: ['Resolução baixa para recortes.', 'Frontal VGA serve apenas para chamadas.'],
    source: 'apple',
  },
  {
    id: 'iphone-4s', brand: 'apple', line: 'iPhone', name: 'iPhone 4S', variant: null, year: 2011,
    os: 'iOS 5', category: 'Histórico', display: '3,5" Retina · 640×960', chip: 'Apple A5',
    cameras: { main: cam(8, 'f/2.4', { af: true }), ultrawide: null, tele: [], front: cam(0.3, null, { notes: 'VGA' }) },
    video: ['Full HD 1080p a 30 qps', 'Estabilização de vídeo eletrônica'], photo: ['Flash LED', 'HDR', 'Detecção de rosto'], software: ['Atalho da câmera na tela bloqueada (iOS 5)'], formats: ['JPEG', 'MOV'],
    strengths: ['1080p e abertura f/2.4 deram um salto em nitidez.'],
    limits: ['Sem estabilização óptica.', 'Ruído alto à noite.'],
    source: 'apple',
  },
  {
    id: 'iphone-5s', brand: 'apple', line: 'iPhone', name: 'iPhone 5s', variant: null, year: 2013,
    os: 'iOS 7', category: 'Histórico', display: '4" Retina · 640×1136', chip: 'Apple A7',
    cameras: { main: cam(8, 'f/2.2', { af: true, notes: 'Pixels de 1,5 µm' }), ultrawide: null, tele: [], front: cam(1.2, 'f/2.4') },
    video: ['Full HD 1080p a 30 qps', 'Câmera lenta 720p a 120 qps'], photo: ['Flash True Tone (dois LEDs)', 'Modo Rajada', 'HDR'], software: ['Modo Quadrado e Panorama'], formats: ['JPEG', 'MOV'],
    strengths: ['Flash True Tone gera pele mais natural.', 'Câmera lenta nativa.'],
    limits: ['Sem estabilização óptica.', 'Só 8 MP.'],
    source: 'apple',
  },
  {
    id: 'iphone-6s', brand: 'apple', line: 'iPhone', name: 'iPhone 6s', variant: null, year: 2015,
    os: 'iOS 9', category: 'Intermediário (hoje)', display: '4,7" Retina HD · 750×1334', chip: 'Apple A9',
    cameras: { main: cam(12, 'f/2.2', { af: true }), ultrawide: null, tele: [], front: cam(5, 'f/2.2', { notes: 'Retina Flash (tela como flash)' }) },
    video: ['4K a 30 qps', '1080p a 60 qps', 'Câmera lenta 1080p a 120 qps'], photo: ['Live Photos', 'HDR', 'Flash True Tone'], software: ['Live Photos'], formats: ['JPEG', 'MOV'],
    strengths: ['Primeiro iPhone com 12 MP e vídeo 4K.', 'Live Photos.'],
    limits: ['Sem estabilização óptica no modelo de 4,7".', 'Não recebe versões recentes do iOS.'],
    source: 'apple',
  },
  {
    id: 'iphone-7-plus', brand: 'apple', line: 'iPhone', name: 'iPhone 7 Plus', variant: null, year: 2016,
    os: 'iOS 10', category: 'Intermediário (hoje)', display: '5,5" Retina HD · 1080×1920', chip: 'Apple A10 Fusion',
    cameras: { main: cam(12, 'f/1.8', { ois: true, label: 'Grande-angular' }), ultrawide: null, tele: [cam(12, 'f/2.8', { zoom: '2×' })], front: cam(7, 'f/2.2') },
    video: ['4K a 30 qps', 'Estabilização óptica no vídeo (grande-angular)'], photo: ['Zoom óptico 2×', 'Modo Retrato (iOS 10.1)', 'Flash Quad-LED True Tone'], software: ['Captura RAW (DNG) por apps de terceiros a partir do iOS 10'], formats: ['JPEG', 'HEIF (iOS 11)', 'DNG via apps'],
    strengths: ['Primeiro iPhone com teleobjetiva e Modo Retrato.'],
    limits: ['Teleobjetiva sem estabilização óptica.', 'Teleobjetiva sofre em baixa luz.'],
    source: 'apple',
  },
  {
    id: 'iphone-x', brand: 'apple', line: 'iPhone', name: 'iPhone X', variant: null, year: 2017,
    os: 'iOS 11', category: 'Intermediário (hoje)', display: '5,8" OLED Super Retina · 1125×2436', chip: 'Apple A11 Bionic',
    cameras: { main: cam(12, 'f/1.8', { ois: true, label: 'Grande-angular' }), ultrawide: null, tele: [cam(12, 'f/2.4', { zoom: '2×', ois: true })], front: cam(7, 'f/2.2', { notes: 'TrueDepth' }) },
    video: ['4K a 60 qps', 'Câmera lenta 1080p a 240 qps'], photo: ['Iluminação de Retrato', 'Modo Retrato na frontal'], software: ['Iluminação de Retrato', 'HEIF/HEVC'], formats: ['HEIF', 'JPEG', 'HEVC'],
    strengths: ['Estabilização óptica dupla.', 'Retrato na câmera frontal.'],
    limits: ['Sem ultra-angular.', 'Sem modo Noite.'],
    source: 'apple',
  },
  {
    id: 'iphone-xr', brand: 'apple', line: 'iPhone', name: 'iPhone XR', variant: null, year: 2018,
    os: 'iOS 12', category: 'Intermediário (hoje)', display: '6,1" LCD Liquid Retina · 828×1792', chip: 'Apple A12 Bionic',
    cameras: { main: cam(12, 'f/1.8', { ois: true }), ultrawide: null, tele: [], front: cam(7, 'f/2.2', { notes: 'TrueDepth' }) },
    video: ['4K a 60 qps'], photo: ['Smart HDR', 'Modo Retrato por software'], software: ['Controle de profundidade após a foto'], formats: ['HEIF', 'JPEG'],
    strengths: ['Retrato com uma lente só, por processamento.'],
    limits: ['Retrato traseiro limitado a pessoas no lançamento.', 'Sem zoom óptico.'],
    source: 'apple',
  },
  {
    id: 'iphone-11', brand: 'apple', line: 'iPhone', name: 'iPhone 11', variant: null, year: 2019,
    os: 'iOS 13', category: 'Intermediário (hoje)', display: '6,1" LCD Liquid Retina', chip: 'Apple A13 Bionic',
    cameras: { main: cam(12, 'f/1.8', { ois: true, label: 'Grande-angular' }), ultrawide: cam(12, 'f/2.4', { fov: '120°' }), tele: [], front: cam(12, 'f/2.2') },
    video: ['4K a 60 qps', 'QuickTake', 'Câmera lenta na frontal'], photo: ['Modo Noite', 'Smart HDR', 'Ultra-angular 0,5×'], software: ['Modo Noite automático', 'Deep Fusion (iOS 13.2)'], formats: ['HEIF', 'JPEG'],
    strengths: ['Modo Noite e ultra-angular em um aparelho acessível.'],
    limits: ['Sem teleobjetiva.', 'Ultra-angular sem foco automático.'],
    source: 'apple',
  },
  {
    id: 'iphone-12-pro', brand: 'apple', line: 'iPhone', name: 'iPhone 12 Pro', variant: null, year: 2020,
    os: 'iOS 14', category: 'Avançado', display: '6,1" OLED Super Retina XDR', chip: 'Apple A14 Bionic',
    cameras: { main: cam(12, 'f/1.6', { ois: true, label: 'Grande-angular' }), ultrawide: cam(12, 'f/2.4'), tele: [cam(12, 'f/2.0', { zoom: '2×' })], front: cam(12, 'f/2.2') },
    video: ['Gravação HDR em Dolby Vision até 4K a 60 qps'], photo: ['Apple ProRAW (iOS 14.3)', 'Modo Noite em todas as câmeras', 'Scanner LiDAR'], software: ['Apple ProRAW', 'Retrato noturno com LiDAR'], formats: ['HEIF', 'JPEG', 'ProRAW (DNG)'],
    strengths: ['ProRAW une RAW e processamento computacional.', 'LiDAR acelera foco no escuro.'],
    limits: ['Teleobjetiva de só 2×.'],
    source: 'apple',
  },
  {
    id: 'iphone-13-pro', brand: 'apple', line: 'iPhone', name: 'iPhone 13 Pro', variant: null, year: 2021,
    os: 'iOS 15', category: 'Avançado', display: '6,1" OLED Super Retina XDR com ProMotion', chip: 'Apple A15 Bionic',
    cameras: { main: cam(12, 'f/1.5', { ois: true, notes: 'Estabilização por deslocamento do sensor' }), ultrawide: cam(12, 'f/1.8', { notes: 'Fotografia macro' }), tele: [cam(12, 'f/2.8', { zoom: '3×' })], front: cam(12, 'f/2.2') },
    video: ['ProRes (iOS 15.1)', 'Modo Cinema 1080p a 30 qps', 'Dolby Vision 4K a 60 qps'], photo: ['Macro', 'Estilos Fotográficos', 'ProRAW'], software: ['Estilos Fotográficos', 'Modo Cinema'], formats: ['HEIF', 'JPEG', 'ProRAW', 'ProRes'],
    strengths: ['Macro a partir de 2 cm pela ultra-angular.', 'Teleobjetiva 3×.'],
    limits: ['Na versão de 128 GB, ProRes limitado a 1080p a 30 qps.'],
    source: 'apple',
  },
  {
    id: 'iphone-14-pro', brand: 'apple', line: 'iPhone', name: 'iPhone 14 Pro', variant: null, year: 2022,
    os: 'iOS 16', category: 'Avançado', display: '6,1" OLED Super Retina XDR, Dynamic Island', chip: 'Apple A16 Bionic',
    cameras: { main: cam(48, 'f/1.78', { ois: true, label: 'Principal' }), ultrawide: cam(12, 'f/2.2'), tele: [cam(12, 'f/2.8', { zoom: '3×' })], front: cam(12, 'f/1.9', { af: true }) },
    video: ['Modo Ação', 'Modo Cinema em 4K a 30 qps', 'ProRes'], photo: ['ProRAW de 48 MP', 'Opção 2× pelo recorte do sensor de 48 MP'], software: ['Photonic Engine', 'Modo Ação'], formats: ['HEIF', 'JPEG', 'ProRAW 48 MP', 'ProRes'],
    strengths: ['Sensor de 48 MP permite recorte 2× com boa qualidade.'],
    limits: ['ProRAW de 48 MP gera arquivos muito grandes.'],
    source: 'apple',
  },
  {
    id: 'iphone-15-pro-max', brand: 'apple', line: 'iPhone', name: 'iPhone 15 Pro Max', variant: null, year: 2023,
    os: 'iOS 17', category: 'Avançado', display: '6,7" OLED Super Retina XDR', chip: 'Apple A17 Pro',
    cameras: { main: cam(48, 'f/1.78', { ois: true }), ultrawide: cam(12, 'f/2.2'), tele: [cam(12, 'f/2.8', { zoom: '5×', notes: 'Tetraprisma, 120 mm' })], front: cam(12, 'f/1.9', { af: true }) },
    video: ['ProRes Log', 'Gravação externa via USB-C', 'Vídeo espacial (iOS 17.2)'], photo: ['Teleobjetiva 5×', 'Retratos de nova geração'], software: ['Retrato aplicado depois da foto'], formats: ['HEIF', 'JPEG', 'ProRAW', 'ProRes', 'Log'],
    strengths: ['Zoom óptico 5×.', 'Log para color grading profissional.'],
    limits: ['Teleobjetiva 3× não existe neste modelo (só 5×).'],
    source: 'apple',
  },
  {
    id: 'iphone-16-pro', brand: 'apple', line: 'iPhone', name: 'iPhone 16 Pro', variant: null, year: 2024,
    os: 'iOS 18', category: 'Avançado', display: '6,3" OLED Super Retina XDR', chip: 'Apple A18 Pro',
    cameras: { main: cam(48, 'f/1.78', { ois: true, label: 'Fusion' }), ultrawide: cam(48, 'f/2.2'), tele: [cam(12, 'f/2.8', { zoom: '5×' })], front: cam(12, 'f/1.9', { af: true }) },
    video: ['4K a 120 qps em Dolby Vision', 'Mix de áudio'], photo: ['Controle da Câmera (botão físico)', 'Estilos Fotográficos editáveis'], software: ['Controle da Câmera', 'Estilos Fotográficos de nova geração'], formats: ['HEIF', 'JPEG', 'ProRAW', 'ProRes', 'Log'],
    strengths: ['Ultra-angular de 48 MP melhora macro.', 'Botão dedicado de câmera.'],
    limits: ['Estilos editáveis não se aplicam a ProRAW.'],
    source: 'apple',
  },
  {
    id: 'iphone-17-pro', brand: 'apple', line: 'iPhone', name: 'iPhone 17 Pro', variant: null, year: 2025,
    os: 'iOS 26', category: 'Avançado', display: '6,3" OLED Super Retina XDR', chip: 'Apple A19 Pro',
    cameras: { main: cam(48, 'f/1.78', { ois: true, label: 'Fusion' }), ultrawide: cam(48, 'f/2.2'), tele: [cam(48, null, { zoom: '4×' })], front: cam(18, null, { notes: 'Center Stage' }) },
    video: ['ProRes RAW', 'Apple Log 2'], photo: ['Três câmeras traseiras de 48 MP'], software: ['Center Stage na câmera frontal'], formats: ['HEIF', 'JPEG', 'ProRAW', 'ProRes RAW'],
    strengths: ['Todas as câmeras traseiras com 48 MP.'],
    limits: ['Abertura da teleobjetiva e da frontal: conferir na ficha oficial.'],
    source: 'apple',
  },

  // ---------------- SAMSUNG ----------------
  {
    id: 'galaxy-s7', brand: 'samsung', line: 'Galaxy S', name: 'Galaxy S7', variant: 'SM-G930 (variantes regionais)', year: 2016,
    os: 'Android 6.0', category: 'Histórico', display: '5,1" Super AMOLED · 1440×2560', chip: 'Exynos 8890 ou Snapdragon 820 (varia por região)',
    cameras: { main: cam(12, 'f/1.7', { ois: true, notes: 'Dual Pixel' }), ultrawide: null, tele: [], front: cam(5, 'f/1.7') },
    video: ['4K a 30 qps'], photo: ['Foco Dual Pixel', 'Modo Pro'], software: ['Modo Pro com ISO, velocidade e balanço de branco', 'RAW no Modo Pro'], formats: ['JPEG', 'DNG (Modo Pro)'],
    strengths: ['Dual Pixel trouxe foco muito rápido em baixa luz.'],
    limits: ['Chip e processamento de imagem mudam conforme a região de venda.'],
    regionalNote: 'O Galaxy S7 foi vendido com Exynos 8890 em parte dos mercados e Snapdragon 820 em outros. O processamento de imagem pode diferir entre as variantes.',
    source: 'samsung',
  },
  {
    id: 'galaxy-note8', brand: 'samsung', line: 'Galaxy Note', name: 'Galaxy Note8', variant: null, year: 2017,
    os: 'Android 7.1', category: 'Histórico', display: '6,3" Super AMOLED', chip: 'Exynos 8895 ou Snapdragon 835 (varia por região)',
    cameras: { main: cam(12, 'f/1.7', { ois: true, label: 'Grande-angular' }), ultrawide: null, tele: [cam(12, 'f/2.4', { zoom: '2×', ois: true })], front: cam(8, 'f/1.7') },
    video: ['4K a 30 qps'], photo: ['Foco Dinâmico (Live Focus)', 'Captura dupla'], software: ['Live Focus com ajuste do desfoque depois da foto'], formats: ['JPEG'],
    strengths: ['Primeiro Galaxy com câmera dupla e estabilização nas duas lentes.'],
    limits: ['Variantes regionais com chips diferentes.'],
    regionalNote: 'Exynos 8895 ou Snapdragon 835 conforme o mercado.',
    source: 'samsung',
  },
  {
    id: 'galaxy-j7-prime', brand: 'samsung', line: 'Galaxy J', name: 'Galaxy J7 Prime', variant: null, year: 2016,
    os: 'Android 6.0', category: 'Entrada', display: '5,5" LCD · 1080×1920', chip: null,
    cameras: { main: cam(13, 'f/1.9'), ultrawide: null, tele: [], front: cam(8, 'f/1.9') },
    video: ['Full HD 1080p'], photo: ['Modo Pro', 'Panorama'], software: ['Modo Pro'], formats: ['JPEG'],
    strengths: ['Abertura f/1.9 ajudava em interiores para a categoria.'],
    limits: ['Sem estabilização óptica.', 'HDR limitado.'],
    source: 'samsung',
  },
  {
    id: 'galaxy-s10', brand: 'samsung', line: 'Galaxy S', name: 'Galaxy S10', variant: null, year: 2019,
    os: 'Android 9 (One UI 1.1)', category: 'Intermediário (hoje)', display: '6,1" Dynamic AMOLED', chip: 'Exynos 9820 ou Snapdragon 855 (varia por região)',
    cameras: { main: cam(12, 'f/1.5–f/2.4', { ois: true, notes: 'Abertura dupla' }), ultrawide: cam(16, 'f/2.2', { fov: '123°' }), tele: [cam(12, 'f/2.4', { zoom: '2×', ois: true })], front: cam(10, 'f/1.9') },
    video: ['4K a 60 qps', 'HDR10+'], photo: ['Abertura física variável', 'Otimizador de cena'], software: ['Otimizador de cena', 'Modo Noite (atualização)'], formats: ['JPEG', 'DNG (Modo Pro)'],
    strengths: ['Abertura variável real: f/1.5 no escuro, f/2.4 com sol.'],
    limits: ['Variantes regionais com chips diferentes.'],
    regionalNote: 'Exynos 9820 em parte dos mercados; Snapdragon 855 em outros.',
    source: 'samsung',
  },
  {
    id: 'galaxy-a54', brand: 'samsung', line: 'Galaxy A', name: 'Galaxy A54 5G', variant: null, year: 2023,
    os: 'Android 13 (One UI 5.1)', category: 'Intermediário', display: '6,4" Super AMOLED 120 Hz', chip: 'Exynos 1380',
    cameras: { main: cam(50, 'f/1.8', { ois: true }), ultrawide: cam(12, 'f/2.2'), tele: [], front: cam(32, 'f/2.2'), macro: cam(5, 'f/2.4') },
    video: ['4K a 30 qps'], photo: ['Modo Noite', 'Modo Pro'], software: ['Nightography', 'Modo Pro'], formats: ['JPEG'],
    strengths: ['Estabilização óptica na principal, rara na categoria.'],
    limits: ['Câmera macro de 5 MP com resultado limitado.'],
    source: 'samsung',
  },
  {
    id: 'galaxy-s23-ultra', brand: 'samsung', line: 'Galaxy S', name: 'Galaxy S23 Ultra', variant: null, year: 2023,
    os: 'Android 13 (One UI 5.1)', category: 'Avançado', display: '6,8" Dynamic AMOLED 2X', chip: 'Snapdragon 8 Gen 2 for Galaxy',
    cameras: { main: cam(200, 'f/1.7', { ois: true }), ultrawide: cam(12, 'f/2.2'), tele: [cam(10, 'f/2.4', { zoom: '3×', ois: true }), cam(10, 'f/4.9', { zoom: '10×', ois: true })], front: cam(12, 'f/2.2') },
    video: ['8K a 30 qps', '4K a 60 qps'], photo: ['200 MP', 'Expert RAW', 'Space Zoom 100×'], software: ['Expert RAW', 'Astrofoto (Expert RAW)'], formats: ['JPEG', 'DNG', 'HEIF'],
    strengths: ['Duas teleobjetivas (3× e 10×).', 'Expert RAW com múltiplos quadros.'],
    limits: ['Zoom acima de 10× é digital.'],
    source: 'samsung',
  },
  {
    id: 'galaxy-s24-ultra', brand: 'samsung', line: 'Galaxy S', name: 'Galaxy S24 Ultra', variant: null, year: 2024,
    os: 'Android 14 (One UI 6.1)', category: 'Avançado', display: '6,8" Dynamic AMOLED 2X', chip: 'Snapdragon 8 Gen 3 for Galaxy',
    cameras: { main: cam(200, 'f/1.7', { ois: true }), ultrawide: cam(12, 'f/2.2'), tele: [cam(10, 'f/2.4', { zoom: '3×' }), cam(50, 'f/3.4', { zoom: '5×' })], front: cam(12, 'f/2.2') },
    video: ['8K a 30 qps', '4K a 120 qps'], photo: ['Teleobjetiva 5× de 50 MP', 'Expert RAW'], software: ['Galaxy AI (edição generativa)', 'Expert RAW'], formats: ['JPEG', 'DNG', 'HEIF'],
    strengths: ['Teleobjetiva de 50 MP permite recorte 10× com qualidade.'],
    limits: ['Edições por IA geram conteúdo que não existia na cena — identifique quando usar.'],
    source: 'samsung',
  },

  // ---------------- GOOGLE ----------------
  {
    id: 'pixel-3', brand: 'google', line: 'Pixel', name: 'Pixel 3', variant: null, year: 2018,
    os: 'Android 9', category: 'Intermediário (hoje)', display: '5,5" OLED', chip: 'Snapdragon 845',
    cameras: { main: cam(12.2, 'f/1.8', { ois: true }), ultrawide: null, tele: [], front: cam(8, null, { notes: 'Duas frontais de 8 MP: normal e grande-angular' }) },
    video: ['4K a 30 qps'], photo: ['HDR+', 'Night Sight (atualização de 2018)', 'Super Res Zoom', 'Top Shot'], software: ['HDR+', 'Night Sight', 'Super Res Zoom'], formats: ['JPEG', 'DNG (app Câmera)'],
    strengths: ['Fotografia computacional referência com uma só câmera traseira.'],
    limits: ['Sem ultra-angular traseira.'],
    source: 'google',
  },
  {
    id: 'pixel-7a', brand: 'google', line: 'Pixel', name: 'Pixel 7a', variant: null, year: 2023,
    os: 'Android 13', category: 'Intermediário', display: '6,1" OLED 90 Hz', chip: 'Google Tensor G2',
    cameras: { main: cam(64, 'f/1.89', { ois: true }), ultrawide: cam(13, 'f/2.2'), tele: [], front: cam(13, 'f/2.2') },
    video: ['4K a 60 qps'], photo: ['Visão Noturna', 'Super Res Zoom até 8×', 'Borracha Mágica'], software: ['Borracha Mágica', 'Desfoque de fotos'], formats: ['JPEG', 'DNG'],
    strengths: ['Processamento HDR+ em aparelho intermediário.'],
    limits: ['Sem teleobjetiva.'],
    source: 'google',
  },
  {
    id: 'pixel-8-pro', brand: 'google', line: 'Pixel', name: 'Pixel 8 Pro', variant: null, year: 2023,
    os: 'Android 14', category: 'Avançado', display: '6,7" LTPO OLED', chip: 'Google Tensor G3',
    cameras: { main: cam(50, 'f/1.68', { ois: true }), ultrawide: cam(48, 'f/1.95'), tele: [cam(48, 'f/2.8', { zoom: '5×', ois: true })], front: cam(10.5, 'f/2.2', { af: true }) },
    video: ['4K a 60 qps', 'Video Boost (processamento na nuvem)'], photo: ['Controles profissionais (ISO, velocidade, foco)', 'Captura em 50 MP', 'Macro Focus'], software: ['Controles Pro', 'Editor Mágico', 'Melhor Foto'], formats: ['JPEG', 'DNG', 'RAW+JPEG'],
    strengths: ['Primeiro Pixel com controles manuais no app nativo.'],
    limits: ['Video Boost depende de envio para a nuvem.'],
    source: 'google',
  },

  // ---------------- MOTOROLA ----------------
  {
    id: 'moto-g-2013', brand: 'motorola', line: 'Moto G', name: 'Moto G (1ª geração)', variant: null, year: 2013,
    os: 'Android 4.3', category: 'Histórico', display: '4,5" LCD · 720×1280', chip: 'Snapdragon 400',
    cameras: { main: cam(5), ultrawide: null, tele: [], front: cam(1.3) },
    video: ['HD 720p'], photo: ['HDR', 'Panorama'], software: ['Toque em qualquer lugar da tela para fotografar'], formats: ['JPEG'],
    strengths: ['Levou um smartphone competente à faixa de entrada.'],
    limits: ['Sem foco por toque no app original.', 'Ruído forte em ambientes internos.'],
    source: 'motorola',
  },

  // ---------------- XIAOMI ----------------
  {
    id: 'redmi-note-8', brand: 'xiaomi', line: 'Redmi Note', name: 'Redmi Note 8', variant: null, year: 2019,
    os: 'Android 9 (MIUI 10)', category: 'Entrada', display: '6,3" LCD', chip: 'Snapdragon 665',
    cameras: { main: cam(48, 'f/1.79'), ultrawide: cam(8, 'f/2.2'), tele: [], front: cam(13, 'f/2.0'), macro: cam(2, 'f/2.4'), depth: cam(2, 'f/2.4') },
    video: ['4K a 30 qps'], photo: ['Modo Noite', 'Modo Pro', 'Modo 48 MP'], software: ['Modo Pro', 'Modo 48 MP dedicado'], formats: ['JPEG'],
    strengths: ['Quatro câmeras traseiras na faixa de entrada.'],
    limits: ['Macro e profundidade de 2 MP acrescentam pouco.', 'Sem estabilização óptica.'],
    source: 'xiaomi',
  },

  // ---------------- NOKIA ----------------
  {
    id: 'nokia-808-pureview', brand: 'nokia', line: 'PureView', name: 'Nokia 808 PureView', variant: null, year: 2012,
    os: 'Symbian (Nokia Belle)', category: 'Histórico', display: '4" AMOLED · 360×640', chip: null,
    cameras: { main: cam(41, 'f/2.4', { notes: 'Sensor de 1/1,2" com óptica Carl Zeiss' }), ultrawide: null, tele: [], front: cam(0.3, null, { notes: 'VGA' }) },
    video: ['Full HD 1080p a 30 qps'], photo: ['Flash de xenônio', 'Oversampling PureView', 'Zoom sem perda por recorte do sensor'], software: ['Modo criativo com controles manuais'], formats: ['JPEG'],
    strengths: ['Sensor enorme até para padrões atuais.', 'Flash de xenônio congela movimento.'],
    limits: ['Sistema Symbian descontinuado.'],
    source: 'nokia',
  },
  {
    id: 'lumia-1020', brand: 'nokia', line: 'Lumia', name: 'Nokia Lumia 1020', variant: null, year: 2013,
    os: 'Windows Phone 8', category: 'Histórico', display: '4,5" AMOLED · 768×1280', chip: 'Snapdragon S4',
    cameras: { main: cam(41, 'f/2.2', { ois: true, notes: 'Óptica Carl Zeiss' }), ultrawide: null, tele: [], front: cam(1.2) },
    video: ['Full HD 1080p a 30 qps'], photo: ['Flash de xenônio + LED', 'Nokia Pro Camera com controles manuais', 'DNG (atualização Lumia Black)'], software: ['Nokia Pro Camera'], formats: ['JPEG', 'DNG'],
    strengths: ['Controles manuais completos em 2013.', 'RAW DNG.'],
    limits: ['Plataforma Windows Phone descontinuada.', 'Disparo lento.'],
    source: 'nokia',
  },

  // ---------------- HUAWEI ----------------
  {
    id: 'huawei-p20-pro', brand: 'huawei', line: 'P', name: 'Huawei P20 Pro', variant: null, year: 2018,
    os: 'Android 8.1 (EMUI 8.1)', category: 'Intermediário (hoje)', display: '6,1" OLED', chip: 'Kirin 970',
    cameras: { main: cam(40, 'f/1.8'), ultrawide: null, tele: [cam(8, 'f/2.4', { zoom: '3×', ois: true })], front: cam(24, 'f/2.0'), mono: cam(20, 'f/1.6', { notes: 'Monocromática' }) },
    video: ['4K a 30 qps', 'Câmera lenta 720p a 960 qps'], photo: ['Modo Noite com estabilização por IA', 'Óptica Leica'], software: ['Master AI (reconhecimento de cena)', 'Modo Noite à mão livre'], formats: ['JPEG', 'DNG (modo Pro)'],
    strengths: ['Modo Noite pioneiro à mão livre.', 'Sensor monocromático real.'],
    limits: ['Câmera principal sem estabilização óptica.'],
    source: 'huawei',
  },

  // ---------------- SONY ----------------
  {
    id: 'xperia-1', brand: 'sony', line: 'Xperia', name: 'Sony Xperia 1', variant: null, year: 2019,
    os: 'Android 9', category: 'Intermediário (hoje)', display: '6,5" OLED 4K 21:9', chip: 'Snapdragon 855',
    cameras: { main: cam(12, 'f/1.6', { ois: true }), ultrawide: cam(12, 'f/2.4'), tele: [cam(12, 'f/2.4', { zoom: '2×', ois: true })], front: cam(8, 'f/2.0') },
    video: ['4K HDR', 'Cinema Pro (21:9, 24 qps)'], photo: ['Eye AF (foco no olho)', 'Disparo contínuo 10 qps com AF/AE'], software: ['App Cinema Pro'], formats: ['JPEG'],
    strengths: ['Fluxo de vídeo inspirado nas câmeras de cinema da Sony.'],
    limits: ['Processamento noturno menos agressivo que concorrentes.'],
    source: 'sony',
  },
];

export const deviceById = (id) => DEVICES.find((d) => d.id === id) || null;
export const brandById = (id) => MANUFACTURERS.find((m) => m.id === id) || null;

// Texto usado na busca (nome, fabricante, linha, ano, sistema, categoria).
export function searchText(d) {
  const b = brandById(d.brand);
  return [d.name, d.variant, b?.name, d.line, d.year, d.os, d.category].filter(Boolean).join(' ').toLowerCase();
}

export function osFamily(d) {
  const o = d.os.toLowerCase();
  if (o.includes('ios') || o.includes('iphone os')) return 'iOS';
  if (o.includes('android')) return 'Android';
  return 'Outro';
}

export function cameraHighlight(d) {
  const c = d.cameras;
  const parts = [`${c.main.mp} MP principal`];
  if (c.ultrawide) parts.push('ultra-angular');
  if (c.tele?.length) parts.push(`tele ${c.tele.map((t) => t.zoom).join(' + ')}`);
  return parts.join(' · ');
}
