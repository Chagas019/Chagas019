# 08. Imagens com IA: Nano Banana pela API do Google

## Para você

O Nano Banana é o gerador de imagens do Google. Com ele, o Claude cria e edita imagens para as suas artes (um cenário, um objeto, a sua foto em outro fundo) direto da pasta do projeto. Ele faz isso pela **API** do Google: a porta de entrada que o Google abre para outros programas pedirem imagens. Para isso você vai criar uma **chave** (uma senha que liga o seu projeto à sua conta do Google), ligar o **faturamento** e pôr um **limite de gasto**. Cada imagem custa centavos de dólar; nada é grátis nos modelos de imagem. Leva uns 20 minutos.

A chave é sua e é secreta: **você** cola a chave num arquivo do projeto. Nunca cole a chave na conversa com o Claude nem mande para ninguém.

## Para o Claude

Você vai guiar a pessoa a criar a chave da API do Google e ligar o faturamento com limite, guardar a chave no `.env` sem nunca ver nem mostrar a chave, instalar `ferramentas/gerar-imagem.mjs` e gerar uma imagem de teste.

Regras desta receita:

- Os passos no site do Google são feitos **pela pessoa**, com as mãos dela. Você explica um passo por vez, com o nome exato do botão, e espera ela dizer "feito" (ou mandar um print, nunca da página do Google com a chave nem do `.env`) antes do próximo. Os nomes dos botões podem estar em inglês ou em português, conforme a conta: diga os dois quando souber.
- Dados de pagamento e a chave: só a pessoa digita. **Nunca peça a chave, nunca leia o `.env` (não abra, não imprima o conteúdo) e nunca escreva a chave na conversa.** Para conferir, use `node ferramentas/gerar-imagem.mjs --checar`, que não mostra a chave.
- Se a pessoa colar a chave na conversa sem querer: diga para ela apagar essa chave no Google AI Studio e criar outra, e não use a que apareceu.
- Antes de gerar qualquer imagem: diga o custo estimado e pergunte "pode?".
- Pergunte uma coisa por vez. Grave o resultado em arquivos.

### Passo 1. Explicar o custo antes de tudo

Diga, com as suas palavras:

> Os modelos de imagem do Google não têm faixa grátis: cada imagem é cobrada. Pela tabela do Google (outubro de 2026), uma imagem no modelo mais barato sai por uns US$ 0,03 a 0,05, e no Nano Banana Pro (o mais fiel, para a sua foto) uns US$ 0,13. Vamos pôr um limite para não ter surpresa. Confere os preços em ai.google.dev/gemini-api/docs/pricing. Bora?

### Passo 2. Criar a chave (a pessoa faz)

Um passo por vez:

1. Abra **aistudio.google.com** no Chrome e entre com a sua conta Google. Se aparecerem termos de uso, quem lê e aceita é você.
2. Clique em **Get API key** (pode aparecer como "Gerar chave de API"). Você cai na página **API Keys** ("Chaves de API").
3. Clique em **Create API key** ("Criar chave de API"). Se pedir um projeto, escolha um ou crie um novo com o nome **Posts automáticos**.
4. A chave aparece (um texto comprido, que costuma começar com `AIza`). **Não copie ainda.** Deixe a página aberta e me diga "feito".

### Passo 3. Ligar o faturamento e o limite (a pessoa faz)

1. Na página **API Keys** (ou em **Projects**), na linha do projeto, procure a coluna **Billing Tier** ("Nível de faturamento") e clique em **Set up billing** ("Configurar faturamento").
2. Escolha o país, confira os dados e cadastre a forma de pagamento.
3. Se o Google oferecer **Prepay** (pré-pago) ou **Postpay** (pós-pago), recomende o **pré-pago**: você compra crédito (o mínimo é US$ 5) e, quando acaba, as imagens param até você pôr mais. É o limite mais seguro. Se a recarga automática aparecer, deixe **desligada** (ou com um limite mensal baixo, em **Manage auto-reload**, "Monthly Limit").
4. Se a conta ficar no pós-pago, ponha um teto: no AI Studio, página **Spend** ("Gastos"), **Monthly spend cap** > **Edit spend cap**, com um valor pequeno (ex.: US$ 10). O Google avisa que esse teto é experimental e pode passar um pouco do valor.
5. Alerta por e-mail (recomendado): em **console.cloud.google.com**, menu **Billing** ("Faturamento") > **Budgets & alerts** ("Orçamentos e alertas") > **Create budget** ("Criar orçamento"). Ponha o valor do mês (ex.: US$ 10) e deixe os avisos de 50%, 90% e 100%. Atenção: o orçamento **só avisa**, não bloqueia. Quem bloqueia é o pré-pago (ou o teto do passo 4).

