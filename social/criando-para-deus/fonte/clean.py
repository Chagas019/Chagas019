from PIL import Image, ImageFilter
import statistics
def tilefill(im, box, src):
    x0,y0,x1,y1=box; sx0,sy0,sx1,sy1=src; sw,sh=sx1-sx0,sy1-sy0
    tile=im.crop(src)
    for y in range(y0,y1,sh):
        for x in range(x0,x1,sw):
            w=min(sw,x1-x); h=min(sh,y1-y)
            im.paste(tile.crop((0,0,w,h)),(x,y))
def key(im,box,src):
    # replace cream-colored pixels inside box with texture from src
    tex=im.crop(src); tp=tex.load(); px=im.load(); x0,y0,x1,y1=box
    for y in range(y0,y1):
        for x in range(x0,x1):
            r,g,b=px[x,y]
            if b>40 and b>0.45*r and g>0.8*r: px[x,y]=tp[x%tex.width,y%tex.height]
def shift(im, box, dx, dy=0):
    x0,y0,x1,y1=box; im.paste(im.crop((x0+dx,y0+dy,x1+dx,y1+dy)),(x0,y0))

# S01 <- ref3
im=Image.open('ref3.jpg').convert('RGB')
src=(0,0,1200,300)
for b in [(100,300,1000,588),(100,588,535,610),(650,588,1000,610),(230,1062,1090,1345),(230,1040,345,1062),(860,1040,1090,1062),(500,1052,640,1064)]: tilefill(im,b,src)
im.save('c1.png')
# S02 <- ref5
im=Image.open('ref5.jpg').convert('RGB'); tilefill(im,(200,330,980,1340),(0,0,1200,320)); im.save('c2.png')
# S03 <- ref2
im=Image.open('ref2.jpg').convert('RGB')
for b in [(330,330,880,614),(360,886,840,1170),(320,1258,880,1335)]: tilefill(im,b,(0,0,1200,320))
key(im,(340,595,870,628),(0,0,1200,320)); key(im,(360,866,860,905),(0,0,1200,320))
im.save('c3.png')
# S04 <- ref6
im=Image.open('ref6.jpg').convert('RGB')
for b in [(90,180,1010,462),(520,1005,1120,1112),(180,1180,870,1302),(330,1392,870,1478)]: tilefill(im,b,(0,0,1200,170))
im.save('c4.png')
# S05 <- ref4
im=Image.open('ref4.jpg').convert('RGB'); tilefill(im,(100,178,1110,835),(0,0,1200,175)); im.save('c5.png')
# S06 <- ref1
im=Image.open('ref1.jpg').convert('RGB'); px=im.load()
r3=Image.open('ref3.jpg').convert('RGB')
tex=Image.new('RGB',(1200,760)); tex.paste(r3.crop((0,0,1200,300)),(0,0)); tex.paste(r3.crop((0,1350,1200,1600)),(0,300)); tex.paste(r3.crop((0,0,1200,210)),(0,550))
bound=[]
for x in range(1200):
    yb=700
    for y in range(380,720):
        r,g,b=px[x,y]
        if g>r+15 and g>b+40:
            yb=y;break
    bound.append(yb)
# median smooth
import numpy as np
xs=np.arange(1200); bb=np.array(bound); good=bb<700
p=np.polyfit(xs[good],bb[good],5); fit=np.polyval(p,xs)
# refit using inliers only
res=np.abs(bb-fit); inl=good&(res<15); p=np.polyfit(xs[inl],bb[inl],6); sm=[int(v)+2 for v in np.polyval(p,xs)]
tp=tex.load()
for x in range(1200):
    for y in range(0,sm[x]+1): px[x,y]=tp[x,y]
# Q tail into grass
for x in range(222,348):
    w=max(0,min(1,(x-222)/22,(348-x)/22))
    for y in range(sm[x]+1,672):
        a=px[x,y]; c=px[x+120,y]; px[x,y]=tuple(int(a[i]*(1-w)+c[i]*w) for i in range(3))
# criando para [e com] Deus
shift(im,(365,1095,600,1315),-360); shift(im,(600,1095,840,1315),360)
shift(im,(520,1462,680,1502),220)
im.save('c6.png')
print(min(sm),max(sm))
