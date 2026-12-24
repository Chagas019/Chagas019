# Episódio 1: O Garoto que Sonhava Alto

**Sinopse.** Kenzo Arashi é o único aluno de Hoshimura que não consegue acender uma lanterna. No dia em que reprova outra vez e perde um duelo em segundos, as luzes da fronteira começam a morrer. Algo que se alimenta de chamas desce para a vila, e o garoto que só sabe apagar é o único capaz de enfrentá-lo.

**Tema:** o que parece defeito pode ser uma função que ninguém entendeu. **Duração bruta:** {TOTAL}. **Formato:** 16:9, 15 cenas.

## Como produzir as cenas

1. Aprove as folhas dos personagens e dos cenários da bíblia.
2. Para cada cena, monte uma **folha de referência** 16:9 no GPT Image 2.6 com o texto abaixo, anexando os personagens indicados e o cenário.
3. No **Kling 4.5** (modo *director*), envie a folha como `start_image` e cole o prompt da cena, com a duração indicada.
4. Faça primeiro o rascunho em 480p. Só finalize em 1080p o que aprovar.
5. Corte o início, em que a folha aparece por um instante. Cada cena perde cerca de meio segundo.

```img Folha de referência da cena (troque as partes em MAIÚSCULAS) | GPT Image 2.6, 16:9, 2K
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

```kling
CENA: 1. A noite em que o céu caiu
DUR: 38
SOUND: Paper snapping, deep wind, one giant heartbeat; full silence at the white light, then a baby crying.
PLACE: the old village square at night
FILM: drama: at night two young parents hold a wounded falling dragon away from their village and vanish, leaving their baby.
CAST: HAYATO, MIO, DRAGON
EXTRA: The baby is wrapped in Mio's blue scarf.
DIR: The parents look up and left to right, the dragon falls right to left.
LIGHT: Deep night throughout, dark starry sky, lit only by orange lanterns and the gold heart.
PAL: Deep blue and black night, orange lanterns, bright blue scarf, flat gold light.
SHOTS:
(0-2.5s) CLOSE, PUSH-IN: a round paper lantern sways, its flame shrinks to a thread and dies; smoke curls toward the dark street behind it.
(2.5-5s) HIGH ANGLE, fast TRACKING down the street: lanterns die one after another toward the square, darkness running ahead of the camera to the stone well.
(5-9s) EXTREME LOW ANGLE, CRANE UP: over the red gate a vast antlered shape of starless black blots out the stars, a cracked golden heart beating in its chest; ash falls like snow.
(9-13s) MEDIUM, HANDHELD: Hayato bursts through falling ash and skids to one knee by the well, eyes on the sky. HAYATO: "Ele não está atacando, Mio. Ele está caindo."
(13-16s) CLOSE, slow PUSH-IN: Mio's hair whips across her face as she tightens the blue scarf around the baby, jaw set. MIO: "Então a gente segura."
(16-19s) STEEP HIGH ANGLE: she lays the bundle in a basket beside the well, both parents drop and slam their palms on the stones; a ring of thin gold lines races outward.
(19-22s) DUTCH ANGLE, HANDHELD: the wind drags them backwards, their hands stay down. Hayato turns his face to the basket, voice breaking. HAYATO: "E o Kenzo?"
(22-26s) LOW ANGLE WIDE, PUSH-IN: the dragon's body crashes against the shining ring and stops above the square; its huge tired eye opens, not angry; a splinter of gold breaks from its heart and drops.
(26-29s) EXTREME CLOSE-UP, LOCKED: the gold splinter falls into the blue scarf and melts into the baby's chest without a sound; the tiny hand closes.
(29-33s) CLOSE, slow PUSH-IN: Mio leans over the basket, tears on her cheeks, smiling so he will not see fear; white light rises behind her. MIO: "Sonha alto, meu amor."
(33-35.5s) OVER-THE-SHOULDER past the basket, PULL-BACK: the light folds inward like paper, taking dragon, Hayato and Mio with it; ash hangs, then drops.
(35.5-38s) TOP-DOWN, slow CRANE DOWN: the empty dark square, the basket, the baby crying in the blue scarf, and one single lantern beside him still burning, its flame leaning toward him.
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

