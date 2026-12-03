# Guia da tela do Claude Desktop

Este guia é para você (não precisa arrastar para o Claude). Ele mostra como instalar o app do Claude e o que é cada parte da tela que vamos usar no curso.

> **Sobre os nomes dos botões.** O app pode estar em português ou em inglês. Aqui vai o nome em português e, entre parênteses, o nome em inglês. Os nomes mudam um pouco de uma versão para outra: se algum estiver diferente no seu app, procure o botão no mesmo lugar descrito.

---

## 1. Baixar e instalar

1. No navegador, abra **claude.ai/download** (o endereço leva para a página oficial de download do Claude).
2. Clique em **Download** no seu sistema: **Windows** ou **macOS**.
3. Abra o arquivo que baixou:
   - **Windows:** dê dois cliques no instalador e siga as telas. Se o Windows perguntar "Deseja permitir que este aplicativo faça alterações?", clique em **Sim**.
   - **Mac:** dê dois cliques no arquivo baixado e arraste o ícone do Claude para a pasta **Aplicativos**.
4. Abra o Claude: no **Windows**, pelo menu Iniciar; no **Mac**, pela pasta **Aplicativos**.
   - **Mac:** se aparecer um aviso perguntando se você quer mesmo abrir um app baixado da internet, clique em **Abrir**.

Precisa de Windows 10 ou mais novo, ou macOS 13 (Ventura) ou mais novo.

## 2. Entrar na sua conta

1. Na primeira tela, entre com a mesma conta do seu plano (Google ou e-mail).
2. Confira o plano: no canto de baixo, à esquerda, aparece o seu nome e o plano (por exemplo, "Max" ou "Pro").

Se aparecer um aviso pedindo para assinar um plano quando você abrir a aba Code, é porque a conta está no plano grátis. A aba Code precisa de Pro ou Max.

## 3. A aba Code

No alto da barra lateral, à esquerda, há dois ícones lado a lado:

- o balão de conversa: o chat comum;
- o **`</>`**: a aba **Code**.

**Clique no `</>`.** Todo o curso acontece na aba Code. Se os ícones não mostrarem nome, pare o mouse em cima de cada um para ver.

Por que a aba Code? Porque nela o Claude trabalha dentro de uma pasta do seu computador: cria arquivos, organiza pastas, roda as tarefas do dia. No chat comum ele só conversa.

---

## 4. A tela, parte por parte

```
┌──────────────────┬──────────────────────────────────────────────┐
│ ‹ ›  💬  </>      │  Nova sessão                    >_  🌐  📁  ⋯ │
│ + Criar          │                                              │
│ 🔍 Procurar      │                                              │
│ ▢ Artefatos      │            (a conversa aparece aqui)         │
│ ▭ Personalização │                                              │
│ ⋯ Mais           │                                              │
│                  │                                              │
│ Recentes ▾       │  ┌────────────────────────────────────────┐  │
│  sessão 1        │  │ +  Descreva uma tarefa ou faça uma     │  │
│  sessão 2        │  │    pergunta                         🎤  │  │
│ Tarefas agendadas│  └────────────────────────────────────────┘  │
│ ativas ▾         │   💻 Posts-Automaticos   Aceitar edições      │
│  radar           │                              Opus 5.5 Extra  │
│ Seu nome · Max   │                                              │
└──────────────────┴──────────────────────────────────────────────┘
```

### A barra lateral (à esquerda)

| Item | Para que serve |
| --- | --- |
| **+ Criar** (New) | Abre uma **sessão nova**: uma conversa nova com o Claude. Atalho: `Ctrl + N` no Windows, `⌘ + N` no Mac. |
| **Procurar** (Search) | Acha uma conversa antiga pelo nome. |
| **Artefatos** (Artifacts) | Páginas que o Claude criou e publicou. Não usamos no curso. |
| **Personalização** (Customize) | Onde ficam os **Conectores** (ligações com outros apps, como o Trello) e as **Skills**. |
| **Mais** (More) | Abre mais opções. É aqui que fica a página das **tarefas agendadas**. |
| **Recentes** | As suas sessões, da mais nova para a mais velha. Clique numa para voltar a ela. |
| **Tarefas agendadas ativas** | Um grupo que aparece quando você tem tarefas ligadas. Cada linha abre a última vez que aquela tarefa rodou. |
| **Seu nome** (no rodapé) | Clique para abrir o menu da conta, com **Configurações** (Settings). |

### A caixa de mensagem (embaixo, no meio)

- É onde você escreve. O texto cinza diz "Descreva uma tarefa ou faça uma pergunta".
- **Enter** envia. Para pular linha sem enviar, use `Shift + Enter`.
- O **+** à esquerda anexa arquivos e abre outros menus (comandos com `/`, conectores).
- O **microfone** à direita deixa você falar em vez de digitar.

