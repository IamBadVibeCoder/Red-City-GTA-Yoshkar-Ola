"""Interior scale and camera blocking. Run with bash tools/level.sh taxi."""
from pathlib import Path
import json
import unreal as u
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir())).parent
actor_system=u.get_editor_subsystem(u.EditorActorSubsystem)
editor=u.get_editor_subsystem(u.LevelEditorSubsystem)
path='/Game/TaxiConversation'
if u.EditorAssetLibrary.does_asset_exist(path):
    editor.load_level(path)
    for a in actor_system.get_all_level_actors():
        if a.get_actor_label().startswith('RCT_'):actor_system.destroy_actor(a)
elif not editor.new_level(path):raise RuntimeError('Taxi level unavailable')
def ue(x,y,z):
    return u.Vector(-z*100,x*100,y*100)
def local(v,scale=1.):
    return [round(x*scale,6) for x in (v.y,v.z,-v.x)]
def spawn(cl,key,p,r=None):
    a=actor_system.spawn_actor_from_class(cl,ue(*p),r or u.Rotator(0,0,0))
    a.set_actor_label('RCT_'+key)
    return a
cube=u.load_asset('/Engine/BasicShapes/Cube')
sphere=u.load_asset('/Engine/BasicShapes/Sphere')
def block(label,pos,dims,asset=None,angle=0.):
    a=spawn(u.StaticMeshActor,label,pos,u.Rotator(0,angle,0))
    a.static_mesh_component.set_static_mesh(asset or cube)
    a.set_actor_scale3d(u.Vector(dims[2],dims[0],dims[1]))
    return a
block('Lane',(0,-.076,0),(12,.15,18))
block('Curb',(3.17,.063,0),(.21,.153,18))
block('Floor',(0,.303,0),(1.72,.133,4.23))
block('Bonnet',(0,.689,-1.56),(1.75,.303,1.34))
block('Roof',(0,1.445,.061),(1.45,.047,1.84))
block('Boot',(0,.747,1.58),(1.72,.337,1.34))
block('Cluster',(0,.789,-.812),(1.531,.224,.427))
block('Mirror',(0,1.336,-.687),(.231,.057,.058))
for side in [-1,1]:
    pos=.367*side
    who='Driver' if side<0 else 'Fare'
    block(who+'_Head',(pos,1.174,-.135),(.182,.228,.201),sphere)
    block(who+'_Body',(pos,.805,-.1),(.411,.526,.227),sphere)
    block(who+'_Back',(pos,.727,.119),(.506,.67,.127),None,9.)
    block(who+'_Headrest',(pos,1.137,.128),(.265,.272,.128))
    block(who+'_Sill',(.82*side,.564,0),(.107,.584,2.38))
    block(who+'_Pillar',(.756*side,1.127,-.87),(.087,.853,.093),None,-34.)
    block(who+'_Post',(.792*side,1.118,.21),(.086,.755,.093))
for label,p in [('AtDoor',(1.831,0.,.04)),('AtCurb',(2.972,.12,-.82))]:
    spawn(u.TargetPoint,label,p)
spawn(u.SkyLight,'Overcast',(1,5,0))
spawn(u.DirectionalLight,'LowSun',(7,10,-8),u.Rotator(0,-18,121))
# Horizontal field of view. A separate pair of lateral views is useful
# when the stopped vehicle has little room in front of the bonnet.
shots=[
    ('approach',(4.803,1.828,-3.899),(.896,1.025,-.278),63),
    ('cab',(.273,1.237,-2.67),(.006,1.136,-.118),38),
    ('pair',(.273,1.308,-2.67),(.006,1.136,-.118),38),
    ('driver',(.301,1.301,-1.947),(-.311,1.156,-.13),28),
    ('passenger',(-.216,1.17,-1.872),(.31,1.147,-.129),29),
    # Reverse angles just behind the windscreen. The short lens puts
    # the interlocutor's side of the cabin in the free third of the frame.
    ('insideDriver',(.147,1.192,-.612),(-.302,1.134,-.166),73),
    ('insideFare',(-.116,1.163,-.614),(.313,1.123,-.16),76),
    ('left',(-2.105,1.273,-.46),(-.251,1.143,-.098),35),
    ('right',(2.09,1.271,-.482),(.243,1.141,-.118),35),
]
for key,eye,aim,fov in shots:
    camera=spawn(u.CameraActor,'Camera_'+key,eye,u.MathLibrary.find_look_at_rotation(ue(*eye),ue(*aim)))
    camera.get_component_by_class(u.CameraComponent).set_field_of_view(fov)
if not editor.save_current_level():raise RuntimeError('Save failed')
out={}
for actor in actor_system.get_all_level_actors():
    label=actor.get_actor_label()
    if not label.startswith('RCT_Camera_'):continue
    key=label[11:]
    out[key]={'eye':local(actor.get_actor_location(),.01),'dir':local(actor.get_actor_forward_vector()),
        'fov':actor.get_component_by_class(u.CameraComponent).get_editor_property('field_of_view')}
    if key.startswith('inside'):
        point=next(aim for name,eye,aim,fov in shots if name==key)
        out[key]['focus']=round((actor.get_actor_location()-ue(*point)).length()*.01,5)
if len(out)!=len(shots):raise RuntimeError('Camera export incomplete')
(root/'src/render/taxi-takes.json').write_text(json.dumps(out,indent=2,sort_keys=True)+'\n')
u.log('TAXI_CAMERAS '+str(list(out)))
