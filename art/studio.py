"""Blender 4.3 - Y up, front +Z, orthographic studio. Run from the project root."""
import bpy as b, math, os, sys
from math import pi, sin, cos, radians as rad
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
draft='draft' in args
def material(name,color,rough=.48,metal=0,grain=0):
    m=b.data.materials.new(name)
    m.use_nodes=True
    shader=m.node_tree.nodes.get("Principled BSDF")
    rgb=[(int(color[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
    shader.inputs['Base Color'].default_value=rgb
    m.diffuse_color=rgb
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    if grain:
        nodes=m.node_tree.nodes
        tex=nodes.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value=155
        tex.inputs['Detail'].default_value=2
        bump=nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=grain
        bump.inputs['Distance'].default_value=.012
        m.node_tree.links.new(tex.outputs['Fac'],bump.inputs['Height'])
        m.node_tree.links.new(bump.outputs[0],shader.inputs['Normal'])
    return m
def place(o,p,pos,rot=(0,0,0),mat=None,name=None):
    if name:o.name=name
    o.parent=p
    o.location=pos
    o.rotation_euler=[rad(x) for x in rot]
    if mat:o.data.materials.append(mat)
    return o
def group(p,name,pos=(0,0,0),rot=(0,0,0)):
    o=b.data.objects.new(name,None)
    b.context.collection.objects.link(o)
    o.empty_display_size=.1
    return place(o,p,pos,rot)
def soften(o,d):
    mod=o.modifiers.new("Rolled edges","BEVEL")
    mod.width=d
    mod.segments=6
    mod.harden_normals=True
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o
def ball(p,mat,pos,scale,rot=(0,0,0),name='Round'):
    b.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=40)
    o=b.context.object
    o.scale=scale
    b.ops.object.shade_smooth()
    return place(o,p,pos,rot,mat,name)
def box(p,mat,pos,size,d=.03,rot=(0,0,0)):
    b.ops.mesh.primitive_cube_add(size=1)
    o=b.context.object
    o.scale=size
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return place(soften(o,d),p,pos,rot,mat)
def disk(p,mat,pos,r,h,bev=.02,rot=(0,0,0)):
    b.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=h)
    return place(soften(b.context.object,bev),p,pos,rot,mat)
def cord(p,m,pts,r,cyclic=False):
    c=b.data.curves.new('Trim','CURVE')
    c.dimensions='3D'
    c.bevel_depth=r
    c.bevel_resolution=4
    c.resolution_u=12
    s=c.splines.new('BEZIER')
    s.bezier_points.add(len(pts)-1)
    for v,pt in zip(s.bezier_points,pts):
        v.co=pt
        v.handle_left_type=v.handle_right_type='AUTO'
    s.use_cyclic_u=cyclic
    c.use_fill_caps=True
    o=b.data.objects.new('Trim',c)
    b.context.collection.objects.link(o)
    return place(o,p,(0,0,0),mat=m)
def plaque(p,m,pts,z,thick,d):
    v=[(x,y,t) for t in (z-thick,z) for x,y in pts]
    n=len(pts)
    faces=[list(reversed(range(n))),list(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    mesh=b.data.meshes.new('Cutout')
    mesh.from_pydata(v,[],faces)
    o=b.data.objects.new('Cutout',mesh)
    b.context.collection.objects.link(o)
    return place(soften(o,d),p,(0,0,0),mat=m)
def ring(p,m,y,rx,rz,d):
    return cord(p,m,[(rx*sin(i*pi/12),y,rz*cos(i*pi/12)) for i in range(24)],d,True)
def lathe(p,m,profile,squash=1):
    pts=[(r*sin(i*pi/48),y,squash*r*cos(i*pi/48)) for y,r in profile for i in range(96)]
    faces=[]
    for j in range(len(profile)-1):
        for i in range(96):
            a=96*j+i
            c=96*j+(i+1)%96
            faces.append((a,c,c+96,a+96))
    me=b.data.meshes.new('Profile')
    me.from_pydata(pts,[],faces)
    o=b.data.objects.new('Profile',me)
    b.context.collection.objects.link(o)
    for f in me.polygons:f.use_smooth=True
    o.modifiers.new("Smooth","SUBSURF").levels=2
    return place(o,p,(0,0,0),mat=m)
def envelope(parent,pos,rot,s=1):
    p=group(parent,'Love letter',pos,rot)
    p.scale=(s,)*3
    box(p,paper,(0,0,0),(1.49,.99,.12),.055)
    plaque(p,ivory,[(-.725,-.46),(.725,-.46),(.10,.075),(-.10,.075)],.088,.065,.03)
    plaque(p,paper,[(-.73,.475),(-.1,-.075),(0,-.11),(.1,-.075),(.73,.475)],.135,.1,.044)
    seal=group(p,'Heart seal',(0,-.04,.15))
    pts=[(.011*sin(t)**3*16,.011*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))) for t in [-i*pi/48 for i in range(96)]]
    plaque(seal,red,pts,.076,.108,.017)
    return p
def badge(p,pos,w):
    a=group(p,'Letter badge',pos)
    a.scale=(w,)*3
    box(a,gold,(0,0,0),(.48,.32,.083),.04)
    cord(a,bronze,[(-.22,.124,.042),(0,-.04,.042),(.22,.124,.042)],.016)
    return a
def bird():
    base=group(None,'Poppo • post bird',( .165,-.02,0),(-6,-29,10))
    ball(base,white,(0,-.10,0),(1.12,1.13,1.12),name='Marshmallow')
    head=group(base,'Face',(0,.38,.43),(1,1,-16))
    ball(head,white,(0,0,0),(1.069,1.03,1.01),name='Head')
    for i in (-1,1):
        ball(head,ink,(i*.415,.038,.93),(.079,.112,.055),(0,i*24,0),'Eye')
        ball(head,glint,(i*.415-.009,.079,.98-i*.01),(.017,.017,.012))
        ball(head,blush,(i*.668,-.158,.773),(.142,.074,.034),(11,i*42,0),'Cheek')
    ball(head,foot,(0,-.208,1.044),(.181,.092,.206))
    envelope(head,(-.164,-.808,1.295),(-11,7,19),1.04)
    bill=ball(head,orange,(0,-.12,1.112),(.207,.144,.224),(-12,0,0),'Bill')
    for v in bill.data.vertices:
        if v.co.y<0:v.co.y*=.48
        v.co.x*=1-.36*v.co.z
    cap=group(head,'Cap',(0,.748,0),(-4,0,-6))
    lathe(cap,navy,[(-.112,0),(-.112,.81),(-.105,.878),(-.06,.9),(.15,.9),(.18,0)],.99)
    lathe(cap,red,[(.066,0),(.068,.914),(.073,.96),(.19,1.04),(.34,1.06),(.48,.995),(.56,.84),(.708,.48),(.745,.20),(.752,0)])
    ball(cap,red,(0,.737,0),(.104,.06,.104))
    ring(cap,red,.11,.99,.99,.017)
    ring(cap,gold,.015,.902,.891,.018)
    ball(cap,navy,(0,-.098,.633),(.854,.084,.56),(5,0,0),'Visor')
    badge(cap,(0,.348,1.044),1.02)
    for i in [-1,1]:
        ball(cap,gold,(i*.755,-.013,.485),(.059,.059,.059))
        wing=group(base,'Wing '+str(i),(i*.79,.005,-.07),(0,6 if i>0 else 22, i*4))
        for k,(x,y,l,w,a) in enumerate([( .83,.57,1.062,.294,37),(.78,.289,.967,.294,25),(.689,.02,.833,.276,14),(.50,-.154,.668,.224,5)]):
            ball(wing,white,(i*x,y,-.09*k),(l,w,.253),(0,0,i*a),'Feather')
        ball(wing,white,(i*.38,.021,.028),(.655,.451,.275),(0,0,i*31))
        footRoot=group(base,'Feet',(i*.40,-1.121,-.493),(30,0,i*9))
        ball(footRoot,foot,(0,0,0),(.17,.237,.137))
        for j in [-1,0,1]:
            ball(footRoot,orange,(j*.099,-.155,-.047),(.092,.175-(abs(j)*.04),.095),(0,0,j*21))
        ball(base,white,(i*.189,-.432,-1.004),(.30,.21,.813),(-13,i*-16,0))
    cord(base,leather,[(-.83,.517,.65),(-.35,-.044,1.17),(.30,-.38,1.093),(.79,-.53,.681),(1.085,-.36,0)],.082)
    bag=group(base,'Mail satchel',(.914,-.642,.453),(-14,40,-18))
    box(bag,navy,(0,0,0),(1.028,.753,.37),.139)
    box(bag,blue,(0,.132,.112),(1.05,.526,.234),.116)
    cord(bag,blue,[(-.435,.18,.05),(-.42,-.27,.066),(0,-.327,.066),(.421,-.27,.066),(.441,.18,.05)],.014)
    box(bag,leather,(0,-.101,.234),(.161,.343,.068),.033)
    box(bag,gold,(0,-.087,.263),(.203,.158,.067),.027)
    for j in range(-6,7):
        if abs(j)>1: box(bag,navy,(j*.063,-.049,.233),(.038,.011,.012),.005)
    for i in [-1,1]:
        disk(bag,gold,(i*.381,.105,.234),.029,.022,.009)
    return base
def studio():
    b.ops.wm.read_factory_settings(use_empty=True)
    scene=b.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=4 if draft else 30
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=4
    scene.render.film_transparent=True
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='Khronos PBR Neutral'
    world=scene.world=b.data.worlds.new("Sky")
    world.use_nodes=True
    world.node_tree.nodes['Background'].inputs['Color'].default_value=(.56,.72,1,1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value=.63
    b.ops.object.camera_add(location=(0,0,12))
    cam=scene.camera=b.context.object
    cam.data.type='ORTHO'
    def light(pos,size,power,color):
        b.ops.object.light_add(type='AREA',location=pos)
        o=b.context.object
        o.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
        o.data.shape='DISK'
        o.data.energy=power
        o.data.size=size
        o.data.color=color
    light((-4,6,5),4.2,720,(1,.87,.71))
    light((4,1,4),5,245,(.7,.85,1))
    light((1,4,-4),3,870,(1,.91,.81))
    light((-2,-4,2),4,90,(1,.68,.54))
    return scene
scene=studio()
white=material("Porcelain",'fffaf0',.41,grain=.13)
paper=material("Letter",'ffefcb',.65,grain=.25)
ivory=material("Folds",'f5deb9')
navy=material("Midnight",'142447',.37,grain=.18)
blue=material("Ink",'244586',.45,grain=.2)
ink=material("Eyes",'150f1f',.195)
leather=material("Strap",'aa4620',.42,grain=.26)
glint=material("Glint",'ffffff')
red=material("Vermilion",'ef2a14',.395,grain=.21)
gold=material("Brass",'ffb32c',.26,.48)
bronze=material("Brass shadow",'ae5714',.3,.52)
orange=material("Tangerine",'ff9a08',.34)
foot=material("Clementine",'fd6907',.38)
blush=material("Peach",'ff8d79',.51)
def shot(name,size,res,x=0,y=0):
    scene.camera.data.ortho_scale=size
    scene.camera.location.xy=(x,y)
    scene.render.resolution_x=scene.render.resolution_y=480 if draft else res
    scene.render.filepath=os.path.abspath('.research/'+name+'.png')
    if not draft:b.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/'+name+'.blend'),compress=True)
    b.ops.render.render(write_still=True)
if __name__ != '__main__':
    pass
elif 'wings' in args:
    base=bird()
    scene.cycles.samples=6 if not draft else 2
    scene.camera.data.ortho_scale=5.57
    scene.camera.location.xy=(.13,.19)
    scene.render.resolution_x=scene.render.resolution_y=360 if draft else 864
    for k in ([6,12] if draft else range(1,13)):
        t=k/12
        for i in [-1,1]:
            w=b.data.objects['Wing '+str(i)]
            w.rotation_euler.z=rad(i*(4-55*t))
            w.rotation_euler.y=rad((6-20*t) if i>0 else (22-26*t))
        base.rotation_euler.y=rad(-29+4*t)
        base.rotation_euler.z=rad(10-5*t)
        base.location.y=-.02+.09*t
        scene.render.filepath=os.path.abspath('.research/wing'+str(k)+'.png')
        b.ops.render.render(write_still=True)
elif 'props' not in args:
    bird()
    shot('poppo',5.0,1500,.13,.19)

else:
    p=group(None,'Mail kit')
    def renew():
        for ob in list(p.children_recursive):b.data.objects.remove(ob,do_unlink=True)
    envelope(p,(0,0,0),(-15,29,19))
    shot('letter',2.03,512)
    renew()
    # Fused cloud
    cloud=group(p,'Nimbus')
    for x,y,r in [(-.83,-.12,.44),(-.4,.077,.567),(.088,.186,.72),(.636,.058,.496),(.978,-.158,.365),(.242,-.158,.49),(-.36,-.168,.435)]:
        ball(cloud,white,(x,y,0),(r,r,r*.84))
    b.ops.object.select_all(action='DESELECT')
    for o in cloud.children:o.select_set(True)
    b.context.view_layer.objects.active=cloud.children[0]
    b.ops.object.join()
    o=b.context.object
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=o.modifiers.new('Fuse','REMESH')
    mod.mode='VOXEL'
    mod.voxel_size=.024
    mod.use_smooth_shade=True
    mod=o.modifiers.new('Smooth','SMOOTH')
    mod.iterations=17
    o.modifiers.new('Soft','SUBSURF')
    shot('cloud',2.8,650,0,.11)
    renew()
    post=group(p,'Post office',(0,-.1,0),(10,-23,-8))
    lathe(post,red,[(-1,0),(-1,.48),(-.99,.57),(-.89,.599),(.71,.599),(.75,.63),(.76,.693),(.86,.69),(.941,.61),(1.12,.48),(1.224,.26),(1.24,0)])
    disk(post,navy,(0,-1,0),.63,.207,.06,(90,0,0))
    ring(post,red,-.747,.6,.6,.026)
    ring(post,red,.775,.679,.679,.044)
    disk(post,red,(0,1.246,0),.088,.095,.026,(90,0,0))
    box(post,navy,(0,.416,.553),(.75,.172,.098),.044)
    box(post,red,(0,.54,.574),(.822,.116,.29),.057)
    for y in [.082,-.061]:box(post,white,(0,y,.591),(.424,.058,.028),.013)
    box(post,white,(0,-.221,.599),(.067,.303,.035),.014)
    shot('post',2.7,720)
    renew()
    for i in range(3):
        disk(p,gold,(-.19,-.7+i*.199,.04),.736,.178,.045,(90,0,0))
    coin=group(p,'Token',(.18,.389,0),(-8,24,11))
    disk(coin,gold,(0,0,0),.697,.157,.048)
    cord(coin,gold,[(.591*cos(i*pi/12),.591*sin(i*pi/12),.088) for i in range(24)],.026,True)
    for i in [-1,1]:box(coin,gold,(.115*i,.191,.1),(.11,.412,.096),.04,(0,0,-i*35))
    for y in [.035,-.126]:box(coin,gold,(0,y,.1),(.512,.077,.091),.036)
    box(coin,gold,(0,-.155,.103),(.117,.41,.099),.041)
    p.rotation_euler=(.27,-.12,-.21)
    shot('coin',2.47,540,0,.14)
    renew()
    p.rotation_euler=(.21,-.47,.063)
    box(p,paper,(0,0,0),(1.8,1.59,1.35),.095)
    box(p,navy,(0,-.78,0),(1.97,.133,1.54),.06)
    box(p,blue,(0,.741,0),(1.935,.185,1.53),.072)
    for x,s in [(-.352,.839),(.517,.472)]:
        box(p,blue,(x,-.22,.675),(s,.965,.081),.036)
        box(p,navy,(x,-.169,.717),(s-.135,.732,.05),.02)
        box(p,paper,(x,-.142,.746),(s-.235,.553,.05),.02)
        box(p,blue,(x,-.13,.779),(.038,.61,.046),.018)
    for i in range(9):
        m=red if i%2==0 else white
        box(p,m,((i-4)*.212,.491,.864),(.216,.164,.664),.043,(28,0,0))
        ball(p,m,((i-4)*.212,.308,1.111),(.109,.121,.114))
    disk(p,gold,(.688,-.434,.772),.052,.076)
    box(p,red,(-.353,-.504,.76),(.923,.083,.223),.04)
    shot('shop',2.83,674,-.05,0)
