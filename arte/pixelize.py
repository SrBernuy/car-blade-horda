"""Pasa raw/ (render x4) a pixel art final en sprites/: reduce por color dominante, limpia pixeles sueltos, contorno de 1px.
Uso: python arte/pixelize.py [filtro]      y  python arte/pixelize.py --sheet salida.png [filtro]  (lamina ampliada x4 para revisar a ojo)"""
import sys,os,glob
import numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); RAW=D+'/raw/'; OUT=D+'/sprites/'; SS=4
def down(a):
    h,w=a.shape[0]//SS,a.shape[1]//SS
    b=a[:h*SS,:w*SS].reshape(h,SS,w,SS,4).transpose(0,2,1,3,4).reshape(h,w,SS*SS,4)
    op=b[...,3]>127; cov=op.sum(-1)
    key=(b[...,0].astype(np.int64)<<16)|(b[...,1].astype(np.int64)<<8)|b[...,2]; key=np.where(op,key,-1)
    out=np.zeros((h,w,4),np.uint8)
    for y in range(h):
        for x in range(w):
            if cov[y,x]>=6:
                v,c=np.unique(key[y,x][op[y,x]],return_counts=True); k=int(v[c.argmax()]); out[y,x]=(k>>16,(k>>8)&255,k&255,255)
    return out
def outline(o,col):
    s=o[...,3]>0; p=np.pad(s,1); n=p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:]
    e=n&~s; o[e]=(*col,255); return o
def run(flt):
    os.makedirs(OUT,exist_ok=True)
    for t in sorted(glob.glob(RAW+'*.txt')):
        name=os.path.basename(t)[:-4]
        if flt and flt not in name: continue
        w,h,foot,n,ol=open(t).read().split()
        for k in range(int(n)):
            a=np.array(Image.open(f'{RAW}{name}_{k:02d}.png').convert('RGBA')); o=down(a)
            if ol!='none': o=outline(o,tuple(int(ol[i:i+2],16) for i in (1,3,5)))
            Image.fromarray(o).save(f'{OUT}{name}_{k:02d}.png')
        open(OUT+name+'.txt','w').write(f'{int(w)//2} {int(h)-int(foot)} {n}')
        print('pix',name,n)
def sheet(path,flt,s=4):
    fs=[f for f in sorted(glob.glob(OUT+'*.png')) if not flt or any(q in os.path.basename(f) for q in flt.split(','))][:400]
    W=1500;x=y=rh=0;pos=[]
    for f in fs:
        a=Image.open(f).convert('RGBA');a=a.resize((a.width*s,a.height*s),0)
        if x+a.width>W:x=0;y+=rh+4;rh=0
        pos.append((a,x,y));x+=a.width+4;rh=max(rh,a.height)
    im=Image.new('RGBA',(W,y+rh+4),(96,112,84,255))
    for a,x,y in pos: im.paste(a,(x,y),a)
    im.save(path);print(path,im.size,len(fs))
a=sys.argv[1:]
if a and a[0]=='--sheet': sheet(a[1],a[2] if len(a)>2 else None)
else: run(a[0] if a else None)
