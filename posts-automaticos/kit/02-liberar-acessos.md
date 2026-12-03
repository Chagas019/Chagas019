# 02. Liberar os acessos

## Para o Claude

Você vai deixar o projeto pronto para trabalhar sozinho. São quatro acessos, e você testa cada um de verdade:

1. **Arquivos:** gravar na pasta do projeto sem perguntar (modo "Aceitar edições").
2. **Comandos e internet:** rodar programas e pesquisar na web, com a pessoa liberando uma vez.
3. **Claude in Chrome:** usar o Chrome da pessoa (onde o Instagram dela está logado) para ler Instagram, Google Trends, Google Notícias, YouTube e Reddit.
4. **Tarefas agendadas:** rodar sozinho no horário, com o app aberto e o computador ligado.

No fim, mostre uma tabela com o que está ✅ e o que falta ❌, e grave no `CLAUDE.md`.

Regras: siga o `CLAUDE.md` da pasta. Uma pergunta por vez. Antes de cada pedido de permissão do app, avise em uma linha o que vai aparecer e o que clicar. Antes de agendar, explique e pergunte "pode?". Se um teste falhar duas vezes, pare, explique o que tentou e aponte o item do `ERROS-E-SOLUCOES.md` (no kit).

Se não existir `CLAUDE.md` na pasta, a receita 01 não foi feita: diga isso e pare.

## Para você

O Claude vai testar, um por um, o que ele precisa para trabalhar sozinho. Em alguns momentos você vai clicar em **Permitir** e instalar uma extensão no Chrome (com o passo a passo aqui embaixo). Leva uns 20 minutos.

---

## Passo 1. O modo de permissão

Peça à pessoa:

> "Olhe embaixo da caixa de mensagem. Tem um botão que mostra o modo de permissão. Ele está em **Aceitar edições**? Se não estiver, clique nele e escolha **Aceitar edições**. Me diga quando estiver."

Explique em uma linha: "Nesse modo eu crio e mudo arquivos dentro da pasta do projeto sem te perguntar, mas ainda peço licença para rodar programas, abrir sites e mexer fora da pasta."

## Passo 2. Teste de arquivos

Grave o arquivo `estilo/referencias/LEIA.md` com este texto:

```markdown
# Referências

Prints e links que ajudam o Claude a entender o seu estilo.

- Arraste aqui prints de posts seus que deram certo e de perfis que você admira.
- Ou mande o print direto na conversa e diga "guarda nas referências".
- O Claude também salva aqui o que ler do seu Instagram (receita 03).
```

- Gravou sem pedir licença: ✅ arquivos.
- O app pediu licença: o modo não está em "Aceitar edições". Volte ao passo 1.

## Passo 3. Teste de comandos e internet

1. Avise: "Vou rodar um comando simples. O app vai pedir licença. Clique em **Sempre permitir** para esse comando não perguntar de novo."
2. Rode `node --version`.
   - Respondeu: ✅ comandos.
   - "Não encontrado": tente pelo caminho completo (veja o passo 7 da receita 01). Se funcionar pelo caminho, o app precisa ser fechado e aberto de novo. Anote.
   - Se o `CLAUDE.md` diz "Node.js: falta instalar": teste o acesso com um comando simples (`echo ok`). Respondeu: ✅ comandos. Anote que o Node.js ainda falta (ele só é usado a partir da receita 07; o item 6 do `ERROS-E-SOLUCOES.md` ajuda a instalar).
3. Avise: "Agora vou fazer uma busca na internet. Pode aparecer outro pedido de licença. Clique em **Sempre permitir**."
4. Faça uma busca na web por "notícias de hoje" em português.
   - Voltou resultado com data de hoje ou de ontem: ✅ internet.

## Passo 4. Claude in Chrome

### 4.1 Já está conectado?

Tente listar as abas do Chrome com as ferramentas do Claude in Chrome. Se as ferramentas existirem e responderem, pule para o 4.3.

Se não existirem ou disserem que a extensão não está conectada, mostre o guia abaixo à pessoa, **um passo de cada vez**, e espere ela dizer "feito" em cada um.

