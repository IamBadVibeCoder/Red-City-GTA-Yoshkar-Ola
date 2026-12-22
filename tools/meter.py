"""Interior scale and camera blocking. Run with bash tools/level.sh meter."""
from pathlib import Path
import json
import unreal as u
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir())).parent
actor_system=u.get_editor_subsystem(u.EditorActorSubsystem)
editor=u.get_editor_subsystem(u.LevelEditorSubsystem)
path='/Game/PoSchetchiku'
if u.EditorAssetLibrary.does_asset_exist(path):
    editor.load_level(path)
    for a in actor_system.get_all_level_actors():
        if a.get_actor_label().startswith('RCP_'):actor_system.destroy_actor(a)
elif not editor.new_level(path):raise RuntimeError('Taxi level unavailable')
def ue(x,y,z):
    return u.Vector(-z*100,x*100,y*100)
def local(v,scale=1.):
    return [round(x*scale,6) for x in (v.y,v.z,-v.x)]
def spawn(cl,key,p,r=None):
    a=actor_system.spawn_actor_from_class(cl,ue(*p),r or u.Rotator(0,0,0))
    a.set_actor_label('RCP_'+key)
    return a
cube=u.load_asset('/Engine/BasicShapes/Cube')
sphere=u.load_asset('/Engine/BasicShapes/Sphere')
def block(label,pos,dims,asset=None,angle=0.):
    a=spawn(u.StaticMeshActor,label,pos,u.Rotator(0,angle,0))
    a.static_mesh_component.set_static_mesh(asset or cube)
    a.set_actor_scale3d(u.Vector(dims[2],dims[0],dims[1]))
    return a
# Distances in metres from the middle of the stage lip.
block('Stage',(0,.43,-5.24),(14.6,.86,10.48))
block('Rear curtain',(0,4.894,-9.821),(17.2,8.07,.253))
block('Audience',(0,-.17,11.228),(18.62,.31,22.64))
block('Balcony',(0,5.63,18.632),(18.694,.466,8.41))
for sign in [-1,1]:
    block('House wall '+str(sign),(sign*9.377,5.22,8.7),(.176,10.49,40.92))
    block('Wing '+str(sign),(sign*6.729,4.15,-.463),(2.493,6.6,.589))
marks={
    'actor':(-1.38,.86,-2.636),'singer':(1.31,.86,-1.876),
    'entrance':(5.41,.86,-2.861),'passage':(.729,.86,-2.06),
    'spectator':(-.291,.0,2.844),'stand':(-3.42,.86,-4.73),
    'rear':(.136,.86,-8.785)
}
for name,p in marks.items():
    spawn(u.TargetPoint,'Mark_'+name,p)
    if name not in ['actor','singer','spectator']:continue
    ht=1.17 if name=='spectator' else 1.671
    block(name+'_Head',(p[0],p[1]+ht,p[2]),(.186,.235,.221),sphere)
    block(name+'_Body',(p[0],p[1]+ht-.415,p[2]),(.462,.58,.291))
for i,(x,y,z) in enumerate([(-2.191,5.91,.893),(2.41,6.09,1.725),(-.739,5.63,-3.882)]):
    spawn(u.PointLight,'Lamp_'+str(i),(x,y,z))
spawn(u.SkyLight,'House lights',(0,8,7))
shots=[
    ('wide',(1.769,3.257,8.22),(.27,2.023,-2.2),62),
    ('man',(-.438,2.297,.349),(-1.396,2.301,-2.63),34),
    ('woman',(-.342,2.224,.657),(1.309,2.255,-1.87),35),
    ('two',(-1.253,1.88,2.033),(-.019,2.261,-2.25),51),
    ('audience',(.331,1.728,.63),(-.284,1.105,2.844),36),
    ('entry',(-.355,2.313,2.624),(2.379,2.057,-1.775),57),
    ('finish',(1.337,2.662,4.015),(-.081,1.623,-2.163),63)
]
for key,eye,aim,fov in shots:
    camera=spawn(u.CameraActor,'Camera_'+key,eye,u.MathLibrary.find_look_at_rotation(ue(*eye),ue(*aim)))
    camera.get_component_by_class(u.CameraComponent).set_field_of_view(fov)
if not editor.save_current_level():raise RuntimeError('Save failed')
out={}
for actor in actor_system.get_all_level_actors():
    label=actor.get_actor_label()
    if not label.startswith('RCP_Camera_'):continue
    out[label[11:]]={'eye':local(actor.get_actor_location(),.01),'dir':local(actor.get_actor_forward_vector()),
        'fov':actor.get_component_by_class(u.CameraComponent).get_editor_property('field_of_view')}
if len(out)!=len(shots):raise RuntimeError('Camera export incomplete')
points={}
lights=[]
for a in actor_system.get_all_level_actors():
    label=a.get_actor_label()
    if label.startswith("RCP_Mark_"):points[label[9:]]=local(a.get_actor_location(),.01)
    if label.startswith("RCP_Lamp_"):lights.append(local(a.get_actor_location(),.01))
if len(points)!=len(marks) or len(lights)!=3:raise RuntimeError('Missing marks')
(root/'src/render/meter-takes.json').write_text(json.dumps({'points':points,'lights':lights,'takes':out},indent=2,sort_keys=True)+'\n')
u.log('STAGE_CAMERAS '+str(list(out)))
