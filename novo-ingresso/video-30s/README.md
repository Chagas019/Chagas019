# Novo Ingresso para Acampamentos — vídeo de demonstração (30 s)

Roteiro da **página 15 do Guia Mestre** ("O vídeo que vai na primeira resposta"), em formato vertical 1080×1920, 30 fps.

| Tempo | Cena | Fala (legenda) |
|---|---|---|
| 00–06 s | Celular: ficha, camiseta **M**, envio | "Aqui o campista preenche a pré-inscrição e informa o tamanho da camiseta." |
| 06–14 s | Secretaria: mesma ficha → **Selecionar** | "A equipe recebe a ficha e decide quem segue para a próxima etapa." |
| 14–22 s | Pagamento: pedido enviado → confirmado (sem cobrança) | "Depois da seleção, a equipe encaminha o pedido de pagamento e acompanha a confirmação." |
| 22–30 s | Lista + check-in → entrada registrada | "Na chegada, a equipe confere a inscrição e registra a entrada." |

- `novo-ingresso-demo-30s.mp4` — vídeo pronto (sem narração; a legenda explica cada cena, faixa de áudio muda para você gravar a voz por cima).
- `index.html` — fonte animada (abra no navegador para ver em loop).
- `gravar.js` — regera o MP4: `node gravar.js . quadros 30` e depois
  `ffmpeg -framerate 30 -i quadros/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 novo-ingresso-demo-30s.mp4`.

Seguindo o kit: selo "Publicidade | Parceria com o Novo Ingresso" do primeiro ao último quadro, tela marcada "DEMONSTRAÇÃO", registro fictício, contato mascarado, nenhuma cobrança real, tenda 02 Orgânica e assinatura completa do Novo Ingresso em momentos distintos, fonte Outfit.

**Antes de enviar:** as telas são ilustrativas. O guia pede gravar as telas reais da edição de demonstração (conta de teste). Use este vídeo como guia de gravação/rascunho ou peça aprovação da equipe do Novo Ingresso antes de usá-lo como está.
