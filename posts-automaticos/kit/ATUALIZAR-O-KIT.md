# Atualizar o kit (para quem já montou o projeto)

Este arquivo é para quem **já tem a pasta `Posts-Automaticos` funcionando** com uma versão anterior do kit. Ele traz as novidades para o seu projeto sem mexer no que é seu. Está começando agora? Não precisa dele: siga o `00-LEIA-PRIMEIRO.md`.

## Para você

### O que mudou, em seis linhas

1. **O Claude lê as suas referências com medida:** cores, margens, o que está nítido e o que está desfocado, os planos, a luz, a vinheta e o grão de cada capa.
2. **A arte ganha profundidade**, se as suas referências têm: o fundo, o assunto nítido e o que passa perto da câmera, fora de foco.
3. **Carrossel infinito:** a imagem que continua de um card para o outro, com a emenda certinha.
4. **Recortes novos:** quadro e cartaz sem furar, várias peças de uma foto separadas, e o braço que acabava no meio agora vai até a borda.
5. **Conferência antes de mostrar:** o Claude mede a arte pronta (margem, leitura, foco, emenda) e só te mostra com zero erro.
6. **Editor do carrossel:** quando falta só mudar um texto ou um elemento de lugar, você mesma arrasta, aumenta, gira e escreve o porquê, e o Claude aplica (aula 4.5).

O seu estilo não muda. O que muda é o quanto o Claude enxerga nele e o cuidado antes de te entregar.

### O que a atualização troca e o que ela nunca toca

| Troca (as peças do kit) | Onde fica no seu projeto |
| --- | --- |
| O motor do modelo de arte | `design/modelo/`: `modelo.js`, `modelo.css`, `modelo.html`, `larga.js`, `mapas.js`, `blocos-editor.js`, `LEIA.md`, e o exemplo novo `conteudos/exemplo-infinito.js` |
| As ferramentas | `ferramentas/`: `exportar.mjs`, `recortar.mjs`, e as novas `ler-referencia.mjs`, `ler-texto.mjs`, `teste-de-estilo.mjs`, `regras-do-editor.mjs`, `profundidade.mjs`, `conferir.mjs`, `editor-carrossel.mjs` e a pasta `editor/` |
| A skill de design (as instruções que o Claude segue) | `.claude/skills/design-alto-padrao/` |

| Nunca toca (o que é seu) | Por quê |
| --- | --- |
| `estilo/` inteira: a sua ficha (`visual.md`), a sua voz, o seu perfil, as referências e as medidas | É o seu estilo, confirmado por você |
| `design/modelo/estilo.css` | É a sua ficha em código: a sua letra, as suas cores, as suas margens |
| Os seus conteúdos em `design/modelo/conteudos/`, `design/imagens/`, `posts/`, `quadro/`, `radar/` | São os seus posts |
| As suas lições e o que a receita 07 preencheu na skill de design | São as suas correções e a sua marca (veja abaixo) |
| As outras skills (`meu-estilo`, `radar`, `posts-do-dia`), o `.env`, as tarefas agendadas | Não mudaram |
| `ferramentas/modelos/` | São os "cérebros" que você já baixou (o do recorte tem uns 930 MB). Ficam onde estão |

**E a skill de design, que tem coisas suas dentro?** Ela tem duas partes misturadas: as instruções do kit (que mudam) e o que é seu (a tabela "A marca", que a receita 07 preencheu; a sua ficha de identidade, se você aparece nas capas; e as "Lições desta marca", com cada correção que você já fez). O Claude guarda uma cópia da skill antiga, instala a nova e escreve nela, **palavra por palavra**, as suas partes. No fim ele compara as duas e te mostra que nada se perdeu.

Nada é apagado. Antes de trocar qualquer arquivo, o Claude guarda os antigos em `arquivo/kit-anterior-(data)/`, dentro do seu projeto. Se algo der errado, dá para voltar.

### O passo a passo

1. **Baixe o kit novo.** Entre na área de alunos do curso e baixe o kit de novo, no mesmo lugar em que você baixou da primeira vez.
2. **Descompacte.**
   - **Windows:** clique com o botão direito no arquivo `.zip`, escolha **Extrair tudo** e, na janela que abrir, clique em **Extrair**.
   - **Mac:** dê dois cliques no arquivo `.zip`.
3. **Guarde o kit antigo e ponha o novo no lugar.** Abra a sua pasta **Documentos**.
   - Clique com o botão direito na pasta **Posts-Automaticos-Kit** (a antiga), escolha **Renomear** e mude o nome para **Posts-Automaticos-Kit-antigo**.
   - Arraste a pasta **Posts-Automaticos-Kit** que você acabou de descompactar para dentro de **Documentos**.
   - Não mexa na pasta **Posts-Automaticos** (o seu projeto).
