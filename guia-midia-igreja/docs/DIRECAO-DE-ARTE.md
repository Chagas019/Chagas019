# Guia para Mídia da Igreja — Direção de arte

> “Uma revista independente de criatividade, design e cultura visual que encontrou na comunicação católica a sua missão.”

## Conceito: a lente e o vitral

O símbolo da marca é a **rosácea-diafragma**: a lente de uma câmera cujas lâminas são as pétalas de uma rosácea de vitral. Ela resume a plataforma — técnica (a lente) a serviço do sagrado (o vitral). Aparece no logotipo, na lente da câmera da capa, no menu, na página 404 e como elemento gráfico girando devagar.

A referência (Colossal) orienta a **linguagem**: fundo escuro oliva, tipografia gigante como imagem, etiquetas de categoria em caixas, ilustração colorida com plantas e personagens, layout assimétrico. A identidade é própria: wordmark “Guia.”, rosácea, cores litúrgicas como sistema e superfícies de papel creme que alternam o ritmo.

## Cores

| Token | Hex | Papel |
|---|---|---|
| `ink` | #171B0F | Fundo dominante |
| `olive` | #202A1B | Superfícies, faixas, menu |
| `olive-2/3` | #2A3523 / #3A4730 | Superfícies elevadas, bordas |
| `petrol` | #176C5C | Etiquetas, PASCOM, ramos |
| `ember` | #E98B55 | Acento quente |
| `sun` | #E6C83F | Destaque, foco, seleção |
| `sky` | #2877A8 | Acento frio (câmera) |
| `cream` | #F3F0DF | Texto e papel |
| `muted` | #B7B8A7 | Texto secundário |
| `paper` / `paper-2` | #F3F0DF / #E9E4CC | Seções claras (Laboratório, Identidade, Princípios) |

Regra: oliva domina; no máximo **um** acento forte por bloco. Sem gradientes azul-roxo.

## Tipografia

- **Display — Bricolage Grotesque 800** (eixos `wdth`/`opsz`), tracking negativo. Palavras como imagem: “Guia.”, “Luz.”, “Missão.”.
- **Corpo — Instrument Sans.** Leitura confortável em telas pequenas.
- **Utilitária — IBM Plex Mono**, caixa-alta espaçada para rubricas, datas, contadores e metadados.
- **Acento editorial — Fraunces** (serifa itálica suave) para lides, citações e o “da” do wordmark.

## Motion

Títulos sobem por máscara, ilustrações são reveladas por cortina, cards respondem ao hover, marquee editorial, rosácea e estrelas giram em 60 s. Tudo com `MotionConfig reducedMotion="user"` e CSS que zera animações em `prefers-reduced-motion`.

## Ilustração

Desenhada em SVG no próprio código (`components/art`): traço escuro grosso, formas chapadas, plantas, folhas-coração, estrelas, fita e personagens diversos. Sem texto dentro das imagens. Grão analógico sobreposto ao site inteiro.

## Fotografias necessárias e prompts

Prioridade: **fotos reais enviadas pelo responsável do projeto e por equipes da PASCOM, com autorização.** Coloque-as em `public/images/`. Imagens geradas por IA só como ilustração editorial, nunca apresentadas como registro de fato, e sem rostos de pessoas reais, logotipos ou textos.

Estilo comum para geração: *fotografia editorial documental, luz natural ou de tungstênio, paleta oliva escura com acentos creme, laranja e amarelo, grão de filme sutil, composição assimétrica, sem texto, sem logotipos, sem marcas d’água.*

| # | Uso | Prompt |
|---|---|---|
| 1 | Capa de Fotografia mobile | Mãos segurando um smartphone na horizontal fotografando o altar de uma igreja brasileira simples ao entardecer, luz quente de lâmpadas, fundo desfocado, vista por cima do ombro, grão de filme, sem texto. |
| 2 | Capa de Audiovisual | Celular em um pequeno tripé ao lado de um microfone de lapela sobre um banco de madeira de igreja, luz lateral de janela, paleta oliva e creme, sem pessoas identificáveis, sem texto. |
| 3 | Capa de Design | Mesa de trabalho vista de cima com papéis creme, recortes de papel colorido em laranja, amarelo e azul, uma régua e um lápis, composição assimétrica, sem letras legíveis. |
| 4 | Capa de Redes sociais | Grupo de jovens de costas em uma escadaria de igreja olhando para celulares, final de tarde, silhuetas e luz dourada, sem telas legíveis. |
| 5 | PASCOM / Missão | Vitral de rosácea fotografado de dentro da igreja com feixe de luz atravessando partículas no ar, tons âmbar e azul, sem pessoas. |
| 6 | Evangelização digital | Mãos de uma pessoa idosa e de um jovem segurando juntos um smartphone, luz suave de janela, fundo oliva desfocado, sem tela legível. |
| 7 | Tecnologia | Still-life de equipamento simples (smartphone, microfone de lapela, mini LED, power bank) sobre tecido de linho creme, luz lateral, sombras macias. |
| 8 | PASCOM pelo Brasil | Procissão noturna com velas em uma rua de cidade do interior, vista de longe e de cima, pessoas não identificáveis, luzes quentes, grão de filme. |
| 9 | Biblioteca | Pilha de documentos e livros com capas lisas sem título sobre mesa de madeira, luz de luminária, profundidade de campo rasa. |
| 10 | Laboratório | Mesa com câmera antiga, smartphone, cadernos com esboços abstratos e uma planta em vaso, vista de cima, paleta da marca, sem texto. |

Para usar uma foto em um artigo, adicione-a em `public/images/` e referencie no MDX com `![descrição](/images/arquivo.jpg)` — sempre com texto alternativo e crédito.
