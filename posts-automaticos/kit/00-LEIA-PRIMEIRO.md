# Leia primeiro

Bem-vindo ao kit do mini curso **Posts automáticos com Claude**.

Este arquivo é para você ler com calma, antes de tudo. Ele explica o que você vai montar, o que precisa ter, em que ordem seguir e quanto custa.

---

## O que há de novo nesta versão

A parte de arte ficou mais forte. O estilo continua sendo o seu: o que mudou é o quanto o Claude enxerga nas suas referências e o cuidado antes de te mostrar a arte.

- **Leitura do estilo com medida.** Uma ferramenta mede cada capa que você mandou: as cores, as margens, o que está nítido e o que está desfocado, os planos, de onde vem a luz, a vinheta e o grão.
- **Profundidade.** Se as suas referências têm, a arte ganha planos de verdade: o fundo, o assunto nítido e o que passa perto da câmera, fora de foco.
- **Carrossel infinito.** A imagem que continua de um card para o outro, com a emenda certinha.
- **Recortes novos.** Além de tirar o fundo, dá para recortar quadro e cartaz, separar várias peças de uma foto e continuar um braço que acabava no meio.
- **Conferência antes de mostrar.** O Claude mede a arte pronta (margem, leitura, foco, emenda) e só te mostra com zero erro.

**Já montou o seu projeto com a versão anterior?** Não comece de novo. Abra o **`ATUALIZAR-O-KIT.md`**: ele troca as ferramentas sem mexer no seu estilo, nos seus posts nem nas suas lições. Leva uns 20 minutos.

---

## O que você vai montar

Uma pasta no seu computador onde o Claude trabalha para você todo dia:

1. **Aprende o seu estilo.** Ele te entrevista, lê o seu Instagram e grava o seu jeito de escrever e de mostrar.
2. **Procura assunto quente.** Toda manhã ele olha Google Notícias, Google Trends, YouTube, Reddit e os perfis que você admira, e anota o que está em alta no seu nicho.
3. **Escreve os posts.** Ele pega o melhor assunto do dia e escreve o post no seu estilo: capa, slides, legenda e o "Comenta PALAVRA".
4. **Põe tudo num quadro** (tipo Trello), com colunas: Ideias, Texto para aprovar, Aprovado, Pronto para postar, Postado.
5. **Faz a arte** em alto padrão, depois que você aprova o texto.

Um dia normal, depois de tudo montado:

| Hora | Quem faz | O quê |
| --- | --- | --- |
| 7h | Claude, sozinho | Procura os assuntos quentes do dia |
| 8h | Claude, sozinho | Escreve o post e deixa no quadro para você aprovar |
| Quando der | **Você** | Lê, pede ajuste ou aprova (uns 10 minutos) |
| 13h | Claude, sozinho | Faz a arte do que você aprovou |
| Quando quiser | **Você** | Posta no Instagram |

**Nada é postado sozinho.** Você sempre aprova e você mesmo posta.

---

## O que você precisa

Marque cada item antes de começar:

- [ ] **Plano pago do Claude: Pro ou Max.** A parte do Claude que usamos (a aba Code do app) não existe no plano grátis. Preços em [claude.com/pricing](https://claude.com/pricing).
- [ ] **Um computador Windows ou Mac.** Windows 10 ou mais novo. Mac com macOS 13 (Ventura) ou mais novo.
- [ ] **Google Chrome** instalado, com o seu **Instagram logado** nele.
- [ ] **Uma conta no Instagram** (a do perfil que você quer fazer crescer).
- [ ] **Computador ligado e app do Claude aberto nos horários das tarefas** (7h, 8h e 13h), e o Chrome aberto para o radar das 7h. Podem ficar minimizados. Com o computador desligado ou dormindo, a tarefa daquele horário não roda na hora.
- [ ] **Tempo para montar:** de 3 a 4 horas no total, sem as receitas opcionais (08 e 09). Dá para dividir em vários dias.

Não precisa saber programar. Não precisa abrir terminal. Você vai arrastar arquivos e responder perguntas.

Programas que precisam ser instalados (o Claude sempre pede licença antes):

- O **Node.js**, um programa gratuito que transforma o modelo de arte em imagem. No Windows, o Claude instala (se não der, ele te guia para instalar pelo site). No Mac, o Claude instala se o computador já tiver o Homebrew (um instalador de programas); se não tiver, **você** instala, com o Claude te guiando clique a clique.
- O **puppeteer**, que "fotografa" a arte em imagem e confere a arte pronta (ele baixa um navegador só dele, de algumas centenas de MB). Quem instala é o Claude, na receita de estilo (03) ou na de design (07).
- O **onnxruntime** e o **sharp** (uns 300 MB), que medem as suas referências e tiram o fundo das suas fotos no seu computador, sem mandar nada para lugar nenhum. Quem instala é o Claude, junto com o puppeteer.
- Dois "cérebros" que essas ferramentas baixam uma vez só, cada um com o seu "pode?": o do **recorte** (uns 930 MB, na primeira foto que precisar) e o de **profundidade** (99 MB, opcional: sem ele tudo funciona, só não sai a leitura medida dos planos).

---

## Onde guardar o kit

1. Descompacte o kit que você baixou.
   - **Windows:** clique com o botão direito no arquivo `.zip`, escolha **Extrair tudo** e, na janela que abrir, clique em **Extrair**.
   - **Mac:** dê dois cliques no arquivo `.zip`.
2. Mova a pasta **Posts-Automaticos-Kit** para a sua pasta **Documentos** (arraste a pasta até **Documentos**, na lateral da janela).
3. Ainda em **Documentos**, crie uma pasta nova, vazia, chamada **Posts-Automaticos**. É a pasta do seu projeto: tudo o que o Claude fizer fica nela.
   - **Windows:** clique com o botão direito num espaço vazio da pasta Documentos, escolha **Novo** > **Pasta** e digite o nome.
   - **Mac:** clique com o botão direito num espaço vazio da pasta Documentos, escolha **Nova Pasta** e digite o nome.

Fica assim:

```
Documentos/
  Posts-Automaticos-Kit/     o kit (as receitas). Não mexa nele.
  Posts-Automaticos/         o seu projeto (começa vazia)
```

---

## Como usar uma receita (o jeito de "arrastar o .md")

Cada arquivo numerado do kit (`01-comece-aqui.md`, `02-liberar-acessos.md`...) é uma **receita**: um texto escrito para o Claude seguir, passo a passo.

1. Abra o app do Claude, na aba **Code**, com a pasta **Posts-Automaticos** escolhida (o `guia-da-tela.md` mostra onde fica cada coisa).
2. Abra a pasta do kit no seu computador (Explorador de Arquivos no Windows, Finder no Mac).
3. **Arraste** o arquivo da receita para a caixa de mensagem do Claude.
4. Escreva `siga este arquivo` e aperte **Enter**.
5. O Claude faz a parte dele e te pergunta o que só você sabe, **uma pergunta de cada vez**. Responda com as suas palavras.
6. Antes de instalar, agendar ou gastar dinheiro, ele explica e pergunta "pode?". Você decide.

Não conseguiu arrastar? Escreva na caixa: `leia o arquivo 03-meu-estilo.md do kit e siga` (troque pelo nome da receita).

Dica: comece cada receita numa **sessão nova** (botão **Criar**, no alto da barra lateral). Fica mais leve e o Claude não se confunde.

---

## A ordem (receitas e aulas)

Siga nesta ordem. Cada receita termina dizendo qual é a próxima.

| Ordem | Aula | Arquivo | O que faz | Tempo |
| ---: | --- | --- | --- | --- |
| 1 | 1.1 | `00-LEIA-PRIMEIRO.md` | Este arquivo | 5 min |
| 2 | 1.2 | `guia-da-tela.md` | Instalar o app do Claude e conhecer a tela | 15 min |
| 3 | 1.3 | `01-comece-aqui.md` | Montar a pasta do projeto e instalar o que falta | 15 min |
| 4 | 1.4 | `02-liberar-acessos.md` | Ligar o Claude no Chrome, as tarefas agendadas e as permissões | 20 min |
| 5 | 2.1 a 2.3 | `03-meu-estilo.md` e `exemplos-de-correcao.md` | Entrevista, leitura do seu Instagram e a sua skill de estilo | 40 a 60 min |
| 6 | 3.1 | `04-radar.md` | O radar de assuntos quentes (todo dia às 7h) | 20 min |
| 7 | 3.2 | `05-quadro.md` | O quadro de conteúdo | 15 min |
| 8 | 3.3 | `06-posts-do-dia.md` | Os posts do dia (todo dia às 8h) | 20 min |
| 9 | 4.1 a 4.4 | `07-design.md`, `licoes-de-design.md`, `como-dar-feedback.md` | A arte em alto padrão (todo dia às 13h) | 40 a 50 min |
| 10 | 5.1 | `08-nano-banana.md` | Imagens com IA pelo Google (opcional) | 20 min |
| 11 | 5.2 | `09-magnific.md` | Sua foto com o rosto idêntico (opcional) | 20 min |
| 12 | 6.1 | `10-rotina.md` | O dia no automático e a revisão da semana | 10 min |
| Sempre | 6.2 | `ERROS-E-SOLUCOES.md` | O que fazer quando algo trava | quando precisar |
| Só quem já tinha o projeto | | `ATUALIZAR-O-KIT.md` | Trazer as novidades desta versão para um projeto já montado | 20 min |

Somando, sem as opcionais: de 3 a 4 horas. Com a 08 e a 09, uns 40 minutos a mais.

Depois de montado, o seu trabalho por dia fica em **10 a 15 minutos**: ler, aprovar e postar.

---

## Quanto custa

| O quê | Precisa? | Custo |
| --- | --- | --- |
| Claude Pro ou Max | **Sim** | Mensalidade do plano ([claude.com/pricing](https://claude.com/pricing)). As tarefas do dia usam o limite do seu plano. Ler sites pelo Chrome gasta mais limite que uma conversa comum. Se o limite acabar com frequência no Pro, o Max dá mais folga. |
| Google Chrome e a extensão Claude in Chrome | Sim | Grátis (a extensão usa o mesmo plano do Claude) |
| Node.js | Sim | Grátis |
| Recorte de fundo no computador (`ferramentas/recortar.mjs`) | Opcional | Grátis (baixa um modelo de uns 930 MB, uma vez só) |
| Medir as referências, ler a profundidade, medir a capa ao lado das referências e conferir a arte (`ler-referencia.mjs` com o `ler-texto.mjs`, `profundidade.mjs`, `teste-de-estilo.mjs`, `conferir.mjs`) | Sim (a profundidade é opcional) | Grátis. Tudo roda no seu computador (o modelo de profundidade tem 99 MB) |
| Nano Banana (imagens do Google) | Opcional | Pago por imagem. Pela tabela oficial do Google, de cerca de US$ 0,03 a US$ 0,24 por imagem, conforme o modelo e o tamanho ([ai.google.dev/gemini-api/docs/pricing](https://ai.google.dev/gemini-api/docs/pricing), conferida em 23/10/2026). Precisa de faturamento ativo na conta do Google. O Claude sempre avisa antes de gastar. |
| Magnific | Opcional | Serviço pago à parte (veja o `09-magnific.md`) |

---

## As regras de ouro

1. **Nada vai para o Instagram sem você.** O Claude escreve e faz a arte. Quem aprova e posta é você.
2. **O Claude nunca digita a sua senha.** Se um site pedir login, ele para e pede para você entrar.
3. **O arquivo `.env` guarda chaves.** Nunca mande para ninguém, nem em print.
4. **Correção vira regra.** Quando o Claude errar o seu jeito, diga por quê. A correção vira regra na sua skill, e ele passa a seguir (o `exemplos-de-correcao.md` mostra como).
5. **Travou?** Abra o `ERROS-E-SOLUCOES.md`. Cada problema tem uma frase pronta para colar no Claude.

---

## Palavras que você vai ouvir

| Palavra | O que é |
| --- | --- |
| **Pasta do projeto** | A pasta `Posts-Automaticos`. O Claude só trabalha dentro dela. |
| **Sessão** | Uma conversa com o Claude, ligada a uma pasta. Você pode abrir quantas quiser. |
| **Receita** | Um arquivo `.md` do kit que você arrasta para o Claude seguir. |
| **Skill** | Um manual que o Claude segue sempre que faz uma tarefa (por exemplo, escrever no seu estilo). Fica dentro do seu projeto. |
| **Card** | Um arquivo de texto que representa um post no quadro. |
| **Tarefa agendada** | Um pedido que o Claude faz sozinho, no horário marcado, com o app aberto e o computador ligado. |
| **Conector** | A ligação do Claude com outro app (Chrome, Trello...). |

---

## O que fazer agora

Abra o `guia-da-tela.md`, instale o app do Claude e conheça a tela. Depois, arraste o `01-comece-aqui.md`.