### A linha embaixo da caixa (os "chips")

São três botões pequenos. Confira os três **antes** de mandar a primeira mensagem.

| Chip | Exemplo | O que é |
| --- | --- | --- |
| **Pasta** | `💻 Posts-Automaticos` | A pasta onde o Claude vai trabalhar. Tem que ser a do seu projeto. |
| **Modo de permissão** | `Aceitar edições` | Quanto o Claude pode fazer sem te perguntar. Veja a parte 6. |
| **Modelo** | `Opus 5.5 Extra` | Qual Claude responde e quanto ele "pensa". Veja a parte 7. |

---

## 5. Escolher a pasta do projeto

Faça isso toda vez que abrir uma sessão nova.

1. Clique no chip da **pasta**, embaixo da caixa de mensagem.
2. Aparece a lista das pastas que você já usou. Se a **Posts-Automaticos** estiver lá, clique nela. Pronto.
3. Se não estiver (primeira vez), clique em **Escolher ambiente** e escolha a opção de abrir uma pasta (**Abrir pasta…**, em inglês **Open folder…**). Na janela que abrir, entre em **Documentos**, clique uma vez em **Posts-Automaticos** e confirme.
4. Se o app perguntar se você confia nos arquivos dessa pasta, confirme. É a sua pasta.

Confira: o chip agora mostra **Posts-Automaticos**.

Cuidado para não escolher a pasta do **kit** (`Posts-Automaticos-Kit`). O kit fica só de consulta.

---

## 6. O modo de permissão (o mais importante desta tela)

O Claude pode criar arquivos, rodar programas e abrir sites. O modo de permissão diz o que ele faz sozinho e o que ele pergunta antes.

Clique no chip do modo (embaixo da caixa) para trocar.

| Modo | O que faz | Quando usar |
| --- | --- | --- |
| **Manual** (Manual; em versões antigas, "Pedir permissões") | Pergunta antes de **tudo**: criar ou mudar arquivo, rodar programa. | Se você quer ver cada passo. Dá muito clique. |
| **Aceitar edições** (Accept edits) | Cria e muda arquivos **dentro da pasta do projeto** sem perguntar. Ainda pergunta antes de rodar programas, abrir sites, instalar coisas ou mexer fora da pasta. | **O recomendado no curso.** |
| **Planejar** (Plan) | Só lê e propõe um plano. Não muda nada. | Quando você quer só ver o que ele faria. |
| **Auto** (Auto) | Faz quase tudo sozinho, com uma checagem de segurança por trás. Só aparece em algumas contas. | Quando você já confia no fluxo. Não é preciso no curso. |
| **Ignorar permissões** (Bypass permissions) | Não pergunta nada. | **Não use.** |

**Use "Aceitar edições".** O app lembra o modo escolhido para cada pasta.

### Quando o Claude pede licença

Aparece um cartão na conversa perguntando se ele pode fazer algo (por exemplo, rodar um programa ou abrir um site). As opções costumam ser:

- **Permitir uma vez** (Allow once): só desta vez.
- **Sempre permitir** (Always allow): não pergunta de novo para essa mesma coisa.
- **Negar** (Deny): não deixa.

Leia o que ele quer fazer. Se fizer sentido com o que você pediu, permita. Se não entender, clique em **Negar** e pergunte: "o que é isso e por que você precisa?".

Um caso especial: quando o Claude grava na pasta escondida `.claude` (onde ficam as skills), o app **sempre** pergunta, mesmo no "Aceitar edições". Escolha a opção que permite editar a pasta `.claude` **nesta sessão**.

### Parar o Claude no meio

- Aperte **Esc** ou clique no botão de parar.
- Ou escreva a correção e aperte **Enter**: ele lê sem parar o que está fazendo.

---

## 7. O modelo

O chip do modelo mostra duas coisas. No exemplo `Opus 5.5 Extra`:

- **Opus 5.5** é o modelo (qual Claude responde).
- **Extra** é o nível de esforço: quanto ele pensa antes de responder. Mais esforço, respostas mais caprichadas, mas gasta mais do limite do plano.

Para o curso, deixe o modelo que já vem escolhido. Se o limite do plano estiver acabando rápido, baixe o esforço ou escolha um modelo mais leve no mesmo chip.

---

## 8. Arrastar um arquivo para o Claude

É assim que você usa as receitas do kit.

1. Deixe o app do Claude aberto, com a pasta do projeto escolhida.
2. Abra a pasta do kit: no Windows, pelo **Explorador de Arquivos**; no Mac, pelo **Finder**.
3. Clique no arquivo da receita (por exemplo, `01-comece-aqui.md`), segure e **arraste até a caixa de mensagem** do Claude. Solte.
4. O arquivo aparece como um cartãozinho dentro da caixa.
5. Escreva `siga este arquivo` e aperte **Enter**.

