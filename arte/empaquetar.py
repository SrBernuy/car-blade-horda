"""Empaqueta arte/sprites/*.png (+ .txt "ax ay n") en www/img/atlasN.png y www/js/atlas.js. Copia arte/fondos/bg_*.png.
Uso: python arte/empaquetar.py        (rapido y repetible; avisa de los nombres del contrato que faltan)"""
import os,re,glob,shutil,json,sys
import numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(D)
SPR=D+'/sprites/'; IMG=ROOT+'/www/img/'; JS=ROOT+'/www/js/atlas.js'; PAGE=2048; PAD=2

def contrato():
    """nombres base esperados (sin _FF) -> nº de frames, leidos de data.js + tabla de DISENO.md"""
    src=open(ROOT+'/www/js/data.js',encoding='utf8').read(); req={}
    ids=lambda blk,rx=r"\{id:'(\w+)'": re.findall(rx,blk)
    def sec(a,b):
        i=src.find(a); j=src.find(b,i+1); return src[i:j if j>0 else None]
    for i in ids(sec('CB.CHARS','CB.WEAPONS')): req['c_%s_idle'%i]=4; req['c_%s_run'%i]=6; req['cp_%s'%i]=1
    for i in ids(sec('CB.WEAPONS','CB.PASSIVES')): req['w_'+i]=1; req['w_%s_evo'%i]=1; req['h_'+i]=1
    for i in ids(sec('CB.PASSIVES','CB.SLOTS')): req['i_'+i]=1
    for i in ids(sec('CB.CARS','CB.ENEMIES')): req['car_'+i]=24
    for i in re.findall(r"E\('(\w+)'",sec('CB.ENEMIES','CB.BOSSES')): req['e_'+i]=6
    for i in ids(sec('CB.BOSSES','CB.WORLDS')): req['b_'+i]=6; req['b_%s_atk'%i]=4
    for i in ids(sec('CB.WORLDS','CB.OBST_PER_WORLD')):
        for k in range(6): req['o_%s_%d'%(i,k)]=1
        for k in range(8): req['d_%s_%d'%(i,k)]=1
    for i in re.findall(r"icon:'(m_\w+)'",sec('CB.MODES','CB.DIFFS')): req[i]=1
    for i in ids(sec('CB.EVENTS','CB.BLESSINGS')): req['ev_'+i]=1
    for i in set(re.findall(r"'(t_\w+)'",sec('CB.NODES','CB.FORGE'))): req[i]=1
    for n in 'p_bala p_perdigon p_virote p_cuchillo p_hacha p_chakram p_granada p_mina p_misil p_orbe p_plasma p_bolapinchos p_eslabon p_medialuna p_sierra p_rayo'.split(): req[n]=1
    for n in 'p_llama p_dron p_alma'.split(): req[n]=4
    for n in 's_veneno s_espora s_hielo s_bala s_fuego s_laser s_vacio s_jefe'.split(): req[n]=2
    for n,k in dict(x_explosion=8,x_humo=6,x_tajo=5,x_impacto=4,x_anillo=6,x_fuego=6,x_chispa=4,x_hielo=4,x_veneno=4,x_rayo=4,x_curar=6,x_nivel=8,x_portal=6,x_polvo=4,x_grieta=4,x_muerte=6).items(): req[n]=k
    for k in range(1,5): req['coin_%d'%k]=6
    for k in range(1,4): req['gem_%d'%k]=4
    for n in 'k_botiquin k_iman k_bomba k_bidon k_caja'.split(): req[n]=1
    req['k_cofre']=2; req['k_cofre_oro']=2
    for n,k in dict(z_mercader=4,z_santuario=4,z_aro=4,z_portal=6,z_meteoro=4,z_reactor=4,z_cofre_maldito=4).items(): req[n]=k
    for k in range(10): req['n_%d'%k]=1
    req['n_crit']=1
    ui='moneda corazon calavera reloj candado pausa play ajustes musica sonido vibrar trofeo estrella flecha_izq flecha_der cerrar check esquiva coche espada casa reiniciar dado prohibido saltar bolsa regalo codigo infinito mapa personaje arbol garaje armeria bestiario rayo escudo info'.split()
    for n in ui: req['u_'+n]=1
    return req