4. **Abra o projeto no Claude.** No app do Claude, aba **Code**, clique em **Criar** (sessão nova). Embaixo da caixa de mensagem, confira os dois chips: a pasta **Posts-Automaticos** e o modo **Aceitar edições**.
5. **Cole o pedido pronto** (o bloco abaixo) na caixa de mensagem e aperte **Enter**. Copie só o texto de dentro do bloco.
6. **Responda o que ele perguntar.** Ele vai mostrar a lista do que troca e pedir o seu "pode". O app também vai pedir licença para ele ler a pasta do kit e para gravar na pasta `.claude` (onde ficam as skills): pode permitir.
7. **Veja o teste.** No fim, ele te mostra uma imagem larga, com 4 cards e uma mão atravessando de um card para o outro (é o exemplo do kit, de outra pessoa), e diz o resultado da conferência. Ele também refaz um post seu antigo numa pasta de teste, para você ver que continua igual.

Leva uns 20 minutos, mais o tempo de baixar o que faltar.

### O pedido pronto (copie e cole)

```
Quero atualizar o kit do meu projeto Posts Automáticos para a versão nova.

1. Leia o meu CLAUDE.md e ache a pasta do kit. O kit novo é a pasta que tem o arquivo ATUALIZAR-O-KIT.md. Se a pasta que está no CLAUDE.md não tiver esse arquivo, me pergunte onde eu salvei o kit novo.
2. Leia o ATUALIZAR-O-KIT.md do kit novo inteiro e siga a parte "Para o Claude", passo a passo, sem pular nenhum.
3. Antes de trocar qualquer arquivo, me mostre a lista do que você vai trocar e do que não vai tocar, e espere o meu "pode".
4. Faça primeiro a cópia de segurança em arquivo/kit-anterior-(a data de hoje)/. Não apague nada.
5. Troque só: o motor do modelo (em design/modelo/: modelo.js, modelo.css, modelo.html, larga.js, mapas.js, blocos-editor.js, LEIA.md e o exemplo novo conteudos/exemplo-infinito.js), as ferramentas (em ferramentas/: exportar.mjs, recortar.mjs, ler-referencia.mjs, profundidade.mjs, conferir.mjs, editor-carrossel.mjs e a pasta editor/) e a skill de design (.claude/skills/design-alto-padrao/).
6. Nunca toque em: estilo/ (a minha ficha, as referências e as medidas), design/modelo/estilo.css, os meus conteúdos em design/modelo/conteudos/, design/imagens/, posts/, quadro/, radar/, as outras skills, o .env e a pasta ferramentas/modelos/.
7. Na skill de design, leve para a versão nova, palavra por palavra, tudo o que já é meu: a tabela "A marca", a seção "Foto da pessoa", a linha de imagem paga do modo automático e todas as "Lições desta marca". No fim, me mostre que nada se perdeu.
8. Instale só o que faltar, me dizendo antes o que é e o tamanho.
9. No fim, teste: exporte o exemplo infinito do kit numa pasta de teste e rode a conferência nele, refaça um post meu antigo em outra pasta de teste para eu ver que continua igual, e confira que a minha ficha e o meu estilo.css não mudaram.

Uma pergunta de cada vez, e me avise antes de cada pedido de licença do app.
```

### O que instalar

O Claude confere o que você já tem e instala só o que falta, com o seu "pode". Tudo é gratuito e roda no seu computador.

| O quê | Para quê | Tamanho | Precisa? |
| --- | --- | --- | --- |
| puppeteer | Fotografar a arte e conferir | Baixa um navegador só dele, de algumas centenas de MB | Sim. Quem fez a receita 07 já tem |
| onnxruntime e sharp | Medir as referências, tirar o fundo, ler a profundidade | Uns 300 MB | Sim. Quem já recortou uma foto já tem |
| O modelo de profundidade | Enxergar os planos das referências e das fotos | 99 MB, uma vez só. O Claude pergunta antes de baixar | Opcional |
| O modelo do recorte | Tirar o fundo das fotos | Uns 930 MB | Só para recortar. Se você já baixou, ele continua lá |

**Não quer baixar o modelo de profundidade?** Tudo funciona sem ele. A folha das referências sai com as outras medidas, e o Claude lê os planos no olho.

### Como saber que deu certo