Também funciona pelo **+** da caixa: clique, escolha anexar arquivo e selecione a receita.

Dá para usar o mesmo jeito com **prints** (imagens): arraste o print para mostrar ao Claude o que você quer.

---

## 9. As tarefas agendadas

São os pedidos que o Claude faz sozinho no horário marcado (o radar das 7h, os posts das 8h, a arte das 13h). Você não precisa criar à mão: as receitas pedem para o Claude criar, e ele te pergunta antes.

Onde ver:

- Na barra lateral, clique em **Mais** e depois na página das **tarefas agendadas** (Scheduled). Em algumas versões ela aparece direto na barra lateral.
- O grupo **Tarefas agendadas ativas**, na lista da barra lateral, mostra cada tarefa ligada. Clique numa para abrir a última vez que ela rodou.

Na página de uma tarefa você encontra:

| Botão | O que faz |
| --- | --- |
| **Executar agora** (Run now) | Roda a tarefa na hora, sem esperar o horário. |
| **Status: Ativa / Pausada** (Active / Paused) | Liga e desliga a tarefa sem apagar. |
| **Lápis (Editar)** (Edit) | Muda o texto, o horário, a pasta, o modo de permissão e o modelo. |
| **Histórico** (History) | Cada vez que rodou ou foi pulada, e por quê. Clique numa linha para ver o que o Claude fez. |
| **Sempre permitido** (Always allowed) | O que você já liberou para essa tarefa. |
| **Excluir** (Delete) | Apaga a tarefa. |

Os limites (importante):

- Só roda com o **app do Claude aberto** e o **computador ligado e acordado**. Se o computador estiver dormindo no horário, a tarefa é pulada. Quando ele acorda, o app roda **uma** vez a tarefa que perdeu.
- Para o computador não dormir sozinho: **Configurações > Este computador > Sistema > Manter o computador acordado** (Settings > This computer > System > Keep computer awake). Fechar a tampa do notebook ainda faz ele dormir.
- Cada tarefa usa o limite do seu plano.
- Se a tarefa pedir licença no meio e você não estiver lá, ela fica parada esperando. Por isso, depois de criar uma tarefa, clique em **Executar agora** e responda **Sempre permitir** em cada pedido. Das próximas vezes ela não pergunta mais.

---

## 10. Personalização: Conectores e Skills

Clique em **Personalização** (Customize) na barra lateral.

- **Conectores** (Connectors): ligam o Claude a outros apps. No curso, os dois são opcionais: o **Trello**, se você quiser um Trello de verdade além do quadro no computador (receita 05), e o **Magnific**, se você já assina (receita 09).
- **Skills**: os manuais que o Claude segue. As skills do curso ficam **dentro da pasta do seu projeto** (na pasta escondida `.claude/skills`). Para ver quais estão ligadas numa sessão, digite `/` na caixa de mensagem.

O **Claude in Chrome** (o Claude usando o seu Chrome) também aparece nos conectores, em **Configurações > Conectores**. A receita `02-liberar-acessos.md` liga ele com você.

---

## 11. Dicas que poupam dor de cabeça

- **Uma receita, uma sessão.** Clique em **Criar** antes de arrastar cada receita.
- **Conversa muito longa** fica lenta e gasta mais. Abra uma sessão nova; o Claude lê o `CLAUDE.md` da pasta e sabe tudo de novo.
- **Arquivos que começam com ponto** (como `.claude` e `.env`) ficam escondidos. É normal. No Windows, mostre em **Explorador > Exibir > Mostrar > Itens ocultos**. No Mac, aperte `⌘ + Shift + .` (ponto) dentro da pasta.
- **Atualize o app** de vez em quando: no Mac, menu **Claude > Procurar Atualizações**; no Windows, menu **Ajuda > Procurar Atualizações** (Help > Check for Updates).

---

## Mapa rápido

| Quero... | Clico em... |
| --- | --- |
| Começar uma conversa nova | **+ Criar** |
| Trabalhar na pasta certa | Chip da pasta, embaixo da caixa |
| Que o Claude pergunte menos | Chip do modo > **Aceitar edições** |
| Mandar uma receita | Arrastar o `.md` para a caixa + `siga este arquivo` |
| Ver as tarefas do dia | **Mais** > tarefas agendadas |
| Pausar uma tarefa | Página da tarefa > **Status** > Pausada |
| Ligar o Trello | **Personalização** > **Conectores** |
| Ver o que já liberei | Página da tarefa > **Sempre permitido** |
| Achar uma conversa antiga | **Procurar** |

## O que fazer agora

Crie as duas pastas que o `00-LEIA-PRIMEIRO.md` mostra (o kit em Documentos e a pasta vazia **Posts-Automaticos**). Abra uma sessão nova com a pasta **Posts-Automaticos**, modo **Aceitar edições**, e arraste o `01-comece-aqui.md`.
