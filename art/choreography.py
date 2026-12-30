"""Blender 4.3.2. Sample animated object hierarchies for the scroll sequences."""
import sys, os
sys.path.insert(0,os.path.abspath('art'))
from studio import *
from mathutils import Euler
from pathlib import Path
cache=Path('.research/animation')
cache.mkdir(parents=True,exist_ok=True)
def smooth(a,b,t):
    u=min(1,max(0,(t-a)/(b-a)))
    return u*u*(3-2*u)
def bell(t):
    return sin(pi*t)**2
def xyz(x,y,z):
    return Euler((rad(x),rad(y),rad(z)))
def fly():
    root=bird()
    head=b.data.objects['Face']
    for i in range(1,53):
        t=i/52
        land=smooth(.76,1,t)
        fold=smooth(.83,1,t)
        # Three wing beats. Brake, pitch upright and tuck the wings behind the bag.
        beat=bell(min(3,t*3.55))
        bank=bell(t)
        root.rotation_euler=xyz(-6+11*bank+6*land,-29-20*bank+14*land,10+11*sin(2*pi*t)-9*land)
        root.location.y=-.02+.09*beat-.06*land
        head.rotation_euler=xyz(1+8*bank+3*land,1+14*land,-16+12*land)
        for j in (-1,1):
            wing=b.data.objects['Wing '+str(j)]
            wing.rotation_euler=xyz(0,((6-21*beat) if j>0 else (22-23*beat))*(1-fold)+j*6*fold,j*(4-53*beat-84*fold))
            wing.scale=(1-.40*fold,1-.09*fold,1)
            feet=b.data.objects['Feet' if j<0 else 'Feet.001']
            feet.rotation_euler=xyz(30+24*beat-43*land,0,j*(9-6*land))
            feet.location.z=-.493+land*.76
        yield i,round(820-476*smooth(.02,.83,t)),5.7,.13,.19

def hello():
    # Start exactly at the settled pose. The feet stay planted on the rooftop.
    for _,size,camera,x,y in fly(): pass
    head=b.data.objects['Face']
    eyes=[o for o in head.children if o.name.startswith('Eye') or
          (o.type=='MESH' and o.active_material==glint)]
    scales=[o.scale.y for o in eyes]
    heights=[o.location.y for o in eyes]
    for i in range(1,21):
        t=i/21
        bow=bell(smooth(.02,.91,t))
        blink=bell(smooth(.27,.58,t))
        wave=bell(smooth(0,1,t))
        head.rotation_euler=xyz(4+16*bow,15-21*wave,-4+9*bow)
        for e,scale,h in zip(eyes,scales,heights):
            e.scale.y=scale*(1-.91*blink)
            e.location.y=.038+(h-.038)*(1-.91*blink)
        wing=b.data.objects['Wing 1']
        wing.rotation_euler=xyz(0,6-10*wave,-80+(104+15*sin(t*6*pi))*wave)
        wing.scale=(.6+.22*wave,.91+.06*wave,1)
        yield i,size,camera,x,y