```kling
CENA: 2. Entrega expressa
DUR: 34
SOUND: Wheels hammering on stone, chickens, tearing cloth, a big splash; brief silence when the cart stops.
PLACE: the steep village street and square in the morning
FILM: comedy chase: a boy rides a brakeless lantern cart down a steep village street until his big friend stops it with one hand.
CAST: KENZO, GORO
EXTRA: Goro stirs a soup pot. Villagers are background only.
DIR: Kenzo and the cart move left to right downhill, Goro faces right to left.
LIGHT: Clear early morning throughout, low warm sun.
PAL: Cream paper lanterns, dark timber, green valley, pale blue sky, dark-orange jacket.
SHOTS:
(0-2s) CLOSE, FLOOR CAMERA TRACKING: a wooden cart wheel hammers over the stones, a snapped brake rope whipping beside it, a lantern bouncing past the lens.
(2-5s) LOW ANGLE, BODY CAMERA on the cart: Kenzo clings to the front rail above a heap of paper lanterns, hair blown flat, grinning in terror. KENZO: "Sai da frente! Freio quebrado!"
(5-7s) EXTREME CLOSE-UP, HANDHELD: his sneaker jams against the road as a brake, the orange sole smoking; the heel skips twice and slips off.
(7-10s) POV of Kenzo, fast PUSH-IN: the street rushes up, villagers leap into doorways, a flock of chickens explodes into feathers straight at the camera.
(10-12.5s) CLOSE, HANDHELD: Kenzo spits out a feather and sees something ahead, his pupils shrinking. KENZO: "Freio MUITO quebrado!"
(12.5-15.5s) FOREGROUND FRAME through a clothes line, WHIP PAN: the cart rips through white sheets; he comes out the other side wearing a pillowcase like a hood, arms swimming.
(15.5-18s) HIGH ANGLE, fast CRANE DOWN: the street ends in the round square; far below, Goro stands beside the well stirring a pot, his back to the cart.
(18-20.5s) MEDIUM, PUSH-IN: without turning his head Goro puts one open palm behind him; the cart slams into it and stops dead, lanterns jolting forward in a wave.
(20.5-23s) LOW ANGLE WIDE, WHIP PAN: Kenzo keeps flying, spins once in the air over Goro's head, and drops bottom-first into a shallow vegetable-washing trough; a wall of water.
(23-26s) CLOSE, LOCKED: Goro lifts the spoon, water dripping from his topknot, completely calm. GORO: "Bom dia, Kenzo."
(26-30s) MEDIUM, slow PUSH-IN: Kenzo sits soaked in the trough with a radish on his head, thumb up, chest proud. KENZO: "Cheguei adiantado?"
(30-34s) OVER-THE-SHOULDER past Kenzo, PULL-BACK: Goro tastes the soup, thinks, nods. GORO: "Pra amanhã, sim." The radish slides off and plops into the water as a last lantern rolls by.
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

```kling
CENA: 3. Onze e meia
DUR: 33
SOUND: Creaking bamboo, cloth pulled into a knot, distant birds; quiet as the photograph is turned.
PLACE: the lantern workshop interior in the morning
FILM: warm comedy drama: an old lantern maker scolds the boy she raised, ties his armband, and hides a photograph from him.
CAST: KENZO, TOMOE
EXTRA: Nobody else anywhere.
DIR: Kenzo looks left to right, Tomoe right to left.
LIGHT: Soft morning sun through the round window throughout.
PAL: Cream paper, honey wood, indigo apron, dark-orange jacket, bright blue armband.
SHOTS:
(0-3s) CLOSE, slow PUSH-IN: a thin wet brush draws one black curve on a paper lantern, then stops in mid-air; the old hand holding it tightens.
(3-6.5s) MEDIUM, slow PUSH-IN: Tomoe turns from the worktable, brush pointed like a sword, lanterns swinging above her bun. TOMOE: "Saíram doze lanternas. Chegaram quantas?"
(6.5-10s) LOW ANGLE, HANDHELD: Kenzo stands dripping in the doorway, one hand behind his back, smile too wide. KENZO: "Onze... e meia." Half a crushed lantern drops behind his heels.
(10-12.5s) OVER-THE-SHOULDER past Kenzo: Tomoe closes her eyes, breathes out through her nose, and holds out an open hand. TOMOE: "Braço."
(12.5-16s) EXTREME CLOSE-UP, slow QUARTER ORBIT: her stained fingers untie the wet blue armband on his left arm and tie it again, slowly, smoothing the two short tails with her thumb.
(16-20.5s) CLOSE, slow PUSH-IN: Kenzo looks up through the round window, face lit, dreaming aloud. KENZO: "Vó, quando eu for Guardião Supremo, compro um carrinho com freio."
(20.5-24s) CLOSE two-shot in depth, Tomoe near, Kenzo behind: she pulls the knot tight, hiding a smile he cannot see. TOMOE: "Quando for Guardião, quero ver lavar a louça."
(24-28s) HIGH ANGLE, slow CRANE DOWN: Kenzo cups the small dark lantern from his hip in both hands and holds his breath over it; no spark. KENZO: "Hoje ela acende. Eu sinto."
(28-30.5s) FOREGROUND FRAME through hanging lanterns, TRACKING: he hooks it back on, grabs a rice ball and runs out through the bright door, paper lanterns spinning in his wake.
(30.5-33s) CLOSE, slow PUSH-IN: alone, Tomoe's smile fades; her hand turns a small framed photograph face down on the shelf and stays on it, trembling slightly.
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

