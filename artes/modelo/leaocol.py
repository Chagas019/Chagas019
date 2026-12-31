# slide "Nova colecao de wallpapers, link na bio" no estilo branco
import zipfile,cv2,numpy as np,shutil,subprocess
z=zipfile.ZipFile('../Colecao-Nova-Chagas-Criativo-21.zip');N=[n for n in z.namelist() if not n.endswith('/')]
def g(dev,art):
    c=[n for n in N if dev in n.lower() and n.lower().rsplit('.',1)[0].rsplit('/',1)[-1].endswith(art)];print(dev,art,c);return cv2.imdecode(np.frombuffer(z.read(c[0]),np.uint8),1)
import sys
if len(sys.argv)>1:print('\n'.join(N[:63:4]));sys.exit()
shutil.copy('dev.png','dev_ant.png')
for w,d,a in(('w_l','note','papa-leao-xiv'),('w_t','tablet','sagrada-familia-lirios'),('w_p','cel','nossa-senhora-aparecida')):cv2.imwrite(w+'.png',g(d,a))
subprocess.run(['python3','md.py'],check=True,stdout=subprocess.DEVNULL);shutil.move('dev.png','devleao.png');shutil.move('dev_ant.png','dev.png')