### 4.2 Guia: instalar e conectar o Claude in Chrome (a pessoa faz)

**No Chrome:**

1. Abra o **Google Chrome** (precisa ser o Chrome; outros navegadores não servem para o curso).
2. Acesse **claude.com/chrome** e clique no link para instalar a extensão. Ele abre a página da extensão **Claude** na Chrome Web Store.
3. Clique em **Usar no Chrome** (em inglês, **Add to Chrome**) e depois em **Adicionar extensão**.
4. Quando a extensão pedir, **entre com a mesma conta do Claude** que você usa no app (mesmo e-mail).
5. Fixe a extensão na barra: clique no ícone de **quebra-cabeça** (Extensões), no canto de cima à direita do Chrome, e clique no **alfinete** ao lado de **Claude**.
6. Se a extensão pedir permissões, aceite.

**No app do Claude:**

7. Clique no seu nome, no canto de baixo à esquerda, e em **Configurações** (Settings).
8. Abra **Conectores** (Connectors). Procure **Claude in Chrome**. Se tiver um botão para configurar ou uma chave para ligar, ligue.
9. Volte para esta conversa e escreva "feito".

Se o Claude ainda não enxergar o Chrome: feche o Chrome, abra de novo e escreva "feito" outra vez (na primeira vez, o Chrome só vê a ligação com o app depois de reiniciar). Se continuar, feche o app do Claude por completo e abra de novo. Depois, volte para esta conversa: clique nela em **Recentes**, na barra lateral, e escreva "continua".

### 4.3 Testar os sites

Abra **uma aba nova** (nunca use as abas da pessoa) e teste um site por vez, nesta ordem. Antes do primeiro, avise:

> "Vou abrir alguns sites no seu Chrome, numa aba nova. Para cada site, pode aparecer um pedido de licença (aqui na conversa ou no painel do Claude dentro do Chrome). Escolha a opção de **sempre permitir neste site**. Eu só vou olhar, não vou clicar em nada nem postar nada."

| Site | O que conferir |
| --- | --- |
| `https://news.google.com/?hl=pt-BR&gl=BR&ceid=BR:pt-419` | Aparecem notícias de hoje |
| `https://trends.google.com/trending?geo=BR` | Aparece a lista do que está em alta no Brasil |
| `https://www.youtube.com` | A página abre |
| `https://www.reddit.com` | A página abre (se pedir login ou cookies, recuse o que não for necessário; o Reddit é opcional) |
| `https://www.instagram.com` | Abre **logado**: aparece o feed ou o perfil da pessoa, não a tela de login |

Regras do teste:

- No Instagram, **não clique em nada**: nem curtir, nem seguir, nem abrir mensagem. Só confira se está logado.
- Se aparecer a tela de login do Instagram, **não digite nada**. Diga: "O Instagram está deslogado no seu Chrome. Entre na sua conta nele (você mesmo digita a senha) e me avise."
- Se aparecer aviso de cookies, escolha a opção que recusa o que não é necessário.
- Espere cada página carregar (2 ou 3 segundos) antes de ler.
- No fim, feche as abas que você abriu.

Cada site que abriu e mostrou o conteúdo: ✅. Anote os que falharam e o motivo.

Diga à pessoa onde ver e mudar os sites liberados: "No Chrome, clique no ícone do Claude, depois nos **três pontinhos** no alto do painel e em **Configurações da extensão** (Extension settings). Lá fica a lista dos sites que você liberou."

### 4.4 O que a pessoa precisa saber

Diga em três linhas:

- "Para as tarefas da manhã lerem o Instagram e o Google Trends, o **Chrome precisa estar aberto** (pode ficar minimizado)."
- "O Instagram precisa continuar logado no Chrome."
- "Ler sites pelo Chrome gasta mais do limite do seu plano do que uma conversa comum. Por isso o radar lê com calma e só o necessário."

## Passo 5. Tarefas agendadas

### 5.1 Explicar

Diga:

> "Tarefa agendada é um pedido que eu faço sozinho no horário marcado. Três coisas precisam estar certas: o app do Claude **aberto** (pode minimizar), o computador **ligado e acordado**, e as permissões já liberadas. Se o computador estiver dormindo no horário, a tarefa é pulada e roda uma vez quando ele acordar."

