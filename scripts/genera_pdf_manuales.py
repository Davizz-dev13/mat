#!/usr/bin/env python3
# Genera los PDF de Manuales y tácticas (sueltos, guías por categoría y el completo), ES y EN.
# Lee manuales-data.js y las imágenes locales (img/manuales/). Mismo diseño que el PDF de OSINT.
# Uso: python3 scripts/genera_pdf_manuales.py [es|en] [id-manual | id-categoria | completo ...]   (sin argumentos: todo)
# Necesita reportlab, Pillow, node y la fuente DejaVu Sans.
import sys, os, re, json, html, subprocess, tempfile
sys.dont_write_bytecode=True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genera_pdf_osint as G
from genera_pdf_osint import *
ROOT=G.ROOT; OUT=G.OUT; CACHE=tempfile.mkdtemp()
def load():
    code="global.window={};require(%s);console.log(JSON.stringify({m:window.MAT_MANUALES_DATA,c:window.MAT_MANUALES_CATS}))"%json.dumps(os.path.join(ROOT,'manuales-data.js'))
    d=json.loads(subprocess.check_output(['node','-e',code])); return d['m'],d['c']
MS,CATS=load(); CN={c['id']:c['n'] for c in CATS}
L10={'es':dict(tag='MANUALES Y TÁCTICAS',min='min',tips='Para recordar',src='Fuentes y bibliografía',wa='Seguridad',ph='Foto',idx='Índice',
  bn='Texto original redactado para M.A.T a partir de fuentes públicas. Se citan como referencia y no se reproduce nada de forma extensa. Los derechos de cada fuente pertenecen a sus autores.',bib='Bibliografía',icrc='Las partes basadas en materiales del CICR son un resumen y adaptación con palabras propias; no es una publicación del CICR.',cvp='Foto de portada',rights='Prohibida la reproducción sin permiso.',all='todos los temas',
  guide='Guía completa: %s',guides='Esta guía reúne %d manuales de M.A.T sobre «%s». Cada capítulo empieza con una foto, resume una o varias fuentes públicas con palabras propias y termina con consejos para recordar. La bibliografía completa y los créditos de las fotos están al final. Todo es defensivo: cómo ponerse a salvo, nunca cómo atacar.',
  comp='Todos los manuales M.A.T',compi='Esta recopilación reúne los %d manuales de M.A.T, organizados por categorías. Cada capítulo resume fuentes públicas con palabras propias e incluye sus fuentes. Todo es defensivo: cómo ponerse a salvo, nunca cómo atacar.',
  chs='capítulos',cred='Créditos de las fotos',foot='© 2026 José Luis Pérez Rodríguez · M.A.T · matmilitar.es',paso=r'^(Paso \d+\.)'),
 'en':dict(tag='MANUALS AND TACTICS',min='min read',tips='Remember',src='Sources and bibliography',wa='Safety',ph='Photo',idx='Contents',
  bn='Original text written for M.A.T from public sources. They are cited for reference and nothing is reproduced at length. Copyright of each source belongs to its authors.',bib='Bibliography',icrc='Parts based on ICRC materials are a summary and adaptation in my own words; this is not an ICRC publication.',cvp='Cover photo',rights='Reproduction without permission is prohibited.',all='all topics',
  guide='Complete guide: %s',guides='This guide gathers %d M.A.T manuals on "%s". Each chapter opens with a photo, summarises one or more public sources in our own words and ends with tips to remember. The full bibliography and photo credits are at the end. Everything is defensive: how to stay safe, never how to attack.',
  comp='All M.A.T manuals',compi='This collection brings together the %d M.A.T manuals, organised by category. Each chapter summarises public sources in our own words and includes its sources. Everything is defensive: how to stay safe, never how to attack.',
  chs='chapters',cred='Photo credits',foot='© 2026 José Luis Pérez Rodríguez · M.A.T · matmilitar.es',paso=r'^(Step \d+\.)')}
def img(path):
    k=os.path.join(CACHE,re.sub(r'\W','_',path)+'.jpg')
    if not os.path.exists(k):
        im=PI.open(path); 
        if im.mode in('RGBA','P','LA'):
            bg=PI.new('RGB',im.size,'white'); im=im.convert('RGBA'); bg.paste(im,mask=im.split()[3]); im=bg
        im=im.convert('RGB')
        if im.size[0]>1400: im=im.resize((1400,int(im.size[1]*1400/im.size[0])))
        im.save(k,quality=85)
    w,h=PI.open(k).size; return k,w,h
