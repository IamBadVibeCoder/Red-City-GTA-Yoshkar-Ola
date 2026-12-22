"""Street stage for Direct Feed. Run via bash tools/level.sh molod."""
from pathlib import Path
import math
import json
import unreal as u

root = Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir())).parent
system = u.get_editor_subsystem(u.EditorActorSubsystem)
editor = u.get_editor_subsystem(u.LevelEditorSubsystem)
path = '/Game/DirectFeed'
if u.EditorAssetLibrary.does_asset_exist(path):
    editor.load_level(path)
    for a in system.get_all_level_actors():
        if a.get_actor_label().startswith('RCF_'):
            system.destroy_actor(a)
elif not editor.new_level(path):
    raise RuntimeError('Direct Feed level unavailable')
cube = u.load_asset('/Engine/BasicShapes/Cube')
sphere = u.load_asset('/Engine/BasicShapes/Sphere')
# Origin at the encounter. Local +Z runs southwards parallel to
# Transportnaya, +X towards the garages. Unreal centimetres stay local.
theta = math.atan2(11.2,58.5)
sn, cs = math.sin(theta), math.cos(theta)
def ue(x,y,z):
    return u.Vector(100*(sn*x-cs*z), 100*(cs*x+sn*z), 100*y)
def spawn(cl,key,p,r=None):
    a=system.spawn_actor_from_class(cl,ue(*p),r or u.Rotator(0,0,0))
    a.set_actor_label('RCF_'+key)
    return a
def block(key,p,size,yaw=0.,asset=None):
    a=spawn(u.StaticMeshActor,key,p,u.Rotator(0,0,math.degrees(yaw-theta)))
    a.static_mesh_component.set_static_mesh(asset or cube)
    a.set_actor_scale3d(u.Vector(size[2],size[0],size[1]))
    return a
def mark(key,x,z,y=0):
    return spawn(u.TargetPoint,'Mark_'+key,(x,y,z))
block('Asphalt',(-3,-.08,0),(44,.16,80))
block('Transportnaya',(-12.362,.004,0),(8,.008,80))
block('Pavement',(-7.49,.045,0),(1.72,.09,80))
block('Stop',(-7.145,1.56,11.26),(.17,3.12,.15))
for i in range(4):
    block('Fence'+str(i),(-7.902,.516,5.51-i*2.52),(.14,1.03,2.45))
for i in range(-10,11):
    block('Garage'+str(i),(14.967,1.45,i*3.114),(8.,2.9,3.104))
    block('Gate'+str(i),(10.944,1.113,i*3.114),(.05,2.226,2.725))
# The blockout keeps the same deck, wheelbase and door apertures as
# the Blender shell. The rear table has a dedicated reverse insert.
x,z=3.64,6.86
mark('bus',x,z)
block('Floor',(x,.435,z),(2.5,.251,9.07))
block('Roof',(x,2.811,z),(2.5,.369,9.07))
block('FarWall',(x+1.213,1.592,z),(.076,2.12,9.07))
block('Table',(x,1.374,z-2.962),(1.342,.088,1.84))
for i,(a,b) in enumerate([(-4.535,-1.625),(-.395,2.84),(3.88,4.535)]):
    block('Sill'+str(i),(x-1.205,.817,z+(a+b)*.5),(.09,.645,b-a))
for side in [-1,1]:
    for axle in [-1,1]:
        block('Wheel'+str(side)+'_'+str(axle),(x+side*1.12,.447,z+axle*2.25),(.25,.894,.894),0,sphere)
for i,(ax,az,angle) in enumerate([(-3.138,2.256,.59),(-3.89,-4.282,1.13),(2.57,-6.69,.314)]):
    block('Equipment_'+str(i),(ax,.545,az),(1.597,1.09,.928),angle)
mark('radio',1.375,5.776)
mark('watch',1.113,7.23)
mark('corner',1.193,12.77)
mark('across',6.96,12.83)
mark('shelter',7.345,3.15)
mark('stairs',7.58,-13.68)
mark('threshold',0,0)
for label,ax,az in [('Lead',1.375,5.776),('Front',2.93,10.22),('Rear',3.3,5.85)]:
    block(label+'Body',(ax,.954,az),(.493,.799,.343),0,sphere)
    block(label+'Head',(ax,1.617,az),(.177,.225,.21),0,sphere)
spawn(u.SkyLight,'Cloud',(4,4,0))
spawn(u.DirectionalLight,'Sun',(7,10,-8),u.Rotator(0,-18,121))
for i,cz in enumerate((4.12,6.,9.2)):
    a=spawn(u.PointLight,'Tube'+str(i),(3.68,2.432,cz))
    a.light_component.set_editor_property('intensity',22.)
    a.light_component.set_editor_property('attenuation_radius',244.)
# A single local light can be redirected at each cut. The table light
# hangs under the ceiling, the street pool follows the western mast.
for name,source,aim in [
    ('Table',(3.396,2.489,4.693),(3.64,1.392,3.737)),
    ('Street',(-16.99,8.25,1.47),(1.618,1.071,6.273)),
    ('Radio',(-2.526,2.234,3.725),(1.483,1.55,5.712))]:
    a=spawn(u.SpotLight,'Practical_'+name,source,u.MathLibrary.find_look_at_rotation(ue(*source),ue(*aim)))
    a.light_component.set_editor_property('intensity',39.)
shots=[
    ('liveWide',(-8.01,2.077,16.536),(3.44,1.619,7.976),55),
    ('liveTable',(3.933,2.354,5.39),(3.641,1.388,3.795),59),
    ('liveExit',(-.438,1.59,3.797),(1.453,1.536,5.757),37),
]
for key,eye,aim,fov in shots:
    a=spawn(u.CameraActor,'Camera_'+key,eye,u.MathLibrary.find_look_at_rotation(ue(*eye),ue(*aim)))
    a.get_component_by_class(u.CameraComponent).set_field_of_view(fov)
if not editor.save_current_level():
    raise RuntimeError('Could not save DirectFeed')
def axis(v,k=1.):
    return [round(x*k,6) for x in (v.y,v.z,-v.x)]
data={'at':[-2291.7,-2847.9],'marks':{},'cases':{},'shots':{},'rig':{}}
for actor in system.get_all_level_actors():
    label=actor.get_actor_label()
    if not label.startswith('RCF_'):
        continue
    p=axis(actor.get_actor_location(),.01)
    if label.startswith('RCF_Mark_'):
        data['marks'][label[9:]]=p
    if label=='RCF_Floor':
        data['heading']=round(math.radians(actor.get_actor_rotation().yaw)+math.pi,7)
    if label.startswith('RCF_Equipment_'):
        data['cases'][label[14:]]=[p[0],p[2],round(math.radians(actor.get_actor_rotation().yaw),7)]
    if label.startswith('RCF_Practical_'):
        data['rig'][label[14:]]={'pos':p,'dir':axis(actor.get_actor_forward_vector())}
    if label.startswith('RCF_Camera_'):
        data['shots'][label[11:]]={'eye':p,'dir':axis(actor.get_actor_forward_vector()),
          'fov':actor.get_component_by_class(u.CameraComponent).get_editor_property('field_of_view')}
if len(data['rig'])!=3 or len(data['marks'])!=8 or len(data['shots'])!=3 or len(data['cases'])!=3 or 'heading' not in data:
    raise RuntimeError('Stage export incomplete')
(root/'src/render/direct-feed.json').write_text(json.dumps(data,indent=2,sort_keys=True)+'\n')
u.log('DIRECT_FEED '+str(list(data['marks'])))