```kling
CENA: 4. Quinta tentativa
DUR: 36
SOUND: Flames popping alight one by one, then a deep inward rush of air, total silence, a stamp thud.
PLACE: the academy hall at midday
FILM: school drama with comedy: a boy fails to light his lantern and instead makes every flame in the hall lean toward him and die.
CAST: KENZO, SUMIRE, KUROIWA
EXTRA: Other students in burgundy uniforms stay in the background.
DIR: Kenzo looks left to right, Sumire and Kuroiwa right to left.
LIGHT: Midday outside throughout; the shaded hall is lit by lanterns until shot 9, then dim blue daylight.
PAL: Burgundy, dark wood, grey uniform, orange flames as flat shapes, dark-orange jacket.
SHOTS:
(0-2.5s) CLOSE, TRACKING: a student's palm opens over an iron lantern and a small orange flame pops up; the camera slides on as the next one lights, and the next.
(2.5-6s) MEDIUM, slow PUSH-IN: Sumire walks along the row with a wooden ruler under her arm and stops at the only dark lantern. SUMIRE: "Kenzo Arashi. Terceira tentativa."
(6-9.5s) LOW ANGLE, PUSH-IN: Kenzo steps up, rolls his shoulders, cracks his knuckles, grinning. KENZO: "Quinta, professora. Mas quem tá contando?"
(9.5-12s) CLOSE, LOCKED: Kuroiwa, thin moustache twitching, licks a fingertip and turns a page on his clipboard without looking up; his medals clink.
(12-15.5s) SIDE-ON CLOSE, slow PUSH-IN: Kenzo holds both hands over the lantern, cheeks puffed, trembling with effort, rising onto tiptoe; sweat runs past the nick in his eyebrow.
(15.5-18s) EXTREME CLOSE-UP: between his fingers a tiny orange spark appears and floats; his golden-brown eyes go huge with joy, the spark mirrored in them.
(18-21.5s) DUTCH ANGLE, fast PULL-BACK REVEAL: along the whole row the other flames bend sideways toward Kenzo, stretching into long thin threads, students leaning back from them.
(21.5-23.5s) TOP-DOWN, fast CRANE UP: every thread of fire snaps into his right hand at once and the hall drops into blue shade; smoke rises from twelve dead lanterns.
(23.5-27s) CLOSE, slow PUSH-IN: Sumire stares at his hand, not at the lanterns, the colour leaving her face; her ruler slips from under her arm.
(27-30.5s) OVER-THE-SHOULDER past Kenzo: Kuroiwa steps out of the smoke and slams a stamp on the paper. KUROIWA: "Reprovado. De novo."
(30.5-36s) MEDIUM, slow PUSH-IN: Kenzo lowers his hands, ears red, everyone staring from the dim hall behind him; he forces a crooked smile. KENZO: "Tecnicamente, eu apaguei todas. Isso vale alguma coisa?" Smoke drifts past his fading smile.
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

```kling
CENA: 5. O discurso do banco
DUR: 34
SOUND: Leaves, laughter, cracking wood; laughter falls away when the two friends sit down.
PLACE: the academy training yard under the maple tree
FILM: comedy drama: a mocked boy declares his dream from an old bench, the bench breaks, and his friend sits down beside him.
CAST: KENZO, GORO, BUNTA
EXTRA: Laughing students in burgundy stay in the background.
DIR: Kenzo looks left to right, Bunta right to left.
LIGHT: Bright early afternoon throughout, leaf shadows on the ground.
PAL: Packed-earth ochre, red maple leaves, burgundy, blue mountains, dark-orange jacket.
SHOTS:
(0-2s) CLOSE, TRACKING: a red maple leaf spins down and lands on Kenzo's spiky hair; he blows it off without slowing his walk.
(2-5s) MEDIUM, HANDHELD: Bunta leans out from a group of students, chipped tooth showing, pointing. BUNTA: "O Apagão quer ser Guardião!" Laughter bursts behind him.
(5-7s) CLOSE, PUSH-IN: Kenzo stops, his back stiff; his left hand rises and squeezes the knot of his blue armband.
(7-9s) FLOOR CAMERA, WHIP PAN: his sneaker stamps on an old wooden bench and he springs up on it in one jump; dust and leaves scatter toward the lens.
(9-14.5s) EXTREME LOW ANGLE, slow PUSH-IN: Kenzo against the red tree and sky, jacket snapping, right fist to the sky. KENZO: "Podem rir! Eu vou ser o Guardião Supremo dos Sete Reinos!"
(14.5-16s) EXTREME CLOSE-UP, LOCKED: a crack races through the bench plank between his shoes, and his toes curl.
(16-18.5s) WIDE, fast CRANE DOWN: the bench snaps in two and he drops out of the heroic pose into a cloud of leaves, legs in the air; the students walk off laughing.
(18.5-21.5s) HIGH ANGLE: Goro's big shadow slides over Kenzo lying flat; a hand with a round rice cake comes into frame. GORO: "Bolinho?"
(21.5-23.5s) CLOSE: Kenzo, a leaf stuck to his forehead, still looking at the sky, raises two fingers. KENZO: "Dois."
(23.5-27.5s) OVER-THE-SHOULDER past Kenzo, slow PUSH-IN: they sit among the leaves, Goro turning a rice cake in his big fingers, eyes low. GORO: "E se nunca acender?"
(27.5-34s) CLOSE, slow PUSH-IN: Kenzo stops chewing; for a second he looks small. He taps the dark lantern at his hip and the crooked grin returns. KENZO: "Aí eu viro o primeiro Guardião que enxerga no escuro." Leaves drift past both of them.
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