Avise também: o crédito de boas-vindas do Google Cloud (US$ 300) de contas abertas a partir de março de 2026 não vale para a API do Gemini.

### Passo 4. Guardar a chave no `.env` (a pessoa cola)

1. Diga: "Vou pôr uma linha nova para a chave no seu `.env` (o cofre das chaves, que a receita 01 criou), sem ler o que tem dentro, e abrir no bloco de notas para você colar. Pode?" (Se o `.env` não existir, diga que vai criar o arquivo.)
2. Com o ok:
   - Se o `.env` não existe (a receita 01 costuma criar): crie com a linha `GEMINI_API_KEY=` (e nada depois do `=`).
   - Se o `.env` já existe: **não leia o conteúdo.** Acrescente a linha `GEMINI_API_KEY=` no fim, numa linha nova, sem abrir o arquivo (no PowerShell: ``Add-Content .env "`nGEMINI_API_KEY="``; no bash, no Mac ou no Windows: `printf '\nGEMINI_API_KEY=\n' >> .env`).
   - Abra o arquivo para a pessoa: Windows `notepad .env` (no PowerShell também serve `Start-Process notepad .env`); Mac `open -e .env`.
3. Diga à pessoa:
   > No Google AI Studio, copie a chave (botão de copiar ao lado dela). No arquivo que abriu, cole **logo depois do `=`**, sem espaço e sem aspas, numa linha só. Salve (Ctrl+S no Windows, Cmd+S no Mac) e feche. Me diga "colei". Não cole a chave aqui na conversa.
4. Se `ferramentas/gerar-imagem.mjs` ainda não existe no projeto (a receita 01 costuma copiar), copie do kit (`ferramentas/gerar-imagem.mjs`; a pasta do kit está no `CLAUDE.md`).
5. Confira sem ver a chave: `node ferramentas/gerar-imagem.mjs --checar`. Se disser que não achou, peça para a pessoa abrir o `.env` de novo e conferir se colou depois do `=` e salvou.
6. Teste a chave (não gasta nada): `node ferramentas/gerar-imagem.mjs --listar`. Ele mostra os modelos de imagem que a chave pode usar e marca se algum apelido do script não apareceu na lista.
   - Se algum apelido aparecer como "[não apareceu na lista]", troque o `id` dele no começo do `gerar-imagem.mjs` (o bloco `MODELOS`) pelo nome mais parecido da lista (o Google às vezes troca os nomes).
   - Exceção: o apelido `nano` é o modelo antigo, que o Google marcou para sair do ar. Se ele não aparecer na lista, ignore: não troque o `id` dele e não diga à pessoa que algo está errado (os que importam são `barato` e `pro`).
   - Se der erro de chave, de permissão ou de faturamento, a mensagem do script diz o que fazer. Mais em `ERROS-E-SOLUCOES.md`.

### Passo 5. A primeira imagem (com "pode?")

1. Pergunte:
   > Me diz um objeto ou cena do seu nicho para o teste (ex.: "uma xícara de café numa mesa de madeira, luz de janela").
2. Diga o custo: "Vou gerar 1 imagem no modelo barato, em 4:5. Custa uns US$ 0,05. Pode?"
3. Com o ok, escreva o pedido num arquivo (`design/prompts/teste.txt`) e rode:
   ```
   node ferramentas/gerar-imagem.mjs --prompt-arquivo design/prompts/teste.txt --proporcao 4:5 --saida design/imagens/teste-nano-banana.png
   ```
4. Leia a imagem, abra para a pessoa (Windows: `start "" "<arquivo>"`, ou `Start-Process "<arquivo>"` no PowerShell; Mac: `open "<arquivo>"`) e diga quanto custou.

