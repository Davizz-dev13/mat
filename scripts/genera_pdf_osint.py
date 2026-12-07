#!/usr/bin/env python3
# M.A.T: generador del PDF del Manual de OSINT (ES y EN), mismo formato que los PDF de Manuales
# (A4, portada oscura, indice con paginas, capitulos con figuras y fuentes, creditos de fotos al final).
# Lee los capitulos de osint_manual.js / osint_manual_en.js (misma fuente que la web), asi que basta con
# volver a ejecutarlo cuando cambie el manual:
#     python3 scripts/genera_pdf_osint.py          # genera manuales/pdf/osint-manual-es.pdf y -en.pdf
# Requisitos: python3 + reportlab, node (para leer los capitulos), fuente DejaVu Sans y red (fotos de Wikimedia Commons).
# Los dibujos propios (SVG) se guardan ya renderizados en scripts/osint_figs/ (se vuelven a crear con Chrome si faltan).
import json, os, re, subprocess, sys, hashlib, html, urllib.request, shutil, tempfile
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Image, Table, TableStyle,
    PageBreak, ListFlowable, ListItem, KeepTogether, NextPageTemplate)
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from PIL import Image as PI

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'manuales','pdf'); FIGS=os.path.join(ROOT,'scripts','osint_figs'); CACHE=os.path.join(tempfile.gettempdir(),'osint_pdf_img')
for d in (OUT,FIGS,CACHE): os.makedirs(d,exist_ok=True)
def font(names):
    for base in ('/usr/share/fonts/truetype/dejavu/','/usr/share/fonts/dejavu/','/Library/Fonts/'):
        for n in names:
            p=base+n
            if os.path.exists(p): return p
    raise SystemExit('Falta la fuente DejaVu Sans')
pdfmetrics.registerFont(TTFont('DV',font(['DejaVuSans.ttf']))); pdfmetrics.registerFont(TTFont('DV-B',font(['DejaVuSans-Bold.ttf'])))
pdfmetrics.registerFont(TTFont('DV-I',font(['DejaVuSans-Oblique.ttf']))); pdfmetrics.registerFont(TTFont('DV-BI',font(['DejaVuSans-BoldOblique.ttf'])))
pdfmetrics.registerFontFamily('DV',normal='DV',bold='DV-B',italic='DV-I',boldItalic='DV-BI')
INK=colors.HexColor('#1d2310'); GREEN=colors.HexColor('#2f3d14'); MUTE=colors.HexColor('#5d6650'); LINK='#2d5a8a'
S=lambda n,**k: ParagraphStyle(n,fontName=k.pop('fontName','DV'),fontSize=k.pop('fs',9.5),leading=k.pop('ld',14),textColor=k.pop('textColor',INK),**k)
ST=dict(body=S('b',spaceAfter=6),h1=S('h1',fontName='DV-B',fs=19,ld=23,textColor=GREEN,spaceAfter=8,spaceBefore=0),
  cap=S('cap',fs=8,ld=11,textColor=MUTE,spaceAfter=2),cr=S('cr',fs=7,ld=9.5,textColor=MUTE,spaceAfter=8),
  note=S('note',fontName='DV-I',fs=8.8,ld=12.5,textColor=MUTE,spaceAfter=6),h2=S('h2',fontName='DV-B',fs=10.5,ld=14,textColor=GREEN,spaceBefore=8,spaceAfter=3),
  src=S('src',fs=8.3,ld=11.5,spaceAfter=1),toc0=S('t0',fs=9.2,ld=14),li=S('li',fs=9.5,ld=13.5,spaceAfter=2),
  cell=S('cell',fs=8.5,ld=11.5),cellh=S('cellh',fontName='DV-B',fs=8.5,ld=11.5,textColor=GREEN),tiny=S('tiny',fs=7.5,ld=10,textColor=MUTE))

