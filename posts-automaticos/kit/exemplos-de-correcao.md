# Exemplos de correção: como ensinar o seu estilo ao Claude

## Para o Claude

Se a pessoa arrastar este arquivo, ela quer corrigir um texto que você escreveu. Faça assim:

1. Pergunte qual texto (se não estiver claro) e o que não soou como ela.
2. Se a correção vier vaga ("não gostei", "muda isso"), ajude com **uma** pergunta e opções: "O que não soou como você: o tom, uma palavra, o tamanho, o gancho, o final ou o assunto?"
3. Pergunte se vale **só para este texto** ou **para sempre**.
4. Se for para sempre, escreva a regra em uma linha, no imperativo, mostre e peça o ok.
5. Com o ok, grave em `.claude/skills/meu-estilo/references/licoes.md`, no formato de lá. Avise antes que o app pode pedir licença para gravar na pasta `.claude`, se ela ainda não foi liberada nesta sessão (se pedir, escolher a opção desta sessão). Se a lição mexe numa lista de `estilo/voz.md` (palavras, emojis, fórmulas), atualize lá também.
6. Reescreva o texto com a regra e passe no teste da voz da skill `meu-estilo`.

## Para você

O Claude aprende rápido, mas só aprende o que você explica. "Não gostei" ele conserta uma vez. "Isso não sou eu **porque**..." ele grava como regra na sua skill e passa a seguir. Este arquivo mostra como corrigir do jeito que funciona.

---

## A frase mágica

> **"Isso não sou eu porque [o motivo]. Eu falaria assim: [o seu jeito]. Vale [só aqui / para sempre]."**

Três partes:

1. **O motivo.** O que está errado: o tom, uma palavra, o tamanho, o gancho, o final, o assunto, um fato.
2. **O seu jeito.** Um exemplo de como você diria. Vale mais que mil explicações.
3. **Até onde vale.** Só neste post, ou para sempre?

Quando vale para sempre, o Claude mostra a regra que entendeu ("Vou gravar: nunca use 'clientes', use 'pacientes'. Está certo?"). Você confirma, e ele grava na sua skill de estilo.

---

## Correção ruim x correção boa

| Tipo | Correção ruim | Correção boa |
| --- | --- | --- |
| **Tom** | "Não gostei." | "Isso não sou eu porque ficou formal. Eu nunca digo 'é fundamental'. Eu falaria 'olha, isso aqui muda tudo'. Para sempre." |
| **Palavra** | "Muda essa palavra." | "Troca 'clientes' por 'pacientes'. Sou nutricionista, falo sempre 'pacientes'. Para sempre." |
| **Tamanho** | "Tá muito grande." | "Os slides estão com 4 linhas. Os meus posts que deram certo têm no máximo 2 linhas por slide. Para sempre: até 2 linhas." |
| **Gancho** | "O gancho tá fraco." | "'5 dicas de cabelo' é genérico. Comigo funciona gancho de erro: 'Você está lavando o cabelo errado'. Usa mais essa fórmula." |
| **Emoji** | "Menos emoji." | "No máximo 2 emojis por legenda, sempre no fim da frase. E nunca 🚀 nem 💯. Para sempre." |
| **Final (chamada)** | "Muda o final." | "Eu não falo 'link na bio'. Eu falo 'me chama no direct escrito AVALIAÇÃO'. Para sempre." |
| **Assunto** | "Não quero esse assunto." | "Não posto sobre dieta da moda, porque o meu trabalho é justamente contra isso. Põe nos assuntos proibidos." |
| **Fato** | "Isso tá errado." | "O preço não é R$ 97, é R$ 147. Só neste post. E, para sempre: confira o preço no `estilo/perfil.md` antes de escrever." |
| **Com quem fala** | "Ficou estranho." | "Eu falo com uma pessoa ('você'), nunca com 'vocês' ou 'galera'. Para sempre." |
| **Promessa** | "Exagerou." | "Não posso prometer resultado em 7 dias: o conselho da minha profissão não deixa. Para sempre: nunca prometa prazo de resultado." |
| **Humor** | "Sem graça." | "A piada ficou forçada. Eu brinco comigo mesma, nunca com o seguidor. Ex.: 'eu também já passei protetor só no nariz, tá?'. Para sempre." |
| **Ritmo** | "Tá cansativo." | "Tem frase demais começando com 'E'. Eu escrevo frase curta, tipo story: 'Testei. Não funcionou. Te conto por quê.' Só neste post." |

