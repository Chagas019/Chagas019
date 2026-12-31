src=open('hge.py').read().split("S={}\n")[0];exec(src)
CR='#f3d9c6';BG='#301a17'
Mc='ft5/manufacturing-consent/package/files/manufacturing-consent-latin-400-normal.woff2'
CS=CS.replace('</style>',F('GO',Mc)+F('BI',Bz(400,'italic'))+F('BS',Bz(600,'italic'))+'</style>')
DF='<defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9da"/><stop offset="1" stop-color="#d9a58a"/></linearGradient></defs>'
svg=lambda W,H,c:CS+f'<svg width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg"><rect width="{W}" height="{H}" fill="{BG}"/>{DF}{c}</svg>'
go=lambda t,x,y,f,a='middle':f'<text x="{x}" y="{y}" text-anchor="{a}" font-family="GO" font-size="{f}" fill="url(#tg)">{t}</text>'
fg=lambda x,y,k:f'<image href="figr.png" x="{x}" y="{y}" width="{1080*k:.0f}" height="{1350*k:.0f}"/>'
sig=lambda x,y,k,r=62:f'<text x="{x}" y="{y}" font-family="CG" font-size="{24*k:.0f}" fill="#e9e2d2" transform="rotate({r} {x} {y})">chagas_criativo</text>'
def ital(ps,x,y,w,H,f=33):
    q=''.join(f'<p style="margin:0 0 {f*.95:.0f}px">{p}</p>' for p in ps)
    return f'<foreignObject x="{x}" y="{y}" width="{w}" height="{H}"><div xmlns="http://www.w3.org/1999/xhtml" lang="pt-BR" style="font:{f}px/1.24 BI;color:#e2b9a1">{q}</div></foreignObject>'
S={}
S[1]=go('santa',520,176,112)+go('Maria',540,372,330)+fg(130,300,.78)+sig(130+895*.78,300+600*.78,.78)+lgf(1000,1268,92,.9)
S[2]=go('Mãe de Deus,',96,330,122,'start')+ital(['hoje a Igreja celebra a tua Solenidade: é a Oitava do Natal, oito dias depois do nascimento de Jesus.','Deste à luz o Filho de Deus, verdadeiro Deus e verdadeiro homem.','No teu colo colocamos o ano que começa.','No Brasil, dia 1º de janeiro é dia de preceito: dia de Santa Missa.'],100,372,600,760)+fg(700,190,1.15)+lgf(540,1238,92,.9)
for i in S:open(f'hr{i}.html','w').write(svg(1080,1350,S[i]))
if __name__=='__main__':
    rs([f'hr{i},1080,1350,1.4' for i in S]);cv2.imwrite('z6r.png',np.hstack([cv2.imread(f'hr{i}.png') for i in S]))
