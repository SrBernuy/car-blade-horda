"""FORGE - taller de pixel art sobre Blender.
Uso:  blender -b --factory-startup -P arte/forge.py -- arte/modelos/mi_modelo.py [filtro_nombre]
Cada archivo de modelos usa las funciones de aqui (estan en el namespace global) y llama a  sprite(...)
Escala: PPU=16 px por unidad. Un humano mide ~2 unidades (sale de ~28 px). El personaje mira hacia +X (derecha). Z arriba. Suelo en z=0.
La camara mira desde -Y (frente) con inclinacion PITCH.
"""
import bpy, sys, math, os, colorsys
from mathutils import Vector, Matrix, Euler
ROOT=os.path.dirname(os.path.abspath(__file__)); RAW=os.path.join(ROOT,'raw')
PPU=16; SS=4
sin,cos,pi,tau=math.sin,math.cos,math.pi,math.tau
R=math.radians

def _lin(c): return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def hexrgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def _shade(rgb,f,hs):
    h,l,s=colorsys.rgb_to_hls(*rgb)
    # sombras viran a azul/violeta, luces a amarillo
    target=.70 if f<1 else .14
    d=((target-h+.5)%1)-.5
    h=(h+d*hs)%1
    l=max(0,min(1,l*f if f<1 else l+(1-l)*(f-1)))
    return colorsys.hls_to_rgb(h,l,min(1,s*(1.08 if f<1 else .95)))
_mats={}
def mat(color,glow=False,metal=False,grain=0.0,ramp=None):
    """Material cel con rampa de 5 tonos. color='#rrggbb'. glow=True: sin sombra (ojos, lava, neon). metal=True: brillo duro.
    grain 0..0.6: textura ruidosa (piel, oxido, piedra). ramp=[5 hex] para controlar los tonos (oscuro->claro)."""
    key=(color,glow,metal,grain,tuple(ramp) if ramp else None)
    if key in _mats: return _mats[key]
    m=bpy.data.materials.new('m'+str(len(_mats))); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(em.outputs[0],out.inputs[0])
    base=hexrgb(color)
    if glow:
        em.inputs[0].default_value=(*[_lin(c) for c in base],1); _mats[key]=m; return m
    if ramp: cols=[hexrgb(c) for c in ramp]
    else: cols=[_shade(base,.34,.22),_shade(base,.58,.14),_shade(base,.8,.06),base,_shade(base,1.3 if not metal else 1.6,.10)]
    df=nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value=(1,1,1,1)
    s2=nt.nodes.new('ShaderNodeShaderToRGB'); nt.links.new(df.outputs[0],s2.inputs[0])
    bw=nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(s2.outputs[0],bw.inputs[0]); val=bw.outputs[0]
    lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5   # borde interior mas oscuro => separa volumenes
    mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.55; mr.inputs[2].default_value=1; mr.inputs[3].default_value=1; mr.inputs[4].default_value=.35
    nt.links.new(lw.outputs[1],mr.inputs[0]); mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'
    nt.links.new(val,mu.inputs[0]); nt.links.new(mr.outputs[0],mu.inputs[1]); val=mu.outputs[0]
    if grain:
        tc=nt.nodes.new('ShaderNodeTexCoord'); ns=nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=7; ns.inputs['Detail'].default_value=3
        nt.links.new(tc.outputs['Object'],ns.inputs['Vector'])
        a=nt.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=grain*1.6; a.inputs[2].default_value=-grain*.8
        nt.links.new(ns.outputs[0],a.inputs[0]); b=nt.nodes.new('ShaderNodeMath'); b.operation='ADD'
        nt.links.new(val,b.inputs[0]); nt.links.new(a.outputs[0],b.inputs[1]); val=b.outputs[0]
    cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation='CONSTANT'
    stops=[0,.10,.30,.58,.88] if not metal else [0,.16,.40,.55,.80]
    el=cr.color_ramp.elements
    while len(el)<5: el.new(.5)
    for i,(p,c) in enumerate(zip(stops,cols)): el[i].position=p; el[i].color=(*[_lin(x) for x in c],1)
    nt.links.new(val,cr.inputs[0]); nt.links.new(cr.outputs[0],em.inputs[0])
    _mats[key]=m; return m

def _fin(o,m,parent,smooth=True):
    if isinstance(m,str): m=mat(m)
    o.data.materials.clear(); o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
    if parent: o.parent=parent
    return o
def node(loc=(0,0,0),parent=None,rot=(0,0,0)):
    """Articulacion vacia (hombro, cadera...). Anima .rotation_euler / .location en la pose."""
    e=bpy.data.objects.new('n',None); bpy.context.collection.objects.link(e); e.location=loc; e.rotation_euler=rot
    if parent: e.parent=parent
    return e