def hero(m): return img(os.path.join(ROOT,'img','manuales',m['id']+'.webp'))
E=lambda x: html.escape(x)
ST2=dict(lead=S('lead',fs=10.5,ld=15.5,spaceAfter=8),sth=S('sth',fontName='DV-B',fs=11.5,ld=14.5,textColor=GREEN),stn=S('stn',fontName='DV-B',fs=12,ld=14,textColor=LIME,alignment=1),
  tip=S('tip',fs=9,ld=12.8),url=S('url',fs=7.6,ld=10,textColor=colors.HexColor('#2d5a8a'),spaceAfter=3,wordWrap='CJK'),catn=S('catn',fontName='DV-B',fs=26,ld=31,textColor=colors.white),cats=S('cats',fs=10,ld=14,textColor=colors.HexColor('#aab48a')))
class MDoc(BaseDocTemplate):
    def __init__(s,fn,lang,cover,title,**k):
        super().__init__(fn,pagesize=A4,leftMargin=20*mm,rightMargin=20*mm,topMargin=20*mm,bottomMargin=20*mm,title=title,author='M.A.T · matmilitar.es',subject='M.A.T',**k)
        s.lang=lang; s.cv=cover; fr=Frame(s.leftMargin,s.bottomMargin,s.width,s.height,id='f')
        s.addPageTemplates([PageTemplate(id='cover',frames=[fr],onPage=s.cover),PageTemplate(id='n',frames=[fr],onPage=s.page)])
    def cover(s,c,d):
        W,H=A4; t=L10[s.lang]; cv=s.cv
        c.setFillColor(DARK); c.rect(0,0,W,H,fill=1,stroke=0); c.setFillColor(LIME); c.rect(0,H-6*mm,W,6*mm,fill=1,stroke=0)
        c.setFillColor(colors.white); c.setFont('DV-B',30); c.drawString(22*mm,H-34*mm,'M.A.T'); c.setFont('DV',8.5); c.setFillColor(colors.HexColor('#8f9a6a')); c.drawString(22*mm,H-40*mm,'matmilitar.es')
        c.setFillColor(LIME); c.setFont('DV-B',9.5); c.drawString(22*mm,H-78*mm,cv['tag'].upper()); c.rect(22*mm,H-82*mm,18*mm,1.2,fill=1,stroke=0)
        from reportlab.lib.utils import simpleSplit
        y=H-98*mm; c.setFillColor(colors.white)
        for ln in simpleSplit(cv['title'],'DV-B',27,W-44*mm): c.setFont('DV-B',27); c.drawString(22*mm,y,ln); y-=33
        c.setFont('DV',10.5); c.setFillColor(colors.HexColor('#aab48a'))
        for ln in simpleSplit(cv.get('sub',''),'DV',10.5,W-50*mm)[:6]: c.drawString(22*mm,y-4,ln); y-=15
        c.setFont('DV-B',9); c.setFillColor(LIME); c.drawString(22*mm,y-16,cv.get('meta','').upper())
        p,w,h=cv['img']; bw=W; bh=92*mm
        c.saveState(); pa=c.beginPath(); pa.rect(0,0,bw,bh); c.clipPath(pa,stroke=0,fill=0); sc=max(bw/w,bh/h); c.drawImage(p,(bw-w*sc)/2,(bh-h*sc)/2,w*sc,h*sc); c.restoreState()
        c.setFillColor(LIME); c.rect(0,bh,W,1.2*mm,fill=1,stroke=0)
        if cv.get('credit'):
            c.setFillColor(colors.Color(0,0,0,.6)); c.rect(0,0,W,8*mm,fill=1,stroke=0); c.setFillColor(colors.white); c.setFont('DV',6.5); c.drawString(22*mm,3.2*mm,cv['credit'][:150])
    def page(s,c,d):
        W,H=A4; t=L10[s.lang]
        c.setFillColor(LIME); c.rect(0,H-3*mm,W,3*mm,fill=1,stroke=0)
        c.setFont('DV-B',7.5); c.setFillColor(GREEN); c.drawString(20*mm,H-10*mm,'M.A.T'); c.setFont('DV',7.5); c.setFillColor(MUTE); c.drawRightString(W-20*mm,H-10*mm,t['tag'])
        c.setStrokeColor(colors.HexColor('#cfd6b8')); c.setLineWidth(.5); c.line(20*mm,15*mm,W-20*mm,15*mm)
        c.setFont('DV',7.3); c.setFillColor(MUTE); c.drawString(20*mm,10.5*mm,t['foot'])
        c.setFillColor(DARK); c.circle(W-24*mm,11.5*mm,4.2*mm,fill=1,stroke=0); c.setFillColor(LIME); c.setFont('DV-B',8); c.drawCentredString(W-24*mm,10.2*mm,str(d.page))
    def afterFlowable(s,f):
        if hasattr(f,'_toc'):
            t,l=f._toc; k='c%d'%id(f); s.canv.bookmarkPage(k); s.canv.addOutlineEntry(t,k,l,0); s.notify('TOCEntry',(l,t,s.page,k))
