# Episódio 1: O Garoto que Sonhava Alto

**Sinopse.** Kenzo Arashi é o único aluno de Hoshimura que não consegue acender uma lanterna. No dia em que reprova outra vez e perde um duelo em segundos, as luzes da fronteira começam a morrer. Algo que se alimenta de chamas desce para a vila, e o garoto que só sabe apagar é o único capaz de enfrentá-lo.

**Tema:** o que parece defeito pode ser uma função que ninguém entendeu. **Duração bruta:** 8 min 19 s. **Formato:** 16:9, 15 cenas.

## Como produzir as cenas

1. Aprove as folhas dos personagens e dos cenários da bíblia.
2. Para cada cena, monte uma **folha de referência** 16:9 no GPT Image 2.6 com o texto abaixo, anexando os personagens indicados e o cenário.
3. No **Kling 4.5** (modo *director*), envie a folha como `start_image` e cole o prompt da cena, com a duração indicada.
4. Faça primeiro o rascunho em 480p. Só finalize em 1080p o que aprovar.
5. Corte o início, em que a folha aparece por um instante. Cada cena perde cerca de meio segundo.


**Folha de referência da cena (troque as partes em MAIÚSCULAS)** (GPT Image 2.6, 16:9, 2K)

```text
Anime reference sheet for an animated film: one picture, 16:9, on a plain light warm-grey background (#E9E7E2), no texture. Clean confident line art, flat cel shading with hard-edged shadows.

Draw every character and the place from the attached pictures, and nothing else:
- LEFT COLUMN, 40% of the width: one row per character, in this order: PERSONAGENS DA CENA. Each row has three views left to right: full body from the front, full body from the back, face and shoulders close-up.
- RIGHT SIDE, 60% of the width, full height, bleeding to the top, bottom and right edges: CENÁRIO E HORÁRIO DA CENA, wide view at eye level, completely empty of people.
- All full-body figures are drawn to one scale so their heights compare; feet visible. Neutral standing pose.
- Keep each one's face, hair, skin tone, body type, every clothing piece, colour, mark and carried item exactly as shown in the attached pictures.
- No text of any kind anywhere on the sheet.
```


**Sobre as falas:** os prompts pedem português do Brasil, mas o guia do estúdio foi testado com japonês e inglês. Teste a cena 5 em rascunho. Se a pronúncia falhar, mantenha a imagem e duble depois. **A trilha entra na montagem**, por isso os prompts pedem áudio sem música.

## Cena 1. A noite em que o céu caiu

**Local e hora:** praça antiga de Hoshimura, noite, quinze anos antes. **Referências:** Hayato, Mio, Dragão, praça.

**Descrição visual.** Fileiras de lanternas morrem uma a uma, como se alguém soprasse a vila. Acima do vale, uma forma imensa encobre as estrelas. No peito dela, um coração dourado rachado.

**Ação e movimentação.** Hayato corre contra o vento até Mio, que protege o bebê enrolado no lenço azul. O Dragão não ataca, ele despenca. O casal finca as mãos no chão e o selo se abre. Um caco dourado se solta do coração e entra no peito do bebê. A luz engole os pais.

**Diálogos**

- **HAYATO** (ofegante, olhando para cima): "Ele não está atacando, Mio. Ele está caindo."
- **MIO** (firme, medo só nos olhos): "Então a gente segura."
- **HAYATO** (voz falhando): "E o Kenzo?"
- **MIO** (sorri chorando): "Sonha alto, meu amor."

**Câmera.** Abre em detalhe na lanterna, sobe em grua até o Dragão, mergulha até o casal e termina junto ao rosto do bebê.
**Expressões.** Hayato passa do pânico à decisão. Mio sorri para o filho não ver medo.
**Efeitos sonoros.** Papel estalando, vento grave, batida de coração gigante, silêncio total, choro.
**Trilha.** Coral feminino sem palavras e um taiko lento. Corta seco na luz.


**Prompt da cena 1. A noite em que o céu caiu** (Kling 4.5, 38 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Paper snapping, deep wind, one giant heartbeat; full silence at the white light, then a baby crying.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: HAYATO, MIO, DRAGON. Right side: the old village square at night. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

38-second hand-drawn anime film drama: at night two young parents hold a wounded falling dragon away from their village and vanish, leaving their baby.

CHARACTERS. HAYATO: man, spiky black hair, brown strands, burnt-orange coat; hoarse voice. MIO: woman, long black hair, pearl-grey robes, blue scarf; gentle voice. DRAGON: colossal starless-black dragon, broken antlers, cracked golden heart; silent. The baby is wrapped in Mio's blue scarf. No blood.

EDITING. 12 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. The parents look up and left to right, the dragon falls right to left. Deep night throughout, dark starry sky, lit only by orange lanterns and the gold heart.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Deep blue and black night, orange lanterns, bright blue scarf, flat gold light. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-2.5s) Hard cut from the sheet straight into CLOSE, PUSH-IN: a round paper lantern sways, its flame shrinks to a thread and dies; smoke curls toward the dark street behind it.
2 (2.5-5s) HIGH ANGLE, fast TRACKING down the street: lanterns die one after another toward the square, darkness running ahead of the camera to the stone well.
3 (5-9s) EXTREME LOW ANGLE, CRANE UP: over the red gate a vast antlered shape of starless black blots out the stars, a cracked golden heart beating in its chest; ash falls like snow.
4 (9-13s) MEDIUM, HANDHELD: Hayato bursts through falling ash and skids to one knee by the well, eyes on the sky. HAYATO: "Ele não está atacando, Mio. Ele está caindo."
5 (13-16s) CLOSE, slow PUSH-IN: Mio's hair whips across her face as she tightens the blue scarf around the baby, jaw set. MIO: "Então a gente segura."
6 (16-19s) STEEP HIGH ANGLE: she lays the bundle in a basket beside the well, both parents drop and slam their palms on the stones; a ring of thin gold lines races outward.
7 (19-22s) DUTCH ANGLE, HANDHELD: the wind drags them backwards, their hands stay down. Hayato turns his face to the basket, voice breaking. HAYATO: "E o Kenzo?"
8 (22-26s) LOW ANGLE WIDE, PUSH-IN: the dragon's body crashes against the shining ring and stops above the square; its huge tired eye opens, not angry; a splinter of gold breaks from its heart and drops.
9 (26-29s) EXTREME CLOSE-UP, LOCKED: the gold splinter falls into the blue scarf and melts into the baby's chest without a sound; the tiny hand closes.
10 (29-33s) CLOSE, slow PUSH-IN: Mio leans over the basket, tears on her cheeks, smiling so he will not see fear; white light rises behind her. MIO: "Sonha alto, meu amor."
11 (33-35.5s) OVER-THE-SHOULDER past the basket, PULL-BACK: the light folds inward like paper, taking dragon, Hayato and Mio with it; ash hangs, then drops.
12 (35.5-38s) TOP-DOWN, slow CRANE DOWN: the empty dark square, the basket, the baby crying in the blue scarf, and one single lantern beside him still burning, its flame leaning toward him.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 2. Entrega expressa

**Local e hora:** rua principal, manhã clara, hoje. **Referências:** Kenzo, Goro, rua e praça.

**Descrição visual.** Um carrinho cheio de lanternas desce a ladeira sem freio. Em cima, um garoto de jaqueta laranja escura.

**Ação e movimentação.** Kenzo freia com o tênis, que solta fumaça. Desvia de galinhas, atravessa um varal e sai com uma fronha na cabeça. Goro, na praça, para o carrinho com uma mão sem largar a colher. Kenzo voa e cai sentado no tanque de lavar legumes.

**Diálogos**

- **KENZO** (gritando, rindo de nervoso): "Sai da frente! Freio quebrado! Freio MUITO quebrado!"
- **GORO** (calmíssimo): "Bom dia, Kenzo."
- **KENZO** (encharcado, orgulhoso): "Cheguei adiantado?"
- **GORO** (prova a sopa): "Pra amanhã, sim."

**Câmera.** Presa no carrinho, rente às rodas, panorâmica-chicote e parada brusca na mão de Goro.
**Expressões.** Kenzo alterna terror e diversão. Goro não muda de rosto.
**Efeitos sonoros.** Rodas batendo na pedra, galinhas, pano rasgando, água.
**Trilha.** Shamisen acelerado com bateria leve. Para de repente quando o carrinho para.


