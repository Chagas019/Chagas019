# 10. A rotina: o dia no automático

## Para o Claude

Esta receita tem duas partes. Quando a pessoa arrastar este arquivo:

1. **Check-up do automático** (sempre): confira as tarefas agendadas e os arquivos de hoje, e mostre uma tabela simples do que rodou, do que falhou e do que fazer.
2. **Revisão da semana** (quando a pessoa pedir "revisão da semana", ou se for sexta, sábado ou domingo e ela aceitar): os passos estão na parte "Revisão da semana", mais abaixo.

No fim, ofereça (com "pode?") a tarefa semanal opcional que prepara a revisão.

Regras: siga o `CLAUDE.md` da pasta. Uma pergunta por vez. No Instagram, só leitura. Nada é apagado.

## Para você

Aqui está como o seu dia funciona depois de tudo montado, como saber se as tarefas rodaram, como pausar e como fazer a revisão da semana. Leia com calma uma vez. Depois, arraste este arquivo para o Claude sempre que quiser um check-up ou a revisão da semana.

---

## O seu dia

| Hora | Quem | O que acontece | Onde você vê |
| --- | --- | --- | --- |
| 7h | Claude (tarefa **Radar 7h**) | Procura os assuntos quentes do seu nicho | `radar/` (arquivo com a data de hoje) |
| 8h | Claude (tarefa **Posts do dia 8h**) | Escreve o post do dia no seu estilo | Coluna **Texto para aprovar** do `quadro.html` |
| Quando der | **Você** | Lê e escreve "aprovo o card N", "ajusta o card N: ..." ou "descarta o card N" | Na conversa com o Claude |
| 13h | Claude (tarefa **Arte 13h**) | Faz a arte dos cards aprovados | Coluna **Pronto para postar** |
| Quando quiser | **Você** | Posta no Instagram (veja "Levar a arte para o celular", logo abaixo) e escreve "postei o card N" | Coluna **Postado** |

O seu trabalho por dia: uns 10 a 15 minutos.

### Para as tarefas rodarem sozinhas

Antes de dormir (ou antes de sair de manhã), confira:

- [ ] **Computador ligado.** Notebook: na tomada e com a tampa aberta (com a tampa fechada ele dorme).
- [ ] **App do Claude aberto.** Pode ficar minimizado. Fechado, nada roda.
- [ ] **Chrome aberto**, com o **Instagram logado**. Sem o Chrome, o radar faz só a parte das notícias.
- [ ] **Manter o computador acordado** ligado: no app, clique no seu nome (canto de baixo à esquerda) > **Configurações** > **Este computador** > **Sistema** (em inglês: Settings > This computer > System > Keep computer awake).

Se o computador estava desligado ou dormindo no horário, a tarefa é pulada. Quando você ligar, o app roda **uma vez** a que perdeu (por isso, às vezes, o radar "das 7h" aparece às 10h).

### Levar a arte para o celular

A arte fica no computador, na pasta do projeto: `posts/` > a pasta do post (o card no `quadro.html` mostra o nome dela, com a data e o assunto) > `arte/`. As imagens já estão na ordem do carrossel (`01.png`, `02.png`...). A legenda pronta para copiar está no `legenda.md`, na mesma pasta do post. Escolha o jeito mais fácil para você:

1. **Postar pelo computador.** Abra o Meta Business Suite (ou o próprio instagram.com) no Chrome, crie o post e escolha as imagens da pasta `arte/`, na ordem. Não precisa passar nada para o celular.
2. **Google Drive ou iCloud.** Copie a pasta `arte/` para o Google Drive (ou para o iCloud Drive, no Mac). No celular, abra o app do Drive (ou o app Arquivos, no iPhone), salve as imagens na galeria e poste pelo Instagram.
3. **AirDrop (Mac e iPhone).** Selecione as imagens da pasta `arte/`, clique com o botão direito, escolha **Compartilhar** > **AirDrop** e escolha o seu iPhone.
4. **WhatsApp para você mesmo.** Mande as imagens numa conversa só sua (pelo WhatsApp do computador). Envie como **documento** para não perder qualidade. No celular, abra cada imagem e salve.