def shop():
    p=group(None,'Bakery')
    facade=group(p,'Facade')
    roof=group(p,'Roof')
    window=group(p,'Glazing')
    awnings=[]
    box(facade,paper,(0,0,0),(1.8,1.59,1.35),.095)
    box(p,navy,(0,-.78,0),(1.97,.133,1.54),.06)
    box(roof,blue,(0,.741,0),(1.935,.185,1.53),.072)
    for x,s in [(-.352,.839),(.517,.472)]:
        box(window,blue,(x,-.22,.675),(s,.965,.081),.036)
        box(window,navy,(x,-.169,.717),(s-.135,.732,.05),.02)
        box(window,paper,(x,-.142,.746),(s-.235,.553,.05),.02)
        box(window,blue,(x,-.13,.779),(.038,.61,.046),.018)
    for i in range(9):
        a=group(p,'Canopy',((i-4)*.212,.63,.601))
        awnings.append(a)
        m=red if i%2==0 else white
        box(a,m,(0,-.139,.263),(.216,.164,.664),.043,(28,0,0))
        ball(a,m,(0,-.322,.51),(.109,.121,.114))
    disk(window,gold,(.688,-.434,.772),.052,.076)
    box(window,red,(-.353,-.504,.76),(.923,.083,.223),.04)
    for i in range(1,33):
        t=i/32
        p.rotation_euler=(.21+.37*(1-t)**2,-.47+1.35*(1-t)**2,.063)
        height=smooth(.02,.46,t)
        facade.scale.y=.045+.955*height
        facade.location.y=-.71*(1-height)
        window.scale.y=max(.001,height)
        window.location.y=facade.location.y
        window.location.z=-.2*(1-smooth(.23,.58,t))
        lid=smooth(.08,.63,t)
        roof.location.y=-1.35*(1-lid)+.7*bell(lid)
        roof.rotation_euler.z=.26*bell(lid)
        for j,a in enumerate(awnings):
            u=smooth(.42+j*.024,.795+j*.024,t)
            a.hide_render=u==0
            a.scale=(max(.001,u),)*3
            a.rotation_euler.x=1.24*(1-u)-.18*bell(u)
        yield i,512,3.68,-.05,0

def post():
    p=group(None,'Post')
    lathe(p,red,[(-1,0),(-1,.48),(-.99,.57),(-.89,.599),(.71,.599),(.75,.63),(.76,.693),(.86,.69),(.941,.61),(1.12,.48),(1.224,.26),(1.24,0)])
    disk(p,navy,(0,-1,0),.63,.207,.06,(90,0,0))
    ring(p,red,-.747,.6,.6,.026)
    ring(p,red,.775,.679,.679,.044)
    disk(p,red,(0,1.246,0),.088,.095,.026,(90,0,0))
    box(p,navy,(0,.416,.553),(.82,.176,.098),.044)
    box(p,red,(0,.54,.574),(.88,.116,.29),.057)
    for y in [.082,-.061]:box(p,white,(0,y,.591),(.424,.058,.028),.013)
    box(p,white,(0,-.221,.599),(.067,.303,.035),.014)
    letter=envelope(p,(0,0,0),(0,0,0))
    for i in range(1,45):
        t=(i-1)/43
        u=smooth(.03,.72,t)
        v=smooth(.72,.93,t)
        wobble=bell(smooth(.90,1,t))
        p.rotation_euler=xyz(10+16*bell(t),-23-34*bell(t)+40*smooth(.7,1,t),-8+12*u-5*wobble)
        p.location=(.23+.32*bell(t),-.26+.11*u-.045*wobble,0)
        letter.location=(-.72*(1-u)+.72*bell(u),2.15-1.73*u,1.03+.22*bell(u)-.82*v)
        letter.scale=(.94-.495*u,)*3
        letter.rotation_euler=xyz(-18-72*u,47*(1-u),30*(1-u)-61*bell(u))
        yield i,490,4.2,0,.57

for name,build in [('fly',fly),('hello',hello),('shop',shop),('post',post)]:
    if name not in args:continue
    scene.cycles.samples=2 if draft else 4
    scene.cycles.max_bounces=3
    scene.render.use_persistent_data=True
    for frame,size,scale,x,y in build():
        if draft and frame not in {'hello':[3,7,10,14,18],'fly':[1,10,18,31,45,52],'shop':[1,10,18,24,32],'post':[1,11,21,30,35,44]}[name]:continue
        scene.camera.data.ortho_scale=scale
        scene.camera.location.xy=(x,y)
        scene.render.resolution_x=scene.render.resolution_y=248 if draft else size
        filename=('draft-' if draft else '')+name+str(frame)
        scene.render.filepath=str((cache/(filename+'.png')).resolve())
        b.ops.render.render(write_still=True)
    for ob in list(scene.objects):
        if ob.type not in ('LIGHT','CAMERA'):b.data.objects.remove(ob,do_unlink=True)
