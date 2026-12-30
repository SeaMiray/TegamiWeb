"""A single-seat postal plane. Run from the project root with Blender 4.3."""
import os,sys
from pathlib import Path
sys.path.insert(0,os.path.abspath('art'))
from studio import *
folder=Path('.research/animation')
folder.mkdir(exist_ok=True,parents=True)
craft=group(None,'Night mail')
# Reuse the original mascot's head. His letter is now in the hold.
actor=bird()
face=b.data.objects['Face']
face.parent=craft
face.location=(.14,.795,0)
face.scale=(.483,)*3
face.rotation_euler=(rad(-4),rad(-41),rad(-4))
for g in [actor,b.data.objects['Love letter']]:
    for part in list(g.children_recursive):b.data.objects.remove(part,do_unlink=True)
    b.data.objects.remove(g,do_unlink=True)
# Tapered fuselage and low gull wings
body=group(craft,'Hull',rot=(0,0,-90))
lathe(body,red,[(-1.38,0),(-1.32,.501),(-1.13,.59),(-.86,.642),(-.22,.657),(.4,.556),(1.1,.381),(1.98,.175),(2.14,.115),(2.19,.015),(2.19,0)],.93)
disk(craft,navy,(-1.31,0,0),.582,.28,.075,(0,90,0))
disk(craft,gold,(-1.233,0,0),.586,.044,.016,(0,90,0))
ball(craft,red,(-1.462,0,0),(.17,.354,.354))
ball(craft,navy,(.109,.507,0),(.589,.123,.443))
ball(craft,red,(1.826,.408,0),(.306,.684,.095),(0,0,-20))
ball(craft,white,(1.864,.838,0),(.207,.093,.109),(0,0,12))
ball(craft,red,(1.749,.046,0),(.405,.083,.951))
for side in [-1,1]:
    arm=group(craft,'Wing',(0,0,0),(-6*side,0,0))
    ball(arm,red,(-.40,-.29,1.11*side),(.611,.112,1.576),(0,side*6,0))
    for i in range(2):
        z=(2.07+i*.205)*side
        ball(arm,paper,(-.30+i*.02,-.29,z),(.493-.06*i,.097-.011*i,.108-i*.032),(0,0,0))
    ball(arm,gold,(-.23,-.287,2.64*side),(.116,.066,.076))
    for x in [-.905,-.194]:
        cord(craft,navy,[(x,-.327,.16*side),(-.636,-.886,.542*side)],.048)
    disk(craft,navy,(-.636,-.862,side*.542),.236,.159,.054)
    disk(craft,gold,(-.636,-.862,side*.624),.119,.024,.009)
    disk(craft,red,(-.636,-.862,side*.64),.057,.027,.009)
    insignia=envelope(craft,(.732,.026,.448*side),(-6*side,15 if side>0 else 165,0),.417)
rotor=group(craft,'Propeller',(-1.678,0,0))
for side in (-1,1):
    ball(rotor,navy,(0,side*.538,0),(.06,.562,.118),(-8,0,0))
    ball(rotor,gold,(0,side*1.006,-side*.143),(.055,.110,.088),(-8,0,0))
ball(rotor,gold,(-.039,0,0),(.216,.192,.192))
scene.cycles.samples=3 if draft else 6
scene.cycles.max_bounces=3
scene.render.use_persistent_data=True
scene.camera.data.ortho_scale=6.31
scene.camera.location.xy=(0,.16)
scene.render.resolution_x=scene.render.resolution_y=290 if draft else 508
for i in ([1,12,24,34,48] if draft else range(1,49)):
    t=(i-1)/47
    craft.rotation_euler=tuple(map(rad,(13+18*sin(t*pi*2-.38),13+36*sin(pi*t)**2,3+10*sin(2*pi*t-1.2))))
    rotor.rotation_euler.x=rad(35+i*32)
    face.rotation_euler.y=rad(-44+25*sin(t*pi))
    face.rotation_euler.z=rad(-7+15*sin(2*pi*t))
    scene.render.filepath=str((folder/(('draft-' if draft else '')+'plane'+str(i)+'.png')).resolve())
    if i==24 and not draft:b.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/airmail.blend'),compress=True)
    b.ops.render.render(write_still=True)
