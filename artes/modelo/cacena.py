I='#120f10'
# lampadas do letreiro (matriz 5x7)
MT={'C':'01110100011000010000100001000101110','A':'01110100011000111111100011000110001','R':'11110100011000111110101001001010001','L':'10000100001000010000100001000011111','O':'01110100011000110001100011000101110'}
def letreiro(t,x,y,d):
    o=''
    for n,ch in enumerate(t):
        for i,v in enumerate(MT[ch]):
            if v=='1':
                X=x+(n*6.1+i%5)*d;Y=y+(i//5)*d;o+=f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="{d*.47:.1f}" fill="#fff3d2"/><circle cx="{X-d*.08:.1f}" cy="{Y-d*.1:.1f}" r="{d*.27:.1f}" fill="#fffdf4"/>'
    return o
def fundo(W,H,u,ty):   # u = escala do cenario; ty = topo do letreiro
    d=u*27;lw=(4*6.1+5)*d;x=(W-lw)/2+d*.5
    t=f'<rect width="{W}" height="{H}" fill="#15161b"/>'
    t+=f'<g transform="rotate(-7 {W/2} {ty+100*u})"><rect x="-300" y="{-400}" width="{W+600}" height="{ty+430*u+400}" fill="#23252c"/>'
    for k in(-.02,.98):t+=f'<path d="M{W*k} -400V{ty+430*u}" stroke="#15161b" stroke-width="{16*u}"/>'
    bx,by,bw,bh=x-d*1.7,ty-d*1.7,lw+d*2.4,d*9.4
    t+=f'<rect x="{bx}" y="{by}" width="{bw}" height="{bh}" fill="#0d0e12" stroke="#3b3e48" stroke-width="{12*u}"/><path d="M{bx} {by+bh}H{bx+bw}V{by}" fill="none" stroke="#050507" stroke-width="{8*u}"/>'
    t+=f'<g filter="url(#gl)" opacity=".55">{letreiro("CARLO",x,ty,d)}</g>{letreiro("CARLO",x,ty,d)}'
    ny=ty+355*u;t+=f'<rect x="-300" y="{ny-14*u}" width="{W+600}" height="{70*u}" fill="#0b0c0f"/><rect x="-300" y="{ny}" width="{W+600}" height="{30*u}" fill="#fff6e2" filter="url(#gl)" opacity=".5"/><rect x="-300" y="{ny}" width="{W+600}" height="{30*u}" fill="#fffaf0"/></g>'
    b=ty+470*u   # vitrine e luzes ao longe
    t+=f'<path d="M{W*.13} {b+60*u}V{H}M{W*.9} {b-40*u}V{H}" stroke="#0a0b0e" stroke-width="{26*u}"/><path d="M{W*.17} {b+70*u}L{W*.34} {b+50*u}V{H}H{W*.17}Z" fill="#1d1f26"/>'
    for a,c,r in((.07,.17,17),(.80,.10,26),(.93,.18,17),(.86,.30,13),(.25,.24,12),(.73,.28,10)):t+=f'<circle cx="{W*a}" cy="{b+c*1100*u}" r="{r*u*1.9}" fill="#f3cf95" opacity=".16"/><circle cx="{W*a}" cy="{b+c*1100*u}" r="{r*u}" fill="#ffe9c0"/>'
    return t
J,JS,JL='#c7a071','#93714b','#ddbb8b'
def st(d,w=5,c=I):return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def manga(sg=1):   # lado esquerdo da figura; espelha em x=1066
    t=f'<path d="M846 556C800 566 776 580 762 602C722 672 676 790 648 884C626 960 612 1050 622 1122C634 1188 700 1238 792 1262L838 1150C806 1120 800 1080 806 1040C826 970 836 900 830 800C824 720 830 640 846 556Z" fill="{J}" stroke="{I}" stroke-width="8" stroke-linejoin="round"/>'
    t+=f'<path d="M838 600C826 700 828 800 830 860C822 950 802 1000 803 1060C780 1010 770 950 776 880C784 780 806 680 838 600ZM630 1080C650 1140 730 1180 822 1192L795 1256C700 1234 638 1184 625 1120Z" fill="{JS}"/>'
    t+=f'<path d="M770 612C740 670 708 750 688 820C704 740 726 670 758 610Z" fill="{JL}"/>'
    t+=st('M772 700C750 760 736 820 730 880'+('' if sg else 'M700 930C730 950 760 985 790 1040M668 1000C700 1010 740 1040 770 1090')+'M720 1130C750 1120 780 1118 806 1124',5)
    return t
def painel():   # frente aberta da jaqueta
    return f'<path d="M905 534C894 600 900 700 884 800C872 900 812 1150 770 1470H1000C978 1200 972 940 962 780C956 700 950 640 938 604C924 584 914 560 905 534Z" fill="{J}" stroke="{I}" stroke-width="7" stroke-linejoin="round"/><path d="M938 610C950 660 956 720 960 790C970 940 976 1200 996 1466H962C952 1200 944 900 930 760C924 700 926 650 938 610Z" fill="{JS}"/>'
def dedos():   # mao segurando o jornal por baixo
    t=f'<path d="M772 1176C742 1190 734 1240 752 1278C770 1304 812 1306 838 1290L846 1180Z" fill="#e9b184" stroke="{I}" stroke-width="7"/>'
    for i,(x,y,l) in enumerate(((800,1168,112),(790,1203,124),(792,1238,116),(804,1271,94))):
        t+=f'<g transform="rotate({-7+i*3} {x} {y})"><rect x="{x-24}" y="{y-19}" width="{l}" height="38" rx="19" fill="#f6c39a" stroke="{I}" stroke-width="6"/><path d="M{x-14} {y+10}H{x+l-46}" stroke="#d9986b" stroke-width="7" stroke-linecap="round"/><path d="M{x+l-52} {y-9}q14 -4 20 5" fill="none" stroke="#ffe0c2" stroke-width="5" stroke-linecap="round"/></g>'
    # punho da manga
    return t+f'<path d="M742 1138C716 1170 706 1236 722 1290L770 1302C756 1250 760 1190 786 1150Z" fill="{J}" stroke="{I}" stroke-width="7" stroke-linejoin="round"/>'+st('M746 1164C732 1200 730 1246 740 1286',4)
P,PS='#efe9db','#cdc5b4'
def jornal():
    lin=lambda x0,x1,y,n,g=11:''.join(f'<path d="M{x0} {y+i*g}H{x1-(18 if i%4==3 else 0)}" stroke="#8d877b" stroke-width="4"/>' for i in range(n))
    # paginas de tras
    t=f'<path d="M744 748C850 730 980 748 1066 800C1152 748 1282 730 1388 748L1376 1310C1270 1296 1150 1312 1066 1356C982 1312 862 1296 756 1310Z" fill="{PS}" stroke="{I}" stroke-width="7" stroke-linejoin="round"/>'
    t+=f'<path d="M752 764C860 746 980 766 1066 818V1346C980 1300 866 1284 764 1296Z" fill="{P}" stroke="{I}" stroke-width="6" stroke-linejoin="round"/><path d="M1380 764C1272 746 1152 766 1066 818V1346C1152 1300 1266 1284 1368 1296Z" fill="#e2dbcb" stroke="{I}" stroke-width="6" stroke-linejoin="round"/>'
    t+=f'<path d="M1066 818V1346C1050 1336 1034 1328 1016 1320V792C1034 800 1050 808 1066 818Z" fill="{PS}"/><path d="M1066 818V1346" stroke="{I}" stroke-width="6"/>'
    T=lambda x,y,fs,s,a='start',ex='':f'<text x="{x}" y="{y}" font-family="AB" font-size="{fs}" text-anchor="{a}" fill="{I}" {ex}>{s}</text>'
    # pagina esquerda (inclina para a dobra) e direita
    t+=f'<g transform="translate(770 0) skewY(7.5)">{T(0,808,17,"BOAS NOTÍCIAS","start","letter-spacing=\'3\'")}<path d="M0 820H280" stroke="{I}" stroke-width="4"/>'+T(0,906,86,"SÃO","start",'textLength="232" lengthAdjust="spacingAndGlyphs"')+T(0,984,86,"CARLO","start",'textLength="276" lengthAdjust="spacingAndGlyphs"')+f'<path d="M0 1004H276" stroke="#a5231f" stroke-width="8"/>{lin(0,128,1030,18)}{lin(148,272,1030,24)}</g>'
    t+=f'<g transform="translate(1086 0) skewY(-7.5)">'+T(276,858,17,"EUCARISTIA","end","letter-spacing='3'")+f'<path d="M0 868H276" stroke="{I}" stroke-width="4"/>'+T(0,954,86,"ACUTIS","start",'textLength="276" lengthAdjust="spacingAndGlyphs"')+f'<rect x="0" y="980" width="276" height="178" fill="#a5231f"/><path d="M138 990l9 30 25-19-9 30 31-3-24 20 28 14-31 5 17 26-29-11-1 31-16-27-16 27-1-31-29 11 17-26-31-5 28-14-24-20 31 3-9-30 25 19Z" fill="#e5b964"/><circle cx="138" cy="1052" r="25" fill="#fffaf0"/><path d="M138 1040V1064M129 1048H147" stroke="#c59a48" stroke-width="4"/><path d="M134 1092H142V1130H134ZM112 1130H164V1142H112Z" fill="#e5b964"/>{lin(0,128,1184,12)}{lin(148,276,1184,12)}</g>'
    return t
def fone():
    a='M914 322C892 20 1244 20 1222 322'
    t=st(a,46)+st(a,32,'#2b2d34')+st('M930 230C948 74 1100 56 1160 110',6,'#6c707c')
    for x,s in((908,1),(1228,-1)):t+=f'<g transform="translate({x} 338) scale({s} 1)"><rect x="6" y="-62" width="34" height="124" rx="17" fill="#17181c" stroke="{I}" stroke-width="6"/><path d="M12 -70C-30 -74 -44 -36 -44 0S-30 74 12 70Z" fill="#2b2d34" stroke="{I}" stroke-width="7"/><path d="M-30 -26C-34 -8 -34 10 -28 30" fill="none" stroke="#7b808d" stroke-width="6" stroke-linecap="round"/></g>'
    return t
def figura(s,tx,ty):
    esp=lambda g:f'<g transform="translate(2132 0) scale(-1 1)">{g}</g>'
    corpo=f'<image href="ca_vetor.svg" x="600" y="40" width="920" height="1420"/>'
    # camisa: dobras no lugar do ostensorio
    dob=st('M1000 700C990 760 985 820 984 860M1110 690C1120 740 1128 790 1130 850',5,'#8e1517')
    alca='<path d="M846 556C870 540 890 530 908 532C900 610 900 700 884 790L826 780C824 700 830 630 846 556Z" fill="#2f4a68" stroke="#120f10" stroke-width="7" stroke-linejoin="round"/><path d="M868 552C856 630 850 700 850 778" fill="none" stroke="#16263a" stroke-width="5"/><path d="M888 546C880 620 880 700 868 780" fill="none" stroke="#5a7a9c" stroke-width="4" stroke-dasharray="9 7"/>'
    L=manga(1)+painel()+alca;L2=manga(0)+painel()+alca
    sig='<text transform="translate(686 1062) rotate(-77)" font-family="CG" font-size="33" fill="#3a2414">chagas_criativo</text>'
    luz='<path d="M600 40H1520V1460H600Z" fill="none"/>'
    return f'<g transform="translate({tx-1066*s:.1f} {ty-80*s:.1f}) scale({s})">{corpo}{dob}{L}{esp(L2)}{fone()}{jornal()}{dedos()}{esp(dedos())}{sig}{luz}</g>'
CS='''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:AB;src:url(ft/ab/package/files/archivo-black-latin-400-normal.woff2)}@font-face{font-family:CG;src:url(cg.ttf)}body{margin:0}svg{display:block}</style>'''
def cena(W,H,s,top,u,ty,cx=None,ex=''):return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><filter id="gl" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="{16*u}"/></filter></defs>{fundo(W,H,u,ty)}{figura(s,cx or W/2,top)}{ex}</svg>'
if __name__=='__main__':
    open('cw1.html','w').write(CS+cena(1080,2340,1.17,860,1,300));open('cp1.html','w').write(CS+cena(1080,1350,.86,300,.78,80))
