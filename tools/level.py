"""Run inside UE 5.9. Square greybox and playable camera blocking in centimetres."""
import unreal as u
import json, math
from pathlib import Path
root = Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir())).parent
geo = json.loads((root / 'public/data/world.json').read_text())
origin = (1005., -291.)
def v(x,z,y=0):
    return u.Vector((origin[1]-z)*100, (x-origin[0])*100,y*100)
def angles(yaw=0,pitch=0):
    return u.Rotator(0,pitch,yaw)
actors = u.get_editor_subsystem(u.EditorActorSubsystem)
editor = u.get_editor_subsystem(u.LevelEditorSubsystem)
path = '/Game/PatriarchSquare'
if u.EditorAssetLibrary.does_asset_exist(path):
    editor.load_level(path)
    for a in actors.get_all_level_actors():
        if a.get_actor_label().startswith('RC_'):
            actors.destroy_actor(a)
else:
    if not editor.new_level(path): raise Exception('Cannot create level')
def spawn(cls,name,pos,rot=None):
    a=actors.spawn_actor_from_class(cls,pos,rot or angles())
    a.set_actor_label('RC_'+name)
    return a
cube=u.load_asset('/Engine/BasicShapes/Cube')
def block(name,x,z,y,w,d,h,yaw=0):
    a=spawn(u.StaticMeshActor,name,v(x,z,y),angles(yaw))
    a.static_mesh_component.set_static_mesh(cube)
    a.set_actor_scale3d(u.Vector(d,w,h))
    return a
# Preserve the bearing of every major facade and use a thin wall, not a bounding box.
block('Plaza',1050,-327,-.20,245,217,.35)
for i,b in enumerate(geo['buildings']):
    p=b['p']
    if min(p[::2])>1190 or max(p[::2])<950 or min(p[1::2])>-202 or max(p[1::2])< -441: continue
    for j in range(0,len(p),2):
        x,z=p[j-2],p[j-1]; dx=p[j]-x; dz=p[j+1]-z
        length=math.hypot(dx,dz)
        if length>.6:
            block('Wall_%d_%d'%(i,j), x+dx*.5,z+dz*.5,b['h']*.5,length,.32,b['h'], math.degrees(math.atan2(dz,dx)))
for i,(x,z) in enumerate([(1005,-291),(1007,-298)]):
    block('Blocking_%d'%i,x,z,.88,.48,.29,1.76)
spawn(u.PlayerStart,'Start',v(1005,-291,1),angles(-1.15))
sun=spawn(u.DirectionalLight,'Afternoon',v(1060,-303,44),angles(133,-28))
sun.get_component_by_class(u.DirectionalLightComponent).set_editor_property('intensity',3.3)
spawn(u.SkyLight,'Dome',v(1064,-302,29))
cameras=[
    ('plaza',1069,-297,4.0,1038,-337,6.0,54),
    ('wide',1000.2,-288.1,1.8,1006,-295.1,1.95,79),
    ('speaker',1007.3,-295.83,1.62,1007,-298,1.435,41),
    ('hero',1004.5,-293.32,1.73,1005,-291,1.53,39),
    ('clock',1005,-291,1.7,1003.6,-369.5,15.6,40)
]
for name,x,z,y,tx,tz,ty,fov in cameras:
    camera=spawn(u.CameraActor,'Camera_'+name,v(x,z,y),u.MathLibrary.find_look_at_rotation(v(x,z,y),v(tx,tz,ty)))
    camera.get_component_by_class(u.CameraComponent).set_field_of_view(fov)
if not editor.save_current_level(): raise Exception('Save failed')
# Extract world transforms from the authored Unreal actors. Convert horizontal FOV in client.
out={}
for a in actors.get_all_level_actors():
    if not a.get_actor_label().startswith('RC_Camera_'): continue
    key=a.get_actor_label()[10:]
    p=a.get_actor_location()
    d=a.get_actor_forward_vector()
    out[key]={'eye':[origin[0]+p.y*.01,p.z*.01,origin[1]-p.x*.01],'dir':[d.y,d.z,-d.x],'fov':a.get_component_by_class(u.CameraComponent).get_editor_property('field_of_view')}
if len(out)!=len(cameras):raise Exception('Camera count')
(root/'src/render/takes.json').write_text(json.dumps(out,indent=2)+'\n')
u.log('RED_CITY_EXPORTED '+str(len(out))+' cameras')
