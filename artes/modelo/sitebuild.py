import zipfile,io,os,json,shutil,sys,re
from PIL import Image
W='/home/user/Chagas019/wallpapers/';S='../'
NOVA='''nossa-senhora-aparecida|Nossa Senhora Aparecida
santa-terezinha-rosas|Santa Terezinha com rosas
sao-carlo-acutis|São Carlo Acutis
sagrada-familia|Sagrada Família
papa-leao-xiv|Papa Leão XIV
nossa-senhora-de-guadalupe|Nossa Senhora de Guadalupe
sao-francisco-e-o-lobo|São Francisco e o lobo
medalha-de-sao-bento|Medalha de São Bento
ele-esta-inclinado|Ele está inclinado
nossa-senhora-da-conceicao|Nossa Senhora da Conceição
sao-joao-evangelista|São João Evangelista
sagrada-familia-lirios|Sagrada Família nos lírios
sao-carlo-acutis-bandeira|São Carlo e a bandeira da Itália
acolitos-vela-e-turibulo|Acólitos com vela e turíbulo
coroa-de-nossa-senhora|Salve, Rainha
sao-joao-evangelista-cruz|São João Evangelista na cruz
santuario-de-aparecida|Santuário de Aparecida
acolitos|Acólitos
quadro-de-aparecida|Quadro de Aparecida
ser-pascom|Ser Pascom
sao-carlo-acutis-heroi|São Carlo Acutis herói'''
SANTOS='''sao-miguel-arcanjo|São Miguel Arcanjo
sao-jose|São José
santa-rita-de-cassia|Santa Rita de Cássia
sao-francisco-de-assis|São Francisco de Assis
padre-pio|Padre Pio
sao-jorge|São Jorge
santa-terezinha|Santa Terezinha
sao-joao-paulo-ii|São João Paulo II
sao-joao-bosco|São João Bosco
santa-faustina-kowalska|Santa Faustina Kowalska
santo-antonio|Santo Antônio
santa-clara-de-assis|Santa Clara de Assis
sao-carlo-acutis|São Carlo Acutis
sao-bento|São Bento
santa-dulce-dos-pobres|Santa Dulce dos Pobres
santo-agostinho|Santo Agostinho
santa-teresa-davila|Santa Teresa d'Ávila
sao-sebastiao|São Sebastião
santa-joana-darc|Santa Joana d'Arc
sao-pedro|São Pedro
sao-paulo|São Paulo
sao-gabriel-arcanjo|São Gabriel Arcanjo
sao-rafael-arcanjo|São Rafael Arcanjo
santa-monica|Santa Mônica
santa-catarina-de-sena|Santa Catarina de Sena
sao-tomas-de-aquino|São Tomás de Aquino
santo-inacio-de-loyola|Santo Inácio de Loyola
santa-gianna-beretta-molla|Santa Gianna Beretta Molla
sao-pier-giorgio-frassati|São Pier Giorgio Frassati
sao-maximiliano-kolbe|São Maximiliano Kolbe
sao-joao-maria-vianney|São João Maria Vianney
sao-domingos-savio|São Domingos Sávio
sao-luis-gonzaga|São Luís Gonzaga
sao-filipe-neri|São Filipe Néri
sao-domingos-de-gusmao|São Domingos de Gusmão
sao-jose-de-anchieta|São José de Anchieta
sao-cristovao|São Cristóvão
sao-lourenco|São Lourenço
santo-estevao|Santo Estêvão'''
A={k:[l.split('|') for l in v.split('\n')] for k,v in(('nova',NOVA),('santos',SANTOS))}
assert len(A['nova'])==21 and len(A['santos'])==39
if 'img' in sys.argv:
    shutil.rmtree(W+'img',ignore_errors=True);os.makedirs(W+'img')
    shutil.copy('moldura.webp',W+'img/moldura.webp')
    for col,zs in(('nova',('celular-novos.zip','tablet-novos.zip','notebook-novos.zip')),('santos',('pack/cel.zip','pack/tab.zip','pack/note.zip'))):
        os.makedirs(W+f'img/{col}')
        for z,suf,w,q,t in zip(zs,'ctn',(360,520,1100),(76,74,72),('celular','tablet','notebook')):
            Z=zipfile.ZipFile(S+z);F={i.split('/')[-1][:-4]:i for i in Z.namelist() if i.endswith('.jpg')}
            for n,_ in A[col]:
                f=io.BytesIO(Z.read(F[n])) if n in F else S+f'wallpapers-novos/{t}/{n}.jpg'
                im=Image.open(f).convert('RGB');im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(W+f'img/{col}/{n}-{suf}.webp',quality=q,method=6)
logo=re.search(r'<symbol id="lg".*?</symbol>',open('site_antigo.html').read(),re.S).group(0)
h=open('site.tpl.html').read().replace('@@LOGO@@',logo).replace('@@ARTS@@',json.dumps(A,ensure_ascii=False,separators=(',',':')))
def dev(id,n,t,c,alt):
    return f'''<svg class="devices" id="{id}" viewBox="0 0 1800 985" role="img" aria-label="{alt}"><g clip-path="url(#k-n)"><image data-k="n" href="img/{n}-n.webp" x="332" y="43" width="1159" height="725" preserveAspectRatio="xMidYMid slice"/></g><g clip-path="url(#k-t)"><image data-k="t" href="img/{t}-t.webp" x="1227" y="190" width="524" height="740" preserveAspectRatio="xMidYMid slice"/></g><g clip-path="url(#k-c)"><image data-k="c" href="img/{c}-c.webp" width="1" height="1" preserveAspectRatio="none" transform="matrix(268 58 -199 645 212 241)"/></g><image href="img/moldura.webp" width="1800" height="985"/></svg>'''
h=h.replace('@@HERO@@',dev('hero','nova/nossa-senhora-aparecida','santos/sao-miguel-arcanjo','nova/sao-carlo-acutis','Notebook com Nossa Senhora Aparecida, tablet com São Miguel Arcanjo e celular com São Carlo Acutis'))
h=h.replace('@@STAGE@@',dev('stage','nova/nossa-senhora-aparecida','nova/nossa-senhora-aparecida','nova/nossa-senhora-aparecida','Nossa Senhora Aparecida no notebook, no tablet e no celular'))
fan=lambda c,l:''.join(f'<img src="img/{c}/{n}-c.webp" width="360" height="780" alt="{dict(A[c])[n]}" loading="lazy">' for n in l.split())
h=h.replace('@@FAN1@@',fan('nova','sagrada-familia papa-leao-xiv nossa-senhora-de-guadalupe santa-terezinha-rosas sao-francisco-e-o-lobo')).replace('@@FAN2@@',fan('santos','sao-jose santa-clara-de-assis sao-jorge santa-rita-de-cassia padre-pio'))
open(W+'index.html','w').write(h)
