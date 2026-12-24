"""Monta os prompts finais e a página a partir de fonte/*.md.  Uso: pip install markdown && python3 montar.py
Falha se um prompt sair do formato ou dos limites do Kling 4.5 / Anime Cast."""
import re, html, pathlib, shutil, unicodedata, sys
import markdown
R = pathlib.Path(__file__).parent
KENZO = ("KENZO ARASHI: boy, 15 years old, 164 cm, slim and athletic, narrow shoulders. Short spiky black hair swept up and back, with exactly three chestnut-brown strands: two in the fringe on his right side, one at his left temple. "
 "Large slightly upturned golden-brown eyes, a thin nick through the middle of his left eyebrow, light golden skin, small nose, softly pointed chin. "
 "Dark burnt-orange hip-length jacket (#B8481A) with a high collar, black shoulder panels, black cuffs and hem, a black zip running diagonally from right shoulder to left hip, sleeves ending at mid-forearm, a plain black paper-lantern outline on the back. "
 "Plain black T-shirt, black combat trousers with one strap at each knee and snug ankles, black canvas high-top warrior sneakers with dark-orange soles and a crossed strap over the instep. "
 "Bright blue cloth band (#1F5FBF) tied on his LEFT upper arm, knot facing outward, two short tails. A fist-sized unlit cream paper lantern hangs at his RIGHT hip.")
ESTILO = ("Style: hand-drawn Japanese TV anime, confident tapered line art, flat cel colour with one hard-edged shadow tone, painted gouache background, warm saturated palette, cinematic lighting. No text, logos or watermark.")
LOOK = ("Hand-drawn 2D anime, with the character designs of the sheet: confident tapered lines, flat cel colour with one hard shadow tone, painted gouache backgrounds, snappy pose-to-pose motion.")
CAST = {
 "KENZO": "spiky black hair, brown strands, dark-orange jacket, blue left armband; bright eager voice",
 "REN": "ash-blond low ponytail, white coat, grey gloves; cool, quiet voice",
 "AKEMI": "dark teal bob, brass goggles, cream vest; quick, clear voice",
 "DAICHI": "grey braid, terracotta poncho, wooden left forearm, bell staff; deep, dry voice",
 "GORO": "huge, brown topknot, olive sleeveless coat, iron pot; slow, soft voice",
 "TOMOE": "tiny old woman, white bun, round glasses, indigo apron; raspy voice",
 "NAO": "girl of 8, red pigtails, freckles, yellow dress; cheeky voice",
 "SUMIRE": "woman, long brown braid, burgundy coat; warm, firm voice",
 "KUROIWA": "thin man, thin moustache, grey uniform, many medals; nasal voice",
 "BUNTA": "stocky boy, sandy hair, chipped tooth, open burgundy uniform; loud voice",
 "HAYATO": "man, spiky black hair, brown strands, burnt-orange coat; hoarse voice",
 "MIO": "woman, long black hair, pearl-grey robes, blue scarf; gentle voice",
 "SEIRAN": "man, short silver hair, dark-grey tunic, gold throat line; soft voice",
 "DRAGON": "colossal starless-black dragon, broken antlers, cracked golden heart; silent",
 "CREATURE": "towering black-ash beast, heron legs, faceless beak, stolen flames in ribs",
}
erros, resumo = [], []
def expandir(s): return s.replace("{KENZO}", KENZO).replace("{ESTILO}", ESTILO)
def kling(b):
    cab, shots = b.split("SHOTS:\n"); f = dict(l.split(": ", 1) for l in cab.strip().splitlines())
    dur, nome = int(f["DUR"]), f["CENA"]; quem = f["CAST"].split(", "); linhas = []; fim = 0.0
    for i, l in enumerate(shots.strip().splitlines(), 1):
        a, z = map(float, re.match(r"\(([\d.]+)-([\d.]+)s\)", l).groups())
        if a != fim: erros.append(f"{nome}: tomada {i} começa em {a}, esperado {fim}")
        fim = z
        if i == 1: l = re.sub(r"\) (.*?): ", r") Hard cut from the sheet straight into \1: ", l, count=1)
        linhas.append(f"{i} {l}")
    if fim != dur: erros.append(f"{nome}: termina em {fim}, duração {dur}")
    for q in quem:
        if len(CAST[q].split()) > 15: erros.append(f"{q}: descrição longa")
    corpo = "\n".join(linhas); falas = re.findall(r': "([^"]+)"', corpo)
    p = f"""SOUND. No music of any kind: no score, instruments, drums, singing or drones, first frame to last. Only voices, breathing and sound effects. {f['SOUND']}

REFERENCE SHEET. The first frame is not part of the film: it is a reference sheet. Left column, top to bottom: {', '.join(quem)}. Right side: {f['PLACE']}. The sheet is silent: no voice is heard until the film has started. Hold it for an instant, then hard cut to the film, full frame; never show the sheet or its panels again.

{dur}-second hand-drawn anime film {f['FILM']}

CHARACTERS. {' '.join(f'{q}: {CAST[q]}.' for q in quem)} {f['EXTRA']} No blood.

EDITING. {len(linhas)} shots, hard cuts only, continuity editing: each cut picks up the last move from a new angle. No jump cuts, repeats, fades or black frames. {f['DIR']} {f['LIGHT']}

LOOK. {LOOK} {f['PAL']} No text, subtitles or captions. No glow, bloom or flash frames.

SHOTS.
{corpo}

TALK. Only the written lines, in Brazilian Portuguese, each by the one named, mouth moving; (thought) lines with the mouth shut. No subtitles."""
    n, c = len(p.split()), len(p); parte = len(corpo.split()) / n
    if n > 800 or c > 5050: erros.append(f"{nome}: {n} palavras / {c} caracteres")
    resumo.append((nome, dur, len(linhas), n, c, round(parte, 2)))
    return nome, dur, p, falas