```kling
CENA: 6. O garoto de luvas cinza
DUR: 30
SOUND: Light carriage wheels, a boot on stone, one thin electric crack, twelve flames catching; near silence between the boys.
PLACE: the academy steps and gate
FILM: drama: a prodigy from the capital relights twelve dead lanterns with one spark, and the boy who failed challenges him.
CAST: KENZO, REN, KUROIWA
EXTRA: Students watch from the background.
DIR: Ren moves right to left, Kenzo faces left to right.
LIGHT: Clear mid-afternoon throughout.
PAL: White coat and carriage, navy, dark wood, thin white-violet lightning, dark-orange jacket.
SHOTS:
(0-3s) CLOSE, FLOOR CAMERA: a white carriage wheel stops without raising dust; a door opens and one grey boot steps down onto the stone.
(3-6s) LOW ANGLE, slow CRANE UP: Ren rises to full height, white coat falling straight, left hand folded behind his back; behind him Kuroiwa bows far too low, medals dangling.
(6-8.5s) OVER-THE-SHOULDER past Ren, PUSH-IN: through the open hall doors twelve dead lanterns still smoke; students freeze and step aside.
(8.5-10s) EXTREME CLOSE-UP: he raises one grey-gloved finger; a single white-violet spark snaps off the tip.
(10-13s) WIDE, fast WHIP PAN following the spark: it leaps from lantern to lantern down the row, and all twelve flames stand up in a perfect line.
(13-16.5s) CLOSE, slow PUSH-IN: Kenzo, rice crumbs on his chin, mouth open, flames shining in his eyes. KENZO: "Isso foi... irritantemente bonito."
(16.5-20s) MEDIUM, TRACKING: Ren walks on and finds Kenzo planted in his path; he looks past him, not at him. REN: "Saia da frente. Você está tampando a luz."
(20-22.5s) LOW ANGLE, PUSH-IN: Kenzo spreads both arms wide, blocking the gate, grin sharp. KENZO: "Então luta comigo."
(22.5-25s) CLOSE, HANDHELD: Ren's pale-violet eyes move to him for the first time. REN: "Por quê?"
(25-30s) EXTREME CLOSE-UP, slow PUSH-IN: Kenzo's grin is gone, his golden-brown eyes steady, wind moving the brown strands. KENZO: "Porque você ainda não sabe o meu nome." His hand closes around the armband knot.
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

```kling
CENA: 7. Quatro segundos
DUR: 32
SOUND: Shoes scraping dirt, cloth snapping, one dull electric pop; wind only after the fall, then a snore.
PLACE: the training yard in late afternoon
FILM: fight with comedy: a reckless boy attacks a calm prodigy, loses at one touch, and gets up holding the prodigy's silver button.
CAST: KENZO, REN
EXTRA: Damage stays once done. Students form a distant ring.
DIR: Kenzo attacks left to right, Ren faces right to left.
LIGHT: Low golden late-afternoon sun throughout, long shadows.
PAL: Ochre dirt, long blue shadows, white coat, dark-orange jacket, one thin white-violet spark.
SHOTS:
(0-1.8s) CLOSE, LOCKED: Kenzo's fingers dig into the dirt in a crouch; his knuckles tighten and a pebble trembles.
(1.8-3.6s) LOW ANGLE, fast PUSH-IN: he bursts forward straight at the camera and flings the handful of dirt ahead of him, yelling without words.
(3.6-5.4s) OVER-THE-SHOULDER past Ren: Ren tilts his head, the dirt streaks past his ear; Kenzo dives through the cloud with a wild right hook and hits air.
(5.4-7.2s) TOP-DOWN, QUARTER ORBIT: Kenzo spins low into a leg sweep, Ren lifts one boot over it; Kenzo's hand snaps up and grabs for the white sleeve.
(7.2-9s) EXTREME CLOSE-UP, HANDHELD jolt: two grey-gloved fingers tap the centre of Kenzo's black shirt; a dull white-violet pop, his eyes go round.
(9-11s) FLOOR CAMERA, WHIP PAN: Kenzo flies backward, bounces once and lands face down in front of the lens, dust rolling over him.
(11-13.5s) LOW ANGLE MEDIUM, slow PUSH-IN: Ren stands with his left hand still behind his back, dust passing his boots. REN: "Três segundos."
(13.5-16.5s) CLOSE at ground level: Kenzo's cheek is flat on the dirt, one eye open. KENZO: "Foram quatro. Eu contei."
(16.5-19s) MEDIUM, TRACKING: Ren turns and walks toward the camera, bored, students parting far behind. REN: "Fique no chão."
(19-24.5s) DUTCH ANGLE, slow PUSH-IN: behind him Kenzo gets one knee up, then the other, legs shaking, a dirty smile. KENZO: "É que... o chão e eu... não nos damos bem."
(24.5-26.5s) EXTREME CLOSE-UP: Kenzo's fist opens; a silver button lies in his palm, a white thread still in it.
(26.5-29.5s) CLOSE, slow PUSH-IN: Ren looks down at the empty place on his coat; one eyebrow rises. REN: "Qual é o seu nome?"
(29.5-32s) HIGH ANGLE, CRANE DOWN: Kenzo is already falling forward, asleep on his feet; he lands flat in the dust and snores, the button still gripped.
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