**Prompt da cena 2. Entrega expressa** (Kling 4.5, 34 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Wheels hammering on stone, chickens, tearing cloth, a big splash; brief silence when the cart stops.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, GORO. Right side: the steep village street and square in the morning. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

34-second hand-drawn anime film comedy chase: a boy rides a brakeless lantern cart down a steep village street until his big friend stops it with one hand.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. GORO: huge, brown topknot, olive sleeveless coat, iron pot; slow, soft voice. Goro stirs a soup pot. Villagers are background only. No blood.

EDITING. 12 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Kenzo and the cart move left to right downhill, Goro faces right to left. Clear early morning throughout, low warm sun.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Cream paper lanterns, dark timber, green valley, pale blue sky, dark-orange jacket. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-2s) Hard cut from the sheet straight into CLOSE, FLOOR CAMERA TRACKING: a wooden cart wheel hammers over the stones, a snapped brake rope whipping beside it, a lantern bouncing past the lens.
2 (2-5s) LOW ANGLE, BODY CAMERA on the cart: Kenzo clings to the front rail above a heap of paper lanterns, hair blown flat, grinning in terror. KENZO: "Sai da frente! Freio quebrado!"
3 (5-7s) EXTREME CLOSE-UP, HANDHELD: his sneaker jams against the road as a brake, the orange sole smoking; the heel skips twice and slips off.
4 (7-10s) POV of Kenzo, fast PUSH-IN: the street rushes up, villagers leap into doorways, a flock of chickens explodes into feathers straight at the camera.
5 (10-12.5s) CLOSE, HANDHELD: Kenzo spits out a feather and sees something ahead, his pupils shrinking. KENZO: "Freio MUITO quebrado!"
6 (12.5-15.5s) FOREGROUND FRAME through a clothes line, WHIP PAN: the cart rips through white sheets; he comes out the other side wearing a pillowcase like a hood, arms swimming.
7 (15.5-18s) HIGH ANGLE, fast CRANE DOWN: the street ends in the round square; far below, Goro stands beside the well stirring a pot, his back to the cart.
8 (18-20.5s) MEDIUM, PUSH-IN: without turning his head Goro puts one open palm behind him; the cart slams into it and stops dead, lanterns jolting forward in a wave.
9 (20.5-23s) LOW ANGLE WIDE, WHIP PAN: Kenzo keeps flying, spins once in the air over Goro's head, and drops bottom-first into a shallow vegetable-washing trough; a wall of water.
10 (23-26s) CLOSE, LOCKED: Goro lifts the spoon, water dripping from his topknot, completely calm. GORO: "Bom dia, Kenzo."
11 (26-30s) MEDIUM, slow PUSH-IN: Kenzo sits soaked in the trough with a radish on his head, thumb up, chest proud. KENZO: "Cheguei adiantado?"
12 (30-34s) OVER-THE-SHOULDER past Kenzo, PULL-BACK: Goro tastes the soup, thinks, nods. GORO: "Pra amanhã, sim." The radish slides off and plops into the water as a last lantern rolls by.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 3. Onze e meia

**Local e hora:** oficina de Vó Tomoe, manhã. **Referências:** Kenzo, Vó Tomoe, oficina.

**Descrição visual.** Lanternas inacabadas pendem do teto como luas de papel. Pó de luz na janela redonda.

**Ação e movimentação.** Tomoe confere a entrega: falta meia lanterna. Ela amarra de novo a faixa azul de Kenzo com um cuidado que não combina com a bronca. Kenzo tenta acender a própria lanterna. Nada. Pelas costas dele, ela vira uma fotografia para baixo.

**Diálogos**

- **TOMOE** (braços cruzados): "Saíram doze lanternas. Chegaram quantas?"
- **KENZO** (esconde metade de uma nas costas): "Onze... e meia."
- **TOMOE** (seca): "Braço."
- **KENZO** (olhos brilhando): "Vó, quando eu for Guardião Supremo, compro um carrinho com freio."
- **TOMOE** (quase sorri): "Quando for Guardião, quero ver lavar a louça."
- **KENZO** (para a lanterna): "Hoje ela acende. Eu sinto."

**Câmera.** Quadros próximos e calmos. Foco nas mãos e na faixa.
**Expressões.** Tomoe é dura de frente e assustada quando ele não vê.
**Efeitos sonoros.** Bambu rangendo, pincel, pano dando nó, pássaros.
**Trilha.** Koto e flauta em volume baixo. Aqui nasce o tema de Tomoe, a canção de ninar que volta na cena 14.


**Prompt da cena 3. Onze e meia** (Kling 4.5, 33 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Creaking bamboo, cloth pulled into a knot, distant birds; quiet as the photograph is turned.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, TOMOE. Right side: the lantern workshop interior in the morning. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

33-second hand-drawn anime film warm comedy drama: an old lantern maker scolds the boy she raised, ties his armband, and hides a photograph from him.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. TOMOE: tiny old woman, white bun, round glasses, indigo apron; raspy voice. Nobody else anywhere. No blood.

EDITING. 10 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Kenzo looks left to right, Tomoe right to left. Soft morning sun through the round window throughout.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Cream paper, honey wood, indigo apron, dark-orange jacket, bright blue armband. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-3s) Hard cut from the sheet straight into CLOSE, slow PUSH-IN: a thin wet brush draws one black curve on a paper lantern, then stops in mid-air; the old hand holding it tightens.
2 (3-6.5s) MEDIUM, slow PUSH-IN: Tomoe turns from the worktable, brush pointed like a sword, lanterns swinging above her bun. TOMOE: "Saíram doze lanternas. Chegaram quantas?"
3 (6.5-10s) LOW ANGLE, HANDHELD: Kenzo stands dripping in the doorway, one hand behind his back, smile too wide. KENZO: "Onze... e meia." Half a crushed lantern drops behind his heels.
4 (10-12.5s) OVER-THE-SHOULDER past Kenzo: Tomoe closes her eyes, breathes out through her nose, and holds out an open hand. TOMOE: "Braço."
5 (12.5-16s) EXTREME CLOSE-UP, slow QUARTER ORBIT: her stained fingers untie the wet blue armband on his left arm and tie it again, slowly, smoothing the two short tails with her thumb.
6 (16-20.5s) CLOSE, slow PUSH-IN: Kenzo looks up through the round window, face lit, dreaming aloud. KENZO: "Vó, quando eu for Guardião Supremo, compro um carrinho com freio."
7 (20.5-24s) CLOSE two-shot in depth, Tomoe near, Kenzo behind: she pulls the knot tight, hiding a smile he cannot see. TOMOE: "Quando for Guardião, quero ver lavar a louça."
8 (24-28s) HIGH ANGLE, slow CRANE DOWN: Kenzo cups the small dark lantern from his hip in both hands and holds his breath over it; no spark. KENZO: "Hoje ela acende. Eu sinto."
9 (28-30.5s) FOREGROUND FRAME through hanging lanterns, TRACKING: he hooks it back on, grabs a rice ball and runs out through the bright door, paper lanterns spinning in his wake.
10 (30.5-33s) CLOSE, slow PUSH-IN: alone, Tomoe's smile fades; her hand turns a small framed photograph face down on the shelf and stays on it, trembling slightly.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 4. Quinta tentativa

**Local e hora:** salão da Academia do Pavio, meio-dia. **Referências:** Kenzo, Sumire, Kuroiwa, academia.

**Descrição visual.** Doze suportes de ferro em fila, e uma chama se acende em cada mão. Só a última lanterna continua escura.

**Ação e movimentação.** Todos acendem. Kenzo se concentra tanto que fica na ponta dos pés. Uma faísca surge, e então as outras chamas se inclinam na direção dele. Todas apagam juntas. Sumire percebe que elas não se apagaram: foram *puxadas*.

**Diálogos**

- **SUMIRE** (gentil): "Kenzo Arashi. Terceira tentativa."
- **KENZO** (estala os dedos): "Quinta, professora. Mas quem tá contando?"
- **KUROIWA** (carimba o papel): "Reprovado. De novo."
- **KENZO** (no escuro, tentando salvar): "Tecnicamente, eu apaguei todas. Isso vale alguma coisa?"

**Câmera.** Travelling pela fila de chamas. Quando elas se inclinam, a câmera inclina junto.
**Expressões.** Kenzo passa da concentração à alegria e à vergonha. Sumire fica pálida.
**Efeitos sonoros.** Chamas acendendo em sequência, sucção de ar, silêncio, carimbo.
**Trilha.** Percussão que cresce a cada chama. Uma nota grave invertida no apagão, primeira pista do tema do Dragão.


