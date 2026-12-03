# Erros e soluções

Os problemas mais comuns e como sair deles, clique a clique. **O jeito mais fácil:** clique em **Criar** (sessão nova, com a pasta do projeto), arraste este arquivo para a caixa de mensagem do Claude e conte o que aconteceu, com as suas palavras. Por exemplo: `estou com este problema: [descreva]. Use o ERROS-E-SOLUCOES.md para me ajudar, um passo de cada vez.` Ele acha o seu problema aqui e te guia. Se o próprio Claude não responde, comece pelas três soluções abaixo.

**Antes de tudo, as três soluções que resolvem metade dos problemas:**

1. **Abra uma sessão nova** (botão **Criar**) com a pasta do projeto escolhida. Conversa muito longa fica confusa.
2. **Feche o app do Claude por completo e abra de novo.** No Mac: `⌘ + Q`. No Windows: feche a janela e, se o ícone do Claude continuar perto do relógio, clique nele com o botão direito e saia.
3. **Atualize o app.** No Mac, menu **Claude** > procurar atualizações. No Windows, menu **Ajuda** > procurar atualizações (em inglês, Help > Check for Updates).

Prefere ler? Ache o seu problema no índice. Cada um tem o que fazer, clique a clique, e uma **frase pronta**: copie só a frase (sem as linhas de três acentos em cima e embaixo), troque o que está entre [colchetes] pelo seu caso, cole na caixa de mensagem do Claude e aperte Enter.

## Índice