def opener(num,title,sub,lvl=0,toc=None):
    rows=[[Paragraph(str(num) if num else '',ST['chnum']),[Paragraph(E(title),ST['cht'])]+([Paragraph(E(sub.upper()),ST['chm'])] if sub else [])]]
    t=Table(rows,colWidths=[22*mm,146*mm] if num else [4*mm,164*mm]); t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),DARK),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),10),('BOTTOMPADDING',(0,0),(-1,-1),10),('LINEBELOW',(0,0),(-1,-1),2.5,LIME)]+([] if num else [('LEFTPADDING',(0,0),(0,0),0),('RIGHTPADDING',(0,0),(0,0),0)])))
    t._toc=(toc or title,lvl); return t
def fit(p,w,h,maxw=168*mm,maxh=90*mm):
    r=min(maxw/w,maxh/h); return Image(p,w*r,h*r)
def body(m,lang,showhero,withsrc=True):
    d=m[lang]; t=L10[lang]; o=[]
    if showhero:
        p,w,h=hero(m); o+=[fit(p,w,h,maxh=80*mm),Spacer(1,8)]
    o+=[Paragraph(E(d['intro']),ST2['lead'])]
    for i,s in enumerate(d['steps'],1):
        title=re.sub(r'^\d+\.\s*','',s['h'])
        hd=Table([[Paragraph(str(i),ST2['stn']),Paragraph(E(title),ST2['sth'])]],colWidths=[9*mm,159*mm])
        hd.setStyle(TableStyle([('BACKGROUND',(0,0),(0,0),DARK),('BACKGROUND',(1,0),(1,0),PAPER),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LINEBEFORE',(1,0),(1,0),0,PAPER),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5),('LEFTPADDING',(0,0),(-1,-1),6)]))
        first=[Spacer(1,6),hd,Spacer(1,5)]; blocks=[]
        for x in s['p']:
            if '|' in x:
                its=[]
                for it in x.split('|'):
                    e=re.sub(t['paso'],r'<b>\1</b>',E(it)); its.append(ListItem(Paragraph(e,ST['li']),leftIndent=14))
                blocks+= [ListFlowable(its,bulletType='bullet',start='•',bulletFontName='DV',bulletFontSize=8.5,leftIndent=14,bulletColor=GREEN),Spacer(1,4)]
            else: blocks.append(Paragraph(E(x),ST['body']))
        if s.get('img'):
            ip=os.path.join(ROOT,'img','manuales','fig',s['img'][0]); p,w,h=img(ip)
            blocks.append(KeepTogether([Spacer(1,3),fit(p,w,h,maxh=85*mm),Spacer(1,3),Paragraph(E(s['img'][1]),ST['cap']),Spacer(1,6)]))
        o+=[KeepTogether(first+blocks[:1])]+blocks[1:]
    o+=[Spacer(1,8),Paragraph(t['tips'].upper(),ST['srch'])]
    cells=[Paragraph(E(x),ST2['tip']) for x in d['tips']]
    if len(cells)%2: cells.append('')
    rows=[cells[i:i+2] for i in range(0,len(cells),2)]
    tt=Table(rows,colWidths=[84*mm,84*mm]); tt.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),PAPER),('INNERGRID',(0,0),(-1,-1),4,colors.white),('BOX',(0,0),(-1,-1),4,colors.white),('LINEBEFORE',(0,0),(0,-1),3,GREEN),('LINEBEFORE',(1,0),(1,-1),3,GREEN),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),9),('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6)]))
    o+=[tt,Spacer(1,8)]
    w=Table([[Paragraph('<b>%s.</b> %s'%(t['wa'],E(d['warn'])),ST['callo'])]],colWidths=[168*mm]); w.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),colors.HexColor('#fbf3dc')),('LINEBEFORE',(0,0),(0,-1),3,AMBER),('LEFTPADDING',(0,0),(-1,-1),10),('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6)]))
    o+=[w,Spacer(1,10)]
    if withsrc:
        sb=[[Paragraph(t['bib'].upper(),ST['srch'])],[Paragraph(E(t['bn']),ST['tiny'])]]+([[Paragraph(E(t['icrc']),ST['tiny'])]] if any(re.search('CICR|ICRC',x['n']) for x in d['src']) else [])+[[x] for x in srcs(d['src'])]
        st=Table(sb,colWidths=[168*mm]); st.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),PAPER),('LINEABOVE',(0,0),(-1,0),1.2,GREEN),('LEFTPADDING',(0,0),(-1,-1),10),('RIGHTPADDING',(0,0),(-1,-1),10),('TOPPADDING',(0,0),(-1,-1),2),('BOTTOMPADDING',(0,0),(-1,-1),2),('TOPPADDING',(0,0),(-1,0),6),('BOTTOMPADDING',(0,-1),(-1,-1),6)]))
        o.append(st)
    return o
