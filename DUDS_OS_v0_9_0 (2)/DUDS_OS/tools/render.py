import bpy,math,random,sys
from mathutils import Vector,noise
random.seed(5);MODE=sys.argv[-1];pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.use_denoising=False;sc.view_settings.view_transform='Standard'
def lin(c): return tuple((v/255)**2.2 for v in c)+(1,)
def mat(c,rough=.08,metal=0,trans=0,coat=1,emit=.0,ior=1.45):
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];I=b.inputs
    for k,v in{'Base Color':lin(c),'Roughness':rough,'Metallic':metal,'Transmission Weight':trans,'Coat Weight':coat,'IOR':ior,'Emission Color':lin(c),'Emission Strength':emit}.items(): I[k].default_value=v
    return m
def add(o,m):
    sc.collection.objects.link(o)
    if m:o.data.materials.append(m)
    return o
def shape(polys,m,depth=.25,bev=.1,loc=(0,0,0),rz=0,ry=0):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=depth/2;cu.bevel_depth=bev;cu.bevel_resolution=8;cu.offset=-bev
    for p in polys:
        s=cu.splines.new('POLY');s.points.add(len(p)-1);s.use_cyclic_u=True
        for i,(x,y) in enumerate(p): s.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new('s',cu);o.location=loc;o.rotation_euler=(pi/2,ry,rz);return add(o,m)
def ell(rx,ry,cx=0,cy=0,n=64): return [(cx+rx*math.cos(i*2*pi/n),cy+ry*math.sin(i*2*pi/n)) for i in range(n)]
def box(x0,y0,x1,y1,r=.2):
    p=[]
    for cx,cy,a in[(x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180),(x1-r,y0+r,270)]: p+=[(cx+r*math.cos(math.radians(a+i*10)),cy+r*math.sin(math.radians(a+i*10))) for i in range(10)]
    return p
def mesh(v,f,m,smooth=True):
    me=bpy.data.meshes.new('g');me.from_pydata(v,[],f)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    return add(bpy.data.objects.new('g',me),m)
def ball(loc,r,m,s=(1,1,1),n=48):
    v=[(r*s[0]*math.sin(pi*j/n)*math.cos(pi*i/n),r*s[1]*math.sin(pi*j/n)*math.sin(pi*i/n),r*s[2]*math.cos(pi*j/n)) for j in range(n+1) for i in range(2*n)]
    f=[(j*2*n+i,(j+1)*2*n+i,(j+1)*2*n+(i+1)%(2*n),j*2*n+(i+1)%(2*n)) for j in range(n) for i in range(2*n)]
    o=mesh(v,f,m);o.location=loc;return o
# céu com nuvens: ilumina e aparece nos reflexos
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links
tc=N.new('ShaderNodeTexCoord');sep=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sep.inputs[0])
def ramp(src,stops):
    r=N.new("ShaderNodeValToRGB")
    e=r.color_ramp.elements
    while len(e)<len(stops):e.new(.5)
    for el,(p,c) in zip(e,stops): el.position=p;el.color=lin(c)
    L.new(src,r.inputs[0]);return r.outputs[0]
sky=ramp(sep.outputs['Z'],[(0,(215,246,255)),(.12,(105,200,250)),(.35,(20,125,230)),(1,(0,60,170))])
mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,3);L.new(tc.outputs['Generated'],mp.inputs[0])
nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.6;nz.inputs['Detail'].default_value=12;nz.inputs['Roughness'].default_value=.65;L.new(mp.outputs[0],nz.inputs['Vector'])
fac=ramp(nz.outputs['Fac'],[(.48,(0,0,0)),(.68,(255,255,255))])
mx=N.new('ShaderNodeMixRGB');L.new(fac,mx.inputs[0]);L.new(sky,mx.inputs[1]);mx.inputs[2].default_value=(1,1,1,1)
L.new(mx.outputs[0],N['Background'].inputs[0])
def sun(e,rx,rz,a=8):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.angle=math.radians(a);o=bpy.data.objects.new('s',l);o.rotation_euler=(rx,0,rz);sc.collection.objects.link(o)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
def render(path):
    sc.render.filepath=path;bpy.ops.render.render(write_still=True)
def bubble(c,r):
    m=bpy.data.materials.new('b');m.use_nodes=True;nt=m.node_tree;N2=nt.nodes;N2.remove(N2['Principled BSDF'])
    lw=N2.new('ShaderNodeLayerWeight');lw.inputs['Blend'].default_value=.5;t=N2.new('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(.93,.98,1,1)
    g=N2.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.01;e=N2.new('ShaderNodeEmission');e.inputs[0].default_value=(.5,.85,1,1);e.inputs[1].default_value=.45
    ad=N2.new('ShaderNodeAddShader');nt.links.new(g.outputs[0],ad.inputs[0]);nt.links.new(e.outputs[0],ad.inputs[1])
    mx=N2.new('ShaderNodeMixShader');pw=N2.new('ShaderNodeMath');pw.operation='POWER';pw.inputs[1].default_value=3.5;nt.links.new(lw.outputs['Facing'],pw.inputs[0]);nt.links.new(pw.outputs[0],mx.inputs[0]);nt.links.new(t.outputs[0],mx.inputs[1]);nt.links.new(ad.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],N2['Material Output'].inputs[0])
    ball(c,r,m)
    sh=mat((255,255,255),.2,emit=1.4)
    ball(c+Vector((-.55,-.6,.56))*r,r*.08,sh,(1.5,.25,.75),16)