- A imagem larga do exemplo aparece com os 4 cards, a mão passando do card 1 para o 2 e do 3 para o 4, e nenhuma emenda à vista.
- A conferência do exemplo termina com **0 erro(s)**.
- O post seu que ele refez na pasta de teste está igual ao que você já tinha.
- A sua ficha (`estilo/visual.md`) e o seu `design/modelo/estilo.css` estão idênticos aos de antes (o Claude compara e te diz).
- Na skill de design, a tabela "A marca" e as "Lições desta marca" estão iguais às de antes.

A tarefa das 13h não precisa mudar: ela lê a skill, e a skill nova já manda conferir antes de entregar.

### Como aproveitar as novidades

A atualização instala as ferramentas, mas a sua ficha de estilo ainda é a antiga: ela não diz nada sobre profundidade, luz ou carrossel contínuo. Enquanto ela não disser, a arte sai como antes, que é o lado seguro. Para aproveitar, peça ao Claude para **reler as suas referências com a ferramenta nova**. Leva de 15 a 30 minutos.

Se você tiver, separe antes os prints de **todos os cards de um carrossel que você ama**, na ordem: é assim que ele vê se a imagem continua de um card para o outro.

```
Agora quero aproveitar as novidades do kit. Releia as minhas referências com a ferramenta nova (node ferramentas/ler-referencia.mjs estilo/referencias --saida estilo/medidas), leia a folha de cada uma e complete a minha ficha (estilo/visual.md) com as seções novas, seguindo .claude/skills/design-alto-padrao/references/ler-referencias.md: planos e profundidade, foco e desfoque, luz, vinheta e textura, acabamento do título, elementos, continuidade, anotações e a chamada. Só acrescente: não apague nem refaça o que eu já confirmei. Onde as minhas referências não têm, escreva "não tem". Depois me mostre o resumo e me pergunte, uma coisa de cada vez, o que eu confirmo. No fim, atualize a linha "Profundidade, luz e continuidade" da skill de design.
```

Depois disso, peça uma arte nova e compare com as antigas. Se as suas referências têm carrossel contínuo, peça: `faz um carrossel infinito de teste com o meu estilo, seguindo o passo 6 da receita 07 (o item do carrossel infinito de teste)`.

### Se algo der errado

Os arquivos antigos estão em `arquivo/kit-anterior-(data)/`, dentro do seu projeto. Para voltar:

```
A atualização do kit deu problema: [conte o que aconteceu]. Não apague nada. Me diga em uma frase o que houve. Se não der para consertar, volte os arquivos de arquivo/kit-anterior-(a data)/ para os lugares de antes (design/modelo/, ferramentas/ e .claude/skills/design-alto-padrao/) e confira que o exportador volta a funcionar.
```

Outros problemas (falta um programa, o modelo não baixou, a emenda aparece): veja os itens 14 a 18 do `ERROS-E-SOLUCOES.md`.

---

## Para o Claude

Você vai atualizar o motor do modelo de arte, as ferramentas e a skill de design de um projeto já montado, **sem tocar no que é da pessoa**. Regras:

- Uma pergunta de cada vez, com exemplo de resposta. Fale simples.
- Antes de copiar por cima de qualquer arquivo, instalar ou baixar: diga em uma frase o que vai fazer e pergunte "pode?".
- **Nunca apague.** O que for substituído vai antes para `arquivo/kit-anterior-AAAA-MM-DD/`.
- Grave tudo em arquivo. O que você colher da skill antiga não pode ficar só na conversa.
- Se qualquer conferência deste roteiro falhar, pare e diga o que houve. Não siga em frente com dúvida.

### Passo 0. Conferir o terreno

