F="../node_modules/@fontsource"
fonts=f"""
@font-face{{font-family:Inter;font-weight:400;src:url({F}/inter/files/inter-latin-400-normal.woff2)}}
@font-face{{font-family:Inter;font-weight:500;src:url({F}/inter/files/inter-latin-500-normal.woff2)}}
@font-face{{font-family:Inter;font-weight:900;src:url({F}/inter/files/inter-latin-900-normal.woff2)}}
@font-face{{font-family:Gochi;src:url({F}/gochi-hand/files/gochi-hand-latin-400-normal.woff2)}}
@font-face{{font-family:Script;src:url({F}/kaushan-script/files/kaushan-script-latin-400-normal.woff2)}}
@font-face{{font-family:Fredoka;font-weight:500;src:url({F}/fredoka/files/fredoka-latin-500-normal.woff2)}}
@font-face{{font-family:Fredoka;font-weight:700;src:url({F}/fredoka/files/fredoka-latin-700-normal.woff2)}}
@font-face{{font-family:Poppins;font-weight:500;src:url({F}/poppins/files/poppins-latin-500-normal.woff2)}}
*{{margin:0;padding:0;box-sizing:border-box}} body{{background:#333}} .art{{position:relative;overflow:hidden;margin:0 0 40px}}
"""
WORD="comunica+fé"

def mascot(screen):
    K="#111";W=7
    return f"""<svg viewBox="0 0 1080 760" width="1080" height="760" style="position:absolute;left:0;top:150px">
<g stroke="{K}" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round">
 <!-- speed lines -->
 <path d="M288 615 L322 613 M250 638 L322 634 M270 662 L316 657" fill="none" stroke-width="5"/>
 <!-- back arm -->
 <path d="M318 380 C270 375 248 410 246 470" fill="none" stroke-width="22"/>
 <path d="M318 380 C270 375 248 410 246 470" fill="none" stroke="{K}" stroke-width="10"/>
 <path d="M220 470 C205 480 200 525 222 545 C240 560 262 548 268 530 C282 525 280 495 270 480 C262 462 232 460 220 470Z" fill="#fff"/>
 <path d="M240 520 L240 545 M255 515 L256 540" fill="none" stroke-width="4"/>
 <!-- legs -->
 <path d="M458 560 C460 600 452 625 420 640" fill="none" stroke-width="20"/>
 <path d="M570 565 C585 600 600 620 610 635" fill="none" stroke-width="20"/>
 <!-- shoes -->
 <path d="M370 610 C350 620 345 680 362 700 C380 715 420 712 428 690 C432 670 425 655 410 650 C405 630 395 605 370 610Z" fill="#C6FF8A"/>
 <path d="M378 612 C362 625 360 670 372 688 C390 700 418 694 420 680 C418 665 405 660 396 655 C398 635 392 612 378 612Z" fill="#9CC8F5"/>
 <path d="M585 640 C580 680 590 710 615 712 C650 712 690 690 698 645 C698 620 670 605 640 610 C615 612 592 620 585 640Z" fill="#C6FF8A"/>
 <path d="M592 640 C588 672 598 696 618 696 C645 696 672 675 680 640 C676 625 655 618 632 622 C612 624 596 628 592 640Z" fill="#9CC8F5"/>
 <path d="M612 700 L690 662 M620 710 L694 672 M640 711 L694 685" fill="none" stroke-width="4"/>
 <!-- monitor side/back -->
 <path d="M290 330 L320 330 L322 265 L390 238 L392 555 L325 560 L322 520 L290 520Z" fill="#F4F4F4"/>
 <path d="M300 335 L318 335 L318 515 L300 515Z" fill="#fff"/>
 <path d="M322 305 L340 300 L338 470 L322 470" fill="none" stroke-width="12"/>
 <!-- monitor front -->
 <path d="M398 236 C390 236 388 240 388 250 L392 548 C392 556 398 560 406 560 L690 566 C698 566 702 560 702 552 L700 272 C700 262 696 258 686 258 Z" fill="#F4F4F4"/>
 <path d="M430 288 L662 300 C668 300 670 304 670 310 L668 512 C668 518 664 520 658 520 L436 516 C430 516 428 512 428 506 L428 296 C428 290 430 288 430 288Z" fill="#fff"/>
 <path d="M442 302 L648 312 C654 312 656 316 656 322 L654 500 C654 506 650 508 644 508 L448 504 C442 504 440 500 440 494 L440 310 C440 304 442 302 442 302Z" fill="#C6FF8A" stroke-width="6"/>
 <rect x="640" y="530" width="18" height="16" rx="5" fill="{K}"/><rect x="666" y="530" width="18" height="16" rx="5" fill="{K}"/>
 <!-- front arm + pencil -->
 <path d="M700 440 C740 440 760 430 780 410" fill="none" stroke-width="20"/>
 <g transform="rotate(20 815 390)">
  <rect x="790" y="180" width="54" height="360" rx="6" fill="#C6FF8A"/>
  <path d="M808 190 L808 535 M826 190 L826 535" fill="none" stroke-width="5"/>
  <rect x="786" y="150" width="62" height="48" rx="8" fill="#F4F4F4"/>
  <path d="M786 170 L848 170 M786 182 L848 182" fill="none" stroke-width="4"/>
  <path d="M790 540 L817 612 L844 540Z" fill="#F4F4F4"/>
  <path d="M808 588 L817 612 L826 588Z" fill="{K}"/>
 </g>
 <path d="M760 390 C752 372 770 360 790 368 L820 372 C842 376 848 395 838 410 C850 420 846 440 830 446 C826 462 806 466 795 458 C778 465 760 455 762 438 C750 428 752 405 760 390Z" fill="#fff"/>
 <path d="M792 405 L828 410 M790 428 L830 430" fill="none" stroke-width="4"/>
</g>
<text x="548" y="425" text-anchor="middle" font-family="Script" font-size="{64 if len(screen)<6 else 50}" fill="{K}" transform="rotate(-3 548 410)">{screen}</text>
</svg>"""

