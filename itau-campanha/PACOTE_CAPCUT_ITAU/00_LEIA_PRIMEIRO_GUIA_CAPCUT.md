# PACOTE CAPCUT — Itaú (igual à referência)

Projeto **16:9 · 1920x1080 · 30 fps · 20 segundos**.

## Como usar este pacote (regra de ouro)
- Arquivos com **`_POSICIONADO`** são PNG transparentes do tamanho da tela inteira (1920x1080), já na posição certa.
  No CapCut: arraste para a linha do tempo → **Escala 100%, Posição X 0 / Y 0**. Não precisa alinhar nada.
- Arquivos **`_recortado`** e os cards são elementos soltos, para você animar com quadro-chave.
- **`08_cenas_prontas_video`**: cada cena já animada em vídeo. Se quiser só ajustar o ritmo, use estas e pule a montagem.
- **`09_audio`**: trilha só com música + cada efeito sonoro separado.

## Configuração
1. Novo projeto → **Proporção 16:9**.
2. Importe as pastas 01 a 09.
3. Fonte (se quiser digitar algum texto no próprio CapCut): **Poppins SemiBold**. Cor **#2A2A30**, destaque **#EC7000**.
4. **Curva de todos os quadros-chave: Ease Out** (Curvas → "Suavizar saída"). É isso que deixa o movimento igual ao da referência, sem cara de "template".

---

## LINHA DO TEMPO

### CENA 1 — "Você corre" (0,00s → 1,85s)
| Faixa | Arquivo | Início → Fim | O que fazer |
|---|---|---|---|
| Principal | `01_fundos/fundo_laranja_1920x1080.png` | 0,00 → 1,85 | Nada |
| Sobreposição 1 | `02_cena1_voce_corre/texto_voce_corre_branco.png` | 0,00 → 1,85 | Escala **105%**. Quadro-chave 1 (0,00s): **Posição X +1900**. Quadro-chave 2 (1,85s): **Posição X −1200**. Curva: **Linear**. Efeito: **Desfoque de movimento** (Motion blur), intensidade média |

Transição para a cena 2: **Desfoque / Blur**, duração **0,3s**.

### CENA 2 — "o mês inteiro." + mão (1,85s → 4,60s)
| Faixa | Arquivo | Início → Fim | O que fazer |
|---|---|---|---|
| Principal | `01_fundos/fundo_offwhite_1920x1080.png` | 1,85 → 20,00 | Fundo de todo o resto do vídeo |
| Sobreposição 1 | `03.../B_mao_com_app_POSICIONADO.png` | 1,85 → 4,60 | Quadro-chave 1 (1,85s): **Posição Y −1100** (abaixo da tela) e Rotação **6°**. Quadro-chave 2 (2,70s): **Y 0** e Rotação **0°**. Curva **Ease Out**. Depois, de 2,70 a 4,60: Y sobe 10 px devagar (flutuando) |
| Sobreposição 2 | `03.../A_titulo_o_mes_inteiro_POSICIONADO.png` | 1,95 → 4,60 | Animação de entrada: **"Revelar para a direita"** ou **"Limpar"** (wipe da esquerda p/ direita) **0,8s** + **Desfoque** de entrada |
| Sobreposição 3 | `03.../C_quadradinhos_flutuantes_POSICIONADO.png` | 2,30 → 4,60 | Entrada **"Zoom/Pop"** 0,5s |

**Quer a tela com o SEU vídeo do app?** Use `F_mao_TELA_VAZADA_para_seu_video_do_app.png` (a tela é transparente) por cima da sua gravação de tela.

Saída da cena 2: **Desfoque + Esmaecer** 0,35s (Animação de saída "Desfocar").

### CENAS 3, 4 e 5 — celular + títulos + cards (4,60s → 12,80s)
**Celular (troque a imagem a cada etapa, os quatro estão na mesma posição):**
| Faixa | Arquivo | Início → Fim |
|---|---|---|
| Sobreposição 1 | `04.../A1_celular_3D_saldo_2450_POSICIONADO.png` | 4,60 → 5,50 |
| Sobreposição 1 | `04.../A2_celular_3D_conta_paga_POSICIONADO.png` | 5,50 → 8,10 |
| Sobreposição 1 | `04.../A3_celular_3D_meta_100_POSICIONADO.png` | 8,10 → 10,60 |
| Sobreposição 1 | `04.../A4_celular_3D_guardou_POSICIONADO.png` | 10,60 → 12,80 |

- Entrada do primeiro celular (4,60s): Quadro-chave Posição **X −240, Y +120, Rotação −4°** → (5,30s) **X 0, Y 0, Rotação 0°**, Ease Out + Desfoque de entrada.
- "Flutuando" durante as cenas: quadro-chave a cada ~2s alternando **Y −8** e **Y +8** e Rotação **±1°**.
- Entre as trocas A1→A2→A3→A4 use transição **Dissolver 0,2s** (só os números da tela mudam).