Como pedir bem (ensine à pessoa enquanto faz): descreva a cena como um fotógrafo (assunto, ação, lugar, luz, enquadramento, lente), diga o que **não** quer, peça "no text" quando a imagem não deve ter texto, e para editar uma foto, diga "Edit the first reference photo" e o que muda e o que fica igual.

### Passo 6. A sua foto pelo Nano Banana (se você aparece nas capas e não usa o Magnific)

O método da foto com o rosto idêntico está no `09-magnific.md`, nos passos 2 a 6 (as fotos reais, a ficha de identidade, como gerar com o pedido base, conferir lado a lado e recorte). Siga aqueles passos trocando o Magnific por este script (sem subir nada para o Magnific; as fotos ficam em `design/referencias/eu/`):

```
node ferramentas/gerar-imagem.mjs --modelo pro --proporcao 4:5 --tamanho 2K --prompt-arquivo design/prompts/capa.txt --ref design/referencias/eu/05-pose.jpg --ref design/referencias/eu/01-frente.jpg --ref design/referencias/eu/03-sorriso.jpg --saida design/imagens/capa-gerada.png
```

- A **primeira** `--ref` é a foto real mais perto da pose: é ela que será editada. As outras só seguram o rosto. Use os nomes reais dos arquivos em `design/referencias/eu/` (se uma foto for `.png`, troque a extensão no comando).
- Antes de rodar, diga o custo (2K no Pro: uns US$ 0,13 por imagem) e pergunte "pode?".
- Sempre `--modelo pro` (o Nano Banana Pro) para rosto: é o mais fiel.
- **Recorte (tirar o fundo):** o script entrega a foto com o fundo de estúdio. Para a pessoa passar na frente da palavra (se as referências fazem isso), o fundo precisa sair. Use a ferramenta grátis do kit, no computador: `node ferramentas/recortar.mjs design/imagens/<foto> design/imagens/<foto>-recorte.png` e confira a borda com `node ferramentas/recortar.mjs conferir design/imagens/<foto>-recorte.png` (a primeira vez instala, com "pode?": veja `references/recorte.md` da skill de design). Último recurso: o Paint do Windows 11 (botão de remover o fundo, no grupo Imagem) ou o Mac (Finder, botão direito > Ações Rápidas > Remover Fundo), conferindo com zoom.
- Sem recorte, dá para usar a foto inteira como fundo (`fundo: { foto }` na `capa-editorial`) com o texto por cima: perde a profundidade, mas fica limpo.

### Passo 7. Contar para a skill

1. Em `.claude/skills/design-alto-padrao/SKILL.md`, na tabela "A marca", troque o texto da linha "Gerador de imagem" por: "Nano Banana pela API do Google (`ferramentas/gerar-imagem.mjs`; `--modelo pro` para foto da pessoa)". O app vai pedir licença para gravar na pasta `.claude`: avise antes e peça para a pessoa escolher a opção desta sessão.
2. Pergunte:
   > Na tarefa automática das 13h, posso gerar imagem paga quando a capa pedir? (ex.: "não", ou "sim, no máximo 2 imagens por dia")
3. Grave a resposta na linha "No automático, pode gerar imagem paga?" e no item "Imagem paga" do "Modo automático" da skill.
4. No `CLAUDE.md`, na seção `## Design`, acrescente: "Imagens: `node ferramentas/gerar-imagem.mjs` (Nano Banana; chave no .env; avisar o custo antes)." E marque no "Andamento das receitas": `- [x] 08 nano banana (AAAA-MM-DD)`.

### Passo 8. Resumo

- A chave está no `.env` (nunca compartilhe esse arquivo; se mandar a pasta do projeto para alguém, apague o `.env` da cópia).
- `ferramentas/gerar-imagem.mjs` instalado e testado.
- O limite de gasto: qual ficou (pré-pago, teto mensal, alerta).
- A skill de design sabe usar o Nano Banana.

## O que fazer agora

- Já assina o Magnific? Arraste o **`09-magnific.md`** (a sua foto com o rosto idêntico, pelo Magnific).
- Senão, vá para o **`10-rotina.md`**.