def dump(lang):
    f='osint_manual_en.js' if lang=='en' else 'osint_manual.js'
    code="import('file://%s/%s').then(m=>console.log(JSON.stringify(m.CH)))"%(ROOT,f)
    return json.loads(subprocess.check_output(['node','-e',code]))
IMG=json.load(open(os.path.join(ROOT,'osint_manual_img.json')))

def get_img(key):
    p=os.path.join(CACHE,key+'.jpg')
    if not os.path.exists(p):
        req=urllib.request.Request(IMG[key]['u'],headers={'User-Agent':'matmilitar-osint-pdf/1.0 (https://matmilitar.es)'})
        for i in range(4):
            try: open(p,'wb').write(urllib.request.urlopen(req,timeout=40).read()); break
            except Exception as e:
                import time; time.sleep(4+i*4)
        else: raise SystemExit('No se pudo bajar '+key)
    im=PI.open(p); w,h=im.size
    if w>1400: im=im.convert('RGB').resize((1400,int(h*1400/w))); im.save(p,quality=82); w,h=im.size
    return p,w,h

def svg_png(svg):
    k=hashlib.sha1(svg.encode()).hexdigest()[:10]; p=os.path.join(FIGS,k+'.png')
    if not os.path.exists(p):
        m=re.search(r'viewBox="0 0 (\d+) (\d+)"',svg); w,h=int(m[1]),int(m[2]); W=1280; H=int(h*W/w)
        svg2=svg.replace('<svg ','<svg width="%d" height="%d" '%(W,H),1)
        t=tempfile.mkdtemp(); open(t+'/a.html','w',encoding='utf-8').write('<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#0f1114">'+svg2+'</body></html>')
        br=shutil.which('google-chrome') or shutil.which('chromium') or shutil.which('chromium-browser')
        if not br: raise SystemExit('Falta Chrome para dibujar '+k)
        subprocess.run([br,'--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--screenshot='+p,'--window-size=%d,%d'%(W,H),'file://'+t+'/a.html'],check=True,capture_output=True)
    return p

def inline(h):
    h=re.sub(r'<a href="#/([^"]*)"[^>]*>(.*?)</a>',lambda m:'<a href="https://matmilitar.es/#/%s" color="%s">%s</a>'%(m[1],LINK,m[2]),h,flags=re.S)
    h=re.sub(r'<a href="(https?://[^"]+)"[^>]*>',lambda m:'<a href="%s" color="%s">'%(html.escape(m[1],quote=True),LINK),h)
    h=re.sub(r'<(/?)(strong)>',r'<\1b>',h); h=re.sub(r'\s*\n\s*',' ',h)
    return h.strip()

def img_flow(path,w,h,maxw=170*mm,maxh=95*mm):
    r=min(maxw/w,maxh/h); return Image(path,w*r,h*r)

