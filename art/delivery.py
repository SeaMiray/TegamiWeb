"""Blender 4.3.2: animate paper around its hinge and the courier's return."""
import sys, os
sys.path.insert(0,os.path.abspath('art'))
from studio import *
from mathutils import Euler
from pathlib import Path
cache=Path('.research/animation')
cache.mkdir(parents=True,exist_ok=True)
def ease(a,b,t):
    u=min(1,max(0,(t-a)/(b-a)))
    return u*u*(3-2*u)
def xyz(*angles):
    return Euler(tuple(map(rad,angles)))

def stationery():
    # Recess the backing so the cards slide BETWEEN it and the front folds.
    p=group(None,'Pocket')
    box(p,paper,(0,0,-.083),(1.49,.99,.081),.04)
    hinge=group(p,'Fold',(0,.47,-.034))
    plaque(hinge,paper,[(-.73,0),(-.1,-.55),(0,-.585),(.1,-.55),(.73,0)],.03,.06,.023)
    for sign in (-1,1):
        plaque(p,paper,[(sign*x,y) for x,y in [(.73,.468),(.73,-.46),(-.08,-.46),(0,-.12)]][:: -sign],.108,.045,.018)
    plaque(p,ivory,[(-.725,-.46),(.725,-.46),(.10,.075),(-.10,.075)],.147,.055,.022)
    seal=group(p,'Heart seal')
    pts=[(.176*sin(t)**3,.011*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))) for t in [-i*pi/48 for i in range(96)]]
    plaque(seal,red,pts,.087,.11,.018)
    colors=[material('Blue note','70c7ef'),material('Sun note','ffbc48'),material('Coral note','ff6b54')]
    pages=[]
    for i,c in enumerate(colors):
        page=group(p,'Reply '+str(i))
        box(page,c,(0,0,0),(1.10,.78,.018),.009)
        box(page,white,(-.10,.23,.012),(.70,.042,.009),.004)
        box(page,white,(-.18,.116,.012),(.54,.042,.009),.004)
        pages.append(page)
    for i in range(1,41):
        opened=ease(2,9,i)*(1-ease(33,39,i))
        tuck=ease(32,36,i)
        hinge.location.z=.183-.226*opened
        hinge.rotation_euler.x=rad(-157*opened)
        seal.location=(0,-.04,.205+.28*sin(pi*ease(1,5,i))+.34*sin(pi*ease(36,40,i)))
        seal.scale=(max(.001,1-ease(1,4,i)+ease(37,40,i)+.12*(i==39)),)*3
        p.rotation_euler=xyz(-15+9*opened,29-37*opened,19-12*opened)
        p.location.y=-.21*opened
        for j,page in enumerate(pages):
            u=ease(9+j*8,17+j*8,i)
            page.hide_render=u==0
            for obj in page.children:obj.hide_render=u==0
            page.location=((j-1)*.092*u*(1-tuck),.94-.77*u-.054*j-tuck*(.21-.054*j),-.029+.031*j)
            page.rotation_euler.z=rad((1-j)*6*(1-tuck)+13*sin(pi*u))
            page.scale=(max(.001,ease(0,.33,u)),)*3
        yield i,2.38,0,.055

def courier(action='flight'):
    base=bird()
    head=b.data.objects['Face']
    note=b.data.objects['Love letter']
    eyes=[o for o in head.children if o.name.startswith('Eye') or (o.type=='MESH' and o.active_material==glint)]
    defaults=[(e,e.scale.y,e.location.y) for e in eyes]
    # Begin and end each gesture in the corresponding in-flight pose.
    for frame in range(1,33 if action=='flight' else 17):
        i=frame if action=='flight' else (1 if action=='listen' else 32)
        t=(i-1)/31
        beat=sin(t*pi*2.6)**2
        reach=ease(10,20,i)*(1-ease(21,32,i))
        bank=sin(pi*t)
        blink=sin(pi*ease(21,27,i))**2
        base.rotation_euler=xyz(-6+8*bank,-29-13*reach,10-12*reach+4*sin(t*4*pi))
        base.location.y=-.02+.11*beat-.12*reach
        head.rotation_euler=xyz(1+13*reach,1-9*reach,-16+9*reach)
        if action!='flight':
            phase=frame/17
            nod=sin(pi*ease(0,1,phase))
            blink=sin(pi*ease(.25,.58,phase))**2
            if action=='listen':
                head.rotation_euler=xyz(1+4*nod,1+10*nod,-16+21*nod)
                base.location.y+=.085*nod
                beat+=.15*nod
            else:
                head.rotation_euler=xyz(1+18*nod,1-6*nod,-16+9*nod)
                base.rotation_euler.x+=rad(9*nod)
                base.location.y-=.135*nod
                beat-=.30*nod
        for e,h,y in defaults:
            e.scale.y=h*(1-.96*blink)
            e.location.y=.038+(y-.038)*(1-.96*blink)
        for j in (-1,1):
            wing=b.data.objects['Wing '+str(j)]
            wing.rotation_euler=xyz(0,((6-21*beat) if j>0 else (22-23*beat)),j*(4-56*beat+12*reach))
            feet=b.data.objects['Feet' if j<0 else 'Feet.001']
            feet.rotation_euler=xyz(24+24*beat,0,j*(9-6*reach))
        for obj in note.children_recursive:obj.hide_render=i>20
        yield frame,5.57,.13,.19

for name,build in [('paper',stationery),('courier',courier),('listen',lambda:courier('listen')),('bow',lambda:courier('bow'))]:
    if name not in args:continue
    scene.cycles.samples=5
    scene.cycles.max_bounces=3
    scene.render.use_persistent_data=True
    scene.render.resolution_x=scene.render.resolution_y=384
    for frame,scale,x,y in build():
        scene.camera.data.ortho_scale=scale
        scene.camera.location.xy=(x,y)
        scene.render.filepath=str((cache/(name+str(frame)+'.png')).resolve())
        b.ops.render.render(write_still=True)
    for ob in list(scene.objects):
        if ob.type not in ('LIGHT','CAMERA'):b.data.objects.remove(ob,do_unlink=True)
