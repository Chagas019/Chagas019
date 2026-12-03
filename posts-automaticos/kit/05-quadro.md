# 05. O quadro de conteúdo

## Para o Claude

Você vai montar o quadro de conteúdo (tipo Trello) desta pessoa. As colunas são **pastas** e cada post é um **card** (um arquivo `.md`). O `quadro.html` mostra tudo bonito no navegador, e você atualiza ele toda vez que mexer num card. Passos:

1. Conferir as pastas do quadro.
2. Gravar `quadro/LEIA.md` (as regras do quadro, que as skills seguem).
3. Criar o `quadro.html` a partir do modelo desta receita.
4. Criar um card de exemplo e ensinar a aprovar, na prática.
5. Oferecer o Trello de verdade (opcional, só se a pessoa quiser).
6. Verificar, resumir e dizer o que fazer agora.

Regras: siga o `CLAUDE.md` da pasta. Uma pergunta por vez. Nada é apagado: card descartado vai para `quadro/arquivo/`.

## Para você

O Claude vai montar o seu quadro: cinco colunas (Ideias, Texto para aprovar, Aprovado, Pronto para postar, Postado) e uma página bonita para você ver tudo no navegador. Você aprende a aprovar um post de dois jeitos: arrastando o arquivo ou escrevendo "aprovo o card". Leva uns 15 minutos.

---

## Passo 1. Conferir as pastas

Confira (e crie o que faltar):

```
quadro/
  1-ideias/
  2-texto-para-aprovar/
  3-aprovado-fazer-arte/
  4-pronto-para-postar/
  5-postado/
  arquivo/
```

Se já existir `quadro/LEIA.md` e `quadro.html`, o quadro já foi montado: mostre quantos cards tem em cada coluna, pergunte se quer refazer o `quadro.html` e pule o que já está pronto.

## Passo 2. Gravar `quadro/LEIA.md`

Grave exatamente isto (troque `NOME` pelo nome da pessoa):

````markdown
# Quadro de conteúdo

As colunas são pastas. Cada post é um card: um arquivo `.md`. Mover o arquivo de pasta é mover o card de coluna. O `quadro.html` (na raiz do projeto) mostra tudo no navegador.

| Pasta | Coluna | Quem põe o card aqui |
| --- | --- | --- |
| `1-ideias/` | Ideias | O radar (assuntos com calor 70+) e NOME ("anota essa ideia: ...") |
| `2-texto-para-aprovar/` | Texto para aprovar | A skill posts-do-dia (tarefa das 8h) |
| `3-aprovado-fazer-arte/` | Aprovado, fazer arte | **NOME**, ao aprovar |
| `4-pronto-para-postar/` | Pronto para postar | A tarefa da arte (13h) |
| `5-postado/` | Postado | NOME, depois de postar ("postei o card N") |
| `arquivo/` | (não aparece no quadro) | Cards descartados. Nada é apagado. |

## Frases que o Claude entende

| NOME escreve | O Claude faz |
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
calor: 87                   # nota do radar; vazio se a ideia foi de NOME
palavra: ROTINA             # palavra do "Comenta"; vazio se não tem
material: "PDF da rotina da manhã em 5 passos"   # o que a palavra entrega; vazio se não tem
prioridade: nao             # sim | nao
criado: 2026-10-23
postar_em: 2026-10-24       # sugestão; NOME decide
postado_em:                 # data em que NOME postou
link:                       # link do post, depois de postado
origem: "radar/2026-10-23.md#1"   # ou "ideia de NOME"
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
4. **Aprovar** (coluna 3) só com NOME: arquivo movido por NOME ou a frase "aprovo". Nunca aprove sozinho.
5. **Postado** (coluna 5) só quando NOME disser que postou.
6. **Nunca apague** card. Descartado vai para `arquivo/`, com o motivo no histórico.
7. **`quadro.html`:** toda vez que criar, mover ou mudar um card, refaça os dados do `quadro.html` **lendo as cinco pastas de novo** (assim, o que NOME moveu à mão também aparece). Mude só o trecho entre `/* DADOS INÍCIO` e `/* DADOS FIM */`. Cada card vira uma linha assim:

   ```js
   { numero: 12, coluna: 2, titulo: "...", formato: "carrossel", gancho: "...", calor: 87, palavra: "ROTINA", prioridade: false, ajuste: false, criado: "2026-10-23", postar_em: "2026-10-24", postado_em: "", pasta: "posts/2026-10-23-erro-protetor-solar/", capa: "", slides: ["Capa: ...", "..."] },
   ```

   `coluna` é o número da pasta (1 a 5); cards de `arquivo/` não entram. `ajuste` é `true` quando há pedido de ajuste ainda não feito. `capa` é o caminho do PNG da capa a partir da raiz do projeto (ex.: `posts/2026-10-23-erro-protetor-solar/arte/01.png`), vazio se ainda não tem. Em `atualizado`, a data e a hora de agora. Aspas dentro de texto: troque por aspas simples ou tire.