def blocks(h,lang,figs_used):
    out=[]
    pat=re.compile(r'<svg.*?</svg>|<div class="osx">.*?</table>.*?(?:<div class="osxf">.*?</div>)?</div>|<figure.*?</figure>|<p\b[^>]*>.*?</p>|<ul>.*?</ul>|<ol>.*?</ol>',re.S)
    for m in pat.finditer(h):
        b=m[0]
        if b.startswith('<svg'):
            p=svg_png(b); w,hh=PI.open(p).size; out+= [img_flow(p,w,hh,maxh=70*mm),Spacer(1,6)]
        elif b.startswith('<div class="osx"'):
            tt=re.search(r'class="osxh">(.*?)</div>',b,re.S)[1]; rows=re.findall(r'<tr><td>(.*?)</td><td>(.*?)</td></tr>',b,re.S)
            ft=re.search(r'class="osxf">(.*?)</div>',b,re.S)
            data=[[Paragraph(tt,ST['cellh']),'']]+[[Paragraph(inline(a),ST['cellh']),Paragraph(inline(c),ST['cell'])] for a,c in rows]
            t=Table(data,colWidths=[45*mm,125*mm]); t.setStyle(TableStyle([('SPAN',(0,0),(1,0)),('BACKGROUND',(0,0),(-1,0),colors.HexColor('#e6ead8')),('GRID',(0,0),(-1,-1),.4,colors.HexColor('#b7bfa3')),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),3),('BOTTOMPADDING',(0,0),(-1,-1),3)]))
            out+=[t]+([Paragraph(inline(ft[1]),ST['note'])] if ft else [])+[Spacer(1,6)]
        elif b.startswith('<figure'):
            k=re.search(r'data-fig="(\w+)"',b)[1]; cap=re.search(r'<figcaption>(.*?)</figcaption>',b,re.S)[1]; p,w,hh=get_img(k); f=IMG[k]; figs_used.append(k)
            cr=('Foto' if lang=='es' else 'Photo')+': %s · %s · Wikimedia Commons'%(html.escape(f['au']),html.escape(f['lic']))
            out.append(KeepTogether([img_flow(p,w,hh,maxh=85*mm),Spacer(1,3),Paragraph(inline(cap),ST['cap']),Paragraph(cr,ST['cr'])]))
        elif b.startswith('<p'):
            cls='note' if 'class="osn"' in b[:30] else 'body'; inner=re.sub(r'^<p\b[^>]*>|</p>$','',b)
            out.append(Paragraph(inline(inner),ST[cls]))
        else:
            ordered=b.startswith('<ol'); items=re.findall(r'<li>(.*?)</li>',b,re.S)
            out.append(ListFlowable([ListItem(Paragraph(inline(i),ST['li']),leftIndent=14) for i in items],bulletType='1' if ordered else 'bullet',start=1 if ordered else '•',bulletFontName='DV',bulletFontSize=8.5,leftIndent=14,bulletColor=GREEN))
            out.append(Spacer(1,4))
    return out

T={'es':dict(title='Manual de OSINT y verificación',tag='MANUAL DE OSINT',idx='Índice',intro='Cómo se falsean imágenes y vídeos y cómo se comprueban con métodos públicos: búsqueda inversa, metadatos, geolocalización, cronolocalización, fuentes y satélite. Cada capítulo cita sus fuentes. Es contenido propio de M.A.T, con palabras propias. Solo información pública, sin imágenes violentas. Los créditos de las fotos están al final.',ch='capítulos',src='Fuentes y para saber más',cred='Créditos de las fotos',credi='Fotos de Wikimedia Commons con licencia libre. Los dibujos y las tablas son propios de M.A.T.',pg='pág.',foot='© 2026 José Luis Pérez Rodríguez · M.A.T · matmilitar.es',min='min'),
 'en':dict(title='OSINT and verification manual',tag='OSINT MANUAL',idx='Contents',intro='How images and videos get faked and how they are checked with public methods: reverse search, metadata, geolocation, chronolocation, sources and satellite imagery. Every chapter cites its sources. This is M.A.T content, in our own words. Public information only, no violent images. Photo credits are at the end.',ch='chapters',src='Sources and further reading',cred='Photo credits',credi='Photos from Wikimedia Commons under free licences. The diagrams and tables are M.A.T\'s own.',pg='p.',foot='© 2026 José Luis Pérez Rodríguez · M.A.T · matmilitar.es',min='min')}

