import cv2,numpy as np,re
s=cv2.imread('/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/5569564c-image.jpg');print(s.shape)
m=np.zeros(s.shape[:2],np.uint8);cv2.circle(m,(273,441),47,255,-1);s=cv2.inpaint(s,m,5,cv2.INPAINT_TELEA)
cv2.imwrite('avcat.png',s[345-126:345+126,177-126:177+126])
h=open('tig.html').read()
def r(a,b):
    global h
    assert a in h,a;h=h.replace(a,b)
sel='<svg style="display:inline-block;vertical-align:-3px;margin-left:6px" width="20" height="20" viewBox="-12 -12 24 24"><path fill="#4a9bf5" d="'+'M'+'L'.join(f'{(11 if i%2 else 8.8)*np.cos(i*np.pi/10):.2f} {(11 if i%2 else 8.8)*np.sin(i*np.pi/10):.2f}' for i in range(20))+'Z"/><path d="M-4.4 .3L-1.3 3.4L4.6 -3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
r('>chagas_criativo</b>','>chagas_catolico'+sel+'</b>');r('>Chagas Criativo</b>','>Chagas | Pascom</b>')
h=re.sub(r'<div style="left:14px;top:100px.*?</div></div>','<img src="avcat.png" style="left:14px;top:100px;width:82px;height:82px;border-radius:50%;box-shadow:0 0 0 2.5px #5a626c"><div style="left:6px;top:93px;width:100px;height:30px;border-radius:13px;background:#2c3037;text-align:center;font-size:10.5px;line-height:12.5px;padding-top:2px;box-sizing:border-box">Siga<br><b style="font-weight:600;font-size:10px">@chagas_criativo</b></div><div style="left:24px;top:117px;width:11px;height:11px;border-radius:50%;background:#2c3037"></div>',h,1,re.S)
for a,b in(('>4<','>247<'),('>171<','>16,5 mil<'),('>224<','>842<')):r(a,b)
i=h.index('<i style="left:14px;top:192px');j=h.index('<svg style="left:52px;top:414px"');L='<span style="color:#8fa6ff">'
ch=lambda x,y,w,t:f'<div style="left:{x}px;top:{y}px;width:{w}px;height:25px;border-radius:13px;border:1px solid #30363e;box-sizing:border-box;text-align:center;font-size:11px;line-height:23px;font-weight:600">{t}</div>'
h=h[:i]+f'''<i style="left:14px;top:192px;font-size:14px;line-height:18.5px;white-space:pre">Sua criatividade cabe no celular 📱
{L}@chagas_criativo</span>
🏷️ Cupom CHAGAS: {L}@use.mariae @use.dons</span>
🎨 Presets pra criar fora do óbvio 👇</i><b style="left:14px;top:270px;font-size:13.5px;font-weight:600">🔗 shootframed.com/app?c=cha... e outros 3 links</b>'''+ch(14,297,124,'chagas_catolico')+ch(146,297,196,'▷ Como Noiva Adornada no...')+'''<div style="left:14px;top:334px;width:177px;height:35px;border-radius:9px;background:#4a5df9"></div><div style="left:198px;top:334px;width:178px;height:35px;border-radius:9px;background:#2a2f37"></div>
<b style="left:14px;width:177px;text-align:center;top:342px;font-size:15px;font-weight:600">Seguir</b><b style="left:198px;width:178px;text-align:center;top:342px;font-size:15px;font-weight:600">Mensagem</b>'''+h[j:]
h=re.sub(r'<img src="post\d.png"[^>]*>','',h);open('tcat.html','w').write(h)
open('instacat.py','w').write(open('instahd.py').read().replace("'tig.png'","'tcat.png'").replace("'instahd.png'","'instacat.png'"))