1. [O Claude não conecta no Chrome](#1-o-claude-não-conecta-no-chrome)
2. [O Claude não vê o Instagram ou pede login](#2-o-claude-não-vê-o-instagram-ou-pede-login)
3. [A tarefa não rodou](#3-a-tarefa-não-rodou)
4. [Pediu permissão e travou](#4-pediu-permissão-e-travou)
5. [Acabou o limite do plano](#5-acabou-o-limite-do-plano)
6. [Node não instalado ou "comando não encontrado"](#6-node-não-instalado-ou-comando-não-encontrado)
7. [O arquivo não aparece](#7-o-arquivo-não-aparece)
8. [Arrastei o .md e nada aconteceu](#8-arrastei-o-md-e-nada-aconteceu)
9. [O Claude esqueceu meu estilo](#9-o-claude-esqueceu-meu-estilo)
10. [O post ficou com cara de IA](#10-o-post-ficou-com-cara-de-ia)
11. [O quadro.html não atualiza](#11-o-quadrohtml-não-atualiza)
12. [A arte não parece comigo](#12-a-arte-não-parece-comigo)
13. [O recorte ficou com borda feia (ou não instala)](#13-o-recorte-ficou-com-borda-feia-ou-não-instala)
14. [Falta um programa ("Falta o puppeteer", "Falta o sharp", "falta o onnxruntime-node")](#14-falta-um-programa)
15. [O modelo de profundidade não baixou (ou a folha saiu sem os planos)](#15-o-modelo-de-profundidade-não-baixou)
16. [No carrossel infinito, a emenda aparece](#16-no-carrossel-infinito-a-emenda-aparece)
17. [O aviso fora de foco saiu com a borda nítida](#17-o-aviso-fora-de-foco-saiu-com-a-borda-nítida)
18. [A conferência acusa margem](#18-a-conferência-acusa-margem)
19. [Outros: aba Code pede plano, "Git is required", erro 403, skill não aparece, tarefa na hora errada, Instagram bloqueou](#19-outros)

---

## 1. O Claude não conecta no Chrome

**Sintoma:** o Claude diz que a extensão não está conectada, que não há navegador conectado, ou simplesmente não abre o Chrome.

**Causas mais comuns:** o Chrome está fechado; a extensão não está instalada ou está desligada; a extensão está logada numa conta do Claude diferente da do app; na primeira vez, o Chrome ainda não reiniciou depois de instalar.

**O que fazer:**

1. Abra o **Google Chrome** (tem que ser o Chrome).
2. Veja se o ícone do **Claude** aparece na barra, no canto de cima à direita. Se não aparecer, clique no **quebra-cabeça** (Extensões). Se o Claude não estiver na lista, instale de novo: acesse **claude.com/chrome** e siga o passo 4.2 da receita `02-liberar-acessos.md`.
3. Clique no ícone do Claude e confira se está logado com o **mesmo e-mail** do app do Claude.
4. No endereço do Chrome, digite `chrome://extensions` e aperte Enter. Ache **Claude** e confira se a chave está **ligada**. Se estiver, desligue e ligue de novo.
5. **Feche o Chrome por completo e abra de novo.**
6. No app do Claude: clique no seu nome (canto de baixo à esquerda) > **Configurações** > **Conectores**. Se aparecer **Claude in Chrome**, confira se está ligado.
7. Ainda não foi? Feche o app do Claude por completo, abra de novo e abra uma sessão nova.

**Frase pronta:**

```
Teste se você consegue usar o meu Chrome: liste as abas abertas, sem mexer nelas. Se não conseguir, me diga exatamente a mensagem de erro e o que eu devo fazer, um passo de cada vez.
```

---

## 2. O Claude não vê o Instagram ou pede login

**Sintoma:** o Claude diz que caiu na tela de login do Instagram, ou que não consegue ver os posts.

**Causa:** o Instagram está deslogado no Chrome, ou a licença para o site `instagram.com` não foi dada. O Claude **nunca** digita a sua senha, então ele para.

**O que fazer:**

1. No Chrome, abra **instagram.com** você mesmo.
2. Se aparecer a tela de login, **entre na sua conta** (você digita a senha). Se tiver mais de uma conta, deixe ativa a do perfil do curso.
3. Volte ao Claude e peça para tentar de novo.
4. Se aparecer um pedido de licença para o site (na conversa ou no painel do Claude dentro do Chrome), escolha a opção de **sempre permitir neste site**.
5. Para ver os sites liberados: no Chrome, clique no ícone do Claude > **três pontinhos** no alto do painel > **Configurações da extensão** (Extension settings).

**Frase pronta:**

```
Já entrei no Instagram pelo Chrome. Abra uma aba nova em instagram.com e confira se você vê o meu perfil logado. Só olhe, não clique em nada.
```

---

## 3. A tarefa não rodou

**Sintoma:** chegou 8h e não tem post novo no quadro, ou não tem radar com a data de hoje.

**Causas possíveis (da mais comum para a menos):**

| Causa | Como saber |
| --- | --- |
| O computador estava desligado ou dormindo | Histórico da tarefa mostra "pulada"; pare o mouse em cima para ver o motivo |
| O app do Claude estava fechado | Mesmo sinal |
| A tarefa está esperando licença | Histórico mostra a execução em andamento, parada |
| A tarefa está pausada | Status: Pausada |
| O limite do plano acabou | A execução mostra aviso de limite (veja o item 5) |
| A pasta da tarefa está errada | O arquivo foi criado em outra pasta |

**O que fazer:**

1. Na barra lateral, clique em **Mais** e abra as tarefas agendadas. Clique na tarefa.
2. Olhe o **Status**. Se estiver **Pausada**, mude para **Ativa**.
3. Olhe o **Histórico**:
   - **Pulada:** pare o mouse em cima e leia o motivo. Se for computador dormindo, ligue **Manter o computador acordado** (seu nome > **Configurações** > **Este computador** > **Sistema**) e deixe o notebook na tomada e com a tampa aberta.
   - **Parada no meio:** clique na linha. Abre a conversa da tarefa. Responda o pedido de licença com **Sempre permitir**.
4. Clique no **lápis** (Editar) e confira a **pasta** (tem que ser a do projeto) e o modo **Aceitar edições**.
5. Clique em **Executar agora** para rodar já.

**Frase pronta:**

```
A tarefa [radar / posts do dia / arte] de hoje não rodou. Veja o histórico das minhas tarefas agendadas, me diga o motivo e o que eu faço, um passo de cada vez.
```

---

## 4. Pediu permissão e travou

**Sintoma:** o Claude parou e não continua. Ou aparece um cartão perguntando se pode fazer algo.

**Causa:** ele está esperando a sua resposta num pedido de licença. Pode estar nesta conversa ou na conversa de uma tarefa agendada.

**O que fazer:**

1. Role a conversa até o fim. Se tiver um cartão de licença, leia o que ele quer fazer.
2. Faz sentido com o que você pediu? Clique em **Permitir uma vez** ou **Sempre permitir**. Não entendeu? Clique em **Negar** e pergunte o que é.
3. Se o pedido for para gravar na pasta `.claude` (onde ficam as skills), escolha a opção que permite editar essa pasta **nesta sessão**. É normal: o app sempre pergunta para essa pasta.
4. Se for uma tarefa agendada: barra lateral > **Mais** > tarefas agendadas > a tarefa > **Histórico** > clique na execução parada > responda lá.
5. Se o Claude pede licença para **tudo** (até para criar arquivo na pasta do projeto): o modo está em **Manual**. Clique no chip do modo, embaixo da caixa de mensagem, e escolha **Aceitar edições**.
6. Não aparece cartão nenhum e ele não responde há minutos: aperte **Esc** e escreva "continua de onde parou".

**Frase pronta:**

```
Você parou no meio. O que você estava fazendo e o que falta? Se precisa de licença para algo, me explique em uma frase o que é antes de pedir.
```

---

## 5. Acabou o limite do plano

**Sintoma:** aparece um aviso de limite de uso, ou "Usage limit reached". O Claude para de responder ou a tarefa falha.

**Causa:** os planos Pro e Max têm um limite por sessão de 5 horas e um limite por semana, e eles valem para tudo junto (conversas, aba Code e Claude in Chrome). Ler sites pelo Chrome gasta mais que uma conversa comum.

**O que fazer:**

1. **Espere o limite voltar.** O aviso costuma dizer quando.
2. Para ver quanto já usou, digite `/status` na caixa de mensagem e aperte Enter.
3. Para gastar menos:
   - deixe o radar mais curto (menos termos e menos perfis em `radar/fontes.md`);
   - escreva 1 post por dia em vez de 2;
   - nas tarefas, use um modelo mais leve ou um esforço menor (página da tarefa > **lápis** > modelo);
   - abra sessões novas em vez de conversas enormes.
4. Se acontece toda semana, o plano **Max** dá mais folga ([claude.com/pricing](https://claude.com/pricing)).

**Frase pronta:**

```
O meu limite do plano está acabando rápido. Olhe as minhas tarefas agendadas e as fontes do radar e me sugira 3 mudanças para gastar menos sem perder qualidade. Não mude nada sem eu aprovar.
```

---

## 6. Node não instalado ou "comando não encontrado"

**Sintoma:** aparece "node: command not found", "node não é reconhecido como um comando" ou parecido.

**Causas:** o Node.js não foi instalado; ou foi instalado, mas o app do Claude ainda não enxerga (ele só vê programas novos depois de reabrir).

**O que fazer:**

1. Feche o app do Claude **por completo** e abra de novo. Abra uma sessão nova. Teste de novo.
2. Ainda não? Peça ao Claude para conferir pelo caminho completo (a frase abaixo).
3. Não está instalado? Arraste o `01-comece-aqui.md` e diga "faça só o passo 7 (Node.js)".
4. Para instalar à mão: abra **nodejs.org**, baixe a versão **LTS** do seu sistema, abra o arquivo e siga as telas (Windows: **Next** até **Finish**; Mac: **Continuar** e **Instalar**, com a senha do Mac). Depois, feche e abra o app do Claude.

**Frase pronta:**

```
Confira se o Node.js está instalado neste computador, inclusive pelo caminho completo do programa. Me diga a versão ou o que falta, e o que eu faço, um passo de cada vez.
```

---

## 7. O arquivo não aparece

**Sintoma:** o Claude diz que criou um arquivo, mas você não acha na pasta.

**Causas:** o arquivo começa com ponto e fica escondido (`.env`, `.claude`); a janela da pasta não atualizou; o Claude trabalhou em outra pasta; a pasta está no OneDrive e ainda está sincronizando.

**O que fazer:**

1. Confira o chip da pasta, embaixo da caixa de mensagem. É a pasta do projeto?
2. Atualize a janela da pasta: Windows, aperte **F5**; Mac, feche e abra a pasta.
3. Mostre os arquivos escondidos:
   - **Windows 11:** no Explorador de Arquivos, **Exibir** > **Mostrar** > **Itens ocultos**.
   - **Windows 10:** **Exibir** > marque **Itens ocultos**.
   - **Mac:** dentro da pasta, aperte `⌘ + Shift + .` (ponto).
4. Peça ao Claude o caminho completo do arquivo (frase abaixo).

**Frase pronta:**

```
Me diga o caminho completo do arquivo que você acabou de criar e confira se ele está mesmo dentro da pasta do projeto. Se não estiver, mova para o lugar certo.
```

---

## 8. Arrastei o .md e nada aconteceu

**Sintoma:** você arrastou a receita e o Claude não fez nada, ou só resumiu o arquivo.

**Causas:** o arquivo foi solto fora da caixa de mensagem; você não apertou Enter; ou não escreveu o que fazer com ele.

**O que fazer:**

1. Arraste de novo e solte **bem em cima da caixa de mensagem**, não no meio da conversa.
2. Confira se apareceu um cartãozinho com o nome do arquivo dentro da caixa.
3. Escreva `siga este arquivo` e aperte **Enter**.
4. Não deu? Use o **+** da caixa de mensagem para anexar o arquivo.
5. Ou não arraste: escreva a frase pronta abaixo (o caminho do kit está no seu `CLAUDE.md`).

**Frase pronta:**

```
Leia a receita que começa com 04 na pasta do kit (o caminho está no CLAUDE.md) e siga passo a passo.
```

(Troque o 04 pelo número da receita.)

---

## 9. O Claude esqueceu meu estilo

**Sintoma:** o texto saiu genérico, com palavras que você não usa, ou ignorou uma correção que você já tinha feito.

**Causas:** a skill `meu-estilo` não foi lida nessa tarefa; a sessão está longa demais; a correção foi feita na conversa mas não foi gravada como lição; a sessão foi aberta em outra pasta.

**O que fazer:**

1. Confira o chip da pasta: tem que ser a do projeto (é lá que a skill mora).
2. Abra uma sessão nova.
3. Digite `/` na caixa de mensagem: a skill **meu-estilo** aparece na lista? Se não aparecer, arraste o `01-comece-aqui.md` e peça "confira só as skills (passo 9)".
4. Peça para ele ler a skill de novo e reescrever (frase abaixo).
5. Se a correção que ele esqueceu não está em `licoes.md`, grave agora (veja o `exemplos-de-correcao.md`).

**Frase pronta:**

```
Releia a skill meu-estilo inteira, com as lições em references/licoes.md, e o estilo/voz.md. Depois reescreva o último texto e me diga quais lições você aplicou.
```

---

## 10. O post ficou com cara de IA

**Sintoma:** frases como "no mundo de hoje", "desvende", "revolucione", travessão (aquele traço comprido no meio da frase), três adjetivos seguidos, tudo muito certinho e sem graça.

**Causas:** a voz ainda tem poucos exemplos reais; ninguém corrigiu ainda; ou o assunto era genérico.

**O que fazer:**

1. Diga **o que** soou como IA e **como você falaria** (o `exemplos-de-correcao.md` mostra o jeito que funciona).
2. Peça para gravar como lição, se valer para sempre.
3. Mande um exemplo seu: o link de um post seu que soa exatamente como você, ou um print.
4. Na revisão da semana (`10-rotina.md`), peça para atualizar o `estilo/voz.md` com os posts que deram certo.

**Frase pronta:**

```
Esse texto está com cara de IA. Passe o teste da voz da skill meu-estilo, marque cada frase que soa artificial e reescreva do meu jeito. Depois me pergunte se alguma correção deve virar lição.
```

---

## 11. O quadro.html não atualiza

**Sintoma:** você aprovou ou moveu um card, mas o quadro no navegador mostra o jeito antigo.

**Causas:** a página ainda não recarregou (ela recarrega sozinha a cada 2 minutos); você moveu o arquivo à mão e o Claude ainda não sabe; o Claude mexeu no card mas esqueceu de atualizar o quadro.

**O que fazer:**

1. Recarregue a página: aperte **F5** (Windows) ou `⌘ + R` (Mac).
2. Ainda antigo? Peça "atualiza o quadro" (frase abaixo).
3. O quadro apareceu em branco, sem colunas? O arquivo pode ter estragado: peça para refazer pelo modelo da receita 05.

**Frase pronta:**

```
Atualiza o quadro: leia as cinco pastas de quadro/ de novo e refaça os dados do quadro.html, como manda quadro/LEIA.md. Se o quadro.html estiver estragado, refaça pelo modelo da receita 05 do kit.
```

---

## 12. A arte não parece comigo

**Sintoma:** a capa saiu bonita, mas com a cara de outro perfil (janela arredondada, selo com cursor, cartões, letra grossa em caixa alta) e não com a das capas que você mandou.

**Causas:** a ficha de estilo não foi feita ou ficou incompleta (sem "A ficha em código" no `estilo/visual.md`); o `design/modelo/estilo.css` ainda está com os valores de partida; a arte usou o estilo clássico do modelo; você mandou poucas referências, referências muito diferentes entre si, ou prints ruins (foto da tela, imagem pequena, print que passou pelo WhatsApp); a arte ganhou um efeito que as suas referências não têm (desfoque, luz, degradê no título, um elemento a mais).

**O que fazer:**
1. Mande de 5 a 8 prints das capas que você queria que fossem suas, de um estilo só, e um carrossel inteiro. Print do post aberto no celular, sem zoom; nunca foto da tela.
2. Peça para o Claude refazer a ficha de estilo e a capa, e rodar o **teste de estilo** (`node ferramentas/teste-de-estilo.mjs posts/<slug>/arte/01.png estilo/referencias`): ele mede a capa ao lado das referências e diz, item por item, o que ficou diferente ("o título está 30% menor", "falta o grão").
3. Se o problema é um efeito a mais, diga qual: "as minhas referências não têm nada desfocado" ou "meu título é de uma cor só". O Claude tira, corrige a ficha e grava a lição.

**Frase pronta:**
```
Não parece comigo. Refaz a minha ficha de estilo com estas referências (leia .claude/skills/design-alto-padrao/references/ler-referencias.md, com o roteiro do que mandar e a conferência antes de medir), atualiza o design/modelo/estilo.css e refaz a capa no tipo capa-editorial, seguindo a capa-base. Antes de me mostrar, roda o teste de estilo (node ferramentas/teste-de-estilo.mjs) e me diz o que ainda está diferente das minhas referências.
```

---

## 13. O recorte ficou com borda feia (ou não instala)

**Sintoma:** um fio claro ou escuro em volta da foto recortada (halo), um pedaço do fundo antigo entre os dedos, a ponta da unha comida; ou o `recortar.mjs` dá erro.

**Causas:** a foto tem fundo parecido com o objeto; o recorte foi feito por outro programa, sem limpar a borda; faltam os programas do recorte (onnxruntime e sharp); o computador tem pouca memória; a foto é HEIC (do iPhone).

**O que fazer:**
1. Peça para conferir a borda: `node ferramentas/recortar.mjs conferir <recorte.png>`.
2. Halo fino: recortar de novo com `--encolher 4`. Pouca memória ou muito lento: `--leve`.
3. Erro de "Falta o onnxruntime-node" ou "Falta o sharp": na pasta do projeto, `npm install onnxruntime-node sharp`. No Windows, se aparecer aviso de "install-scripts", pode ignorar: o recorte não precisa deles.
4. Foto HEIC: exporte como JPG antes.
5. Se o fundo da foto é parecido com o objeto, tire outra foto num fundo liso e contrastante.
6. O recorte furou um quadro, um cartaz ou a tela de um celular (tirou a figura de dentro): peça o recorte de fundo liso (`node ferramentas/recortar.mjs fundo-liso <imagem> <saida.png>`), que nunca tira o que está dentro do objeto.
7. O braço ou o caule acaba num corte reto no meio da arte: peça para esticar (`recortar.mjs esticar`) ou mande uma foto em que ele vá até a borda.

**Frase pronta:**
```
O recorte ficou com borda feia. Confere a borda com o recortar.mjs conferir, me mostra a folha e refaz seguindo a tabela "Se falhou" do references/recorte.md da skill de design.
```

---

## 14. Falta um programa

**Sintoma:** o Claude para e mostra uma destas mensagens: `Falta o puppeteer. Na pasta do projeto, rode uma vez: npm install puppeteer`, `Falta o sharp`, `Falta o onnxruntime-node`, `Falta instalar o onnxruntime-node e o sharp`, `Sem os planos: falta o onnxruntime-node` ou `Não achei o Chrome`.

**Causas:** os programas das ferramentas ainda não foram instalados neste projeto; foram instalados em outra pasta (a do kit, por exemplo); a instalação parou no meio (a internet caiu); no Windows, a execução de scripts está desabilitada.

São três programas gratuitos: o **puppeteer** (fotografa a arte e confere; baixa um navegador só dele, de algumas centenas de MB), o **onnxruntime** e o **sharp** (medem as referências, tiram o fundo das fotos e leem a profundidade; uns 300 MB).

**O que fazer:**
1. Confira o chip da pasta, embaixo da caixa de mensagem: tem que ser a pasta do projeto.
2. Peça para o Claude instalar o que falta (a frase abaixo). O comando é `npm install puppeteer onnxruntime-node sharp`. No Windows, se aparecer erro de scripts desabilitados, é `npm.cmd install puppeteer onnxruntime-node sharp`.
3. Parou no meio ou deu erro de rede: rode de novo. Pode levar alguns minutos.
4. Confira o espaço no disco. Com tudo instalado (os três programas, o modelo de recorte e o de profundidade), são pouco mais de 2 GB.

**Frase pronta:**
```
Apareceu a mensagem de que falta um programa: [cole a mensagem]. Confira o que está instalado na pasta do projeto, me diga em uma frase o que falta e o tamanho, e instale com o meu ok.
```

---

## 15. O modelo de profundidade não baixou

**Sintoma:** a folha das referências saiu sem a parte PROFUNDIDADE, com a mensagem `Sem os planos: o modelo de profundidade ainda não foi baixado`; ou o download deu erro: `Não consegui baixar o modelo`, `O download veio diferente do esperado` ou `Não consegui abrir o modelo`.

**Causas:** você preferiu não baixar (ele é opcional); a internet caiu no meio; a rede do trabalho ou o antivírus bloqueou o site de onde ele vem (huggingface.co); o disco encheu; o arquivo ficou corrompido.

**O que fazer:**
1. **Ele é opcional.** Sem o modelo, tudo funciona: a folha sai com as outras medidas e o Claude lê os planos no olho. Só baixe se quiser a leitura medida.
2. Para baixar (99 MB, uma vez só): `node ferramentas/profundidade.mjs --baixar`. Para ver o que falta, sem baixar nada: `node ferramentas/profundidade.mjs --checar`.
3. Erro de download: tente de novo, de preferência em outra rede (a de casa, o celular como roteador). O arquivo é conferido antes de usar: um download quebrado nunca é usado.
4. "Não consegui abrir o modelo": apague **só** o arquivo `ferramentas/modelos/profundidade-small.onnx` e baixe de novo. Não apague a pasta `modelos` inteira: o modelo do recorte (uns 930 MB) também mora nela.
5. Depois de baixar, peça para o Claude refazer a folha das referências.

**Frase pronta:**
```
A folha das minhas referências saiu sem os planos (ou o modelo de profundidade deu erro: [cole a mensagem]). Rode node ferramentas/profundidade.mjs --checar, me diga o que falta e, com o meu ok, baixe o modelo e refaça as folhas em estilo/medidas.
```

---

## 16. No carrossel infinito, a emenda aparece

**Sintoma:** arrastando os cards, dá para ver onde um acaba e o outro começa (a divisa): um degrau de cor ali, um braço que acaba num corte reto no meio do card, ou só uma lasca de um objeto na borda de um card. A conferência pode ter dito `emenda` ("a emenda com o card 2 não casa... abra a larga.png e olhe a divisa") ou `fatia-fina`.

**Causas:** o fundo tem uma luz que é de cada card (no carrossel infinito, o fundo precisa ser liso); a vinheta não é a mesma em todos os cards; o aviso fora de foco está atravessando a divisa; o recorte é curto e o corte reto dele ficou à vista; o objeto está mal colocado e só uma pontinha entra no card vizinho; só um card foi refeito depois de uma mudança que mexe nos vizinhos; no Instagram, os cards foram postados fora de ordem ou cortados.

**O que fazer:**
1. Peça para o Claude abrir a tela inteira (`posts/<nome do post>/conferir/larga.png`) e olhar cada divisa de perto.
2. Degrau de cor: fundo liso e a mesma vinheta em todos os cards.
3. Corte reto à vista: a peça precisa sair pela borda do card, ou o recorte precisa ser mais comprido (`recortar.mjs esticar`, ou uma foto em que o braço vá até a borda).
4. Lasca na borda: mover o objeto para a divisa passar mais perto do meio dele, ou tirar o objeto dali.
5. Depois de consertar, exportar o carrossel **inteiro** de novo e rodar a conferência.
6. Na hora de postar: os cards na ordem dos números (01, 02, 03...) e sem cortar a imagem. Se o Instagram cortar um card, a emenda desloca.

**Frase pronta:**
```
No carrossel [nome do post], a emenda entre o card [N] e o [N+1] está aparecendo: [descreva]. Abra a larga.png, olhe cada divisa com zoom, conserte seguindo references/carrossel-infinito.md da skill de design, exporte o carrossel inteiro e rode a conferência. Me mostre a larga.png antes e depois.
```

---

## 17. O aviso fora de foco saiu com a borda nítida

**Sintoma:** o aviso desfocado (aquela plaquinha de celular fora de foco, perto da câmera) ficou com cara de adesivo: a borda certinha, o fundo atrás dele nítido. Ou virou só uma mancha branca.

**Causas:** foi usada uma imagem comum com desfoque no lugar do aviso do modelo (a imagem desfoca, mas o que está atrás continua nítido); o aviso está em cima de um fundo liso, onde não há o que desfocar; ele está atravessando a divisa entre dois cards; os números dele foram zerados na mão; você está olhando a etapa 1, em que o aviso ainda não aparece.

**O que fazer:**
1. Peça para o Claude conferir se o aviso é o do modelo (`vidro: true`) e não uma imagem com desfoque.
2. A ponta do aviso tem de ficar por cima de alguma coisa: uma caixa, uma foto, o fim de um texto.
3. No carrossel infinito, ele fica inteiro dentro de um card, encostado na divisa.
4. Se as suas referências não têm nada parecido, ele não devia estar na sua arte: diga "minhas referências não têm isso" e o Claude tira.

**Frase pronta:**
```
O aviso fora de foco do card [N] ficou com a borda nítida (ou virou uma mancha). Confira pelo references/profundidade.md da skill de design (parte 3): ele tem de ser o aviso do modelo, com a ponta por cima de alguma coisa e inteiro num card. Conserte, exporte e me mostre com zoom.
```

---

## 18. A conferência acusa margem

**Sintoma:** a conferência termina com erro `texto-colado-na-borda` (por exemplo: "está colado na borda esquerda: a 20 px dela, menos da metade da margem do estilo") ou com o aviso `texto-fora-da-margem`, e o Claude não entrega a arte.

**Causas:** o texto está mesmo perto demais da borda; a margem do seu estilo nunca foi medida (o `design/modelo/estilo.css` ainda está com os valores de partida) ou foi medida errado; nas suas referências, a palavra grande sai pela borda de propósito, e a conferência ainda não sabe; uma palavra comprida fez o título crescer.

**O que fazer:**
1. Peça o mapa de margens e olhe o que está em vermelho: `node ferramentas/exportar.mjs <nome do post> --mapas margens` (sai em `posts/<nome do post>/conferir/mapas/margens.jpg`).
2. O texto está mesmo colado: o Claude move ou diminui e confere de novo. É o caso mais comum.
3. As suas referências são assim (a palavra sai pela borda): diga isso. O Claude anota na sua ficha de estilo e avisa a conferência, com o seu ok.
4. A margem da ficha está errada: o Claude mede de novo nas suas referências e corrige a ficha e o `estilo.css`, com o seu ok (é o seu estilo).
5. O que não vale: desligar a regra só para a arte passar.

**Frase pronta:**
```
A conferência do post [nome] acusou margem: [cole a linha]. Gere o mapa de margens, me mostre o que está em vermelho e me diga qual é o caso: o texto está colado, a margem da minha ficha está errada, ou as minhas referências são assim. Conserte o que for erro e me pergunte antes de mudar a minha ficha.
```

---

## 19. Outros

**A aba Code pede para assinar um plano.**
A sua conta está no plano grátis. A aba Code precisa de Pro ou Max. Assine em [claude.com/pricing](https://claude.com/pricing), feche o app por completo e entre de novo.

**Aparece "Git is required" (Windows).**
Versões antigas do app pediam o Git para tudo. Atualize o app (menu **Ajuda** > procurar atualizações) e abra uma sessão nova. O curso não usa Git.

**Erro 403 ou de login na aba Code.**
Saia da conta e entre de novo pelo menu do app. Confira se o plano está ativo. Se continuar, feche o app por completo e abra de novo.

**A skill não aparece quando digito `/`.**
As skills aparecem numa **sessão nova**. Clique em **Criar**, escolha a pasta do projeto e digite `/` de novo. Se ainda não aparecer, peça: `confira se as skills estão em .claude/skills, cada uma com SKILL.md começando por name e description`.

**A tarefa rodou na hora errada (o radar das 7h apareceu às 11h).**
O computador estava dormindo às 7h. Quando ele acordou, o app rodou a tarefa que perdeu (só a mais recente). É normal. Para evitar, deixe o computador acordado (item 3).

**O Instagram mostrou "Tente novamente mais tarde" ou "atividade incomum".**
O Instagram achou a leitura rápida demais. Pare por hoje: não peça para o Claude tentar de novo. Amanhã, peça para ler menos posts e mais devagar. Nunca deixe o Claude curtir, seguir ou comentar.

**O Claude gravou coisas na pasta do kit.**
A sessão foi aberta na pasta errada. Abra uma sessão nova com a pasta do projeto e peça: `mova para a pasta do projeto o que você criou na pasta do kit hoje, sem apagar nada`.

**Frase pronta para qualquer coisa:**

```
Algo deu errado: [descreva o que você viu, com a mensagem de erro, se tiver]. Me explique o que aconteceu em uma frase e me guie para resolver, um passo de cada vez. Não mude nada sem me perguntar.
```