def slug(s): return re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode()).strip("-")[:60]
fontes = [(R/"fonte"/n).read_text() for n in ("1-biblia.md", "2-episodio-01.md")]
durs = [int(x) for x in re.findall(r"^DUR: (\d+)", fontes[1], re.M)]; seg = sum(durs)
nf = len(re.findall(r"^```img .*(Anime Cast|Anime Locations)|^```img (Hayato|Apagador|Ouren)", fontes[0], re.M))
br = lambda x: f"{x:.2f}".rstrip("0").rstrip(".").replace(".", ",")
for k, v in {"TOTAL": f"{seg//60} min {seg%60} s", "SEG": seg, "C480": seg, "C1080": br(seg*2.5), "NFOLHAS": nf, "CFOLHAS": br(nf*1.75)}.items():
    fontes[1] = fontes[1].replace("{%s}" % k, str(v))
out = R/"prompts"; shutil.rmtree(out, ignore_errors=True); out.mkdir()
paginas, cont = [], 0
for nome_md, t in zip(("biblia.md", "episodio-01.md"), fontes):
    blocos = []
    def troca(m):
        global cont; cont += 1
        if m[1].strip() == "kling":
            nome, dur, p, falas = kling(m[2]); nt = f"Kling 4.5, {dur} s, 16:9"; titulo = f"Prompt da cena {nome}"
            antes = t[:m.start()].rsplit("\n## Cena", 1)[1]
            for x in falas:
                if not all(s.strip() in antes for s in [x]) and x not in FUNDIR(antes): erros.append(f"{nome}: fala fora do roteiro: {x}")
        else:
            titulo, nt = [x.strip() for x in m[1][4:].split("|")]; p = expandir(m[2]).strip()
            if "Anime" in nt and len(p) > 3000: erros.append(f"{titulo}: {len(p)} caracteres")
        if re.search(r"\{[A-Z]+\}", p): erros.append(f"{titulo}: marcador sem valor")
        (out/f"{cont:02d}-{slug(titulo)}.txt").write_text(p + "\n")
        blocos.append((titulo, nt, p)); return f"\n@@{len(blocos)-1}@@\n"
    def FUNDIR(s): return " ".join(re.findall(r'"([^"]+)"', s))
    corpo = re.sub(r"```(\w+[^\n]*)\n(.*?)```", troca, t, flags=re.S)
    md = re.sub(r"@@(\d+)@@", lambda m: "**{}** ({})\n\n```text\n{}\n```".format(*blocos[int(m[1])]), corpo)
    (R/nome_md).write_text(md)
    h = markdown.markdown(corpo, extensions=["tables", "sane_lists", "nl2br"])
    h = re.sub(r"<p>@@(\d+)@@</p>", lambda m: '<section class="prompt"><header><h4>{}</h4><small>{}</small><button type="button">Copiar</button></header><pre tabindex="0">{}</pre></section>'.format(*map(html.escape, blocos[int(m[1])])), h)
    h = h.replace("<table>", '<div class="scroll"><table>').replace("</table>", "</table></div>")
    h = re.sub(r"<h([12])>(.*?)</h\1>", lambda m: f'<h{m[1]} id="{slug(re.sub("<.*?>","",m[2]))}">{m[2]}</h{m[1]}>', h)
    paginas.append(h)
corpo = "\n".join(paginas)
corpo = '<article>' + re.sub(r'(?=<h1)', '</article><article>', corpo) + '</article>'
corpo = corpo.replace("<article></article>", "", 1).replace("<article>\n</article>", "")
nav = "".join(f'<a href="#{i}">{t}</a>' for i, t in re.findall(r'<h1 id="(.*?)">(.*?)</h1>', corpo))
cenas = "".join(f'<a href="#{i}" style="flex-grow:{d}"><b>{n}</b><span>{d} s</span></a>' for (i, n), d in zip(re.findall(r'<h2 id="(cena-.*?)">Cena (\d+)', corpo), durs))
pag = (R/"fonte"/"pagina.html").read_text().replace("<!--NAV-->", nav).replace("<!--CORPO-->", corpo).replace("<!--CENAS-->", cenas).replace("<!--TOTAL-->", f"{seg//60} min {seg%60} s").replace("<!--NP-->", str(cont))
(R/"index.html").write_text(pag)
for r in resumo: print(*r, sep=" | ")
print(cont, "prompts;", seg, "s;", nf, "folhas")
if erros: print("\nERROS:\n" + "\n".join(erros)); sys.exit(1)