1. Existe `CLAUDE.md` na pasta do projeto, falando de "Posts Automáticos"? Se não, este não é um projeto montado: diga "Este projeto ainda não foi montado. Comece pela receita `01-comece-aqui.md`." e pare.
2. **Ache o kit novo.** Leia a linha "Pasta do kit" do `CLAUDE.md`. O kit novo é a pasta que tem `ATUALIZAR-O-KIT.md`, `modelo/larga.js`, `modelo/mapas.js`, `ferramentas/conferir.mjs`, `ferramentas/ler-referencia.mjs`, `ferramentas/profundidade.mjs` e `ferramentas/editor-carrossel.mjs`. Se a pasta do `CLAUDE.md` não tem esses arquivos, ela é o kit antigo: procure ao lado dela, em Documentos e em Downloads, uma pasta que comece com `Posts-Automaticos-Kit` e tenha os arquivos (olhe também uma pasta de mesmo nome dentro dela). Não achou: pergunte "Onde você salvou o kit novo? Pode arrastar a pasta aqui." Avise antes que o app vai pedir licença para ler fora do projeto.
3. Se o caminho do kit novo é diferente do que está no `CLAUDE.md`, anote: você vai corrigir a linha no Passo 6.
4. **O projeto já está atualizado?** Se existem `design/modelo/larga.js`, `design/modelo/mapas.js`, `ferramentas/conferir.mjs` e `.claude/skills/design-alto-padrao/references/profundidade.md`, o projeto já tem a versão de 11/11. Então:
   - Se existe também `ferramentas/editor-carrossel.mjs`, diga "O seu projeto já está com a versão nova." e vá direto ao Passo 8 (testar).
   - Se não existe, falta só o **editor do carrossel**. Diga "Falta só o editor do carrossel. Vou acrescentar quatro peças, sem mexer no seu estilo nem nos seus posts. Pode?" e, com o ok, faça só isto: (a) guarde `design/modelo/modelo.js`, `design/modelo/modelo.html` e `.claude/skills/design-alto-padrao/SKILL.md` em `arquivo/kit-anterior-AAAA-MM-DD/`; (b) copie do kit `modelo/blocos-editor.js` e `modelo/modelo.js` para `design/modelo/`; (c) no `design/modelo/modelo.html` da pessoa, acrescente a linha `<script src="blocos-editor.js"></script>` logo antes de `<script src="mapas.js"></script>` (não troque o arquivo: ele pode ter as fontes dela); (d) copie `ferramentas/editor-carrossel.mjs` e a pasta `ferramentas/editor/` do kit para `ferramentas/`; (e) na skill de design da pessoa, acrescente, copiadas da skill do kit, as três linhas do `editor-carrossel.mjs` no fim do bloco de comandos, a frase que oferece o editor no item 3 da Fase 4 e a seção inteira "Ajuste na mão: o editor do carrossel" (antes da "Fase 5"), trocando `{{NOME}}` pelo nome da pessoa; não mexa em mais nada da skill. Depois rode o teste do editor (o item 5 do Passo 8.1) e pare.
5. Rode `node -v`. Precisa ser 20 ou mais. Se faltar o Node, pare: "Falta o Node.js. Arraste o `01-comece-aqui.md` e diga 'faça só o passo 7 (Node.js)'."
6. Veja em que ponto a pessoa está e anote:
   - `design/modelo/modelo.html` existe? Se não existe, a receita 01 não copiou o modelo: no Passo 3, copie a pasta `modelo/` inteira do kit para `design/modelo/`.
   - `.claude/skills/design-alto-padrao/SKILL.md` ainda tem marcadores `{{`? Então a receita 07 não foi feita: não há nada preenchido para preservar. No Passo 5, só copie a skill nova e avise que a receita 07 personaliza.
   - Senão, a skill está personalizada: o Passo 5 inteiro vale.

### Passo 1. Mostrar o plano e pedir licença

Mostre a lista do que vai trocar e do que não vai tocar (as duas tabelas do começo deste arquivo, com os caminhos de verdade do projeto) e pergunte:

> Posso atualizar? Antes de trocar, eu guardo os arquivos antigos em `arquivo/kit-anterior-(hoje)/`. A sua ficha, o seu estilo, os seus posts e as suas lições não mudam. (ex.: "pode")

### Passo 2. A cópia de segurança

Crie `arquivo/kit-anterior-AAAA-MM-DD/` (a data de hoje) na raiz do projeto e copie para lá:

| O quê | Para onde |
| --- | --- |
| De `design/modelo/`: `modelo.js`, `modelo.css`, `modelo.html`, `LEIA.md` (e `larga.js`, `mapas.js`, se existirem) | `arquivo/kit-anterior-AAAA-MM-DD/design-modelo/` |
| De `ferramentas/`: todos os arquivos `.mjs` (não copie a pasta `modelos/`) | `arquivo/kit-anterior-AAAA-MM-DD/ferramentas/` |
| A pasta `.claude/skills/design-alto-padrao/` inteira | `arquivo/kit-anterior-AAAA-MM-DD/skill-design-alto-padrao/` |
| `estilo/visual.md` e `design/modelo/estilo.css` (você **não** vai mexer neles: a cópia é só para comparar no fim) | `arquivo/kit-anterior-AAAA-MM-DD/para-comparar/` |

Confira que os arquivos estão lá antes de seguir. Se já existe uma pasta com a data de hoje (uma tentativa anterior), não escreva por cima: use `kit-anterior-AAAA-MM-DD-2`.