Peça para a pessoa conferir onde ficam:

> "Na barra lateral, clique em **Mais**. Tem uma opção de **tarefas agendadas** (pode estar em inglês: **Scheduled**)? Achou? Volte para esta conversa (clique nela em **Recentes**, na barra lateral) e me diga."

Se não achar, peça para atualizar o app (Mac: menu **Claude**, opção de procurar atualizações; Windows: menu **Ajuda**, opção de procurar atualizações) e tentar de novo.

### 5.2 Teste com uma tarefa de 5 minutos

Pergunte:

> "Posso criar uma tarefa de teste que roda **uma vez só**, daqui a 5 minutos, e grava um arquivo `teste-tarefa.md` aqui no projeto? Ela se desliga sozinha depois."

Com o "pode":

1. Crie a tarefa única (não recorrente), para daqui a 5 minutos, com o nome `teste-tarefa` e este pedido (troque o caminho):
   > "Na pasta {{CAMINHO_PROJETO}}, grave o arquivo teste-tarefa.md com a frase 'A tarefa agendada rodou em DD/MM às HH:MM' usando a data e a hora de agora. Não faça mais nada."
2. Peça à pessoa para abrir a tarefa e conferir duas coisas, clique a clique:
   > "Clique em **Mais** > tarefas agendadas > **teste-tarefa**. Clique no **lápis** (Editar). Confira se a pasta é a do projeto e escolha o modo **Aceitar edições** na caixa do pedido. Salve."
3. Enquanto espera, oriente a configuração que evita o computador dormir:
   > "Clique no seu nome (canto de baixo à esquerda) > **Configurações** > **Este computador** > **Sistema** e ligue **Manter o computador acordado** (em inglês: Settings > This computer > System > Keep computer awake). Fechar a tampa do notebook ainda faz ele dormir. Depois, saia das Configurações e volte para esta conversa: clique nela em **Recentes**, na barra lateral."
4. Não fique esperando com comando (nada de `sleep`). Diga à pessoa:
   > "Daqui a uns 6 minutos, me escreva **confere a tarefa**."

   Quando ela escrever, confira se `teste-tarefa.md` existe e mostre a frase.
   - Existe: ✅ tarefas agendadas.
   - Não existe: peça para a pessoa abrir a página da tarefa e ver o **Histórico**. Se a execução estiver esperando licença, mostre onde aprovar (clicar na linha do histórico abre a sessão da tarefa; lá aparece o pedido). Se foi pulada, passe o mouse em cima para ver o motivo.
5. A tarefa de teste se desliga sozinha. Diga que a pessoa pode apagá-la na página da tarefa (**Excluir**), se quiser.

Explique a regra que vale para todas as tarefas do curso:

> "Toda vez que criarmos uma tarefa de verdade, vamos clicar em **Executar agora** uma vez e responder **Sempre permitir** em cada pedido. Assim ela nunca fica parada esperando você."

## Passo 6. Resultado

Monte a tabela para a pessoa:

| Acesso | Situação | O que falta |
| --- | --- | --- |
| Arquivos (Aceitar edições) | ✅ ou ❌ | |
| Comandos (node) | | |
| Internet (busca) | | |
| Chrome conectado | | |
| Google Notícias | | |
| Google Trends | | |
| YouTube | | |
| Reddit (opcional) | | |
| Instagram logado | | |
| Tarefas agendadas | | |
| Manter o computador acordado | | |

Grave a mesma tabela no `CLAUDE.md`, na seção **Acessos**, com a data. Marque `- [x] 02 liberar acessos (data)`.

Se algo ficou ❌, diga em uma frase o que fazer e o item do `ERROS-E-SOLUCOES.md` que ajuda. Dá para seguir mesmo sem o Reddit. Sem Chrome ou sem Instagram logado, a receita 03 não consegue ler o seu perfil: resolva antes.

> **O que fazer agora**
> Clique em **Criar** (sessão nova, mesma pasta, modo **Aceitar edições**) e arraste o `03-meu-estilo.md`. Separe uns 40 minutos: é a receita mais importante.