def ref1(n,lines,s1,s2,screen):
    return f"""<div class="art" id="a{n}" style="width:1080px;height:1350px;background:#FF8CC6;color:#111;font-family:Inter">
<div style="position:absolute;left:80px;top:72px;font-family:Script;font-size:44px;transform:rotate(-4deg)">{WORD}</div>
<div style="position:absolute;left:762px;top:80px;font-weight:500;font-size:20px;line-height:24px;letter-spacing:.01em">SÉRIE VISUAL<br>CRIAR / SERVIR</div>
<div style="position:absolute;left:0;top:-40px;width:1080px;height:900px;transform:scale(.8);transform-origin:540px 150px">{mascot(screen)}</div>
<div style="position:absolute;left:0;width:1080px;top:745px;text-align:center;font-weight:900;font-size:106px;line-height:.86;letter-spacing:-.055em">{'<br>'.join(lines)}</div>
<div style="position:absolute;left:120px;width:840px;top:1052px;height:180px;display:flex;flex-direction:column;justify-content:center;gap:24px;text-align:center;font-size:29px;line-height:1.32"><div>{s1}</div><div>{s2}</div></div>
<div style="position:absolute;left:445px;top:1250px;width:190px;height:46px;border:2px solid #111;border-radius:23px;font-weight:500;font-size:17px;display:flex;align-items:center;justify-content:center;letter-spacing:.01em">ARTE {n:02d} DE 05</div>
</div>"""

def keys():
    B="#0B3BEA";K="#000"
    return f"""<svg viewBox="0 0 1080 1440" width="1080" height="1440" style="position:absolute;left:0;top:0">
<g transform="translate(25 120) scale(.88)"><g stroke="{K}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
 <path d="M205 765 L210 712 L240 700 L560 600 L880 700 L888 750 L390 935 L380 900 Z" fill="{B}"/>
 <path d="M390 935 L888 750 L885 775 L395 960 L205 790 L205 765" fill="{B}"/>
 <path d="M200 765 L390 935" fill="none"/>
 <!-- ctrl key -->
 <path d="M245 700 L290 615 L475 548 L610 668 L585 815 L395 870 Z" fill="{B}"/>
 <path d="M290 615 L475 548 L610 668 L430 728 Z" fill="{B}"/>
 <path d="M430 728 L395 870 M245 700 L290 615" fill="none"/>
 <path d="M300 640 L430 720 L405 850" fill="none" stroke-width="3"/>
 <!-- z key -->
 <path d="M555 525 L735 465 L878 600 L870 745 L612 805 L615 670 Z" fill="{B}"/>
 <path d="M555 525 L735 465 L878 600 L700 655 Z" fill="{B}"/>
 <path d="M700 655 L640 790 M700 655 L878 600" fill="none"/>
 <path d="M705 690 L690 740" fill="none" stroke-width="3"/>
 <!-- asterisk -->
 <g fill="#FFB000" stroke-width="3">
  <path d="M236 515 L258 512 L256 560 L300 545 L306 566 L262 580 L292 618 L274 630 L246 592 L214 628 L198 614 L228 578 L188 566 L194 546 L236 562Z"/>
 </g>
 <!-- sparkle -->
 <path d="M902 625 C908 690 930 718 1005 728 C930 740 910 770 902 830 C893 770 870 740 798 728 C870 716 895 690 902 625Z" fill="#FFB000" stroke-width="5"/>
</g>
<text x="460" y="682" font-family="Gochi" font-size="78" fill="#fff" transform="rotate(-24 460 660)" text-anchor="middle">ctrl</text>
<text x="715" y="590" font-family="Gochi" font-size="78" fill="#fff" transform="rotate(-20 715 570)" text-anchor="middle">Z</text></g>
<g fill="none" stroke="{B}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
 <rect x="718" y="326" width="78" height="78" rx="20" transform="rotate(-12 757 365)"/>
 <path d="M770 350 L745 378 M745 360 L745 378 L763 378"/>
</g>
</svg>"""