### Passo 3. O motor do modelo

Copie do kit novo (`modelo/`) para `design/modelo/`, substituindo: `modelo.js`, `modelo.css`, `modelo.html`, `larga.js`, `mapas.js`, `blocos-editor.js`, `LEIA.md`.

Copie também `modelo/conteudos/exemplo-infinito.js` para `design/modelo/conteudos/` (é um arquivo novo; se já existir um com esse nome, pergunte antes) e, só se faltar, `modelo/exemplo/maos-recorte.png` para `design/modelo/exemplo/`.

**Não copie** `estilo.css`. **Não toque** em nenhum outro arquivo de `design/modelo/conteudos/` nem em `design/modelo/fontes/`, se existir.

**O que a pessoa pode ter mudado no motor antigo** (a receita 07 manda mexer nisso quando liga o estilo clássico). Compare a cópia que você guardou com os arquivos novos:

- **`modelo.css`:** só o bloco `:root` do começo, a parte "2. O ESTILO CLÁSSICO" (as variáveis `--cor-marca`, `--titulo-na-marca` e as outras). Os valores de partida são os mesmos nas duas versões do kit. Se os da cópia guardada são diferentes dos do arquivo novo, são da pessoa: escreva os valores dela no arquivo novo, variável por variável. Não mexa em mais nada do arquivo.
- **`modelo.html`:** a linha `<link href="https://fonts.googleapis.com/...">` e a cor `flood-color` do filtro de recorte (a cor do cabelo). No `<link>`, a única diferença esperada é a fonte `Caveat`, que o arquivo novo ganhou (é a letra das anotações à mão, quando o estilo da pessoa não manda outra). Qualquer outra diferença (uma fonte no lugar de outra, pesos diferentes, outra cor no `flood-color`) é da pessoa: leve para o arquivo novo as fontes dela, mantendo `&family=Caveat:wght@400;600` antes de `&display=block`, e a cor dela.

Se não há diferença, não mexa. Diga à pessoa o que achou ("você não tinha mudado nada no motor" ou "levei as suas cores do estilo clássico para o arquivo novo").

### Passo 4. As ferramentas

Copie do kit novo (`ferramentas/`) para `ferramentas/`, substituindo: `exportar.mjs`, `recortar.mjs`. E os novos: `ler-referencia.mjs`, `ler-texto.mjs`, `teste-de-estilo.mjs`, `regras-do-editor.mjs`, `profundidade.mjs`, `conferir.mjs`, `editor-carrossel.mjs` e a pasta `editor/` inteira (com o `editor.html`).

**Não toque** em `ferramentas/gerar-imagem.mjs` (só copie se faltar), na pasta `ferramentas/modelos/` (apagar ali faz baixar tudo de novo), em `node_modules/`, no `package.json` nem no `.env`.

### Passo 5. A skill de design, preservando o que é da pessoa

Avise antes: "Agora vou atualizar a skill de design. O app vai pedir licença para eu gravar na pasta `.claude`. Escolha a opção que permite editar essa pasta nesta sessão."

**5.1 Colher o que é da pessoa.** Da cópia guardada em `arquivo/kit-anterior-AAAA-MM-DD/skill-design-alto-padrao/`, leia e grave em `arquivo/kit-anterior-AAAA-MM-DD/o-que-e-meu-na-skill.md`, **copiando o texto como está, sem resumir e sem reescrever**:

| De onde (skill antiga) | O quê |
| --- | --- |
| `SKILL.md`, o título e a descrição do topo | O nome e o @ da pessoa |
| `SKILL.md`, tabela "A marca" | O valor de **cada linha** (a coluna da direita), uma por uma |
| `SKILL.md`, seção "Foto da pessoa" | O texto inteiro da seção, até o título seguinte (pode ser uma frase ou uma ficha de identidade longa, com tabela) |
| `SKILL.md`, seção "Modo automático" | A linha que começa com "Imagem paga:" **dessa seção** (a Fase 2 tem outra linha que começa igual: essa é do kit) |
| `references/licoes.md`, "Parte 2. Lições desta marca" | **Todas** as linhas da tabela, na ordem. Conte quantas são |
| `references/licoes.md`, Parte 1 | Qualquer anotação "substituída em AAAA-MM-DD" que tenha sido escrita ao lado de uma lição de base |
| `references/composicao.md` | O vocativo do 2º slide (está na parte "Miolo") |
| Qualquer arquivo da skill | Qualquer outro trecho que não é do kit: uma seção a mais, uma regra com data, uma nota com o nome da pessoa. Se a pasta do kit antigo ainda existe (`Posts-Automaticos-Kit-antigo`, ao lado do kit novo), compare com ela para achar. Se não existe, procure por datas, pelo nome da pessoa e por títulos que a skill nova não tem |