8. **Espelho no Trello:** desligado. (Se a receita 05 ligar, esta linha muda.)
````

## Passo 3. Criar o `quadro.html`

Grave na **raiz** do projeto o arquivo `quadro.html` com o modelo abaixo. Troque só `NOME` (em `dono`) e a data em `atualizado`. Não mude o resto.

```html
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="120">
<title>Quadro de conteúdo</title>
<style>
  :root {
    --fundo: #F2F2F7;
    --coluna: #E9E9EF;
    --card: #FFFFFF;
    --texto: #1C1C1E;
    --mudo: #6E6E73;
    --c1: #8E8E93;
    --c2: #FF9500;
    --c3: #007AFF;
    --c4: #AF52DE;
    --c5: #34C759;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body {
    background: var(--fundo);
    color: var(--texto);
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  header { padding: 28px 24px 4px; }
  .rotulo { font-size: 13px; font-weight: 600; color: var(--mudo); text-transform: uppercase; letter-spacing: .04em; }
  h1 { font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.02em; margin: 4px 0 0; }
  .sub { color: var(--mudo); font-size: 15px; margin-top: 6px; }
  .resumo { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
  .pilula { display: inline-flex; align-items: center; gap: 6px; background: var(--card); border-radius: 999px; padding: 6px 12px; font-size: 13px; font-weight: 500; box-shadow: 0 1px 2px rgba(0,0,0,.06); }
  .ponto { width: 8px; height: 8px; border-radius: 50%; flex: none; }
  main { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(270px, 1fr); gap: 14px; padding: 16px 24px 32px; overflow-x: auto; align-items: start; }
  .coluna { background: var(--coluna); border-radius: 20px; padding: 10px; }
  .coluna h2 { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; margin: 6px 6px 12px; }
  .conta { margin-left: auto; font-size: 12px; font-weight: 600; color: var(--mudo); background: var(--card); border-radius: 999px; padding: 2px 9px; }
  .card { background: var(--card); border-radius: 16px; padding: 14px; margin-bottom: 10px; box-shadow: 0 1px 2px rgba(0,0,0,.05), 0 6px 16px rgba(0,0,0,.04); }
  .card.prioridade { box-shadow: 0 0 0 2px var(--c2), 0 6px 16px rgba(0,0,0,.04); }
  .capa { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 10px; margin-bottom: 10px; background: var(--fundo); }
  .topo { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--mudo); }
  .num { font-weight: 700; color: var(--texto); }
  .titulo { font-size: 15px; font-weight: 600; line-height: 1.3; margin: 6px 0 4px; }
  .gancho { font-size: 13px; line-height: 1.4; color: var(--mudo); margin: 0; }
  .etiquetas { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
  .etq { font-size: 11px; font-weight: 600; border-radius: 999px; padding: 3px 8px; background: var(--fundo); color: #3A3A3C; }
  .etq.calor { background: #FFF0E0; color: #B25000; }
  .etq.palavra { background: #E8F1FF; color: #0040DD; }
  .etq.ajuste { background: #FFE9E7; color: #C4281C; }
  details { margin-top: 10px; font-size: 13px; }
  summary { cursor: pointer; color: var(--c3); font-weight: 500; }
  details ol { margin: 8px 0 0; padding-left: 20px; }
  details li { margin: 3px 0; }
  .pasta { margin-top: 8px; font: 11px/1.4 ui-monospace, "SF Mono", Consolas, monospace; color: var(--mudo); word-break: break-all; }
  .vazio { text-align: center; color: var(--mudo); font-size: 13px; padding: 20px 8px; }
  footer { color: var(--mudo); font-size: 12px; line-height: 1.5; padding: 0 24px 32px; max-width: 760px; }
  @media (max-width: 720px) {
    main { grid-auto-flow: row; grid-auto-columns: auto; }
    h1 { font-size: 28px; }
  }
</style>
</head>
<body>
<header>
  <div class="rotulo">Posts automáticos</div>
  <h1>Quadro de conteúdo</h1>
  <div class="sub" id="sub"></div>
  <div class="resumo" id="resumo"></div>
</header>
<main id="quadro"></main>
<footer>
  Este quadro mostra os cards da pasta <b>quadro/</b> e se recarrega a cada 2 minutos.
  Para aprovar, mova o arquivo do card para <b>3-aprovado-fazer-arte</b> ou escreva no Claude: <b>"aprovo o card 12"</b>.
  Moveu algum arquivo à mão? Peça ao Claude: <b>"atualiza o quadro"</b>.
</footer>
<script>
/* DADOS INÍCIO (o Claude reescreve só este trecho) */
const QUADRO = {
  dono: "NOME",
  atualizado: "AAAA-MM-DD HH:MM",
  cards: [
  ],
};
/* DADOS FIM */

const COLUNAS = [
  { n: 1, nome: "1. Ideias", cor: "var(--c1)" },
  { n: 2, nome: "2. Texto para aprovar", cor: "var(--c2)" },
  { n: 3, nome: "3. Aprovado, fazer arte", cor: "var(--c3)" },
  { n: 4, nome: "4. Pronto para postar", cor: "var(--c4)" },
  { n: 5, nome: "5. Postado", cor: "var(--c5)" },
];
const FORMATOS = { "carrossel": "Carrossel", "post-unico": "Post único", "reels": "Reels" };
const MAX_POSTADOS = 12;

function esc(texto) {
  return String(texto == null ? "" : texto).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}
function dataCurta(iso) {
  const p = String(iso || "").split(/[-\s]/);
  return p.length >= 3 ? p[2] + "/" + p[1] : "";
}
function cardHTML(c) {
  const etiquetas = [];
  if (c.formato) etiquetas.push('<span class="etq">' + esc(FORMATOS[c.formato] || c.formato) + "</span>");
  if (c.calor) etiquetas.push('<span class="etq calor">calor ' + esc(c.calor) + "</span>");
  if (c.palavra) etiquetas.push('<span class="etq palavra">Comenta ' + esc(c.palavra) + "</span>");
  if (c.ajuste) etiquetas.push('<span class="etq ajuste">ajuste pedido</span>');
  let quando = "";
  if (c.postado_em) quando = "postado " + dataCurta(c.postado_em);
  else if (c.postar_em) quando = "postar " + dataCurta(c.postar_em);
  else if (c.criado) quando = "criado " + dataCurta(c.criado);
  const slides = (c.slides || []).length
    ? "<details><summary>Ver slides</summary><ol>" + c.slides.map((s) => "<li>" + esc(s) + "</li>").join("") + "</ol></details>"
    : "";
  return (
    '<article class="card' + (c.prioridade ? " prioridade" : "") + '">' +
    (c.capa ? '<img class="capa" src="' + esc(c.capa) + '" alt="" loading="lazy">' : "") +
    '<div class="topo"><span class="num">#' + esc(c.numero) + "</span>" + (quando ? "<span>· " + esc(quando) + "</span>" : "") + "</div>" +
    '<div class="titulo">' + esc(c.titulo) + "</div>" +
    (c.gancho ? '<p class="gancho">' + esc(c.gancho) + "</p>" : "") +
    (etiquetas.length ? '<div class="etiquetas">' + etiquetas.join("") + "</div>" : "") +
    slides +
    (c.pasta ? '<div class="pasta">' + esc(c.pasta) + "</div>" : "") +
    "</article>"
  );
}
function ordenar(lista, n) {
  const copia = lista.slice();
  if (n === 1) {
    return copia.sort((a, b) => (b.prioridade ? 1 : 0) - (a.prioridade ? 1 : 0) || (b.calor || 0) - (a.calor || 0));
  }
  if (n === 5) {
    return copia
      .sort((a, b) => String(b.postado_em || b.criado).localeCompare(String(a.postado_em || a.criado)))
      .slice(0, MAX_POSTADOS);
  }
  return copia.sort((a, b) => String(a.postar_em || a.criado).localeCompare(String(b.postar_em || b.criado)));
}
function desenhar() {
  const cards = QUADRO.cards || [];
  document.getElementById("sub").textContent = QUADRO.dono + " · atualizado em " + QUADRO.atualizado;
  document.getElementById("resumo").innerHTML = COLUNAS.map((col) => {
    const total = cards.filter((c) => Number(c.coluna) === col.n).length;
    return '<span class="pilula"><span class="ponto" style="background:' + col.cor + '"></span>' + esc(col.nome) + ": " + total + "</span>";
  }).join("");
  document.getElementById("quadro").innerHTML = COLUNAS.map((col) => {
    const daColuna = cards.filter((c) => Number(c.coluna) === col.n);
    const visiveis = ordenar(daColuna, col.n);
    const corpo = visiveis.length ? visiveis.map(cardHTML).join("") : '<div class="vazio">Nada aqui por enquanto</div>';
    const resto = daColuna.length - visiveis.length;
    const extra = resto > 0 ? '<div class="vazio">e mais ' + resto + " na pasta</div>" : "";
    return (
      '<section class="coluna"><h2><span class="ponto" style="background:' + col.cor + '"></span>' +
      esc(col.nome) + '<span class="conta">' + daColuna.length + "</span></h2>" + corpo + extra + "</section>"
    );
  }).join("");
}
desenhar();
</script>
</body>
</html>
```

