# Cola a camada de texto (feita reta, 1000 x 1414, em escala 2) no cartaz da foto, na perspectiva dele, e sai em 1080 x 1350.
import cv2, numpy as np, sys
base, camada, saida = sys.argv[1:4]
im = cv2.imread(base).astype(float)
t = cv2.imread(camada, cv2.IMREAD_UNCHANGED).astype(float)
src = np.float32([(0,0),(2000,0),(2000,2828),(0,2828)])
dst = np.float32([(322,111),(842,222),(842,1261),(324,1333)])
H = cv2.getPerspectiveTransform(src, dst)
w = cv2.warpPerspective(t, H, (im.shape[1], im.shape[0]), flags=cv2.INTER_AREA)
a = w[..., 3:4] / 255.
# luz do cartaz na foto: a tinta branca acompanha o claro/escuro da parede (mais escuro embaixo à esquerda)
luz = np.clip(cv2.GaussianBlur(cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2GRAY), (0, 0), 60) / 200., 0.94, 1.0)[..., None]
cor = w[..., :3] * luz
out = im * (1 - a) + cor * a
out = cv2.GaussianBlur(out, (0, 0), 0.5) * a + out * (1 - a)
out += np.random.default_rng(3).normal(0, 5, out.shape) * a
out = np.clip(out, 0, 255).astype(np.uint8)
cv2.imwrite(saida, cv2.resize(out, (1080, 1350), interpolation=cv2.INTER_AREA))