**Prompt da cena 4. Quinta tentativa** (Kling 4.5, 36 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Flames popping alight one by one, then a deep inward rush of air, total silence, a stamp thud.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, SUMIRE, KUROIWA. Right side: the academy hall at midday. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

36-second hand-drawn anime film school drama with comedy: a boy fails to light his lantern and instead makes every flame in the hall lean toward him and die.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. SUMIRE: woman, long brown braid, burgundy coat; warm, firm voice. KUROIWA: thin man, thin moustache, grey uniform, many medals; nasal voice. Other students in burgundy uniforms stay in the background. No blood.

EDITING. 11 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Kenzo looks left to right, Sumire and Kuroiwa right to left. Midday outside throughout; the shaded hall is lit by lanterns until shot 9, then dim blue daylight.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Burgundy, dark wood, grey uniform, orange flames as flat shapes, dark-orange jacket. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-2.5s) Hard cut from the sheet straight into CLOSE, TRACKING: a student's palm opens over an iron lantern and a small orange flame pops up; the camera slides on as the next one lights, and the next.
2 (2.5-6s) MEDIUM, slow PUSH-IN: Sumire walks along the row with a wooden ruler under her arm and stops at the only dark lantern. SUMIRE: "Kenzo Arashi. Terceira tentativa."
3 (6-9.5s) LOW ANGLE, PUSH-IN: Kenzo steps up, rolls his shoulders, cracks his knuckles, grinning. KENZO: "Quinta, professora. Mas quem tá contando?"
4 (9.5-12s) CLOSE, LOCKED: Kuroiwa, thin moustache twitching, licks a fingertip and turns a page on his clipboard without looking up; his medals clink.
5 (12-15.5s) SIDE-ON CLOSE, slow PUSH-IN: Kenzo holds both hands over the lantern, cheeks puffed, trembling with effort, rising onto tiptoe; sweat runs past the nick in his eyebrow.
6 (15.5-18s) EXTREME CLOSE-UP: between his fingers a tiny orange spark appears and floats; his golden-brown eyes go huge with joy, the spark mirrored in them.
7 (18-21.5s) DUTCH ANGLE, fast PULL-BACK REVEAL: along the whole row the other flames bend sideways toward Kenzo, stretching into long thin threads, students leaning back from them.
8 (21.5-23.5s) TOP-DOWN, fast CRANE UP: every thread of fire snaps into his right hand at once and the hall drops into blue shade; smoke rises from twelve dead lanterns.
9 (23.5-27s) CLOSE, slow PUSH-IN: Sumire stares at his hand, not at the lanterns, the colour leaving her face; her ruler slips from under her arm.
10 (27-30.5s) OVER-THE-SHOULDER past Kenzo: Kuroiwa steps out of the smoke and slams a stamp on the paper. KUROIWA: "Reprovado. De novo."
11 (30.5-36s) MEDIUM, slow PUSH-IN: Kenzo lowers his hands, ears red, everyone staring from the dim hall behind him; he forces a crooked smile. KENZO: "Tecnicamente, eu apaguei todas. Isso vale alguma coisa?" Smoke drifts past his fading smile.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 5. O discurso do banco

**Local e hora:** pátio da academia, começo da tarde. **Referências:** Kenzo, Goro, Bunta, pátio.

**Descrição visual.** O bordo enorme faz sombra em metade do pátio. Kenzo usa um banco velho como palco.

**Ação e movimentação.** Bunta provoca e a turma ri. Kenzo sobe no banco e declara o sonho. No auge, o banco quebra. Goro senta no chão ao lado dele e divide o lanche.

**Diálogos**

- **BUNTA** (rindo alto): "O Apagão quer ser Guardião!"
- **KENZO** (braço para o céu): "Podem rir! Eu vou ser o Guardião Supremo dos Sete Reinos!"
- **GORO** (oferece): "Bolinho?"
- **KENZO** (do chão): "Dois."
- **GORO** (baixo): "E se nunca acender?"
- **KENZO** (mastiga, pensa, sorri): "Aí eu viro o primeiro Guardião que enxerga no escuro."

**Câmera.** Contraplongée heroico, que desaba junto com o banco. Depois, altura dos olhos, sentada.
**Expressões.** Kenzo é gigante no discurso e pequeno por um segundo antes da última piada.
**Efeitos sonoros.** Risadas, folhas, madeira rachando.
**Trilha.** Metais heroicos, interrompidos pela queda. Volta um violão simples: o tema da amizade.


**Prompt da cena 5. O discurso do banco** (Kling 4.5, 34 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Leaves, laughter, cracking wood; laughter falls away when the two friends sit down.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, GORO, BUNTA. Right side: the academy training yard under the maple tree. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

34-second hand-drawn anime film comedy drama: a mocked boy declares his dream from an old bench, the bench breaks, and his friend sits down beside him.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. GORO: huge, brown topknot, olive sleeveless coat, iron pot; slow, soft voice. BUNTA: stocky boy, sandy hair, chipped tooth, open burgundy uniform; loud voice. Laughing students in burgundy stay in the background. No blood.

EDITING. 11 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Kenzo looks left to right, Bunta right to left. Bright early afternoon throughout, leaf shadows on the ground.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Packed-earth ochre, red maple leaves, burgundy, blue mountains, dark-orange jacket. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-2s) Hard cut from the sheet straight into CLOSE, TRACKING: a red maple leaf spins down and lands on Kenzo's spiky hair; he blows it off without slowing his walk.
2 (2-5s) MEDIUM, HANDHELD: Bunta leans out from a group of students, chipped tooth showing, pointing. BUNTA: "O Apagão quer ser Guardião!" Laughter bursts behind him.
3 (5-7s) CLOSE, PUSH-IN: Kenzo stops, his back stiff; his left hand rises and squeezes the knot of his blue armband.
4 (7-9s) FLOOR CAMERA, WHIP PAN: his sneaker stamps on an old wooden bench and he springs up on it in one jump; dust and leaves scatter toward the lens.
5 (9-14.5s) EXTREME LOW ANGLE, slow PUSH-IN: Kenzo against the red tree and sky, jacket snapping, right fist to the sky. KENZO: "Podem rir! Eu vou ser o Guardião Supremo dos Sete Reinos!"
6 (14.5-16s) EXTREME CLOSE-UP, LOCKED: a crack races through the bench plank between his shoes, and his toes curl.
7 (16-18.5s) WIDE, fast CRANE DOWN: the bench snaps in two and he drops out of the heroic pose into a cloud of leaves, legs in the air; the students walk off laughing.
8 (18.5-21.5s) HIGH ANGLE: Goro's big shadow slides over Kenzo lying flat; a hand with a round rice cake comes into frame. GORO: "Bolinho?"
9 (21.5-23.5s) CLOSE: Kenzo, a leaf stuck to his forehead, still looking at the sky, raises two fingers. KENZO: "Dois."
10 (23.5-27.5s) OVER-THE-SHOULDER past Kenzo, slow PUSH-IN: they sit among the leaves, Goro turning a rice cake in his big fingers, eyes low. GORO: "E se nunca acender?"
11 (27.5-34s) CLOSE, slow PUSH-IN: Kenzo stops chewing; for a second he looks small. He taps the dark lantern at his hip and the crooked grin returns. KENZO: "Aí eu viro o primeiro Guardião que enxerga no escuro." Leaves drift past both of them.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 6. O garoto de luvas cinza

**Local e hora:** portão da academia, tarde. **Referências:** Kenzo, Ren, Kuroiwa, academia.

**Descrição visual.** Uma carruagem branca da capital para sem levantar poeira. Ren desce como quem já viu tudo.

**Ação e movimentação.** Kuroiwa se curva demais. Ren vê as doze lanternas mortas e, com uma única faísca que salta de uma a outra, reacende todas. Kenzo para na frente dele e o desafia.

**Diálogos**

- **KENZO** (boquiaberto): "Isso foi... irritantemente bonito."
- **REN** (sem olhar): "Saia da frente. Você está tampando a luz."
- **KENZO** (abre os braços): "Então luta comigo."
- **REN** (olha pela primeira vez): "Por quê?"
- **KENZO** (sério de repente): "Porque você ainda não sabe o meu nome."