```kling
CENA: 8. A décima segunda pipa
DUR: 34
SOUND: Crickets, soft wind in grass, kite string running; then every sound stops when the wind dies.
PLACE: the grassy kite hill at sunset
FILM: quiet drama: a beaten boy admits his doubt to a small girl, her kite finally flies, and the border lights begin to go out.
CAST: KENZO, NAO
EXTRA: Nobody else anywhere.
DIR: Both look left to right toward the horizon.
LIGHT: Sunset throughout, low orange sun, rose sky.
PAL: Orange and rose sky, dark green grass, red kite, yellow dress, dark-orange jacket.
SHOTS:
(0-3s) CLOSE, slow PUSH-IN: small freckled fingers pick at a knot in a white string wound around a red paper fish kite; grass moves in front of the lens.
(3-6s) TOP-DOWN, slow CRANE DOWN: Kenzo lies on his back in the grass, arms spread, dusty; Nao sits near his head. NAO: "Você perdeu feio."
(6-8.5s) CLOSE: his eyes stay closed, one corner of his mouth lifts and he winces. KENZO: "Perdi bonito."
(8.5-13.5s) SIDE-ON CLOSE, slow PUSH-IN: he opens his eyes to the sky; the smile goes away, his thumb rubs the nick in his eyebrow. KENZO: "Nao... e se eles tiverem razão?"
(13.5-17s) LOW ANGLE through grass, FOREGROUND FRAME: Nao does not look up from her knot. NAO: "Minha pipa caiu onze vezes hoje."
(17-19s) MEDIUM: Kenzo props himself up on one elbow, frowning. KENZO: "E daí?"
(19-22s) LOW WIDE, fast TRACKING: Nao jumps up and runs down the slope, pigtails bouncing, kite lifted over her head. NAO: "Daí que agora vai a doze!"
(22-25.5s) EXTREME LOW ANGLE, CRANE UP: the red fish catches the wind, dips, then climbs high into the rose sky, its paper tail rippling.
(25.5-28s) CLOSE, slow PUSH-IN: Kenzo watches it with his whole face open, laughing without a sound; hair and armband tails blow in the wind.
(28-30.5s) MEDIUM, LOCKED: hair, grass and armband drop still at the same instant; the kite falls straight down behind him like a stone; his smile stops.
(30.5-34s) OVER-THE-SHOULDER past Kenzo, slow PUSH-IN: far across the dark hills the line of border lantern towers goes out, one by one, each closer than the last; Nao's hand takes hold of his jacket.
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

```kling
CENA: 9. Pouso com pressa
DUR: 28
SOUND: Ripping cloth, a soft crash into hay, rustling paper, one far bell cut off in mid-ring.
PLACE: the kite hill at dusk
FILM: adventure: a girl on a torn glider crashes into a haystack and warns a boy that something is eating the lights and coming.
CAST: KENZO, NAO, AKEMI
EXTRA: Nobody else anywhere.
DIR: Akemi arrives right to left, Kenzo looks left to right.
LIGHT: Purple dusk throughout, last red line on the horizon.
PAL: Purple sky, dull gold hay, cream glider, dark teal hair, dark-orange jacket.
SHOTS:
(0-2s) LOW ANGLE, WHIP PAN: a cream cloth glider with a torn wing rips across the purple sky, spinning, a figure hanging under it.
(2-4s) POV of Akemi, fast PUSH-IN: the hill tilts and rushes up, Kenzo and Nao with open mouths, then the haystack fills everything.
(4-6s) WIDE, HANDHELD jolt: the haystack explodes in a ring of straw; two brown boots stick out of it, kicking.
(6-10s) MEDIUM, PUSH-IN: Kenzo grabs the boots and hauls; Akemi slides out on her back, goggles crooked. KENZO: "Você caiu do céu!"
(10-13s) CLOSE: she spits out straw, snaps the goggles back up to her forehead, insulted. AKEMI: "Eu pousei. Com pressa."
(13-16.5s) HIGH ANGLE, CRANE DOWN: she is already on her knees unrolling a hand-drawn map on the grass, pencil from behind her ear. AKEMI: "Quantas pessoas moram nesta vila?"
(16.5-19.5s) OVER-THE-SHOULDER past Akemi: Kenzo crouches, the joke leaving his face. KENZO: "Trezentas e doze. Por quê?"
(19.5-21.5s) EXTREME CLOSE-UP: her pencil crosses out one tower on the map, then the next; the tip shakes and snaps.
(21.5-28s) DUTCH ANGLE, slow PUSH-IN: Akemi raises her eyes, afraid and furious about it, the dark line of towers behind her. AKEMI: "Alguma coisa está comendo a luz. E vem pra cá." Behind her the last tower on the hills goes black.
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