Repare: a correção boa sempre tem **o motivo** e, quase sempre, **um exemplo**.

---

## Exemplos de vários nichos

**Advogada (direito do consumidor):**
> "Isso não sou eu porque ficou cheio de juridiquês: 'outrossim', 'consoante'. Eu explico como se fosse para a minha mãe. Eu falaria: 'Comprou e veio com defeito? Você tem 30 dias para reclamar. Anota aí.' Para sempre."

**Barbearia:**
> "Ficou muito sério. A gente fala que nem conversa de cadeira de barbeiro: 'Ô, esse degradê aqui é o que mais sai no sábado.' E sempre chama o seguidor de 'parceiro'. Para sempre."

**Confeitaria:**
> "Não uso 'delícia' nem 'irresistível', todo mundo usa. Eu descrevo o que a pessoa sente: 'aquele recheio que escorre quando corta'. Para sempre."

**Designer:**
> "O gancho ficou de professor. Os meus que bombam são polêmica com virada: 'Nunca contrate um designer' e no fim vira o contrário. Usa mais essa fórmula."

**Personal trainer:**
> "Tira 'shape dos sonhos'. Eu falo de saúde e de rotina possível, não de corpo perfeito. Para sempre: nada de promessa de corpo."

**Dentista:**
> "Não posso mostrar antes e depois de paciente no post, é regra do conselho. Troque por ilustração ou explicação. Para sempre."

---

## Corrigir com print ou com referência

**Com print:** arraste o print para a caixa de mensagem e diga o que quer dele.

> "Olha esse post meu (print). Repara que a capa tem só 4 palavras e uma delas é gigante. Quero as capas assim. Para sempre."

**Com referência de outro perfil:** mande o link e diga **o que** você quer copiar e o que **não** quer.

> "Olha esse post do @fulano. Quero esse ritmo de frase curta e o jeito de terminar com pergunta. **Não** quero o assunto nem o visual dele."

O Claude usa a referência para entender o padrão, nunca para copiar o texto de ninguém.

---

## Só neste post ou para sempre?

| Use "só neste post" quando... | Use "para sempre" quando... |
| --- | --- |
| É um dado deste assunto (preço de hoje, data da aula) | É o seu jeito de falar (palavra, tom, gíria, emoji) |
| Você só não gostou desta frase | O erro já apareceu antes |
| É uma exceção ("hoje pode ser mais sério, o assunto é triste") | É uma regra da sua profissão, da sua marca ou do seu público |

Na dúvida, diga "para sempre". Dá para desfazer depois: "esquece a lição do emoji".

---

## O que o Claude grava

Cada lição para sempre vira um bloco assim, no arquivo de lições da sua skill:

```
## 2026-10-23: chamada do direct

- **Ana disse:** "Eu não falo 'link na bio'. Eu falo 'me chama no direct escrito AVALIAÇÃO'."
- **Regra:** Nunca use "link na bio". A chamada de venda é "me chama no direct escrito AVALIAÇÃO".
- **Antes:** "Agende pelo link na bio!"
- **Depois:** "Me chama no direct escrito AVALIAÇÃO que eu te explico como funciona."
```

O Claude lê todas as lições antes de escrever qualquer coisa. Quanto mais lições boas, mais o texto sai com a sua cara já na primeira vez.

---

## Erros comuns ao corrigir

1. **Corrigir dez coisas de uma vez.** Ele acerta umas e esquece outras. Corrija duas ou três por vez, as mais importantes primeiro. Tem uma lista maior? Numere e peça: "duas ou três por vez, me mostra depois de cada rodada".
2. **Reescrever o texto inteiro sem dizer por quê.** Ele usa o seu texto, mas não aprende a regra. Diga o motivo.
3. **Corrigir no gosto do dia.** Se hoje você quer formal e amanhã informal, ele fica perdido. Quando mudar de ideia de verdade, diga: "mudei: agora quero assim, para sempre".
4. **Esquecer de dizer "para sempre".** Sem isso, a correção vale só para aquele texto.
5. **Aceitar o que não é você para não dar trabalho.** Cada "tá bom, pode ser" ensina errado. Corrigir agora poupa trabalho todo dia depois.

## Frases prontas

```
Isso não sou eu porque [motivo]. Eu falaria assim: [exemplo]. Vale para sempre.
```

```
Me mostra todas as lições que você já gravou do meu estilo, em uma lista curta.
```

```
Esquece a lição sobre [assunto]. Mudei de ideia: agora [nova regra]. Atualiza a skill.
```
