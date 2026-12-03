# Quadro de conteúdo

As colunas são pastas. Cada post é um card: um arquivo `.md`. Mover o arquivo de pasta é mover o card de coluna. O `quadro.html` (na raiz do projeto) mostra tudo no navegador.

| Pasta | Coluna | Quem põe o card aqui |
| --- | --- | --- |
| `1-ideias/` | Ideias | O radar (assuntos com calor 70+) e Chagas_catolico ("anota essa ideia: ...") |
| `2-texto-para-aprovar/` | Texto para aprovar | A skill posts-do-dia (tarefa das 8h) |
| `3-aprovado-fazer-arte/` | Aprovado, fazer arte | **Chagas_catolico**, ao aprovar |
| `4-pronto-para-postar/` | Pronto para postar | A tarefa da arte (13h) |
| `5-postado/` | Postado | Chagas_catolico, depois de postar ("postei o card N") |
| `arquivo/` | (não aparece no quadro) | Cards descartados. Nada é apagado. |

## Frases que o Claude entende

| Chagas_catolico escreve | O Claude faz |
| --- | --- |
| "aprovo o card 12" | Move o card 12 para `3-aprovado-fazer-arte/` |
| "ajusta o card 12: [o que mudar]" | Muda o post e o card, anota o pedido, deixa na coluna 2 |
| "descarta o card 12" | Move para `arquivo/`, com o motivo |
| "postei o card 12" (com o link, se quiser) | Move para `5-postado/` e anota a data e o link |
| "anota essa ideia: [ideia]" | Cria um card em `1-ideias/` |
| "prioriza o card 12" | Marca `prioridade: sim` (a skill posts-do-dia escolhe primeiro) |
| "atualiza o quadro" | Relê as pastas e refaz o `quadro.html` |

O número do card aparece no quadro (#12). Também vale pelo assunto: "aprovo o card do protetor solar".

## O card

Nome do arquivo: `AAAA-MM-DD-assunto.md` (data de criação, assunto curto sem acento, com hífens).

```markdown
---
numero: 12
titulo: "O erro do protetor solar que quase todo mundo comete"
formato: carrossel          # carrossel | post-unico | reels
objetivo: comentario        # alcance | comentario | venda
calor: 87                   # nota do radar; vazio se a ideia foi de Chagas_catolico
palavra: ROTINA             # palavra do "Comenta"; vazio se não tem
material: "PDF da rotina da manhã em 5 passos"   # o que a palavra entrega; vazio se não tem
prioridade: nao             # sim | nao
criado: 2026-10-23
postar_em: 2026-10-24       # sugestão; Chagas_catolico decide
postado_em:                 # data em que Chagas_catolico postou
link:                       # link do post, depois de postado
origem: "radar/2026-10-23.md#1"   # ou "ideia de Chagas_catolico"
pasta: posts/2026-10-23-erro-protetor-solar/
capa:                       # caminho do PNG da capa, quando a arte existir
---

# O erro do protetor solar que quase todo mundo comete

**Gancho:** "Você passa protetor solar errado (e nem sabe)"

**Resumo:** [2 linhas do que o post diz]

**Slides:**
1. Capa: ...
2. ...

## Pedidos de ajuste

(nenhum)

## Histórico

- 2026-10-23 08:06 · criado pela skill posts do dia (coluna 2)
```

Card de ideia (coluna 1) pode ter só o topo (`numero`, `titulo`, `formato`, `calor`, `prioridade`, `criado`, `origem`), o gancho e o histórico.

## Regras para o Claude

1. **Número:** o próximo número livre. Procure o maior `numero` em todas as pastas do quadro (inclusive `arquivo/`) e some 1.
2. **Mover é mover**, nunca copiar. O card fica numa pasta só.
3. **Todo movimento** ganha uma linha no histórico: `AAAA-MM-DD HH:MM · [o que aconteceu] (coluna N)`.
4. **Aprovar** (coluna 3) só com Chagas_catolico: arquivo movido por Chagas_catolico ou a frase "aprovo". Nunca aprove sozinho.
5. **Postado** (coluna 5) só quando Chagas_catolico disser que postou.
6. **Nunca apague** card. Descartado vai para `arquivo/`, com o motivo no histórico.
7. **`quadro.html`:** toda vez que criar, mover ou mudar um card, refaça os dados do `quadro.html` **lendo as cinco pastas de novo** (assim, o que Chagas_catolico moveu à mão também aparece). Mude só o trecho entre `/* DADOS INÍCIO` e `/* DADOS FIM */`. Cada card vira uma linha assim:

   ```js
   { numero: 12, coluna: 2, titulo: "...", formato: "carrossel", gancho: "...", calor: 87, palavra: "ROTINA", prioridade: false, ajuste: false, criado: "2026-10-23", postar_em: "2026-10-24", postado_em: "", pasta: "posts/2026-10-23-erro-protetor-solar/", capa: "", slides: ["Capa: ...", "..."] },
   ```

   `coluna` é o número da pasta (1 a 5); cards de `arquivo/` não entram. `ajuste` é `true` quando há pedido de ajuste ainda não feito. `capa` é o caminho do PNG da capa a partir da raiz do projeto (ex.: `posts/2026-10-23-erro-protetor-solar/arte/01.png`), vazio se ainda não tem. Em `atualizado`, a data e a hora de agora. Aspas dentro de texto: troque por aspas simples ou tire.
8. **Espelho no Trello:** desligado. (Se a receita 05 ligar, esta linha muda.)