def ref2(n,badge,title,body):
    B="#0B3BEA"
    return f"""<div class="art" id="a{n}" style="width:1080px;height:1440px;background:#F0E532">
<div style="position:absolute;left:0;top:40px">{keys()}</div>
<div style="position:absolute;left:133px;top:270px;width:370px;height:118px;border:10px solid {B};border-radius:60px;display:flex;align-items:center;justify-content:center;font-family:Gochi;font-size:92px;color:{B};letter-spacing:.02em;-webkit-text-stroke:3px {B}">{badge}</div>
<svg style="position:absolute;left:148px;top:408px" width="90" height="26"><circle cx="13" cy="13" r="10" fill="#FFB000" stroke="#111" stroke-width="5"/><path d="M23 13 L80 13" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>
<div style="position:absolute;left:242px;top:402px;width:455px;font-family:Poppins;font-weight:500;font-size:25px;line-height:1.3;color:#111">{body}</div>
<div style="position:absolute;left:128px;top:1030px;font-family:Gochi;font-size:84px;line-height:1.02;color:{B};-webkit-text-stroke:1.5px {B}">{'<br>'.join(title)}</div>
<div style="position:absolute;left:770px;top:1186px;display:flex;align-items:center;gap:14px;color:{B};font-family:Poppins;font-weight:500"><span style="font-size:19px;letter-spacing:-.02em;font-style:italic">{WORD}</span><span style="width:3px;height:36px;background:{B}"></span><span style="font-size:13px;line-height:1.1;font-style:italic">Série Visual<br>Arte {n:02d} de 05</span></div>
</div>"""

def folder(l1,l2,l3,fs=92):
    N="#0F1B33";P="#F24C9C"
    return f"""<svg viewBox="0 0 1200 1100" width="1200" height="1100" style="position:absolute;left:0;top:0">
<g stroke="{N}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
 <path d="M300 520 C300 505 308 498 322 496 L480 482 C492 481 500 486 506 494 L540 520 L820 498 C834 497 842 505 842 518 L846 640 L310 1000 Z" fill="{P}"/>
 <path d="M252 572 C258 565 300 560 300 560 L320 1010 C300 1020 285 1015 282 1000 Z" fill="#D93583"/>
 <path d="M328 532 L828 515 L834 905 L336 920 Z" fill="#fff"/>
 <path d="M362 552 L858 532 L862 900 L368 915 Z" fill="#3F78E8"/>
 <path d="M330 600 C328 585 336 578 350 577 L922 552 C936 551 944 560 944 574 L950 942 C950 956 942 962 930 963 L362 1030 C348 1032 340 1024 338 1010 Z" fill="{P}"/>
 <path d="M820 660 L828 636 M846 670 L866 652 M852 698 L878 696 M370 980 C385 966 395 966 395 975 C395 985 410 975 415 968 C418 978 430 975 440 968" fill="none" stroke-width="4"/>
</g>
<g font-family="Fredoka" font-weight="700" transform="rotate(-5 640 790)" text-anchor="middle">
 <text x="640" y="730" font-size="{fs}" fill="{N}">{l1}</text>
 <text x="640" y="830" font-size="{fs}" fill="#fff">{l2}</text>
 <text x="640" y="930" font-size="{fs}" fill="{N}">{l3}</text>
</g>
</svg>"""

def ref3(n,lines,body):
    return f"""<div class="art" id="a{n}" style="width:1200px;height:1500px;background:#9BEBD8">
<div style="position:absolute;left:0;top:-90px">{folder(*lines,fs=(80 if max(map(len,lines))>9 else 92))}</div>
<div style="position:absolute;left:160px;width:880px;top:1090px;text-align:center;font-family:Fredoka;font-weight:500;font-size:38px;line-height:1.32;color:#0F1B33">{body}</div>
</div>"""

arts=[
 ref1(1,["A CRIATIVIDADE","COMEÇA NA","ORIGEM."],"Criar não é uma tendência moderna — é reflexo de quem nos criou.","Antes de qualquer estrutura, a primeira marca de Deus é criar.","criar"),
 ref3(2,["propósito","antes de","aplauso"],"No Reino, criar bem não serve para colocar o criador no centro. A boa criação aponta para a mensagem, não para quem fez."),
 ref3(3,["excelência","é forma de","serviço"],"Cuidar dos detalhes não é vaidade nem perfeccionismo. É respeito por quem vai receber o conteúdo e honra a quem você serve."),
 ref2(4,"CTRL + Z",["Criatividade","Nasce no","Limite"],"Esperar o cenário ou o recurso perfeito trava o processo. Servir com criatividade é comunicar com clareza usando o que já está nas mãos."),
 ref1(5,["O QUE FICA","DEPOIS DA","TELA."],"A estética chama atenção, mas é a verdade que transforma.","A arte e o slide passam — o que permanece é quem foi alcançado por eles.","verdade"),
]
open("index.html","w").write(f"<!doctype html><meta charset=utf-8><style>{fonts}</style>"+"".join(arts))