```kling
CENA: 10. Finalmente, alguma coisa em que eu sou bom
DUR: 36
SOUND: Festival crowd, then drums stopping one by one, a long inward breath, dry ash footsteps, screams.
PLACE: the village square on festival night
FILM: monster attack: a light-eating creature steps into a lantern festival, and the boy who only puts lights out sees his chance.
CAST: KENZO, AKEMI, SUMIRE, CREATURE
EXTRA: Villagers in the background. The creature touches nobody.
DIR: The creature comes right to left from the gate, Kenzo faces left to right.
LIGHT: Night throughout, dark sky, orange lantern light that dies from the gate inward.
PAL: Warm orange lanterns, deep blue night, wet black ash, dark-orange jacket.
SHOTS:
(0-2.5s) CLOSE, TRACKING: a drumstick hits a festival drum; past it dancers, steaming food and hundreds of round lanterns.
(2.5-6s) FOREGROUND FRAME through dancers, HANDHELD: Kenzo and Akemi push through the crowd, out of breath, waving. KENZO: "Apaguem tudo! Apaguem tudo agora!" People laugh and clap for him.
(6-8.5s) CLOSE, slow PUSH-IN: a small boy on his father's shoulders stops laughing; the lantern reflected in his eyes stretches sideways and is gone.
(8.5-11.5s) HIGH ANGLE, LOCKED: at the far gate the strings of lanterns die row by row toward the square; the crowd turns, silent.
(11.5-15.5s) EXTREME LOW ANGLE, slow CRANE UP: a heron leg of wet black ash steps over the red gate, then another; high above, a ribcage full of stolen orange flames sways into view.
(15.5-18.5s) MEDIUM, fast PUSH-IN: Sumire throws her arms wide in front of the children. SUMIRE: "Todos para o templo! Corram!" The crowd breaks and runs past her.
(18.5-21.5s) TOP-DOWN, TRACKING: people flood out of the square; the blunt beak swings after one man carrying a lantern, bends, and the light flies up into its ribs.
(21.5-26s) CLOSE two-shot in depth, Akemi near, the creature far behind: she crouches at the well, eyes moving fast. AKEMI: "Ele segue a luz. Quem estiver no claro, ele acha."
(26-29s) OVER-THE-SHOULDER past Akemi, WHIP PAN: Kenzo looks along the temple street, still lit by dozens of lanterns above the running families.
(29-36s) LOW ANGLE, slow PUSH-IN: fear still on his face, a crooked grin arriving anyway; he cracks his knuckles. KENZO: "Finalmente, alguma coisa em que eu sou bom." He spins and sprints up the lit street, and the first lantern bends toward his hand.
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

```kling
CENA: 11. A última luz acesa
DUR: 34
SOUND: Lanterns sucked out in rhythm, a thunderclap swallowed halfway, groaning timber, a child calling.
PLACE: the square and temple street at night
FILM: rescue action: one boy hides families in darkness, the prodigy's lightning only feeds the creature, and a girl is trapped with the last light.
CAST: KENZO, REN, GORO, NAO, CREATURE
EXTRA: Damage stays once done. The creature touches nobody.
DIR: Kenzo runs left to right, the creature turns right to left.
LIGHT: Night throughout, dark sky, light only from lanterns, lightning and the creature's ribs.
PAL: Deep blue night, orange flames, white-violet lightning, wet black ash.
SHOTS:
(0-2s) CLOSE, fast TRACKING: Kenzo's right hand streaks along a string of lanterns; each flame snaps into his palm and dies, dark following him.
(2-5s) LOW ANGLE, HANDHELD: he runs backward beside fleeing families, waving them into the black street. KENZO: "Por aqui! No escuro ele não vê vocês!"
(5-7s) STEEP HIGH ANGLE: the creature's faceless head sweeps over the dark street and passes on, finding nothing.
(7-9.5s) LOW ANGLE WIDE, fast PUSH-IN: Ren lands in the open square, white coat flaring, right glove raised, lightning crawling up his arm.
(9.5-11.5s) EXTREME LOW ANGLE, HANDHELD jolt: he whips the arm forward and a white-violet bolt slams into the creature's ribs, lighting the whole square.
(11.5-14.5s) WIDE, CRANE UP: the bolt bends, coils inside the ribcage like thread on a spool and goes silent; the legs stretch and the creature grows a head taller.
(14.5-17s) CLOSE, slow PUSH-IN: Ren's raised hand shakes, his calm face cracks. REN: "Impossível..."
(17-19s) DUTCH ANGLE, WHIP PAN: a huge ash leg swings back and smashes a food stall; poles, cloth and one thick beam crash down.
(19-22s) FOREGROUND FRAME through broken wood, PUSH-IN: Nao is trapped in the gap, unhurt, hugging her small lit lantern. NAO: "Kenzo!"
(22-25.5s) LOW ANGLE MEDIUM: Goro slides in and heaves the beam onto his shoulders, knees bending, teeth clenched. GORO: "Eu seguro! Vai!"
(25.5-28s) OVER-THE-SHOULDER past Nao: beyond the splintered planks the towering creature stops and slowly turns its blank head toward her light.
(28-30s) EXTREME CLOSE-UP: Kenzo's eyes, wide; the tiny lantern flame shines in them.
(30-34s) FLOOR CAMERA, fast TRACKING: his sneakers tear across the stones toward the camera; he skids to a stop between Nao and the creature, arms spread, small against its long legs.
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