class Doc(BaseDocTemplate):
    def __init__(s,fn,lang,**k):
        super().__init__(fn,pagesize=A4,leftMargin=20*mm,rightMargin=20*mm,topMargin=18*mm,bottomMargin=20*mm,title=T[lang]['title'],author='M.A.T · matmilitar.es',subject='M.A.T',**k)
        s.lang=lang; fr=Frame(s.leftMargin,s.bottomMargin,s.width,s.height,id='f')
        s.addPageTemplates([PageTemplate(id='cover',frames=[fr],onPage=s.cover),PageTemplate(id='n',frames=[fr],onPage=s.page)])
    def cover(s,c,d):
        W,H=A4; c.setFillColor(colors.HexColor('#0d100b')); c.rect(0,0,W,H,fill=1,stroke=0); c.setStrokeColor(colors.HexColor('#8f9a6a')); c.setLineWidth(1); c.rect(14*mm,14*mm,W-28*mm,H-28*mm,fill=0)
        c.setFillColor(colors.white); c.setFont('DV-B',44); c.drawCentredString(W/2,H-72*mm,'M.A.T'); c.setFont('DV',9); c.setFillColor(colors.HexColor('#8f9a6a')); c.drawCentredString(W/2,H-80*mm,'matmilitar.es')
        c.setFont('DV',9); c.drawCentredString(W/2,H-96*mm,T[s.lang]['tag'])
        c.setFillColor(colors.white); c.setFont('DV-B',19)
        from reportlab.lib.utils import simpleSplit
        y=H-118*mm
        for ln in simpleSplit(T[s.lang]['title'],'DV-B',19,W-60*mm): c.drawCentredString(W/2,y,ln); y-=24
        c.setFont('DV',9); c.setFillColor(colors.HexColor('#8f9a6a')); c.drawCentredString(W/2,y-4,'%d %s'%(s.nch,T[s.lang]['ch']))
        p,w,h=get_img('evergiven'); iw=W-60*mm; ih=iw*h/w; c.drawImage(p,30*mm,24*mm,iw,ih)
    def page(s,c,d):
        c.setFont('DV',7.5); c.setFillColor(MUTE); c.drawString(20*mm,12*mm,T[s.lang]['foot']); c.drawRightString(A4[0]-20*mm,12*mm,str(d.page))
    def afterFlowable(s,f):
        if isinstance(f,Paragraph) and f.style.name=='h1':
            t=f.getPlainText(); k='c%d'%id(f); s.canv.bookmarkPage(k); s.canv.addOutlineEntry(t,k,0,0); s.notify('TOCEntry',(0,t,s.page,k))

def build(lang):
    CH=dump(lang); t=T[lang]; fig=[]; story=[]
    story+=[Spacer(1,1),NextPageTemplate('n'),PageBreak()]
    story+=[Paragraph(t['idx'],ParagraphStyle('h1i',parent=ST['h1'])),Paragraph(t['intro'],ST['body']),Spacer(1,6)]
    toc=TableOfContents(); toc.levelStyles=[ParagraphStyle('t0',fontName='DV',fontSize=9.2,leading=15,textColor=INK)]; toc.dotsMinLevel=-1
    story+=[toc,PageBreak()]
    for i,c in enumerate(CH,1):
        h=Paragraph('%d. %s'%(i,html.escape(c['t'])),ST['h1']); body=blocks(c['h'],lang,fig)
        story+=[h,Paragraph('%d %s'%(c['min'],t['min']),ST['tiny']),Spacer(1,4)]+body
        story+=[Paragraph(t['src'],ST['h2'])]+[Paragraph('• <a href="%s" color="%s">%s</a>'%(html.escape(u,quote=True),LINK,html.escape(n)),ST['src']) for n,u in c['s']]
        story.append(PageBreak())
    story+=[Paragraph(t['cred'],ST['h1']),Paragraph(t['credi'],ST['body'])]
    for k,f in IMG.items():
        story.append(Paragraph('<b>%s</b>: %s · <a href="%s" color="%s">%s</a> · <a href="%s" color="%s">Wikimedia Commons</a>'%(k,html.escape(f['au']),html.escape(f.get('lu') or f['pg'],quote=True),LINK,html.escape(f['lic']),html.escape(f['pg'],quote=True),LINK),ST['src']))
    fn=os.path.join(OUT,'osint-manual-%s.pdf'%lang); d=Doc(fn,lang); d.nch=len(CH)
    d.multiBuild(story); print(fn,os.path.getsize(fn)//1024,'KB'); return fn

if __name__=='__main__':
    for L in (sys.argv[1:] or ['es','en']): build(L)
