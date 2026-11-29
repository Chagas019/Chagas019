# Bíblia Quest — o universo dos desafios bíblicos

Site de jogos bíblicos católicos que roda direto no navegador (feito para celular). HTML, CSS e JavaScript puros: não precisa de build nem de dependências.

## Como abrir

```bash
cd biblia-quest
python3 -m http.server 8000   # abra http://localhost:8000
```

Para publicar, basta servir a pasta `biblia-quest/` em qualquer hospedagem estática (GitHub Pages, Vercel, Netlify…).

## O que já funciona de verdade

| Recurso | Situação |
|---|---|
| 6 minijogos (Quem Sou Eu?, Corrida Contra o Tempo, Encontre as Pistas, Complete o Versículo, Mistério Bíblico, Sobreviva ao Desafio) | ✅ jogáveis |
| XP, níveis com títulos, moedas, medalhas, 18 conquistas, histórico | ✅ salvos no navegador |
| Fases desbloqueáveis (6 cenas, 7 casos) | ✅ |
| Combo/sequência com multiplicador e bônus de moedas | ✅ |
| Desafios do dia (iguais para todos no mesmo dia) e dias seguidos | ✅ |
| Lojinha de moedas: eliminar alternativas, congelar tempo, revelar objeto, continuar | ✅ |
| Vários jogadores no mesmo aparelho, ranking local e ranking de equipes | ✅ |
| Duelo no mesmo aparelho (mesmas perguntas para os dois) | ✅ |
| Código de desafio (mesmas perguntas em qualquer aparelho) | ✅ |
| Sons sintetizados (liga/desliga), confete, animações | ✅ |
| Contas, ranking global, sincronização entre aparelhos | ⚙️ código pronto, **depende de configurar o Supabase** |
| Salas online em tempo real | 🚧 só a estrutura do banco (`rooms`, `room_players`) |

Enquanto o servidor não estiver configurado, as telas online dizem isso claramente — nenhum jogador fictício é exibido.

## Ativar o servidor online (Supabase)

1. Crie um projeto em supabase.com.
2. No SQL Editor, rode `supabase/schema.sql` (tabelas + regras de segurança RLS).
3. Em Authentication → URL Configuration, adicione o endereço do site em *Redirect URLs* (o login é por link no e-mail).
4. Preencha `config.js` com a URL do projeto e a chave pública (*anon/publishable*).

Limitação conhecida: a pontuação é calculada no navegador; para competições oficiais, valide-a numa Edge Function.

## Conteúdo

Tudo em `js/data.js`: 25 personagens, 70 perguntas, 18 de verdadeiro/falso, 8 linhas do tempo, 24 versículos, 6 cenas e 7 mistérios — cada item com referência bíblica e explicação. Segue a Bíblia Católica (73 livros), incluindo os deuterocanônicos (Tobias, Judite, Macabeus, Sabedoria, Eclesiástico, Baruc e as partes gregas de Ester e Daniel). Os versículos seguem a tradição das traduções católicas em português; as lacunas ficam em palavras que não mudam entre as edições.

Para acrescentar perguntas, copie um item do mesmo formato. Em múltipla escolha, a **primeira** alternativa é a correta (o jogo embaralha).