def srcs(items):
    r=[]
    for x in items: r+=[Paragraph(E(x['n']),ST['src']),Paragraph('<a href="%s" color="%s">%s</a>'%(E(x['u']),LINK,E(x['u'])),ST2['url'])]
    return r
def credit_par(m,lang,cover=False):
    c=m.get('credit')
    if not c: return []
    lab=L10[lang]['cvp'] if cover else m[lang]['t']
    return [Paragraph('%s: %s, %s, %s, Wikimedia Commons.'%(E(lab),E(c['t']),E(c['a']),E(c['l'])),ST['src']),Paragraph('<a href="%s" color="%s">%s</a>'%(E(c['u']),LINK,E(c['u'])),ST2['url'])]
def rights(lang): return Paragraph('%s. %s'%(L10[lang]['foot'],L10[lang]['rights']),ST['tiny'])
def credit_line(m,lang='es'): 
    c=m.get('credit'); return ('%s: %s · %s · Wikimedia Commons'%(L10[lang]['ph'],c['a'],c['l'])) if c else ''
def build(kind,lang,key=None):
    t=L10[lang]; story=[Spacer(1,1),NextPageTemplate('n'),PageBreak()]
    if kind=='single':
        m=[x for x in MS if x['id']==key][0]; d=m[lang]
        cv=dict(tag=t['tag'],title=d['t'],sub=d['d'],meta='',img=hero(m),credit=''); fn=os.path.join(OUT,'%s-%s.pdf'%(key,lang)); title=d['t']
        story+=body(m,lang,False)
        story+=[Spacer(1,8)]+credit_par(m,lang,True)+[Spacer(1,6),rights(lang)]
        # single: el cuerpo empieza en la página 2 (portada ya muestra título y foto)
    else:
        if kind=='guide':
            ms=[x for x in MS if x['cat']==key]; name=CN[key][lang]; ttl=t['guide']%name; intro=t['guides']%(len(ms),name); fn=os.path.join(OUT,'guia-%s-%s.pdf'%(key,lang)); tg=t['tag']
        else:
            ms=sorted(MS,key=lambda x:[c['id'] for c in CATS].index(x['cat'])); ttl=t['comp']; intro=t['guides']%(len(ms),t['all']); fn=os.path.join(OUT,'manuales-completo-%s.pdf'%lang); tg=t['tag']
        cv=dict(tag=tg,title=ttl,sub='',meta='%d %s'%(len(ms),t['chs']),img=hero(ms[0]),credit=''); title=ttl
        story+=[Paragraph(t['idx'],ParagraphStyle('h1i',parent=ST['h1'])),Paragraph(E(intro),ST['body']),Spacer(1,6)]
        toc=TableOfContents(); toc.levelStyles=[ParagraphStyle('t0',fontName='DV-B',fontSize=10,leading=17,textColor=GREEN,spaceBefore=6),ParagraphStyle('t1',fontName='DV',fontSize=9,leading=13.5,leftIndent=10,textColor=INK)] if False else [ParagraphStyle('t0',fontName='DV',fontSize=9.4,leading=15,textColor=INK)]
        toc.dotsMinLevel=-1; story+=[toc,PageBreak()]
        n=0
        for m in ms:
            n+=1; d=m[lang]
            story+=[opener(n,d['t'],d['d'],0,d['t']),Spacer(1,10)]+body(m,lang,True,False)+[PageBreak()]
        story+=[Paragraph(t['bib'],ST['h1']),Paragraph(E(t['bn']),ST['tiny']),Spacer(1,4)]
        if any(re.search('CICR|ICRC',x['n']) for m in ms for x in m[lang]['src']): story+=[Paragraph(E(t['icrc']),ST['tiny']),Spacer(1,4)]
        for m in ms: story+=srcs(m[lang]['src'])
        story+=[PageBreak(),Paragraph(t['cred'],ST['h1'])]
        for m in ms: story+=credit_par(m,lang)
        story+=[Spacer(1,10),rights(lang)]
    dd=MDoc(fn,lang,cv,title); dd.multiBuild(story); print(fn,os.path.getsize(fn)//1024,'KB',flush=True); return fn
if __name__=='__main__':
    a=[x[5:] if x.startswith('guia-') else x for x in sys.argv[1:]]; langs=[x for x in a if x in('es','en')] or ['es','en']; ids=[x for x in a if x not in('es','en')]
    for L in langs:
        if ids:
            for i in ids: build('single',L,i) if i in {m['id'] for m in MS} else build('guide' if i in CN else 'all',L,i if i in CN else None)
        else:
            for m in MS: build('single',L,m['id'])
            for c in CATS: build('guide',L,c['id'])
            build('all',L)
