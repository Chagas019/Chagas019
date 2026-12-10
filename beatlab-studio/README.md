# BEATLAB STUDIO

**Sua música. Suas ideias. Seu estúdio.**

Estação de produção musical (DAW) que roda no navegador — iPhone, iPad, Android, Windows e Mac — sem instalar nada.

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/ (site estático, pode ir para Vercel, Netlify, GitHub Pages…)
npm test         # testes do motor (eventos, loop, swing, WAV, desfazer)
npm run e2e      # teste de ponta a ponta no Chromium (requer build e Playwright)
```

---

## Fase 1 — Identidade

| | |
|---|---|
| Posicionamento | Um estúdio de verdade no bolso: preciso, criativo, acessível. Não é um brinquedo nem um dashboard. |
| Fundo | `#101114` principal · `#181A20` secundário · `#22252D` superfícies · `#343741` bordas |
| Destaque | **Verde neon `#A6FF00`**: reprodução, controles ativos, ação principal |
| Apoio | Laranja `#FF873D`: gravação, fim de clipe, alerta · Azul `#38BDF8`: loop, informação, foco |
| Tipografia | Space Grotesk (títulos) · Inter (interface) · JetBrains Mono (BPM, posição, valores) — servidas localmente |
| Logotipo | Marca original: barras de forma de onda em pulso dentro de um quadrado arredondado, com a última barra em laranja (o “REC”) |
| Movimento | Playhead com brilho neon, medidores em tempo real, painéis que entram rápido (180 ms), pulso no REC. Respeita `prefers-reduced-motion`. |

## Fase 2 — Arquitetura

```
src/
  core/       modelo de dados (Project → Track → Clip → Note/DrumPattern), teoria musical, modelos
  audio/      MOTOR DE ÁUDIO (sem React)
    events.ts       função pura: quais notas/batidas caem em [de, até) — usada ao vivo e na exportação
    engine.ts       AudioContext, transporte, agendador com lookahead (25 ms / 120 ms), metrônomo, execução ao vivo
    graph.ts        mixer: canal por trilha (ganho → volume → pan → mute/solo → medidor) → master → limitador
    instruments.ts  8 instrumentos sintetizados (Piano, E.Piano FM, Synth, Bass, Pad, Lead, Strings, Pluck)
    drums.ts        bateria 100% sintetizada (kick, snare, clap, hi-hat c/ choke, open hat, perc, tom, FX)
    render.ts       renderização offline (OfflineAudioContext) com progresso real
    wav.ts          codificador WAV 16/24 bits e 32 bits float
  store/      estado (Zustand + Immer) com desfazer/refazer, gravação MIDI, salvamento automático
  storage/    IndexedDB (projetos; store "audio" reservado para gravações) e import/export de arquivo
  ui/         telas e componentes (Home, Studio, Timeline, Piano Roll, Drum Machine, Teclado, Instrumento, Mixer, Exportar)
```

**Como o som acontece:** o agendador acorda a cada 25 ms, pergunta a `collectEvents()` o que cai nos próximos 120 ms e agenda cada nota no relógio do AudioContext (precisão de amostra, sem depender do timer do JavaScript). Edições entram na reprodução em ~0,1 s. Mudança de BPM cria uma nova âncora de tempo sem pulo. O loop é tratado no agendador, sem cortes.

**Exportação = o mesmo motor:** `render.ts` monta o mesmo `MixGraph` num `OfflineAudioContext` e agenda os mesmos eventos. O WAV é a mixagem real (volumes, pan, mute/solo, master, limitador), não um arquivo demonstrativo.

Todos os sons são originais, gerados por síntese — nenhum sample ou instrumento de terceiros.

## O que já funciona (núcleo — etapa 1)

- **Tela inicial:** novo projeto, modelos (Vazio, Trap, House, Lo-fi), continuar de onde parou, projetos recentes com renomear / duplicar / exportar / excluir, abrir arquivo.
- **Projetos:** salvamento automático no IndexedDB (e ao sair da página), endereço por projeto (recarregar continua de onde parou), exportar/importar `.beatlab.json`, pedido de armazenamento persistente.
- **Transporte:** tocar/pausar, parar, voltar ao início, REC (MIDI), loop, metrônomo, BPM (digitar, arrastar, setas), compasso 2/4–7/4, posição em compasso e tempo.
- **Timeline:** múltiplas trilhas coloridas; adicionar, remover, duplicar, renomear, reordenar, mudar cor; volume, pan, mute, solo, armar; clipes que se movem (inclusive entre trilhas), redimensionam, duplicam e apagam; grade/snap; régua para posicionar; arrastar na faixa superior define o loop; zoom por botões, Ctrl+roda ou pinça; playhead animado que acompanha a música.
- **Piano Roll:** teclado vertical que toca, desenhar/mover/redimensionar/apagar notas, seleção múltipla por caixa e Shift, quantizar, transpor (semitom/oitava), duplicar, setas para mover, faixa de velocidade, destaque de escalas (10 escalas), grade 1/32 a 1/2 e tercinas, zoom horizontal e vertical, tamanho do clipe.
- **Drum Machine:** 8 peças, 16/32/64 passos, pintar arrastando, acento suave, volume por peça, swing, afinação e decay do kit, padrões prontos, passo atual destacado.
- **Instrumentos:** 8 sintetizadores com Attack, Decay, Sustain, Release, Cutoff, Resonance, Detune e Tone, volume e pan.
- **Teclado virtual:** toque múltiplo e deslizar entre teclas, velocidade pela pressão (quando o aparelho informa) ou pela altura do toque, oitavas, nomes das notas, teclado do computador (A–L / W E T Y U O P, Z/X), **MIDI externo** (Web MIDI). Grava na trilha armada com REC.
- **Mixer:** canais com fader em dB, pan, mute, solo e medidores de pico em tempo real; master com medidor e limitador de proteção.
- **Exportação WAV:** música toda, região do loop ou N compassos; 44,1/48 kHz; 16/24/32-float; normalização; cauda; barra de progresso real; prévia e download.
- **Atalhos:** Espaço, Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y, Ctrl+S, Delete, Ctrl+D, Home; no Piano Roll também Ctrl+A, Q, setas.

## Limites do navegador (explicados ao usuário quando aparecem)

- **iPhone/iPad:** o áudio só começa após um toque (exigência do Safari) — o primeiro Play já cuida disso; a chave de silêncio é contornada com `audioSession` (iOS 16.4+). Ligações ou outro app podem pausar o áudio: aparece um aviso para reativar.
- **Web MIDI** não existe no Safari (iOS/macOS): o botão avisa e o teclado na tela continua funcionando.
- Projetos ficam no navegador do dispositivo; limpar os dados do site apaga-os. Por isso há exportação de projeto.
- Desempenho depende do aparelho: muitas trilhas com Pad/Strings (vários osciladores por nota) pesam mais em celulares antigos.

## Próximas etapas (roteiro)

1. **Gravação de áudio** — microfone (permissão pedida só ao gravar), forma de onda, regiões de áudio na timeline, cortar, mover, volume; áudio guardado no IndexedDB (store `audio`).
2. **Efeitos** — Reverb, Delay, EQ, Compressor, Distortion, Chorus, Filter, Limiter por canal e no master, com o slot de inserção no `MixGraph` (exportação herda automaticamente).
3. **Biblioteca de sons** — one-shots e loops originais gerados pelo próprio motor, com prévia.
4. **MP3** — codificador em Web Worker.
5. **Refinos** — copiar/colar, automação, PWA instalável/offline, tutoriais interativos.