## Passo 4. Card de exemplo e o primeiro "aprovo"

1. Crie um card de exemplo em `quadro/2-texto-para-aprovar/AAAA-MM-DD-exemplo.md` com o próximo número livre (provavelmente 1). Use o assunto mais quente do radar de hoje, se houver; se não, um assunto simples do nicho. No título, escreva "(exemplo)". Só o card: não precisa da pasta do post.
2. Se o radar de hoje já tem assuntos com calor 70+, crie também os cards de ideia em `quadro/1-ideias/` (como a skill `radar` faz no passo 6).
3. Atualize o `quadro.html` (regra 7 de `quadro/LEIA.md`).
4. Peça à pessoa para abrir o quadro:
   > "Abra a pasta do projeto no seu computador (Documentos > **Posts-Automaticos**; no Windows, pelo **Explorador de Arquivos**; no Mac, pelo **Finder**) e dê dois cliques em **quadro.html**. Lá dentro tem a pasta **quadro** e o arquivo **quadro**: é o arquivo, o que tem o ícone do navegador (no Windows, o nome pode aparecer só como **quadro**, sem o `.html`). Ele abre no navegador. Se abrir em outro programa, clique com o botão direito no arquivo (no Mac, com dois dedos no trackpad), escolha **Abrir com** e escolha o **Google Chrome**. Dica: deixe essa aba aberta; ela se atualiza sozinha a cada 2 minutos. O quadro no navegador é só para ver: arrastar o card nele não muda nada."
