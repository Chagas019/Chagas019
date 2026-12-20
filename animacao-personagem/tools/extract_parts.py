"""Recorta as camadas da animação direto da folha de modelo (ref/model-sheet.jpg).

Nada é redesenhado: cada camada é um recorte dos pixels originais, com o fundo
branco removido. Gera parts/*.png (em 2x) e parts/parts.json com posição e pivôs
em coordenadas da folha.

Uso: python3 tools/extract_parts.py
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEET = np.asarray(Image.open(os.path.join(ROOT, 'ref/model-sheet.jpg')).convert('RGB')).astype(np.int32)
OUT = os.path.join(ROOT, 'parts'); os.makedirs(OUT, exist_ok=True)
UP = 2
LINE = np.array([22, 19, 22])
meta = {}


def alpha_for(box):
    """Alfa do recorte: fundo = branco conectado à borda; contorno suavizado."""
    x0, y0, x1, y1 = box
    rgb = SHEET[y0:y1, x0:x1].copy()
    bright = rgb.min(axis=2) > 222
    lab, n = ndimage.label(bright, structure=np.ones((3, 3)))
    edge = set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]]))) - {0}  # base não semeia: o cordão branco encosta nela
    bg = np.isin(lab, list(edge))
    a = np.where(bg, 0, 255).astype(np.float64)
    near = ndimage.binary_dilation(bg, iterations=2) & ~bg
    lum = rgb.mean(axis=2)
    soft = np.clip((250 - lum) / (250 - 110), 0, 1) * 255
    a[near] = np.minimum(a[near], soft[near])
    rgb[near] = LINE  # franja vira cor de contorno: borda limpa, sem halo branco
    # mantém só o maior bloco (descarta pedaços de figuras vizinhas)
    lab2, n2 = ndimage.label(a > 20, structure=np.ones((3, 3)))
    if n2 > 1:
        sizes = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
        keep = 1 + int(np.argmax(sizes))
        a[(lab2 != keep) & (lab2 > 0)] = 0
    return rgb, a


def save(name, rgb, a, box, extra=None):
    x0, y0, x1, y1 = box
    ys, xs = np.nonzero(a > 0)
    if len(xs) == 0:
        raise SystemExit(f'{name}: vazio')
    bx0, bx1, by0, by1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    img = np.dstack([rgb, a]).astype(np.uint8)[by0:by1, bx0:bx1]
    im = Image.fromarray(img, 'RGBA')
    im = im.resize((im.width * UP, im.height * UP), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.png'), optimize=True)
    meta[name] = {'x': int(x0 + bx0), 'y': int(y0 + by0), 'w': int(bx1 - bx0), 'h': int(by1 - by0), **(extra or {})}


def rows(a, box, y_from=None, y_to=None, feather=0):
    """Mantém só as linhas [y_from, y_to) (coordenadas da folha), com borda suave opcional."""
    x0, y0, _, _ = box
    out = a.copy()
    yy = np.arange(a.shape[0])[:, None] + y0
    if y_from is not None:
        out[(yy < y_from).repeat(a.shape[1], 1)] = 0
        if feather:
            ramp = np.clip((yy - y_from) / feather, 0, 1)
            out *= ramp
    if y_to is not None:
        out[(yy >= y_to).repeat(a.shape[1], 1)] = 0
        if feather:
            ramp = np.clip((y_to - yy) / feather, 0, 1)
            out *= ramp
    return out


def below_line(a, box, p, q, keep_below=True):
    """Corta pela reta p→q (coordenadas da folha)."""
    x0, y0, _, _ = box
    H, W = a.shape
    yy, xx = np.mgrid[0:H, 0:W]
    X, Y = xx + x0, yy + y0
    side = (q[0] - p[0]) * (Y - p[1]) - (q[1] - p[1]) * (X - p[0])  # >0 = abaixo da reta
    m = side > 0 if keep_below else side <= 0
    return np.where(m, a, 0)


# ---------------------------------------------------------------- frente
F = (85, 0, 345, 690)
rgb, a = alpha_for(F)
# (figura inteira não é usada na animação)

# antebraço esquerdo do personagem (lado direito da tela): pele + contorno externo
fx0, fy0 = F[0], F[1]
R = (258, 276, 318, 378)
sub = rgb[R[1]-fy0:R[3]-fy0, R[0]-fx0:R[2]-fx0]
skin = (sub[..., 0] > 150) & (sub[..., 0] - sub[..., 2] > 55)
lab, n = ndimage.label(skin)
big = 1 + int(np.argmax(ndimage.sum(skin, lab, range(1, n + 1))))
skin = lab == big
arm_mask = np.zeros_like(a, dtype=bool)
for j in range(skin.shape[0]):
    xs = np.nonzero(skin[j])[0]
    if len(xs) == 0:
        continue
    y = R[1] + j
    right = xs.max() + (9 if y < 358 else 3)
    arm_mask[y - fy0, R[0] - fx0 + xs.min(): R[0] - fx0 + right + 1] = True
arm_a = np.where(arm_mask, a, 0)
body_a = np.where(arm_mask, 0, a)
save('front_forearm', rgb, arm_a, F, {'pivot': [293, 283]})
yyf = np.arange(arm_a.shape[0])[:, None] + F[1]
save('front_forearm_soft', rgb, arm_a * np.clip((yyf - 279) / 9, 0, 1), F, {'pivot': [293, 283]})

# corpo sem a cabeça (mantém o pescoço) e cabeça separada, com sobreposição
save('front_body', rgb, rows(body_a, F, y_from=131), F)
save('front_head', rgb, rows(a, F, y_to=139, feather=3), F, {'pivot': [207, 136]})

# ---------------------------------------------------------------- perfil (olhando para a direita)
S = (945, 0, 1100, 690)
rgb, a = alpha_for(S)
# (figura inteira não é usada na animação)
body = rows(a, S, y_to=400, feather=4)
# bolsa: a parte que sai das costas é só da bolsa; a borda interna some em degradê
H, W = body.shape
yy, xx = np.mgrid[0:H, 0:W]
X, Y = xx + S[0], yy + S[1]
inband = (Y >= 298) & (Y < 386)
bag_w = np.where(inband, np.clip((1004 - X) / 10, 0, 1), 0)
save('side_bag', rgb, body * bag_w, S, {'pivot': [999, 302]})
save('side_body', rgb, np.where(inband & (X < 980), 0, body), S)
leg = rows(a, S, y_from=376)
HEM_P, HEM_Q = (955, 603), (1045, 617)
thigh = rows(leg, S, y_to=514)
Ht, Wt = thigh.shape
yy, xx = np.mgrid[0:Ht, 0:Wt]
X, Y = xx + S[0], yy + S[1]
# topo arredondado em volta do quadril: a coxa gira sem mostrar quina reta
inside = ((X - 1016) / 52.0) ** 2 + ((Y - 428) / 46.0) ** 2 <= 1
thigh = np.where((Y < 428) & ~inside, 0, thigh)
save('side_thigh', rgb, thigh, S, {'pivot': [1018, 392]})
shin = below_line(rows(leg, S, y_from=496), S, HEM_P, HEM_Q, keep_below=False)
save('side_shin', rgb, shin, S, {'pivot': [1012, 505]})
foot = below_line(leg, S, HEM_P, HEM_Q, keep_below=True)
# resto de fundo branco preso entre a barra da calça e o calcanhar
Hf, Wf = foot.shape
yy, xx = np.mgrid[0:Hf, 0:Wf]
stray = (rgb.min(axis=2) > 190) & (xx + S[0] < 1000) & (yy + S[1] < 632)
foot = np.where(stray, 0, foot)
save('side_foot', rgb, foot, S, {'pivot': [1008, 612]})

# ---------------------------------------------------------------- rostos (linha de baixo da folha)
FACES = {'neutra': 148, 'sorriso': 393, 'gargalhada': 637, 'surpresa': 880, 'seria': 1135, 'desconfiada': 1385}


# olhos medidos na folha: (centro x, centro y, meia-largura, meia-altura)
EYES = {
    'neutra': [(107, 827, 20, 6), (172, 825, 20, 6)],
    'sorriso': [(358, 825, 21, 6), (425, 818, 19, 6)],
    'surpresa': [(856, 822, 18, 13), (920, 817, 18, 13)],
    'seria': [(1108, 835, 19, 6), (1175, 832, 18, 6)],
    'desconfiada': [(1361, 834, 19, 7), (1425, 821, 18, 6)],
    'head': [(189, 80, 9, 4), (226, 76, 10, 4)],
}


def blink(rgb, a, eyes, box):
    """Olho fechado: pinta a pele ao redor sobre o olho e traça a pálpebra fechada."""
    x0, y0 = box[0], box[1]
    im = Image.fromarray(np.dstack([rgb, a]).astype(np.uint8), 'RGBA')
    d = ImageDraw.Draw(im)
    for (cx, cy, hw, hh) in eyes:
        cx -= x0; cy -= y0
        w, h = hw + 3, hh + 3
        ring = []
        for yy in range(int(cy - h - 8), int(cy + h + 10)):
            for xx in range(int(cx - w - 6), int(cx + w + 6)):
                c = rgb[yy, xx]
                if c[0] > 170 and c[0] - c[2] > 50 and c.min() < 215:
                    ring.append(c)
        sk = tuple(int(v) for v in np.median(np.array(ring), axis=0)) if ring else (214, 145, 92)
        d.ellipse([cx - w, cy - h - 3, cx + w, cy + h + 1], fill=sk + (255,))
        lw = max(2, round(hw * .16))
        d.arc([cx - w + 1, cy - hh - 2, cx + w - 1, cy + hh * .9 + 2], 15, 165, fill=tuple(int(v) for v in LINE) + (255,), width=lw)
    arr = np.asarray(im).astype(np.int32)
    return arr[..., :3], arr[..., 3]


for name, c in FACES.items():
    box = (c - 128, 692, c + 128, 1005)
    rgb, a = alpha_for(box)
    save('face_' + name, rgb, a, box)
    if name in EYES:
        r2, a2 = blink(rgb, a, EYES[name], box)
        save('face_' + name + '_blink', r2, a2, box)

# piscada da cabeça do corpo frontal
rgb, a = alpha_for(F)
ha = rows(a, F, y_to=139, feather=3)
r2, a2 = blink(rgb, ha, EYES['head'], F)
save('front_head_blink', r2, a2, F, {'pivot': [207, 136]})

data = {'scale': UP, 'parts': meta}
json.dump(data, open(os.path.join(OUT, 'parts.json'), 'w'), indent=1)
open(os.path.join(OUT, 'parts.js'), 'w').write('window.PARTS = ' + json.dumps(data) + ';\n')
print(len(meta), 'camadas')