```kling
CENA: 12. A mão que apaga
DUR: 42
SOUND: Shaking breath, then full silence with one slow heartbeat; a rush of air, cracking ash, a burst of flames.
PLACE: the dark square at night, broken stall beside the well
FILM: fantasy action: a terrified boy shields a girl from a towering light-eater, and his right hand pulls its stolen flames out, but he cannot finish it.
CAST: KENZO, NAO, CREATURE
EXTRA: DRAGON VOICE is heard only: deep, tired, gentle. Damage stays once done.
DIR: Kenzo faces left to right, the creature right to left.
LIGHT: Night throughout, dark sky, lit by the creature's ribs and Nao's lantern, then slow gold flame.
PAL: Deep blue night, wet black ash, orange stolen flames, golden flame with a hollow black core.
SHOTS:
(0-2.5s) CLOSE, HANDHELD: Kenzo's knees knock together, dust on his black trousers; the unlit lantern rattles at his hip.
(2.5-6s) LOW ANGLE, PUSH-IN: he spreads his arms wider, chin up, voice too high. KENZO: "Ei, feioso! Aqui!"
(6-9s) STEEP HIGH ANGLE from above the creature's head, CRANE DOWN: the boy and the girl's tiny light far below as the long beak begins to bend toward them.
(9-13s) EXTREME CLOSE-UP, slow PUSH-IN: sweat, clenched teeth, mouth shut, eyes flicking sideways and back. KENZO (thought): "Corre, perna. Corre. Não... pra lá não."
(13-15s) OVER-THE-SHOULDER past Nao: her hand grips the back of his jacket, over the black lantern outline.
(15-17.5s) POV of Kenzo, fast PUSH-IN: the blunt black beak shoots straight at the camera; his right hand flies up in front of it.
(17.5-21s) CLOSE, LOCKED: palm against beak, both still; ash floats without falling; no sound but one heartbeat. DRAGON VOICE: "Devolve."
(21-24s) EXTREME CLOSE-UP, slow PUSH-IN: his right iris turns from golden-brown to bright gold, the pupil narrowing to a slit; the left eye does not change.
(24-28s) LOW ANGLE WIDE, QUARTER ORBIT: inside the ribcage every orange flame leans toward him at once; around his hand a slow golden flame opens with a hollow black core, only to the wrist.
(28-32s) CLOSE, HANDHELD: hair and jacket dragged toward his own hand, he shouts through the wind. KENZO: "Você apaga tudo... mas eu apago melhor!"
(32-35s) EXTREME LOW ANGLE, fast CRANE UP: cracks race through the black ribs, the cage bursts open and hundreds of small flames fly up into the night like birds.
(35-37s) WHIP PAN, HANDHELD jolt: the creature's leg lashes out and the shock of air throws Kenzo backward; he tumbles over the stones to the foot of the well.
(37-39s) TOP-DOWN: he lies on his side, the gold flame gone, his right hand grey and numb; he tries to close the fingers and they do not move.
(39-42s) FLOOR CAMERA past his open hand, slow PUSH-IN: beyond it the wounded creature rises again on three shaking legs, ribs empty, and takes one step toward him.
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

```kling
CENA: 13. O homem que já tinha morrido
DUR: 34
SOUND: Straw sandals on stone, one long cracked bell note through the ground, ash falling like sand.
PLACE: the damaged square at night
FILM: drama: an old master thought dead ends the creature with one bell stroke, then recognises the fallen boy's blue armband.
CAST: KENZO, REN, DAICHI, CREATURE
EXTRA: Damage stays once done. Nobody else speaks.
DIR: Daichi walks left to right, the creature faces right to left.
LIGHT: Night throughout, dark sky, small orange flames drifting down like slow snow.
PAL: Deep blue night, drifting orange flames, terracotta poncho, bronze bell, bright blue armband.
SHOTS:
(0-3s) CLOSE, FLOOR CAMERA: a straw sandal steps past Kenzo's fallen hand, unhurried; the end of a dark wooden staff touches the stone beside it.
(3-6.5s) LOW ANGLE, slow CRANE UP: Daichi in his terracotta poncho, grey braid, carved wooden forearm on the staff, small flames drifting down around his shoulders.
(6.5-10.5s) OVER-THE-SHOULDER past Daichi, slow PUSH-IN: the wounded creature sways over him; he looks up at it with pity. DAICHI: "Já chega, velho amigo. Descansa."
(10.5-12.5s) EXTREME CLOSE-UP, HANDHELD jolt: the staff strikes the ground once; the cracked bronze bell shivers and a ring of dust jumps from the stones.
(12.5-16s) WIDE, CRANE DOWN: the ring passes under the creature; it folds its long legs, lowers its head almost gratefully and crumbles into soft black ash.
(16-19.5s) MEDIUM, HANDHELD: Ren steps out of the smoke, coat torn at the hem, paler than ever. REN: "Mestre Daichi? O senhor... morreu."
(19.5-23s) CLOSE, slow PUSH-IN: Daichi scratches his short beard with a wooden finger. DAICHI: "Disseram isso? Que bom. Menos visitas."
(23-25.5s) TOP-DOWN, slow PUSH-IN: in the pile of ash lies a tiny black bell with no clapper; the wooden hand picks it up and closes over it.
(25.5-29.5s) DUTCH ANGLE easing level, PUSH-IN: he kneels by the boy, then sees the blue armband; every trace of humour leaves his face. DAICHI: "Mio..."
(29.5-34s) POV of Kenzo, slow PULL-BACK, then his face in CLOSE: the old man's shape blurs among falling lights; Kenzo's eyelids sink. KENZO: "Quem é... Mio?" His head drops against the stones as a small flame lands beside him and keeps burning.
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

