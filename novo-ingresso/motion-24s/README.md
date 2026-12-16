# Motion design — Novo Ingresso para Acampamentos (24 s)

Mesma estrutura, ritmo e linguagem do motion de referência (SaaS em 3D, cenas claras/escuras, pílulas inclinadas, órbita, linha do tempo, "tudo isso", tablet, pontos → check, pílula final), nas cores, fonte e textos do kit Novo Ingresso. Vertical 1080×1920, 60 fps, sem trilha (faixa muda).

| Tempo | Cena |
|---|---|
| 0–1,2 s | Logo Novo Ingresso abre e sobe com desfoque |
| 1,2–5,6 s | Pílulas 3D digitando: inscrições, seleção, pagamentos, camisetas, check-in |
| 5,6–7,4 s | Órbita: símbolo Novo Ingresso no centro, módulos girando |
| 7,4–9,6 s | "Mais controle": quadro Ficha → Seleção → Pagamento → Check-in |
| 9,6–11,2 s | Cartão em destaque: "Da ficha à chegada · 4 etapas" |
| 11,2–13 s | Linha do tempo 1–4: Pré-inscrição, Seleção, Pagamento, Check-in |
| 13–14,4 s | Vidro "Situação das inscrições · exemplo" (números fictícios) |
| 14,4–16,2 s | "tudo isso" com rabisco e ícones flutuando |
| 16,2–18,4 s | Tablet 3D: Novo Ingresso para Acampamentos |
| 18,4–19,6 s | Logo com traço |
| 19,6–21,6 s | Pontos ligados → ícone → check |
| 21,6–24 s | Pílula "Mande VÍDEO no direct" + logo |

Escolhas para seguir o kit: selo "Publicidade | Parceria com o Novo Ingresso" do início ao fim; nenhuma promessa de economia/resultado (no lugar do "35%" da referência entram as "4 etapas"); números marcados como exemplo; no fim, a chamada "Mande VÍDEO no direct" em vez de endereço do site (o kit pede para não usar os endereços públicos como link de atribuição).

Regerar: `DUR=24 node gravar.js . quadros 60` e `ffmpeg -framerate 60 -i quadros/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 motion-novo-ingresso-24s.mp4`.