**Títulos (à direita):**
| Faixa | Arquivo | Início → Fim | Animação |
|---|---|---|---|
| Sobreposição 2 | `B1_titulo_pagou_conta_POSICIONADO.png` | 4,75 → 7,60 | Entrada **Revelar → direita 0,7s + Desfoque**; Saída **Desfocar 0,3s** |
| Sobreposição 2 | `B2_titulo_bateu_meta_POSICIONADO.png` | 7,60 → 10,25 | igual |
| Sobreposição 2 | `B3_titulo_juntou_cada_real_POSICIONADO.png` | 10,25 → 12,80 | igual |

**Cards (lista que vai empurrando para baixo)** — posição X dos cards: **+480** (lado direito, alinhado abaixo do título).
Espaço entre cards: **108 px**. Cada card novo entra NO TOPO (Y −100) e os anteriores descem 108 px (quadro-chave 0,5s, Ease Out).
| Faixa | Arquivo | Entra em | Posição Y no topo |
|---|---|---|---|
| Sobreposição 3 | `C1_card_conta_de_luz.png` | 5,45s | −100 → desce p/ +8 em 7,95s → +116 em 10,55s → +224 em 11,15s |
| Sobreposição 4 | `C2_card_meta_batida.png` | 7,95s | −100 → +8 em 10,55s → +116 em 11,15s |
| Sobreposição 5 | `C3_card_50_guardados.png` | 10,55s | −100 → +8 em 11,15s |
| Sobreposição 6 | `C4_card_120_guardados.png` | 11,15s | −100 |
Entrada de cada card: **Deslizar para baixo + Desfoque, 0,5s**. Cards mais antigos: Opacidade 88% → 76% conforme descem.

Saída de toda a cena (12,55s → 12,95s): **Desfoque + Esmaecer** em todas as faixas.

### CENA 6 — "Agora" (12,80s → 16,50s)
| Faixa | Arquivo | Início → Fim | O que fazer |
|---|---|---|---|
| Sobreposição 1 | `05.../A_agora_POSICIONADO.png` | 13,10 → 16,50 | Entrada **Revelar → direita 0,6s** (parece letra a letra) + Desfoque. Escala 100% → 103% até o fim |
| Sobreposição 2 | `05.../B_subtitulo_..._POSICIONADO.png` | 13,90 → 16,50 | Entrada **"Máquina de escrever"** ou **Revelar → direita lento (1,6s)** para aparecer palavra por palavra |
| Sobreposição 3 | `05.../C_moeda_3D_no_canto_POSICIONADO.png` | 13,15 → 20,00 | Quadro-chave 1 (13,15s): **X −420, Rotação −300°**. Quadro-chave 2 (14,30s): **X 0, Rotação 0°**, Ease Out (ela "rola" pra dentro e para no canto) |

Saída (16,35s → 16,70s): Agora + subtítulo com **Desfocar**.

### CENA 7 — "Abre o Itaú" (16,50s → 20,00s)
| Faixa | Arquivo | Início → Fim | O que fazer |
|---|---|---|---|
| Sobreposição 1 | `06.../A_abre_o_logo_POSICIONADO.png` | 16,60 → 20,00 | Entrada **Desfoque → nítido 0,5s**. Escala 100% → 102% até o fim |
| Sobreposição 2 | `06.../D_bloco_logo_3D_recortado.png` | 18,35 → 20,00 | Escala **~55%**, Posição **X +40**. Quadro-chave 1 (18,35s): **Y −700** (abaixo da tela), Rotação 10°. Quadro-chave 2 (19,15s): **Y −430** (meio cortado embaixo), Rotação 0°. Curva **Bounce/Ease Out** |
(A moeda da cena 6 continua no canto até o fim.)

---

## ÁUDIO (pasta 09_audio)
- Música: `trilha_so_musica_120bpm.wav` de 0,00s a 20,00s (ou `trilha_completa_com_efeitos.wav`, que já tem tudo sincronizado).
- Se usar só a música, coloque os efeitos:
| Tempo | Efeito |
|---|---|
| 1,50 · 4,30 · 12,55 | `sfx_swoosh_transicao.wav` (transições) |
| 1,75 · 4,75 · 7,60 · 10,25 | `sfx_swoosh_suave_texto.wav` (entrada dos títulos) |
| 2,30 · 2,50 · 5,45 · 7,95 · 10,55 · 11,15 | `sfx_pop_card.wav` (quadradinhos e cards) |
| 13,10 | `sfx_impacto_grave.wav` ("Agora") |
| 13,15 | `sfx_moeda_rolando.wav` · 14,30 `sfx_ding_moeda.wav` |
| 13,90 → 15,45 | `sfx_tique_digitacao.wav` (um por palavra, a cada 0,2s) |
| 16,30 | `sfx_swoosh_descendo.wav` · 16,70 `sfx_ding_logo.wav` |
| 18,85 | `sfx_impacto_grave.wav` (bloco do logo chegando) |

## ACABAMENTO
- Ajustes → **Grão 6** e **Vinheta 8** no vídeo todo.
- Exportar: **1080p · 30 fps · taxa de bits Alta**.
- Para Reels (9:16): mude a proporção, aumente a escala das camadas para ~178% e reposicione os títulos no terço superior.

## Telas do app (pasta 07)
4 estados da tela (900x1950) para usar em qualquer mockup: saldo inicial, após pagar conta, meta 100%, dinheiro guardado.