5. Ensine os dois jeitos de aprovar, e peça para ela testar **um** deles com o card de exemplo:
   > "Para aprovar um post, você tem dois jeitos:
   > 1. **Arrastar o arquivo:** na pasta `quadro`, leve o arquivo do card de dentro de `2-texto-para-aprovar` para dentro de `3-aprovado-fazer-arte`. Depois me peça 'atualiza o quadro'.
   >    - **Mac:** abra a pasta `quadro`, mude para a lista (`⌘ + 2`), clique na setinha ao lado de `2-texto-para-aprovar` e arraste o arquivo para cima da pasta `3-aprovado-fazer-arte`.
   >    - **Windows:** de dentro de `2-texto-para-aprovar` não dá para ver a pasta 3, então é mais fácil recortar e colar: clique com o botão direito no arquivo e escolha **Recortar** (a tesoura); volte para a pasta `quadro`, abra `3-aprovado-fazer-arte`, clique com o botão direito num espaço vazio e escolha **Colar**.
   > 2. **Escrever aqui:** 'aprovo o card 1'.
   > Teste um agora com o card de exemplo."
6. Faça o que ela pediu (mover, histórico, `quadro.html`) e peça para ela olhar o quadro de novo: o card mudou de coluna.
7. Depois do teste, mova o card de exemplo para `quadro/arquivo/` (motivo: "exemplo da receita 05") e atualize o quadro.