if MODE=='icons':
    sun(1.7,.8,-.6,20);sun(1,1.3,2.4,30);w.node_tree.nodes['Background'].inputs[1].default_value=.65
    cam.type='ORTHO';cam.ortho_scale=3.5;co.location=(0,-8,1.4);co.rotation_euler=(math.radians(80),0,0)
    sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=256;sc.cycles.samples=80;sc.cycles.transparent_max_bounces=16
    blue=mat((10,120,255),trans=.45,emit=.12);aqua=mat((60,220,255),trans=.6,emit=.15);green=mat((90,220,20),trans=.35,emit=.12);white=mat((245,250,255),.12,emit=.1);chrome=mat((200,225,245),.07,1)
    def about():
        shape([box(-1.1,-.6,1.1,1.05,.3)],white,.3);shape([box(-.88,-.4,.88,.85,.12)],blue,.08,.05,(0,-.28,0))
        shape([box(-.2,-1,.2,-.6,.08)],chrome,.2,.06);shape([box(-.7,-1.2,.7,-.95,.11)],white,.6,.08);ball((-.1,-.45,.25),.28,green)
    def projects():
        shape([[(-1.15,-.9),(1.05,-.9),(1.05,.7),(.1,.7),(-.15,1),(-1.15,1)]],blue,.16,.08,(0,.2,0))
        shape([box(-.95,-.6,.85,.85,.08)],white,.04,.02,(0,0,0),0,-.05);shape([box(-1.1,-.95,1.2,.45,.2)],aqua,.22,.12,(0,-.3,0))
    def skills():
        shape([ell(1.2,1.2),ell(.3,.3)[::-1]],mat((150,235,230),.04,1),.1,.04,(0,.15,0))
        for p in[[(-.45,.55),(-1,0),(-.45,-.55),(-.25,-.38),(-.63,0),(-.25,.38)],[(.45,.55),(1,0),(.45,-.55),(.25,-.38),(.63,0),(.25,.38)],[(.1,.7),(.32,.65),(-.1,-.7),(-.32,-.65)]]: shape([p],blue,.3,.07,(0,-.25,0))
    def links():
        gm2=mat((10,110,240),.06);nt=gm2.node_tree;n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.5;n.inputs['Detail'].default_value=6
        g=nt.nodes.new('ShaderNodeTexCoord');r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.5;e[0].color=lin((10,110,240));e[1].position=.53;e[1].color=lin((90,215,25))
        nt.links.new(g.outputs['Object'],n.inputs['Vector']);nt.links.new(n.outputs['Fac'],r.inputs[0]);nt.links.new(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
        ball((0,0,0),1.05,gm2)
        o=shape([ell(1.45,1.45),ell(1.34,1.34)[::-1]],chrome,.04,.025);o.rotation_euler=(.35,.3,0)
    def readme():
        shape([ell(.82,.65,.35,-.25)],green,.3,.2,(0,.35,0))
        shape([ell(1.1,.82,-.1,.25)],blue,.35,.25);shape([[(-.85,-.25),(-1.05,-1),(-.25,-.5)]],blue,.2,.08)
        for x in(-.6,-.1,.4): ball((x,-.55,.25),.18,white)
    def career(): shape([[((1.3 if i%2==0 else .62)*math.sin(i*pi/5),(1.3 if i%2==0 else .62)*math.cos(i*pi/5)) for i in range(10)]],mat((40,80,255),trans=.35,emit=.1),.25,.2)
    def contact():
        shape([box(-1.2,-.75,1.2,.75,.18)],white,.3);shape([[(-1.1,.68),(1.1,.68),(0,-.15)]],aqua,.1,.06,(0,-.26,0));ball((.95,-.55,-.55),.4,green)
    def settings():
        p=[((1.2 if (i//4)%2==0 else .9)*math.cos(i*pi/18),(1.2 if (i//4)%2==0 else .9)*math.sin(i*pi/18)) for i in range(72)]
        shape([p,ell(.42,.42)[::-1]],chrome,.35,.09);ball((0,0,0),.36,blue,(1,.8,1))
    for f in[about,projects,skills,links,readme,career,contact,settings]:
        before=set(sc.collection.objects);f()
        new=[o for o in sc.collection.objects if o not in before]
        g=bpy.data.objects.new('g',None);sc.collection.objects.link(g)
        for o in new:o.parent=g
        g.rotation_euler=(0,0,math.radians(-22));g.scale=(.82,.82,.82)
        seen=set(sc.collection.objects);bubble(Vector((0,0,0)),1.68);new+=[o for o in sc.collection.objects if o not in seen]
        render(f'assets/icons/{f.__name__}.png')
        for o in new+[g]: bpy.data.objects.remove(o)