Para a legenda: peça ao Claude "me mostra a legenda do card N", copie e mande junto pelo mesmo caminho.

---

## Como saber se rodou

Do jeito mais fácil para o mais completo:

1. **Abra o `quadro.html`.** Tem card novo de hoje em "Texto para aprovar"? Então o radar e os posts rodaram.
2. **Olhe a pasta `radar/`.** Tem um arquivo com a data de hoje?
3. **No app:** na barra lateral, o grupo **Tarefas agendadas ativas** mostra cada tarefa. Clique numa para ver a última vez que rodou.
4. **Na página da tarefa** (barra lateral > **Mais** > tarefas agendadas > clique na tarefa): o **Histórico** mostra cada execução. Se uma foi pulada, pare o mouse em cima para ver o motivo (computador dormindo, outra tarefa rodando...).
5. **Pergunte ao Claude:** arraste este arquivo, ou escreva "as tarefas de hoje rodaram?".

Se uma tarefa ficou **parada esperando licença**, abra a execução (clique na linha do Histórico), responda **Sempre permitir** e ela continua. Das próximas vezes não pergunta mais.

---

## Pausar, mudar e voltar

| Quero... | Faça |
| --- | --- |
| Pausar uma tarefa | Página da tarefa > **Status** > **Pausada**. Ou escreva ao Claude: "pausa a tarefa do radar". |
| Pausar tudo (férias) | Pause as três tarefas do dia (e a da revisão, se tiver). Na volta, mude o Status para **Ativa**. Ou: "pausa todas as tarefas até dia 15". |
| Mudar o horário | "Muda o radar para 6h30" (o Claude muda) ou o **lápis** (Editar) na página da tarefa. |
| Mudar os dias | "Posts do dia só de segunda a sexta." |
| Rodar fora de hora | Página da tarefa > **Executar agora**. |
| Pular um dia | Não precisa fazer nada. Se não aprovar, o card só espera na coluna 2. |
| Gastar menos limite do plano | Peça: "deixa o radar mais curto" ou troque o modelo da tarefa por um mais leve no **lápis** (Editar). |

---

## A revisão da semana

Uma vez por semana (sexta ou domingo), 20 minutos. É o que faz o sistema ficar cada vez mais com a sua cara.

**Como fazer:** abra uma sessão nova, arraste este arquivo e escreva `revisão da semana`.

### Passos para o Claude

1. **O que foi postado.** Leia os cards de `quadro/5-postado/` dos últimos 7 dias. Para cada um, pegue os números: pergunte à pessoa, ou leia pelo Claude in Chrome no perfil dela, com calma (curtidas e comentários de cada post; se ela for a dona da conta e quiser, ela pode te dizer também salvamentos e compartilhamentos, que só aparecem no app do Instagram). Calcule `curtidas + 3 × comentários` de cada post e compare com a referência do perfil: mediana de curtidas + 3 × mediana de comentários (seção "Números" de `estilo/perfil.md`).
2. **O que deu certo.** Mostre o melhor e o pior post da semana e o motivo provável (gancho, formato, assunto, horário). Pergunte se a pessoa concorda. Com o ok, atualize em `estilo/voz.md` a tabela de fórmulas de gancho (exemplo real e número novo).
3. **As lições.** Leia `.claude/skills/meu-estilo/references/licoes.md`. Se houver lições repetidas ou que se contradizem, mostre e pergunte qual vale. Com o ok, junte ou risque (avise que o app vai pedir licença para gravar na pasta `.claude`).
4. **As referências.** Abra, com calma, os perfis de referência (os de `estilo/perfil.md` e `radar/fontes.md`). Algum parou de postar ou mudou de assunto? Sugira trocar. Sugira até 2 perfis novos que apareceram nos radares da semana. Só muda com o ok.
5. **O radar.** Veja quais assuntos do radar viraram post. Fonte que não trouxe nada em 2 semanas: sugira tirar. Termo novo que apareceu muito: sugira pôr. Atualize `radar/fontes.md` com o ok.
6. **O quadro.** Card parado há mais de 3 dias em "Texto para aprovar": pergunte se aprova, ajusta ou descarta. Card há mais de 3 dias em "Pronto para postar": lembre de postar. Ideia com mais de 30 dias: pergunte se manda para `quadro/arquivo/`. Atualize o `quadro.html`.
7. **A rotina.** Pergunte uma coisa: "Quer mudar algo na rotina (horário, dias, formatos, quantidade)?" Se sim, ajuste as tarefas e a skill `posts-do-dia`.
8. **Grave** `estilo/revisoes/AAAA-MM-DD.md`:

```markdown
# Revisão da semana de DD/MM a DD/MM

- Posts publicados: N. Engajamento médio: N (mediana do perfil: N).
- Melhor: #N "[título]" (N). Por quê: ...
- Pior: #N "[título]" (N). Por quê: ...
- Lições novas ou mudadas: ...
- Referências: ...
- Radar: ...
- Rotina: ...
- Para a semana que vem: [1 a 3 decisões]
```

9. Termine com as 3 decisões da semana em 3 linhas.

---

## A tarefa da revisão (opcional)

Depois do check-up, pergunte:

> "Quer que eu prepare a revisão da semana sozinho, todo domingo às 18h? Eu deixo um rascunho com os números e as sugestões em `estilo/revisoes/`. Você só lê e responde as perguntas na segunda. Usa uma parte do limite do plano. Pode?"

Com o "pode", crie a tarefa recorrente:

- **Nome (id):** `revisao-semanal` · **Título:** `Revisão da semana` · **Horário:** domingo às 18h (`0 18 * * 0`)
- **Descrição:** `Rascunho da revisão da semana em estilo/revisoes/`
- **Pedido** (troque `{{CAMINHO_PROJETO}}` e `{{NOME}}`):

```
Tarefa: rascunho da revisão da semana de {{NOME}}.
Pasta do projeto: {{CAMINHO_PROJETO}}

1. Leia o CLAUDE.md da pasta do projeto e siga as travas dele.
2. Leia o arquivo 10-rotina.md na pasta do kit (o caminho está no CLAUDE.md) e faça os passos 1, 2, 5 e 6 da "Revisão da semana" só como sugestão: não mude estilo/voz.md, radar/fontes.md, as lições nem o quadro.
3. Grave tudo em estilo/revisoes/AAAA-MM-DD-rascunho.md, com as perguntas que {{NOME}} precisa responder no fim.
4. Só leitura no Instagram e nos sites. Não poste, não curta, não comente, não digite senha.
```

Depois, o mesmo de sempre: na página da tarefa, confira a pasta, escolha **Aceitar edições** no lápis (Editar), clique em **Executar agora** e responda **Sempre permitir** em cada pedido. Anote a tarefa no `CLAUDE.md`.

---

## Check-up do automático (para o Claude)

1. Liste as tarefas agendadas: nome, se está ativa ou pausada, próxima execução e última execução.
2. Para cada tarefa do curso (radar, posts do dia, arte e, se houver, revisão), veja as últimas execuções: rodou, foi pulada (e por quê) ou ficou esperando licença.
3. Confira os arquivos de hoje: `radar/` de hoje existe? Card criado hoje em `quadro/2-texto-para-aprovar/`? Cards novos em `quadro/4-pronto-para-postar/`?
4. Confira os acessos rápidos: o Chrome responde? O Instagram está logado (abra numa aba nova, olhe e feche)?
5. Mostre a tabela:

| Tarefa | Situação | Última vez | Próxima | O que fazer |
| --- | --- | --- | --- | --- |
| Radar 7h | ✅ rodou / ⚠️ pulada / ⏸️ pausada / ❌ esperando licença | | | |

6. Para cada ⚠️ ou ❌, diga em uma frase o que fazer e aponte o item do `ERROS-E-SOLUCOES.md`.
7. Marque no `CLAUDE.md`: `- [x] 10 rotina (data)` (na primeira vez).

> **O que fazer agora**
> Se tudo está ✅: nada. Amanhã às 8h tem post novo para aprovar. Se algo travou, abra o `ERROS-E-SOLUCOES.md`. E guarde um horário fixo na semana para a revisão.