def main():
    os.makedirs(IMG,exist_ok=True)
    items=[]  # (name,im,ax,ay)
    n={}
    for t in sorted(glob.glob(SPR+'*.txt')):
        base=os.path.basename(t)[:-4]; ax,ay,cnt=[int(v) for v in open(t).read().split()[:3]]
        n[base]=cnt
        for k in range(cnt):
            f='%s%s_%02d.png'%(SPR,base,k)
            if not os.path.exists(f): print('FALTA frame',f); continue
            im=Image.open(f).convert('RGBA'); a=np.array(im)[...,3]; ys,xs=np.nonzero(a)
            if len(xs)==0: items.append(('%s_%02d'%(base,k),Image.new('RGBA',(1,1)),0,0)); continue
            x0,x1,y0,y1=int(xs.min()),int(xs.max())+1,int(ys.min()),int(ys.max())+1
            items.append(('%s_%02d'%(base,k),im.crop((x0,y0,x1,y1)),ax-x0,ay-y0))
    items.sort(key=lambda it:-it[1].height)
    pages=[]; f={}; cur=None
    def newpage(): 
        nonlocal cur; cur=dict(im=Image.new('RGBA',(PAGE,PAGE),(0,0,0,0)),x=0,y=0,rh=0); pages.append(cur)
    newpage()
    for name,im,ax,ay in items:
        w,h=im.size
        if cur['x']+w+PAD>PAGE: cur['x']=0; cur['y']+=cur['rh']+PAD; cur['rh']=0
        if cur['y']+h+PAD>PAGE: newpage()
        cur['im'].paste(im,(cur['x'],cur['y'])); f[name]=[len(pages)-1,cur['x'],cur['y'],w,h,ax,ay]
        cur['x']+=w+PAD; cur['rh']=max(cur['rh'],h)
    wh=[]
    for old in glob.glob(IMG+'atlas*.png'): os.remove(old)
    names=[]
    for i,p in enumerate(pages):
        im=p['im']; hh=min(PAGE,p['y']+p['rh']+PAD)
        h2=1
        while h2<hh: h2*=2
        im.crop((0,0,PAGE,min(PAGE,h2))).save(IMG+'atlas%d.png'%i,optimize=True); wh.append([PAGE,min(PAGE,h2)]); names.append('img/atlas%d.png'%i)
    with open(JS,'w',encoding='utf8') as o:
        o.write('/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · arte CC BY-NC-SA 4.0, ver LICENSE-ARTE.txt */\n/* GENERADO por arte/empaquetar.py - no editar */\nwindow.CB=window.CB||{};\nCB.ATLAS='+json.dumps(dict(img=names,wh=wh,f=f,n=n),separators=(',',':'))+';\n')
    for b in glob.glob(D+'/fondos/bg_*.png'): shutil.copy(b,IMG+os.path.basename(b))
    req=contrato(); falta=[k for k in req if k not in n]
    print('atlas: %d paginas, %d frames, %d sprites'%(len(pages),len(f),len(n)))
    bad=[k for k in req if k in n and n[k]!=req[k]]
    if bad: print('frames distintos al contrato:',', '.join('%s(%d/%d)'%(k,n[k],req[k]) for k in bad))
    if '-q' not in sys.argv:
        g={}
        for k in falta: g.setdefault(k.split('_')[0],[]).append(k)
        for p,l in sorted(g.items()): print('FALTAN %s (%d): %s'%(p,len(l),' '.join(l[:12])+(' ...' if len(l)>12 else '')))
main()