**5.2 Instalar a skill nova.** Copie do kit novo `skills/design-alto-padrao/` (o `SKILL.md` e a pasta `references/` inteira) para `.claude/skills/design-alto-padrao/`, substituindo. Agora a skill está com os marcadores `{{...}}` de novo.

**5.3 Devolver o que é da pessoa.** Troque os marcadores em **todos** os arquivos da skill nova pelos valores que você colheu, palavra por palavra:

| Marcador na skill nova | O valor vem de |
| --- | --- |
| `{{NOME}}` e `{{PERFIL}}` | o título e a linha "Nome e perfil" |
| `{{ESTILO_EM_UMA_FRASE}}` | a linha "O estilo em uma frase" |
| `{{CAPA_BASE}}` | a linha "Capa-base" |
| `{{FONTES}}` | a linha "Fontes (testadas lado a lado)" |
| `{{CORES}}` | a linha "Cores (medidas)" |
| `{{PROIBIDOS}}` | a linha "O que NÃO aparece (proibido)" |
| `{{ELEMENTOS_CLASSICOS}}` | a linha "Elementos do estilo clássico ligados" |
| `{{VOCATIVO}}` | a linha "Vocativo do 2º slide" (o mesmo valor em `references/composicao.md`) |
| `{{USA_FOTO}}` | a linha "Foto da pessoa nas capas" |
| `{{GERADOR_DE_IMAGEM}}` | a linha "Gerador de imagem" (as receitas 08 e 09 podem ter mudado: leve como está) |
| `{{RECORTE}}` | a linha "Recorte (tirar o fundo)" |
| `{{PODE_GERAR_IMAGEM_NO_AUTOMATICO}}` | aparece duas vezes. Na tabela: a linha "No automático, pode gerar imagem paga?". Na seção "Modo automático": o que vinha depois de "Imagem paga:" na skill antiga, sem o resto da frase do kit |
| `{{FICHA_DE_IDENTIDADE}}` | o texto inteiro da seção "Foto da pessoa" |
| `{{PROFUNDIDADE}}` (é novo) | Se `estilo/visual.md` já tem a seção "Profundidade, luz e acabamento", o resumo dela numa linha. Se não tem (o normal, logo depois de atualizar), escreva: "ainda não medido: a arte sai sem profundidade e com cards separados até eu reler as referências (ATUALIZAR-O-KIT.md, Como aproveitar as novidades)" |

Depois:

- Em `references/licoes.md`, na "Parte 2. Lições desta marca", ponha de volta **todas** as linhas da pessoa, na mesma ordem, no lugar da linha vazia do modelo. Reponha também as anotações "substituída em" da Parte 1, cada uma ao lado da mesma lição (as lições de base antigas continuam lá, com o mesmo texto do "erro").
- Qualquer outro trecho da pessoa que você colheu: ponha no mesmo lugar (a mesma seção) na skill nova. Se a seção não existe mais, ponha numa seção "Notas de" com o nome dela, no fim do `SKILL.md`, e avise.

**5.4 Conferir, antes de dizer que terminou.**

- [ ] Procure `{{` em todos os arquivos de `.claude/skills/design-alto-padrao/`. Não pode sobrar nenhum.
- [ ] Compare, linha por linha, a tabela "A marca" da skill antiga (a cópia guardada) com a da nova: cada valor idêntico. A única linha a mais é "Profundidade, luz e continuidade".
- [ ] A seção "Foto da pessoa" idêntica.
- [ ] As "Lições desta marca": o mesmo número de linhas, o mesmo texto, a mesma ordem.
- [ ] Cada anotação "substituída em" e cada "outro trecho" que você colheu está na skill nova.
- [ ] A prova dos nove: procure na skill **antiga** toda linha que tenha uma data (`2026-`, `/2026`) ou o nome da pessoa fora das frases do kit. Cada uma tem de existir na skill nova. Se uma não existe, você deixou de colher alguma coisa: volte ao 5.1.
- [ ] O `SKILL.md` novo começa com `---`, `name: design-alto-padrao` e a `description:` com o nome e o @ da pessoa.

Mostre à pessoa o resultado em uma tabela curta (linha, antes, depois, igual?) e diga quantas lições foram levadas.

### Passo 6. O `CLAUDE.md` do projeto

Só acrescente, sem reescrever o resto:

1. Na seção `## Design`, se ainda não estiverem lá, estas linhas:
   ```
   - Carrossel infinito e profundidade: design/modelo/LEIA.md (exemplo em design/modelo/conteudos/exemplo-infinito.js).
   - Antes de mostrar qualquer arte: node ferramentas/exportar.mjs <slug> --mapas e node ferramentas/conferir.mjs <slug> (zero erro).
   - Medir referências: node ferramentas/ler-referencia.mjs estilo/referencias --saida estilo/medidas. Planos de uma foto: node ferramentas/profundidade.mjs mapa <foto>.
   - A capa parece com as referências? node ferramentas/teste-de-estilo.mjs posts/<slug>/arte/01.png estilo/referencias (mede item por item; conserte o que está "longe" ou explique).
   ```
2. Se o caminho do kit mudou (Passo 0), corrija a linha "Pasta do kit".
3. Em "Andamento das receitas", acrescente: `- [x] kit atualizado (AAAA-MM-DD)`.

### Passo 7. Instalar o que falta

1. Veja o que já existe em `node_modules/`: `puppeteer`, `onnxruntime-node`, `sharp`.
2. Se falta algum, diga o que é e o tamanho (a tabela "O que instalar", acima) e pergunte "pode?". Com o ok: `npm install puppeteer onnxruntime-node sharp` (o que já existe, ele pula). No Windows, se der erro de scripts desabilitados: `npm.cmd install puppeteer onnxruntime-node sharp`.
3. O modelo de profundidade é opcional. Pergunte:
   > Para eu enxergar os planos das suas referências e das suas fotos (o que está na frente, o que está no fundo), posso baixar um modelo de profundidade de 99 MB, uma vez só? Tudo roda no seu computador. Se preferir não baixar, tudo funciona sem ele. (ex.: "pode", "agora não")
   Com o ok: `node ferramentas/profundidade.mjs --baixar`. Sem o ok: siga; a folha das referências sai sem os planos.
4. Não baixe o modelo do recorte agora. Se ele já está em `ferramentas/modelos/`, continua valendo.

### Passo 8. Testar

**8.1 O exemplo infinito do kit, numa pasta de teste.** O exemplo é de outra pessoa (uma nail designer). Dentro do projeto ele pegaria emprestado o peso, a caixa e as cores do `estilo.css` da pessoa, sairia misturado e a conferência acusaria fonte. Por isso ele é testado numa cópia limpa do kit, dentro de `design/conferir/`:

1. Copie do kit novo a pasta `modelo/` inteira para `design/conferir/teste-do-kit/modelo/`, e `ferramentas/exportar.mjs`, `ferramentas/conferir.mjs`, `ferramentas/editor-carrossel.mjs` e a pasta `ferramentas/editor/` para `design/conferir/teste-do-kit/ferramentas/`.
2. `node design/conferir/teste-do-kit/ferramentas/exportar.mjs exemplo-infinito`. Leia `design/conferir/teste-do-kit/posts/exemplo-infinito/conferir/larga.png`: tem de mostrar 4 cards, a mão passando do card 1 para o 2 e do 3 para o 4, uma forma grande e desfocada entre o 2 e o 3 e um aviso fora de foco no card 3, sem emenda à vista.
3. `node design/conferir/teste-do-kit/ferramentas/conferir.mjs exemplo-infinito`. Tem de terminar com `0 erro(s)`. Um ou outro aviso pode aparecer.
4. `node design/conferir/teste-do-kit/ferramentas/exportar.mjs exemplo-infinito --mapas`. Tem de sair `margens.jpg`, `construcao.jpg`, `profundidade.jpg`, `desfoque.jpg` e `luz.jpg` em `design/conferir/teste-do-kit/posts/exemplo-infinito/conferir/mapas/`.
5. `node design/conferir/teste-do-kit/ferramentas/editor-carrossel.mjs gerar exemplo-infinito`. Tem de terminar com "Abra:" e o caminho de um `editor.html`, com uns 30 blocos em 4 cards. (Não precisa abrir: é só para ver que o editor sai.)

**8.2 O projeto da pessoa, com o estilo dela.**

