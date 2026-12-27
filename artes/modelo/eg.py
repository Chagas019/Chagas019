import cv2,numpy as np,sys
D='/home/user/Chagas019/artes/sao-joao-movimento/sao-joao-cruz-verde-4k-%d.jpg'
for i in map(int,sys.argv[1:]):
    g=cv2.GaussianBlur(np.random.default_rng(i).normal(0,1,(3840,3072)).astype(np.float32),(0,0),1.3);g=(g/g.std()*2.2)[...,None]
    a=np.clip(cv2.imread(f'q{i}.png').astype(np.float32)+g,0,255).astype(np.uint8);assert a.shape==(3840,3072,3);cv2.imwrite(D%i,a,[1,95])