**Câmera.** Entrada baixa pelas botas. A faísca é seguida em panorâmica rápida.
**Expressões.** Ren é neutro. Só a sobrancelha sobe na última fala.
**Efeitos sonoros.** Rodas leves, porta, estalo elétrico fino, doze chamas acendendo.
**Trilha.** Piano frio e preciso, o tema de Ren. O violão de Kenzo entra por cima, fora do tempo.


**Prompt da cena 6. O garoto de luvas cinza** (Kling 4.5, 30 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Light carriage wheels, a boot on stone, one thin electric crack, twelve flames catching; near silence between the boys.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, REN, KUROIWA. Right side: the academy steps and gate. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

30-second hand-drawn anime film drama: a prodigy from the capital relights twelve dead lanterns with one spark, and the boy who failed challenges him.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. REN: ash-blond low ponytail, white coat, grey gloves; cool, quiet voice. KUROIWA: thin man, thin moustache, grey uniform, many medals; nasal voice. Students watch from the background. No blood.

EDITING. 10 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Ren moves right to left, Kenzo faces left to right. Clear mid-afternoon throughout.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. White coat and carriage, navy, dark wood, thin white-violet lightning, dark-orange jacket. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-3s) Hard cut from the sheet straight into CLOSE, FLOOR CAMERA: a white carriage wheel stops without raising dust; a door opens and one grey boot steps down onto the stone.
2 (3-6s) LOW ANGLE, slow CRANE UP: Ren rises to full height, white coat falling straight, left hand folded behind his back; behind him Kuroiwa bows far too low, medals dangling.
3 (6-8.5s) OVER-THE-SHOULDER past Ren, PUSH-IN: through the open hall doors twelve dead lanterns still smoke; students freeze and step aside.
4 (8.5-10s) EXTREME CLOSE-UP: he raises one grey-gloved finger; a single white-violet spark snaps off the tip.
5 (10-13s) WIDE, fast WHIP PAN following the spark: it leaps from lantern to lantern down the row, and all twelve flames stand up in a perfect line.
6 (13-16.5s) CLOSE, slow PUSH-IN: Kenzo, rice crumbs on his chin, mouth open, flames shining in his eyes. KENZO: "Isso foi... irritantemente bonito."
7 (16.5-20s) MEDIUM, TRACKING: Ren walks on and finds Kenzo planted in his path; he looks past him, not at him. REN: "Saia da frente. Você está tampando a luz."
8 (20-22.5s) LOW ANGLE, PUSH-IN: Kenzo spreads both arms wide, blocking the gate, grin sharp. KENZO: "Então luta comigo."
9 (22.5-25s) CLOSE, HANDHELD: Ren's pale-violet eyes move to him for the first time. REN: "Por quê?"
10 (25-30s) EXTREME CLOSE-UP, slow PUSH-IN: Kenzo's grin is gone, his golden-brown eyes steady, wind moving the brown strands. KENZO: "Porque você ainda não sabe o meu nome." His hand closes around the armband knot.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 7. Quatro segundos

**Local e hora:** pátio de treino, fim da tarde. **Referências:** Kenzo, Ren, pátio.

**Descrição visual.** Um círculo de alunos, dois garotos e a sombra comprida do bordo.

**Ação e movimentação.** Kenzo ataca com três ideias ruins e uma boa: joga terra, gira e tenta agarrar a manga. Ren desvia de tudo com uma mão nas costas e encosta dois dedos no peito dele. Kenzo cai, mas leva um botão de prata na mão. Levanta. Cai de novo, dormindo.

**Diálogos**

- **REN**: "Três segundos."
- **KENZO** (de cara no chão): "Foram quatro. Eu contei."
- **REN** (virando as costas): "Fique no chão."
- **KENZO** (levanta tremendo): "É que... o chão e eu... não nos damos bem."
- **REN** (vê o botão faltando; baixo): "Qual é o seu nome?"

**Câmera.** Rápida e na mão durante a luta, parada absoluta no toque dos dedos.
**Expressões.** Ren vai do tédio à surpresa contida. Kenzo sorri mesmo caindo.
**Efeitos sonoros.** Tênis na terra, tecido, um estalo elétrico abafado, ronco.
**Trilha.** Taiko em contratempo por quatro segundos exatos, depois só vento. O piano de Ren volta incompleto.


**Prompt da cena 7. Quatro segundos** (Kling 4.5, 32 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Shoes scraping dirt, cloth snapping, one dull electric pop; wind only after the fall, then a snore.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, REN. Right side: the training yard in late afternoon. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

32-second hand-drawn anime film fight with comedy: a reckless boy attacks a calm prodigy, loses at one touch, and gets up holding the prodigy's silver button.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. REN: ash-blond low ponytail, white coat, grey gloves; cool, quiet voice. Damage stays once done. Students form a distant ring. No blood.

EDITING. 13 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Kenzo attacks left to right, Ren faces right to left. Low golden late-afternoon sun throughout, long shadows.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Ochre dirt, long blue shadows, white coat, dark-orange jacket, one thin white-violet spark. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-1.8s) Hard cut from the sheet straight into CLOSE, LOCKED: Kenzo's fingers dig into the dirt in a crouch; his knuckles tighten and a pebble trembles.
2 (1.8-3.6s) LOW ANGLE, fast PUSH-IN: he bursts forward straight at the camera and flings the handful of dirt ahead of him, yelling without words.
3 (3.6-5.4s) OVER-THE-SHOULDER past Ren: Ren tilts his head, the dirt streaks past his ear; Kenzo dives through the cloud with a wild right hook and hits air.
4 (5.4-7.2s) TOP-DOWN, QUARTER ORBIT: Kenzo spins low into a leg sweep, Ren lifts one boot over it; Kenzo's hand snaps up and grabs for the white sleeve.
5 (7.2-9s) EXTREME CLOSE-UP, HANDHELD jolt: two grey-gloved fingers tap the centre of Kenzo's black shirt; a dull white-violet pop, his eyes go round.
6 (9-11s) FLOOR CAMERA, WHIP PAN: Kenzo flies backward, bounces once and lands face down in front of the lens, dust rolling over him.
7 (11-13.5s) LOW ANGLE MEDIUM, slow PUSH-IN: Ren stands with his left hand still behind his back, dust passing his boots. REN: "Três segundos."
8 (13.5-16.5s) CLOSE at ground level: Kenzo's cheek is flat on the dirt, one eye open. KENZO: "Foram quatro. Eu contei."
9 (16.5-19s) MEDIUM, TRACKING: Ren turns and walks toward the camera, bored, students parting far behind. REN: "Fique no chão."
10 (19-24.5s) DUTCH ANGLE, slow PUSH-IN: behind him Kenzo gets one knee up, then the other, legs shaking, a dirty smile. KENZO: "É que... o chão e eu... não nos damos bem."
11 (24.5-26.5s) EXTREME CLOSE-UP: Kenzo's fist opens; a silver button lies in his palm, a white thread still in it.
12 (26.5-29.5s) CLOSE, slow PUSH-IN: Ren looks down at the empty place on his coat; one eyebrow rises. REN: "Qual é o seu nome?"
13 (29.5-32s) HIGH ANGLE, CRANE DOWN: Kenzo is already falling forward, asleep on his feet; he lands flat in the dust and snores, the button still gripped.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 8. A décima segunda pipa

**Local e hora:** colina das pipas, pôr do sol. **Referências:** Kenzo, Nao, colina.

**Descrição visual.** Céu laranja e rosa. A vila pequena lá embaixo, e o fio de torres de luz da fronteira no horizonte.

**Ação e movimentação.** Kenzo está deitado na grama, dolorido. Nao desembaraça a pipa. É a única cena em que ele diz a dúvida em voz alta. A pipa sobe. O vento morre de repente, a pipa cai e, no horizonte, as torres se apagam uma a uma.

**Diálogos**

- **NAO**: "Você perdeu feio."
- **KENZO** (olhos fechados): "Perdi bonito."
- **KENZO** (depois de um silêncio): "Nao... e se eles tiverem razão?"
- **NAO** (desfazendo o nó): "Minha pipa caiu onze vezes hoje."
- **KENZO**: "E daí?"
- **NAO** (corre): "Daí que agora vai a doze!"

**Câmera.** Quase imóvel. Só se liberta quando a pipa sobe.
**Expressões.** Kenzo sem máscara. O sorriso dele com a pipa é o mais sincero do episódio.
**Efeitos sonoros.** Grilos, linha correndo, vento. Depois, ausência total de vento.
**Trilha.** Piano e flauta, o tema do sonho, inteiro pela primeira vez. Cessa no meio da frase quando o vento morre.