## Passo 5. Trello de verdade (opcional)

Pergunte:

> "Seu quadro já funciona aqui no computador. Se você usa Trello e quer ver os cards lá também (no celular, por exemplo), dá para ligar. Quer? Se não usa Trello, pode dizer não: não faz falta."

Se disser não, pule para a verificação.

Se disser sim:

1. Guie a pessoa, um passo de cada vez:
   > 1. "Na barra lateral do app, clique em **Personalização** e depois em **Conectores**."
   > 2. "Procure **Trello** e clique em **Conectar**."
   > 3. "Entre na sua conta do Trello e autorize (é você quem digita a senha, na página do Trello)."
   > 4. "Volte aqui. Clique no **+** da caixa de mensagem, abra **Conectores** e confira se o **Trello** está ligado nesta conversa. Me avise."
2. Teste: liste os quadros do Trello da pessoa. Se não aparecer nada, veja se o conector está ligado nesta sessão.
3. Pergunte: "Posso criar no seu Trello um quadro chamado **Posts Automáticos** com as cinco colunas?" Com o "pode", crie o quadro com cinco listas, nesta ordem: "Ideias", "Texto para aprovar", "Aprovado, fazer arte", "Pronto para postar" e "Postado".
4. Crie no Trello um card para cada card que existir nas pastas (título `#N título`, descrição com o gancho e a pasta do post).
5. Troque a regra 8 de `quadro/LEIA.md` por:

   ```
   8. **Espelho no Trello: ligado** (quadro "Posts Automáticos"). Sempre que criar ou mover um card aqui, faça o mesmo no Trello. Antes de mexer no quadro, leia o Trello: card que NOME moveu lá para "Aprovado, fazer arte" conta como aprovação; mova a pasta também. Se o Trello e as pastas discordarem em outra coisa, valem as pastas.
   ```

6. Diga: "Agora você pode aprovar arrastando o card no Trello também. Eu confiro o Trello sempre que mexer no quadro."

## Verificação final

- [ ] As seis pastas de `quadro/` existem.
- [ ] `quadro/LEIA.md` gravado, com o nome da pessoa.
- [ ] `quadro.html` na raiz, abre no navegador e mostra as cinco colunas.
- [ ] A pessoa testou um jeito de aprovar e viu o card mudar de coluna.
- [ ] O card de exemplo está em `quadro/arquivo/` e o quadro foi atualizado.
- [ ] Trello: ligado e espelhado, ou recusado (anote qual).
- [ ] `CLAUDE.md` com `- [x] 05 quadro (data)`.

## Resumo e o que fazer agora

Diga em 3 linhas: onde fica o quadro, como aprovar e quantas ideias já estão na coluna 1.

> **O que fazer agora**
> Clique em **Criar** (sessão nova, mesma pasta, modo **Aceitar edições**) e arraste o `06-posts-do-dia.md`.