def ball(loc,r,m,parent=None,scale=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=r,location=loc,rotation=rot); o=bpy.context.object; o.scale=scale; return _fin(o,m,parent)
def box(loc,size,m,parent=None,rot=(0,0,0),bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=size
    if bevel:
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=2
    return _fin(o,m,parent,False)
def cyl(loc,r,h,m,parent=None,rot=(0,0,0),r2=None,verts=16):
    """cilindro/cono centrado en loc, eje Z local. r2=radio superior (0=cono)"""
    bpy.ops.mesh.primitive_cone_add(vertices=verts,radius1=r,radius2=r if r2 is None else r2,depth=h,location=loc,rotation=rot); return _fin(bpy.context.object,m,parent,verts>8)
def torus(loc,r,r2,m,parent=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=r2,major_segments=24,minor_segments=8,location=loc,rotation=rot); return _fin(bpy.context.object,m,parent)
def limb(a,b,r,m,parent=None,r2=None):
    """capsula del punto a al punto b: brazos, piernas, cuernos, patas de arana"""
    a,b=Vector(a),Vector(b); d=b-a; q=d.to_track_quat('Z','Y').to_euler()
    o=cyl((a+b)/2,r,d.length,m,parent,rot=q,r2=r if r2 is None else r2,verts=12)
    ball(a,r,m,parent)
    if (r2 is None) or r2>.02: ball(b,r if r2 is None else r2,m,parent)
    return o
def prism(points,depth,m,parent=None,loc=(0,0,0),rot=(0,0,0)):
    """poligono 2D en plano XZ [(x,z)...] extruido 'depth' en Y: capas, alas, hojas, carroceria"""
    n=len(points); v=[(x,-depth/2,z) for x,z in points]+[(x,depth/2,z) for x,z in points]
    f=[list(range(n)),list(range(2*n-1,n-1,-1))]+[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)]
    me=bpy.data.meshes.new('p'); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o)
    o.location=loc; o.rotation_euler=rot
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    return _fin(o,m,parent,False)
def blob(balls,m,parent=None,res=.09):
    """metaballs organicas fundidas: balls=[(x,y,z,r),...]. Cuerpos de monstruo, slimes."""
    mb=bpy.data.metaballs.new('mb'+str(len(bpy.data.metaballs))); mb.resolution=res; mb.render_resolution=res; mb.threshold=.1
    for x,y,z,r in balls: e=mb.elements.new(); e.co=(x,y,z); e.radius=r*1.25
    o=bpy.data.objects.new('b'+str(len(bpy.data.metaballs))+'x',mb); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bpy.data.objects.remove(o); o2=bpy.data.objects.new('blob',me); bpy.context.collection.objects.link(o2); return _fin(o2,m,parent)

def _clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o,do_unlink=True)
def _rig(w,h,pitch,foot,ppu):
    sc=bpy.context.scene; sc.render.engine='BLENDER_EEVEE'; sc.render.film_transparent=True; sc.render.resolution_x=w*SS; sc.render.resolution_y=h*SS; sc.render.resolution_percentage=100
    sc.render.filter_size=0.01; sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    try: sc.eevee.taa_render_samples=1
    except Exception: pass
    try: sc.render.dither_intensity=0; sc.eevee.use_shadows=True
    except Exception: pass
    wd=bpy.data.worlds.new('w') if not bpy.context.scene.world else bpy.context.scene.world; sc.world=wd; wd.use_nodes=True
    bg=[n for n in wd.node_tree.nodes if n.type=='BACKGROUND']
    if bg: bg[0].inputs[0].default_value=(1,1,1,1); bg[0].inputs[1].default_value=.16
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); cam.type='ORTHO'; cam.ortho_scale=max(w,h)/ppu; cam.clip_end=200
    p=R(pitch); co.rotation_euler=(pi/2-p,0,0); up=Vector((0,sin(p),cos(p))); fwd=Vector((0,cos(p),-sin(p)))
    # el origen (pies) cae a 'foot' px del borde inferior
    co.location=up*((h/2-foot)/ppu)-fwd*60; sc.camera=co
    su=bpy.data.lights.new('s','SUN'); su.energy=2.9; su.angle=0; so=bpy.data.objects.new('s',su); bpy.context.collection.objects.link(so); so.rotation_euler=(R(42),R(-32),R(-8))
def sprite(name,build,frames=1,size=(32,32),pose=None,pitch=38,foot=4,ppu=PPU,directions=1,outline='#14101c',yaw=28):
    """Renderiza un sprite.
    build() crea el modelo y devuelve un dict de nodos (o lo que quieras); pose(parts,t,i) anima: t en [0,1) ciclico, i=indice.
    yaw: giro 3/4 hacia la camara (0 = perfil puro; se ignora si directions>1). directions>1 gira el modelo entero (coches): salida name_00..name_NN, 0=mira a +X y avanza en sentido HORARIO en pantalla (angulo canvas, y hacia abajo).
    Salida raw: raw/<name>_<frame>.png ; anclaje (pies) = (w/2, h-foot)."""
    flt=ARGS[1] if len(ARGS)>1 else None
    if flt and flt not in name: return
    _clear(); _rig(size[0],size[1],pitch,foot,ppu); root=node(); pre=set(bpy.data.objects); parts=build()
    for o in list(bpy.data.objects):
        if o not in pre and o.parent is None: o.parent=root
    n=frames*directions
    if directions==1: root.rotation_euler=(0,0,-R(yaw))
    for k in range(n):
        i=k%frames; d=k//frames
        if directions>1: root.rotation_euler=(0,0,-tau*d/directions)
        if pose: pose(parts,i/frames,i)
        bpy.context.scene.render.filepath=os.path.join(RAW,f'{name}_{k:02d}.png'); bpy.ops.render.render(write_still=True)
    with open(os.path.join(RAW,name+'.txt'),'w') as f: f.write(f'{size[0]} {size[1]} {foot} {n} {outline or "none"}')
    print('OK',name,n)
ARGS=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
if ARGS:
    os.makedirs(RAW,exist_ok=True); exec(compile(open(ARGS[0],encoding='utf8').read(),ARGS[0],'exec'))