**Prompt da cena 8. A décima segunda pipa** (Kling 4.5, 34 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Crickets, soft wind in grass, kite string running; then every sound stops when the wind dies.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, NAO. Right side: the grassy kite hill at sunset. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

34-second hand-drawn anime film quiet drama: a beaten boy admits his doubt to a small girl, her kite finally flies, and the border lights begin to go out.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. NAO: girl of 8, red pigtails, freckles, yellow dress; cheeky voice. Nobody else anywhere. No blood.

EDITING. 11 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Both look left to right toward the horizon. Sunset throughout, low orange sun, rose sky.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Orange and rose sky, dark green grass, red kite, yellow dress, dark-orange jacket. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-3s) Hard cut from the sheet straight into CLOSE, slow PUSH-IN: small freckled fingers pick at a knot in a white string wound around a red paper fish kite; grass moves in front of the lens.
2 (3-6s) TOP-DOWN, slow CRANE DOWN: Kenzo lies on his back in the grass, arms spread, dusty; Nao sits near his head. NAO: "Você perdeu feio."
3 (6-8.5s) CLOSE: his eyes stay closed, one corner of his mouth lifts and he winces. KENZO: "Perdi bonito."
4 (8.5-13.5s) SIDE-ON CLOSE, slow PUSH-IN: he opens his eyes to the sky; the smile goes away, his thumb rubs the nick in his eyebrow. KENZO: "Nao... e se eles tiverem razão?"
5 (13.5-17s) LOW ANGLE through grass, FOREGROUND FRAME: Nao does not look up from her knot. NAO: "Minha pipa caiu onze vezes hoje."
6 (17-19s) MEDIUM: Kenzo props himself up on one elbow, frowning. KENZO: "E daí?"
7 (19-22s) LOW WIDE, fast TRACKING: Nao jumps up and runs down the slope, pigtails bouncing, kite lifted over her head. NAO: "Daí que agora vai a doze!"
8 (22-25.5s) EXTREME LOW ANGLE, CRANE UP: the red fish catches the wind, dips, then climbs high into the rose sky, its paper tail rippling.
9 (25.5-28s) CLOSE, slow PUSH-IN: Kenzo watches it with his whole face open, laughing without a sound; hair and armband tails blow in the wind.
10 (28-30.5s) MEDIUM, LOCKED: hair, grass and armband drop still at the same instant; the kite falls straight down behind him like a stone; his smile stops.
11 (30.5-34s) OVER-THE-SHOULDER past Kenzo, slow PUSH-IN: far across the dark hills the line of border lantern towers goes out, one by one, each closer than the last; Nao's hand takes hold of his jacket.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 9. Pouso com pressa

**Local e hora:** mesma colina, crepúsculo. **Referências:** Kenzo, Nao, Akemi, colina.

**Descrição visual.** Um planador rasgado risca o céu roxo e entra num monte de feno.

**Ação e movimentação.** Kenzo puxa Akemi pelas botas. Ela já sai fazendo perguntas e consultando o mapa. Ele percebe que ela treme.

**Diálogos**

- **KENZO** (encantado): "Você caiu do céu!"
- **AKEMI** (cuspindo palha): "Eu pousei. Com pressa."
- **AKEMI** (abre o mapa): "Quantas pessoas moram nesta vila?"
- **KENZO**: "Trezentas e doze. Por quê?"
- **AKEMI** (aponta as torres): "Alguma coisa está comendo a luz. E vem pra cá."

**Câmera.** Segue a queda e para no feno. Termina no mapa, com o horizonte atrás.
**Expressões.** Akemi é prática por fora, mas a mão treme no lápis.
**Efeitos sonoros.** Tecido rasgando, impacto fofo, papel, sino distante que para no meio.
**Trilha.** Cordas em pizzicato nervoso. Uma nota grave que não resolve.


**Prompt da cena 9. Pouso com pressa** (Kling 4.5, 28 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Ripping cloth, a soft crash into hay, rustling paper, one far bell cut off in mid-ring.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, NAO, AKEMI. Right side: the kite hill at dusk. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

28-second hand-drawn anime film adventure: a girl on a torn glider crashes into a haystack and warns a boy that something is eating the lights and coming.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. NAO: girl of 8, red pigtails, freckles, yellow dress; cheeky voice. AKEMI: dark teal bob, brass goggles, cream vest; quick, clear voice. Nobody else anywhere. No blood.

EDITING. 9 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Akemi arrives right to left, Kenzo looks left to right. Purple dusk throughout, last red line on the horizon.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Purple sky, dull gold hay, cream glider, dark teal hair, dark-orange jacket. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-2s) Hard cut from the sheet straight into LOW ANGLE, WHIP PAN: a cream cloth glider with a torn wing rips across the purple sky, spinning, a figure hanging under it.
2 (2-4s) POV of Akemi, fast PUSH-IN: the hill tilts and rushes up, Kenzo and Nao with open mouths, then the haystack fills everything.
3 (4-6s) WIDE, HANDHELD jolt: the haystack explodes in a ring of straw; two brown boots stick out of it, kicking.
4 (6-10s) MEDIUM, PUSH-IN: Kenzo grabs the boots and hauls; Akemi slides out on her back, goggles crooked. KENZO: "Você caiu do céu!"
5 (10-13s) CLOSE: she spits out straw, snaps the goggles back up to her forehead, insulted. AKEMI: "Eu pousei. Com pressa."
6 (13-16.5s) HIGH ANGLE, CRANE DOWN: she is already on her knees unrolling a hand-drawn map on the grass, pencil from behind her ear. AKEMI: "Quantas pessoas moram nesta vila?"
7 (16.5-19.5s) OVER-THE-SHOULDER past Akemi: Kenzo crouches, the joke leaving his face. KENZO: "Trezentas e doze. Por quê?"
8 (19.5-21.5s) EXTREME CLOSE-UP: her pencil crosses out one tower on the map, then the next; the tip shakes and snaps.
9 (21.5-28s) DUTCH ANGLE, slow PUSH-IN: Akemi raises her eyes, afraid and furious about it, the dark line of towers behind her. AKEMI: "Alguma coisa está comendo a luz. E vem pra cá." Behind her the last tower on the hills goes black.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 10. Finalmente, alguma coisa em que eu sou bom

**Local e hora:** praça do poço, noite, Festival das Lanternas. **Referências:** Kenzo, Akemi, Sumire, Apagador, praça.

**Descrição visual.** Centenas de lanternas, tambores, comida. É o lugar mais iluminado do vale, ou seja, a isca perfeita.

**Ação e movimentação.** Kenzo e Akemi entram gritando e ninguém ouve. As lanternas do alto da rua morrem. O Apagador passa por cima do portão com pernas de garça. Akemi entende a regra: ele segue a luz. Kenzo sorri pela primeira vez desde a colina.

**Diálogos**

- **KENZO** (sem fôlego): "Apaguem tudo! Apaguem tudo agora!"
- **SUMIRE** (vê a criatura): "Todos para o templo! Corram!"
- **AKEMI** (calculando): "Ele segue a luz. Quem estiver no claro, ele acha."
- **KENZO** (estala os dedos): "Finalmente, alguma coisa em que eu sou bom."

**Câmera.** Alegre e solta no começo. Trava quando a primeira lanterna morre.
**Expressões.** Multidão feliz, depois confusa, depois em pânico.
**Efeitos sonoros.** Tambores que param um por um, sopro para dentro, passos secos de cinza.
**Trilha.** Música de festival em cena, desmontada instrumento por instrumento, até sobrar a nota grave da cena 4.


