# wallpapers da capa SANTO Carlo Acutis
s=open('casanto.py').read();exec(s.split("wl('w_p'")[0])
wl('sw1',1080,2340,1.15,-161,540,C1);wl('sw2',1024,1366,1.0,-98,18,C1);wl('sw3',1920,1080,.94,387,-100,C1)
subprocess.run('node rs.js sw1,1080,2340,2 sw2,1024,1366,2 sw3,1920,1080,2',shell=True,check=True)
R=[]
for a,b in zip(('sw1','sw2','sw3'),('celular','tablet','computador')):
    o=grao(cv2.imread(a+'.png'));cv2.imwrite(f'../santo-carlo-wallpaper-{b}.jpg',o,[1,96]);print(b,o.shape);R.append(cv2.resize(o,(int(o.shape[1]*900/o.shape[0]),900),interpolation=3))
cv2.imwrite('z.png',np.hstack(R))