```kling
CENA: 14. O que ficou faltando
DUR: 38
SOUND: An old woman softly humming alone, birds, creaking wood; her humming stops dead, later one small flame catches.
PLACE: the lantern workshop at dawn
FILM: quiet drama: a boy wakes and does not recognise the lullaby he was raised on, then his lantern lights for the first time.
CAST: KENZO, TOMOE, DAICHI
EXTRA: Kenzo's right hand is bandaged. Nobody else anywhere.
DIR: Kenzo looks left to right, Tomoe and Daichi right to left.
LIGHT: Rose dawn through the round window throughout.
PAL: Rose light, cream paper, indigo, terracotta, bright blue cloth, one golden flame with a black core.
SHOTS:
(0-3.5s) CLOSE, slow PUSH-IN: a long torn blue scarf lies on the worktable, its cut edge matching the armband on the sleeping boy's arm behind it.
(3.5-7s) MEDIUM, slow QUARTER ORBIT: Tomoe sits by the bed alcove wringing a cloth, humming quietly, rocking a little, as she has every night.
(7-11.5s) CLOSE: Kenzo's eyes open, sleepy and peaceful, hair flattened on one side. KENZO: "Bonita essa música, vó. É nova?"
(11.5-14.5s) EXTREME CLOSE-UP, LOCKED: her humming stops; water drips from the cloth in her still hands; behind the round glasses her eyes fill.
(14.5-18s) OVER-THE-SHOULDER past Kenzo, slow PUSH-IN: she tucks the blanket under his chin and makes herself smile. TOMOE: "É, menino. É nova."
(18-20.5s) FOREGROUND FRAME through hanging lanterns: Daichi stands in the doorway, his face grave; he has understood, and he slowly shakes his head at Tomoe.
(20.5-25s) LOW ANGLE, slow PUSH-IN: he steps in, ducking under a lantern, his dry smile put back on. DAICHI: "O exame da capital é em trinta dias. Você provavelmente vai reprovar."
(25-29.5s) MEDIUM, fast PUSH-IN: Kenzo shoots upright, blanket flying, freezes in pain, and grins anyway. KENZO: "Provavelmente é o meu segundo nome!"
(29.5-32.5s) HIGH ANGLE, slow CRANE DOWN: on the floor by the bed the little lantern that never burned gives one soft breath; a golden flame with a hollow black core stands up inside it.
(32.5-38s) CLOSE, slow PUSH-IN: Kenzo lifts it to his face with both hands, gold light trembling on wet eyes, a smile with no joke in it. KENZO: "Ela acendeu..." Behind him, out of the light, Tomoe grips Daichi's wooden hand.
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

```kling
CENA: 15. O oitavo sino
DUR: 16
SOUND: One water drop, a low metallic hum rising alone, many knees touching stone at once.
PLACE: a round underground stone chamber with eight wall niches, seven holding bronze bells
FILM: mystery: in a hidden chamber a gentle man feels a silent bell wake up and sends his order for the boy.
CAST: SEIRAN
EXTRA: Kneeling hooded figures of black ash appear only in shot 5.
DIR: Seiran looks right to left.
LIGHT: Underground darkness throughout, thin cold light from a single opening above.
PAL: Cold grey stone, black, dull bronze, one thin line of gold.
SHOTS:
(0-3s) CLOSE, slow PUSH-IN: a small black bell with no clapper rests in an open pale palm; it begins to tremble by itself, dust jumping from its rim.
(3-5.5s) LOW ANGLE, slow CRANE UP: past the hand, a dark-grey tunic, a thin gold line down the throat, to Seiran's silver hair in the cold light.
(5.5-8s) OVER-THE-SHOULDER past Seiran, slow PUSH-IN: seven bronze bells in seven niches hum in answer; the eighth niche is empty and dark.
(8-12.5s) CLOSE, slow PUSH-IN: his tired eyes shine with relief and he smiles tenderly. SEIRAN: "O coração voltou a bater. Tragam o menino... com cuidado."
(12.5-16s) STEEP HIGH ANGLE, PULL-BACK REVEAL: the floor behind him is full of kneeling figures of black ash, spreading out to the walls as the bell keeps trembling in his hand.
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
| Folhas de personagens, criatura e cenários | {NFOLHAS} imagens | {CFOLHAS} |
| Ilustrações de Kenzo, prompts 1 a 7 | 9 imagens | 15,75 |
| Folhas de referência das cenas | 15 imagens | 26,25 |
| Rascunho do episódio em 480p | {SEG} segundos | {C480} |
| Episódio em 1080p, geração direta | {SEG} segundos | {C1080} |

Imagens a 1,75 crédito. Vídeo a 1 crédito por segundo em 480p e 2,5 em 1080p. Os valores não incluem refações. O custo de finalizar um rascunho em 1080p não foi consultado.

**Ordem sugerida:** folhas de Kenzo, Goro, Bunta e da academia, folha de referência da cena 5 e rascunho da cena 5. São 42,75 créditos para validar rosto, estilo e voz em português antes de investir no resto.