**Prompt da cena 10. Finalmente, alguma coisa em que eu sou bom** (Kling 4.5, 36 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Festival crowd, then drums stopping one by one, a long inward breath, dry ash footsteps, screams.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, AKEMI, SUMIRE, CREATURE. Right side: the village square on festival night. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

36-second hand-drawn anime film monster attack: a light-eating creature steps into a lantern festival, and the boy who only puts lights out sees his chance.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. AKEMI: dark teal bob, brass goggles, cream vest; quick, clear voice. SUMIRE: woman, long brown braid, burgundy coat; warm, firm voice. CREATURE: towering black-ash beast, heron legs, faceless beak, stolen flames in ribs. Villagers in the background. The creature touches nobody. No blood.

EDITING. 10 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. The creature comes right to left from the gate, Kenzo faces left to right. Night throughout, dark sky, orange lantern light that dies from the gate inward.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Warm orange lanterns, deep blue night, wet black ash, dark-orange jacket. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-2.5s) Hard cut from the sheet straight into CLOSE, TRACKING: a drumstick hits a festival drum; past it dancers, steaming food and hundreds of round lanterns.
2 (2.5-6s) FOREGROUND FRAME through dancers, HANDHELD: Kenzo and Akemi push through the crowd, out of breath, waving. KENZO: "Apaguem tudo! Apaguem tudo agora!" People laugh and clap for him.
3 (6-8.5s) CLOSE, slow PUSH-IN: a small boy on his father's shoulders stops laughing; the lantern reflected in his eyes stretches sideways and is gone.
4 (8.5-11.5s) HIGH ANGLE, LOCKED: at the far gate the strings of lanterns die row by row toward the square; the crowd turns, silent.
5 (11.5-15.5s) EXTREME LOW ANGLE, slow CRANE UP: a heron leg of wet black ash steps over the red gate, then another; high above, a ribcage full of stolen orange flames sways into view.
6 (15.5-18.5s) MEDIUM, fast PUSH-IN: Sumire throws her arms wide in front of the children. SUMIRE: "Todos para o templo! Corram!" The crowd breaks and runs past her.
7 (18.5-21.5s) TOP-DOWN, TRACKING: people flood out of the square; the blunt beak swings after one man carrying a lantern, bends, and the light flies up into its ribs.
8 (21.5-26s) CLOSE two-shot in depth, Akemi near, the creature far behind: she crouches at the well, eyes moving fast. AKEMI: "Ele segue a luz. Quem estiver no claro, ele acha."
9 (26-29s) OVER-THE-SHOULDER past Akemi, WHIP PAN: Kenzo looks along the temple street, still lit by dozens of lanterns above the running families.
10 (29-36s) LOW ANGLE, slow PUSH-IN: fear still on his face, a crooked grin arriving anyway; he cracks his knuckles. KENZO: "Finalmente, alguma coisa em que eu sou bom." He spins and sprints up the lit street, and the first lantern bends toward his hand.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 11. A última luz acesa

**Local e hora:** rua do templo e praça, noite. **Referências:** Kenzo, Ren, Goro, Nao, Apagador, praça.

**Descrição visual.** Kenzo corre e a rua escurece atrás dele, escondendo as famílias. Ren faz o oposto e brilha.

**Ação e movimentação.** Ren ataca com raio. O Apagador engole a luz e **cresce**. Uma barraca cai sobre Nao, que segura sua lanterna acesa. Goro sustenta a viga. A criatura vira a cabeça para a última luz da vila.

**Diálogos**

- **KENZO** (correndo): "Por aqui! No escuro ele não vê vocês!"
- **REN** (primeira rachadura na voz): "Impossível..."
- **NAO** (presa): "Kenzo!"
- **GORO** (com a viga nas costas): "Eu seguro! Vai!"

**Câmera.** Travelling veloz com as luzes morrendo. Depois, vertical, para medir a criatura contra Ren.
**Expressões.** Ren vê, pela primeira vez, que ser o melhor não basta.
**Efeitos sonoros.** Lanternas sugadas em ritmo, trovão que some no meio, viga rangendo.
**Trilha.** Percussão de corrida e cordas agudas. Silêncio quando o raio é engolido.