1. **Um post dela continua igual.** Escolha o conteúdo mais recente dela em `design/modelo/conteudos/` (não os exemplos) que tenha arte em `posts/<slug>/arte/`. Rode `node ferramentas/exportar.mjs <slug> --so 1 --saida design/conferir/teste-meu-post` (com `--saida`, a arte dela em `posts/` não é tocada). Ponha lado a lado: `node ferramentas/exportar.mjs lado-a-lado posts/<slug>/arte/01.png design/conferir/teste-meu-post/01.png --altura 700 --saida design/conferir/teste-meu-post/antes-x-depois.png`. As duas têm de ser iguais a olho: a mesma letra, as mesmas cores, cada coisa no mesmo lugar. (Comparando ponto a ponto, pode haver um fio de diferença na borda das letras. Isso vem do navegador e da fonte carregando, não do kit: não é defeito.) Se ela ainda não tem post, use o `teste-estilo` da receita 07, ou pule e diga.
2. **A conferência e os mapas rodam no post dela:** `node ferramentas/conferir.mjs <slug> --saida design/conferir/teste-meu-post` e `node ferramentas/exportar.mjs <slug> --mapas --saida design/conferir/teste-meu-post`. Os dois têm de ir até o fim e gravar o relatório e os mapas. O que a conferência achar num post antigo é informação, não defeito da atualização: conte à pessoa em uma frase ("no seu post antigo, a conferência achou um texto perto demais da borda; as próximas artes já passam por ela") e não refaça o post sem ela pedir.
3. **Fontes:** se aparecer `AVISO: a fonte ...` na exportação do post dela e não aparecia antes, pare e resolva (o `<link>` do `modelo.html`, Passo 3).
4. **O que é da pessoa não mudou:** compare `estilo/visual.md` e `design/modelo/estilo.css` com as cópias de `arquivo/kit-anterior-AAAA-MM-DD/para-comparar/`. Têm de ser idênticos, letra por letra. Confira também que os arquivos dela em `design/modelo/conteudos/` continuam todos lá.

**8.3 Mostrar.** Mostre à pessoa a `larga.png` do exemplo e o antes e depois do post dela (Windows: `start "" "<arquivo>"`, ou `Start-Process "<arquivo>"` no PowerShell; Mac: `open "<arquivo>"`), e diga o resultado de cada item acima com sim ou não. A pasta `design/conferir/teste-do-kit/` é só do teste: pode ficar lá.

Se algum teste falhar: não esconda. Diga qual, tente consertar uma vez e, se não der, ofereça voltar os arquivos da cópia de segurança.

### Passo 9. Aproveitar (só com o ok da pessoa)

Diga: "As ferramentas novas estão instaladas. A sua ficha de estilo ainda não fala de profundidade, luz nem de carrossel contínuo, então a arte continua saindo como antes. Quer que eu releia as suas referências agora, para completar a ficha? Leva de 15 a 30 minutos. (ex.: 'quero', 'depois')"

Com o sim:

1. Peça, se ela tiver, os prints de todos os cards de um carrossel que ela ama (salve em `estilo/referencias/carrossel-<nome>/`).
2. Siga `.claude/skills/design-alto-padrao/references/ler-referencias.md`: o Passo 0 (a folha de cada referência, com `node ferramentas/ler-referencia.mjs estilo/referencias --saida estilo/medidas`), a tabela "O acabamento do título" do item 1.1 e os itens 1.4 a 1.11 (as cores do 1.9 já estão na ficha).
3. **Acrescente no fim da ficha** as seções "Profundidade, luz e acabamento" e "A profundidade em código" (o que uma referência tem de diferente das outras vai escrito dentro delas). Não apague, não reordene e não refaça nada do que ela já confirmou: o texto antigo da ficha tem de continuar igual, letra por letra. Onde as referências não têm, escreva "não tem".
4. Confirme com ela só o que é novo, uma pergunta por vez, e grave em "Confirmado com a pessoa".
5. Atualize a linha "Profundidade, luz e continuidade" do `SKILL.md`.
6. Se a ficha pedir uma linha nova no `estilo.css` (a letra da anotação à mão, um número da conferência), mostre a linha e peça o ok antes de **acrescentar**. Nunca reescreva o arquivo.

Com o "depois": diga que o pedido pronto está neste arquivo, em "Como aproveitar as novidades".

### Passo 10. Resumo

Mostre, em poucas linhas: o que foi trocado; o que foi instalado (e o que ela preferiu não baixar); o resultado de cada teste; onde está a cópia de segurança (`arquivo/kit-anterior-AAAA-MM-DD/`); quantas lições e quais linhas da skill foram levadas; e que a tarefa das 13h não precisa mudar.

## O que fazer agora

- Peça uma arte nova e veja a conferência trabalhando: `faz a arte do card [número]`.
- Quer profundidade e carrossel infinito no seu estilo? Cole o pedido de "Como aproveitar as novidades".
- Algo estranho? `ERROS-E-SOLUCOES.md`, itens 14 a 18.