**Prompt da cena 11. A última luz acesa** (Kling 4.5, 34 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Lanterns sucked out in rhythm, a thunderclap swallowed halfway, groaning timber, a child calling.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, REN, GORO, NAO, CREATURE. Right side: the square and temple street at night. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

34-second hand-drawn anime film rescue action: one boy hides families in darkness, the prodigy's lightning only feeds the creature, and a girl is trapped with the last light.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. REN: ash-blond low ponytail, white coat, grey gloves; cool, quiet voice. GORO: huge, brown topknot, olive sleeveless coat, iron pot; slow, soft voice. NAO: girl of 8, red pigtails, freckles, yellow dress; cheeky voice. CREATURE: towering black-ash beast, heron legs, faceless beak, stolen flames in ribs. Damage stays once done. The creature touches nobody. No blood.

EDITING. 13 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Kenzo runs left to right, the creature turns right to left. Night throughout, dark sky, light only from lanterns, lightning and the creature's ribs.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Deep blue night, orange flames, white-violet lightning, wet black ash. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-2s) Hard cut from the sheet straight into CLOSE, fast TRACKING: Kenzo's right hand streaks along a string of lanterns; each flame snaps into his palm and dies, dark following him.
2 (2-5s) LOW ANGLE, HANDHELD: he runs backward beside fleeing families, waving them into the black street. KENZO: "Por aqui! No escuro ele não vê vocês!"
3 (5-7s) STEEP HIGH ANGLE: the creature's faceless head sweeps over the dark street and passes on, finding nothing.
4 (7-9.5s) LOW ANGLE WIDE, fast PUSH-IN: Ren lands in the open square, white coat flaring, right glove raised, lightning crawling up his arm.
5 (9.5-11.5s) EXTREME LOW ANGLE, HANDHELD jolt: he whips the arm forward and a white-violet bolt slams into the creature's ribs, lighting the whole square.
6 (11.5-14.5s) WIDE, CRANE UP: the bolt bends, coils inside the ribcage like thread on a spool and goes silent; the legs stretch and the creature grows a head taller.
7 (14.5-17s) CLOSE, slow PUSH-IN: Ren's raised hand shakes, his calm face cracks. REN: "Impossível..."
8 (17-19s) DUTCH ANGLE, WHIP PAN: a huge ash leg swings back and smashes a food stall; poles, cloth and one thick beam crash down.
9 (19-22s) FOREGROUND FRAME through broken wood, PUSH-IN: Nao is trapped in the gap, unhurt, hugging her small lit lantern. NAO: "Kenzo!"
10 (22-25.5s) LOW ANGLE MEDIUM: Goro slides in and heaves the beam onto his shoulders, knees bending, teeth clenched. GORO: "Eu seguro! Vai!"
11 (25.5-28s) OVER-THE-SHOULDER past Nao: beyond the splintered planks the towering creature stops and slowly turns its blank head toward her light.
12 (28-30s) EXTREME CLOSE-UP: Kenzo's eyes, wide; the tiny lantern flame shines in them.
13 (30-34s) FLOOR CAMERA, fast TRACKING: his sneakers tear across the stones toward the camera; he skids to a stop between Nao and the creature, arms spread, small against its long legs.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 12. A mão que apaga

**Local e hora:** praça, noite. **Referências:** Kenzo, Nao, Apagador, praça.

**Descrição visual.** Um garoto de 1,64 m contra uma coisa de quase cinco. O silêncio é o maior efeito da cena.

**Ação e movimentação.** Kenzo treme e provoca. O bico desce. Ele ergue a mão direita, e as chamas de dentro da criatura se inclinam para ele. Surge a chama dourada de núcleo preto. A íris direita vira ouro por um instante. **Ainda não é a transformação.** As chamas escapam para o céu, mas o Apagador não morre: arremessa Kenzo e se ergue, ferido e furioso.

**Diálogos**

- **KENZO** (voz fina): "Ei, feioso! Aqui!"
- **KENZO** (pensamento): "Corre, perna. Corre. Não... pra lá não."
- **VOZ DO DRAGÃO** (na mente, cansada, sem ameaça): "Devolve."
- **KENZO** (mão tremendo): "Você apaga tudo... mas eu apago melhor!"

**Câmera.** Proporções extremas. A câmera para quando o som para e volta na mão quando ele é arremessado.
**Expressões.** Medo real. A coragem dele é ficar, não deixar de tremer.
**Efeitos sonoros.** Coração, silêncio, sucção, costelas de cinza rachando, estouro de chamas.
**Trilha.** Nada até a frase final. Então o tema do Dragão com coral grave e taiko, cortado no impacto.


**Prompt da cena 12. A mão que apaga** (Kling 4.5, 42 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Shaking breath, then full silence with one slow heartbeat; a rush of air, cracking ash, a burst of flames.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, NAO, CREATURE. Right side: the dark square at night, broken stall beside the well. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

42-second hand-drawn anime film fantasy action: a terrified boy shields a girl from a towering light-eater, and his right hand pulls its stolen flames out, but he cannot finish it.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. NAO: girl of 8, red pigtails, freckles, yellow dress; cheeky voice. CREATURE: towering black-ash beast, heron legs, faceless beak, stolen flames in ribs. DRAGON VOICE is heard only: deep, tired, gentle. Damage stays once done. No blood.

EDITING. 14 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Kenzo faces left to right, the creature right to left. Night throughout, dark sky, lit by the creature's ribs and Nao's lantern, then slow gold flame.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Deep blue night, wet black ash, orange stolen flames, golden flame with a hollow black core. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-2.5s) Hard cut from the sheet straight into CLOSE, HANDHELD: Kenzo's knees knock together, dust on his black trousers; the unlit lantern rattles at his hip.
2 (2.5-6s) LOW ANGLE, PUSH-IN: he spreads his arms wider, chin up, voice too high. KENZO: "Ei, feioso! Aqui!"
3 (6-9s) STEEP HIGH ANGLE from above the creature's head, CRANE DOWN: the boy and the girl's tiny light far below as the long beak begins to bend toward them.
4 (9-13s) EXTREME CLOSE-UP, slow PUSH-IN: sweat, clenched teeth, mouth shut, eyes flicking sideways and back. KENZO (thought): "Corre, perna. Corre. Não... pra lá não."
5 (13-15s) OVER-THE-SHOULDER past Nao: her hand grips the back of his jacket, over the black lantern outline.
6 (15-17.5s) POV of Kenzo, fast PUSH-IN: the blunt black beak shoots straight at the camera; his right hand flies up in front of it.
7 (17.5-21s) CLOSE, LOCKED: palm against beak, both still; ash floats without falling; no sound but one heartbeat. DRAGON VOICE: "Devolve."
8 (21-24s) EXTREME CLOSE-UP, slow PUSH-IN: his right iris turns from golden-brown to bright gold, the pupil narrowing to a slit; the left eye does not change.
9 (24-28s) LOW ANGLE WIDE, QUARTER ORBIT: inside the ribcage every orange flame leans toward him at once; around his hand a slow golden flame opens with a hollow black core, only to the wrist.
10 (28-32s) CLOSE, HANDHELD: hair and jacket dragged toward his own hand, he shouts through the wind. KENZO: "Você apaga tudo... mas eu apago melhor!"
11 (32-35s) EXTREME LOW ANGLE, fast CRANE UP: cracks race through the black ribs, the cage bursts open and hundreds of small flames fly up into the night like birds.
12 (35-37s) WHIP PAN, HANDHELD jolt: the creature's leg lashes out and the shock of air throws Kenzo backward; he tumbles over the stones to the foot of the well.
13 (37-39s) TOP-DOWN: he lies on his side, the gold flame gone, his right hand grey and numb; he tries to close the fingers and they do not move.
14 (39-42s) FLOOR CAMERA past his open hand, slow PUSH-IN: beyond it the wounded creature rises again on three shaking legs, ribs empty, and takes one step toward him.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 13. O homem que já tinha morrido

**Local e hora:** praça, noite, com as chamas soltas caindo como neve. **Referências:** Kenzo, Ren, Daichi, Apagador, praça.

**Descrição visual.** Chamas libertas descem devagar e pousam de volta nas lanternas. No meio delas, um velho de poncho.

**Ação e movimentação.** Daichi passa por Kenzo sem pressa e bate o cajado uma vez. O sino rachado soa. O chão vibra e o Apagador se desfaz em cinza, quase agradecido. Sobra no chão um sininho preto sem badalo. Daichi vê a faixa azul.

**Diálogos**

- **DAICHI** (para a criatura, com pena): "Já chega, velho amigo. Descansa."
- **REN** (pálido): "Mestre Daichi? O senhor... morreu."
- **DAICHI**: "Disseram isso? Que bom. Menos visitas."
- **DAICHI** (vê a faixa; quase sem voz): "Mio..."
- **KENZO** (desmaiando): "Quem é... Mio?"

**Câmera.** Lenta e estável, no ritmo do velho. Uma única batida, um único tremor.
**Expressões.** O humor de Daichi desaparece por completo quando ele vê a faixa.
**Efeitos sonoros.** Passos de palha, um sino rachado longo, cinza caindo.
**Trilha.** Um sino e cordas graves, o tema de Daichi. Quando ele diz "Mio", a flauta da cena 1.


**Prompt da cena 13. O homem que já tinha morrido** (Kling 4.5, 34 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. Straw sandals on stone, one long cracked bell note through the ground, ash falling like sand.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, REN, DAICHI, CREATURE. Right side: the damaged square at night. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

34-second hand-drawn anime film drama: an old master thought dead ends the creature with one bell stroke, then recognises the fallen boy's blue armband.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. REN: ash-blond low ponytail, white coat, grey gloves; cool, quiet voice. DAICHI: grey braid, terracotta poncho, wooden left forearm, bell staff; deep, dry voice. CREATURE: towering black-ash beast, heron legs, faceless beak, stolen flames in ribs. Damage stays once done. Nobody else speaks. No blood.

EDITING. 10 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Daichi walks left to right, the creature faces right to left. Night throughout, dark sky, small orange flames drifting down like slow snow.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Deep blue night, drifting orange flames, terracotta poncho, bronze bell, bright blue armband. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-3s) Hard cut from the sheet straight into CLOSE, FLOOR CAMERA: a straw sandal steps past Kenzo's fallen hand, unhurried; the end of a dark wooden staff touches the stone beside it.
2 (3-6.5s) LOW ANGLE, slow CRANE UP: Daichi in his terracotta poncho, grey braid, carved wooden forearm on the staff, small flames drifting down around his shoulders.
3 (6.5-10.5s) OVER-THE-SHOULDER past Daichi, slow PUSH-IN: the wounded creature sways over him; he looks up at it with pity. DAICHI: "Já chega, velho amigo. Descansa."
4 (10.5-12.5s) EXTREME CLOSE-UP, HANDHELD jolt: the staff strikes the ground once; the cracked bronze bell shivers and a ring of dust jumps from the stones.
5 (12.5-16s) WIDE, CRANE DOWN: the ring passes under the creature; it folds its long legs, lowers its head almost gratefully and crumbles into soft black ash.
6 (16-19.5s) MEDIUM, HANDHELD: Ren steps out of the smoke, coat torn at the hem, paler than ever. REN: "Mestre Daichi? O senhor... morreu."
7 (19.5-23s) CLOSE, slow PUSH-IN: Daichi scratches his short beard with a wooden finger. DAICHI: "Disseram isso? Que bom. Menos visitas."
8 (23-25.5s) TOP-DOWN, slow PUSH-IN: in the pile of ash lies a tiny black bell with no clapper; the wooden hand picks it up and closes over it.
9 (25.5-29.5s) DUTCH ANGLE easing level, PUSH-IN: he kneels by the boy, then sees the blue armband; every trace of humour leaves his face. DAICHI: "Mio..."
10 (29.5-34s) POV of Kenzo, slow PULL-BACK, then his face in CLOSE: the old man's shape blurs among falling lights; Kenzo's eyelids sink. KENZO: "Quem é... Mio?" His head drops against the stones as a small flame lands beside him and keeps burning.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 14. O que ficou faltando

**Local e hora:** oficina de Vó Tomoe, amanhecer. **Referências:** Kenzo, Vó Tomoe, Daichi, oficina.

**Descrição visual.** Luz rosada. Metade do lenço azul original está sobre a mesa e combina com a faixa.

**Ação e movimentação.** Tomoe cantarola a canção que cantou toda noite por quinze anos. Kenzo acorda e pergunta que música é aquela. Ela para. Daichi entende: o poder cobrou a primeira lembrança. Ninguém conta a Kenzo. Daichi oferece o exame. A lanterna do quadril acende sozinha, dourada, com o centro preto.

**Diálogos**

- **KENZO** (sonolento): "Bonita essa música, vó. É nova?"
- **TOMOE** (engole o choro): "É, menino. É nova."
- **DAICHI** (da porta): "O exame da capital é em trinta dias. Você provavelmente vai reprovar."
- **KENZO** (senta de um pulo, geme de dor): "Provavelmente é o meu segundo nome!"
- **KENZO** (sussurra): "Ela acendeu..."

**Câmera.** Íntima. A revelação fica no rosto de Tomoe, não no de Kenzo.
**Expressões.** Tomoe se despedaça e se recompõe em dois segundos. Kenzo não percebe nada.
**Efeitos sonoros.** Cantarolar, madeira, pássaros, um pequeno sopro de chama.
**Trilha.** Tema da canção de ninar só no koto. Quando a lanterna acende, o tema do sonho em arranjo completo.


**Prompt da cena 14. O que ficou faltando** (Kling 4.5, 38 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. An old woman softly humming alone, birds, creaking wood; her humming stops dead, later one small flame catches.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: KENZO, TOMOE, DAICHI. Right side: the lantern workshop at dawn. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

38-second hand-drawn anime film quiet drama: a boy wakes and does not recognise the lullaby he was raised on, then his lantern lights for the first time.

CHARACTERS. KENZO: spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice. TOMOE: tiny old woman, white bun, round glasses, indigo apron; raspy voice. DAICHI: grey braid, terracotta poncho, wooden left forearm, bell staff; deep, dry voice. Kenzo's right hand is bandaged. Nobody else anywhere. No blood.

EDITING. 10 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Kenzo looks left to right, Tomoe and Daichi right to left. Rose dawn through the round window throughout.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Rose light, cream paper, indigo, terracotta, bright blue cloth, one golden flame with a black core. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-3.5s) Hard cut from the sheet straight into CLOSE, slow PUSH-IN: a long torn blue scarf lies on the worktable, its cut edge matching the armband on the sleeping boy's arm behind it.
2 (3.5-7s) MEDIUM, slow QUARTER ORBIT: Tomoe sits by the bed alcove wringing a cloth, humming quietly, rocking a little, as she has every night.
3 (7-11.5s) CLOSE: Kenzo's eyes open, sleepy and peaceful, hair flattened on one side. KENZO: "Bonita essa música, vó. É nova?"
4 (11.5-14.5s) EXTREME CLOSE-UP, LOCKED: her humming stops; water drips from the cloth in her still hands; behind the round glasses her eyes fill.
5 (14.5-18s) OVER-THE-SHOULDER past Kenzo, slow PUSH-IN: she tucks the blanket under his chin and makes herself smile. TOMOE: "É, menino. É nova."
6 (18-20.5s) FOREGROUND FRAME through hanging lanterns: Daichi stands in the doorway, his face grave; he has understood, and he slowly shakes his head at Tomoe.
7 (20.5-25s) LOW ANGLE, slow PUSH-IN: he steps in, ducking under a lantern, his dry smile put back on. DAICHI: "O exame da capital é em trinta dias. Você provavelmente vai reprovar."
8 (25-29.5s) MEDIUM, fast PUSH-IN: Kenzo shoots upright, blanket flying, freezes in pain, and grins anyway. KENZO: "Provavelmente é o meu segundo nome!"
9 (29.5-32.5s) HIGH ANGLE, slow CRANE DOWN: on the floor by the bed the little lantern that never burned gives one soft breath; a golden flame with a hollow black core stands up inside it.
10 (32.5-38s) CLOSE, slow PUSH-IN: Kenzo lifts it to his face with both hands, gold light trembling on wet eyes, a smile with no joke in it. KENZO: "Ela acendeu..." Behind him, out of the light, Tomoe grips Daichi's wooden hand.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


## Cena 15. O oitavo sino

**Local e hora:** câmara subterrânea da Ordem, sem hora. **Referências:** Seiran, câmara.

**Descrição visual.** Oito nichos na rocha. Sete têm sinos de bronze. O oitavo está vazio.

**Ação e movimentação.** Seiran segura um sino preto sem badalo. Sem que ninguém toque nele, o sino vibra. Atrás de Seiran, dezenas de figuras de cinza se ajoelham.

**Diálogos**

- **SEIRAN** (com ternura, como quem dá uma boa notícia): "O coração voltou a bater. Tragam o menino... com cuidado."

**Câmera.** Um avanço lento e um recuo que revela a escala.
**Expressões.** Ele não parece mau, parece aliviado. É isso que assusta.
**Efeitos sonoros.** Gota d'água, zumbido de metal, dezenas de joelhos no chão.
**Trilha.** Órgão grave e o tema do Dragão invertido. Corte seco para o encerramento.


**Prompt da cena 15. O oitavo sino** (Kling 4.5, 16 s, 16:9)

```text
SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. One water drop, a low metallic hum rising alone, many knees touching stone at once.

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: SEIRAN. Right side: a round underground stone chamber with eight wall niches, seven holding bronze bells. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

16-second hand-drawn anime film mystery: in a hidden chamber a gentle man feels a silent bell wake up and sends his order for the boy.

CHARACTERS. SEIRAN: man, short silver hair, dark-grey tunic, gold throat line; soft voice. Kneeling hooded figures of black ash appear only in shot 5. No blood.

EDITING. 5 shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. Seiran looks right to left. Underground darkness throughout, thin cold light from a single opening above.

LOOK. Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion. Cold grey stone, black, dull bronze, one thin line of gold. No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
1 (0-3s) Hard cut from the sheet straight into CLOSE, slow PUSH-IN: a small black bell with no clapper rests in an open pale palm; it begins to tremble by itself, dust jumping from its rim.
2 (3-5.5s) LOW ANGLE, slow CRANE UP: past the hand, a dark-grey tunic, a thin gold line down the throat, to Seiran's silver hair in the cold light.
3 (5.5-8s) OVER-THE-SHOULDER past Seiran, slow PUSH-IN: seven bronze bells in seven niches hum in answer; the eighth niche is empty and dark.
4 (8-12.5s) CLOSE, slow PUSH-IN: his tired eyes shine with relief and he smiles tenderly. SEIRAN: "O coração voltou a bater. Tragam o menino... com cuidado."
5 (12.5-16s) STEEP HIGH ANGLE, PULL-BACK REVEAL: the floor behind him is full of kneeling figures of black ash, spreading out to the walls as the bell keeps trembling in his hand.

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles.
```


# Continuidade e produção

## Regras de continuidade

- **Uma só fonte de verdade.** Toda imagem de Kenzo parte da folha-mestra aprovada. Nunca use um quadro de vídeo como nova referência de rosto.
- **Lado certo.** Faixa no braço esquerdo, poder no direito, lanterna no quadril direito.
- **Estilo único.** Anime Cast *Shounen Action* nas folhas e o bloco LOOK igual em todos os vídeos. Não troque de modelo no meio do episódio.
- **Poder.** Chama dourada com núcleo preto, até o pulso no episódio 1. Escamas só a partir do episódio 12.
- **Tom.** Impactos sem sangue nem ferimento visível, pois os protagonistas são adolescentes.

| Item | Cenas 1 a 6 | Cena 7 | Cenas 8 a 11 | Cenas 12 e 13 | Cena 14 |
|---|---|---|---|---|---|
| Kenzo | Limpo (molhado no fim da 2 e na 3) | Coberto de terra | Jaqueta empoeirada | Mão direita cinza e dormente | Mão direita enfaixada |
| Casaco de Ren | Seis botões | Perde um botão | Cinco botões | Cinco botões, barra rasgada | Não aparece |
| Lanterna de Kenzo | Apagada | Apagada | Apagada | Apagada | **Acesa** |
| Praça | Intacta | Não aparece | Barraca cai na 11 | Destruída | Não aparece |

## Conferência antes de aprovar uma cena

1. Três mechas castanhas, falha na sobrancelha **esquerda**, olhos castanhos dourados?
2. Faixa azul no braço **esquerdo**, com as duas pontas?
3. Zíper na diagonal e contorno de lanterna nas costas?
4. O estado dos objetos bate com a tabela acima?
5. Nenhum personagem extra, texto ou símbolo na imagem?
6. O primeiro quadro combina com o último da cena anterior?

## Custo estimado no Higgsfield

Preços consultados em 24/12/2026. Podem mudar.

| Etapa | Quantidade | Créditos |
|---|---|---|
| Folhas de personagens, criatura e cenários | 19 imagens | 33,25 |
| Ilustrações de Kenzo, prompts 1 a 7 | 9 imagens | 15,75 |
| Folhas de referência das cenas | 15 imagens | 26,25 |
| Rascunho do episódio em 480p | 499 segundos | 499 |
| Episódio em 1080p, geração direta | 499 segundos | 1247,5 |

Imagens a 1,75 crédito. Vídeo a 1 crédito por segundo em 480p e 2,5 em 1080p. Os valores não incluem refações. O custo de finalizar um rascunho em 1080p não foi consultado.

**Ordem sugerida:** folhas de Kenzo, Goro, Bunta e da academia, folha de referência da cena 5 e rascunho da cena 5. São 42,75 créditos para validar rosto, estilo e voz em português antes de investir no resto.
