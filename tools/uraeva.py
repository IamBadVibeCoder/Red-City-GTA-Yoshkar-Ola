"""Playable opening. Run from the project directory with bash tools/level.sh uraeva."""
import json, math
from pathlib import Path
import unreal as u
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir())).parent
geo=json.loads((root/'public/data/world.json').read_text())
editor=u.get_editor_subsystem(u.LevelEditorSubsystem)
actors=u.get_editor_subsystem(u.EditorActorSubsystem)
origin=(2416.8,-495.9)
angle=.3232
cos,sin=math.cos(angle),math.sin(angle)
def local(x,z):
    return origin[0]+cos*x-sin*z,origin[1]+sin*x+cos*z
def v(x,z,y=0):
    return u.Vector((origin[1]-z)*100,(x-origin[0])*100,y*100)
def rot(yaw=0,pitch=0):
    return u.Rotator(0,pitch,yaw)
def pos(actor):
    p=actor.get_actor_location()
    return [round(origin[0]+p.y*.01,5),round(p.z*.01,5),round(origin[1]-p.x*.01,5)]
path='/Game/Uraeva'
if u.EditorAssetLibrary.does_asset_exist(path):
    editor.load_level(path)
    for a in actors.get_all_level_actors():
        if a.get_actor_label().startswith('RC_'):actors.destroy_actor(a)
elif not editor.new_level(path):raise RuntimeError(path)
def actor(cl,name,place,rotation=None):
    a=actors.spawn_actor_from_class(cl,place,rotation or rot())
    a.set_actor_label('RC_'+name)
    return a
cube=u.load_asset('/Engine/BasicShapes/Cube')
cylinder=u.load_asset('/Engine/BasicShapes/Cylinder')
def mesh(name,x,z,y,w,d,h,yaw=0,asset=cube):
    a=actor(u.StaticMeshActor,name,v(x,z,y),rot(math.degrees(yaw)))
    a.static_mesh_component.set_static_mesh(asset)
    a.set_actor_scale3d(u.Vector(d,w,h))
    return a
def obj(key,x,z,y,w,d,h,yaw=angle,asset=cube):
    return mesh('Set_'+key,*local(x,z),y,w,d,h,yaw,asset)
# Local street reference and actual residential outlines. Offset bakes and the
# trigger placements below are reusable independently of the editor camera.
for i,b in enumerate(geo['buildings']):
    p=b['p']
    if min(p[::2])>2540 or max(p[::2])<2280 or min(p[1::2])>-380 or max(p[1::2])<-618:continue
    for j in range(0,len(p),2):
        x,z=p[j-2],p[j-1]
        dx,dz=p[j]-x,p[j+1]-z
        length=math.hypot(dx,dz)
        if length>.6:mesh('Wall_%d_%d'%(i,j),x+dx*.5,z+dz*.5,b['h']*.5,length,.32,b['h'],math.atan2(dz,dx))
mesh('Grade',*local(0,0),-.27,330,204,.36,angle)
mesh('Road',*local(0,0),-.08,281,13.4,.186,angle)
# Uraeva boulevard. Visible street furniture and service roads are exported
# directly from their final UE transforms, in metres in the city's east/south axes.
def surface(name,x,z,w,d,y):
    return obj(name,x,z,y-.064,w,d,.128)
def light(i,x,z):
    px,pz=local(x,z)
    obj('post',x,z,4.2,.23,.23,8.4,angle,cylinder)
    a=actor(u.PointLight,'Lamp_%02d'%i,v(px,pz,8.22))
    component=a.get_component_by_class(u.PointLightComponent)
    component.set_editor_property('intensity',1540.)
    component.set_editor_property('attenuation_radius',1740.)
    component.set_editor_property('light_color',u.Color(255,192,117,255))
surface('walk',7.9,16.33,104,3.04,.008)
surface('path',10.1,21.4,83.8,1.8,.009)
surface('path',57.32,19.5,2.1,6.6,.011)
for x in [-23.,4.7,27.7,48.6]:
    surface('path',x,19.1,1.9,4.35,.012)
for side in [-1,1]:
    surface('kerb',7.9,16.33+side*1.52,104,.154,.055)
surface('grass',8.4,19.24,102.2,2.74,-.021)
for i,x in enumerate([-66.5,-35.,-4.1,24.14,58.4,89.8]):light(i,x,8.14)
for i,(x,length) in enumerate([(10.68,22.94),(37.73,23.18)]):
    surface('parking',x,10.48,length,7.44,.0045)
    for j in range(10):
        surface('paint',x-length*.5+j*length/9,11.01,.087,5.61,.0116)
for x in [-21.9,-8.1,-.28,7.66,17.82,36.2,52.4]:
    obj('birch',x,19.34,4.3,.24,.24,7.7+(x%2),angle,cylinder)
for x in [-9.33,9.3,36.1]:
    obj('bench',x,18.27,.35,1.87,.57,.72,angle)
for x in [9.4,15.2,33.48,46.13]:
    obj('vehicle',x,10.92,.76,1.81,4.51,1.47,angle+(math.pi if x<12 else 0))
mesh('Taxi',2435.96,-483.84,.747,1.79,4.47,1.47,1.894)
actor(u.PlayerStart,'Start',v(2436.35,-477.43,1.),rot(math.degrees(2.55)))
mesh('Body',2440.17,-470.57,.15,.57,1.79,.29,.89)
mesh('Phones',2440.35,-471.73,.068,.64,.41,.091,.5)
actor(u.SkyLight,'Sky',v(*origin,33.))
sun=actor(u.DirectionalLight,'Sun',v(*origin,45.),rot(173,-14.5))
sun.get_component_by_class(u.DirectionalLightComponent).set_editor_property('intensity',1.85)
shots=[
  ('arrival',(2446.4,-468.7,2.4),(2438.3,-476.5,1.08),56),
  ('phones',(2441.48,-473.56,2.38),(2440.35,-471.98,.057),49),
  ('screens',(2440.67,-472.21,.714),(2440.34,-471.74,.026),45),
  ('answer',(2438.01,-475.93,1.64),(2436.35,-477.43,1.51),42),
  ('taxi',(2442.25,-479.43,1.1),(2435.96,-483.84,.76),47),
  ('boulevard',(2404.,-489.1,8.1),(2455.1,-473.1,.94),67),
]
for key,eye,target,fov in shots:
    a=actor(u.CameraActor,'Camera_'+key,v(*eye),u.MathLibrary.find_look_at_rotation(v(*eye),v(*target)))
    a.get_component_by_class(u.CameraComponent).set_field_of_view(fov)
if not editor.save_current_level():raise RuntimeError('Save failed')
out={'cameras':{},'set':[],'lights':[],'positions':{}}
for a in actors.get_all_level_actors():
    label=a.get_actor_label()
    x,y,z=pos(a)
    ang=math.radians(a.get_actor_rotation().yaw)
    if label.startswith('RC_Camera_'):
        f=a.get_actor_forward_vector()
        out['cameras'][label[10:]]={'eye':[x,y,z],'dir':[f.y,f.z,-f.x],'fov':a.get_component_by_class(u.CameraComponent).get_editor_property('field_of_view')}
    if label.startswith('RC_Set_'):
        scale=a.get_actor_scale3d()
        out['set'].append([label[7:].split('_')[0],x,y,z,round(scale.y,5),round(scale.z,5),round(scale.x,5),round(ang,6)])
    if label.startswith('RC_Lamp_'):
        c=a.get_component_by_class(u.PointLightComponent)
        out['lights'].append({'x':x,'y':y,'z':z,'power':c.get_editor_property('intensity'),'distance':c.get_editor_property('attenuation_radius')/100})
    if label in ['RC_Taxi','RC_Start','RC_Body','RC_Phones']:
        out['positions'][label[3:].lower()]={'x':x,'z':z,'yaw':round(ang,5)}
if len(out['cameras'])!=len(shots) or len(out['lights'])!=6 or len(out['set'])<48:raise RuntimeError('Incomplete map export')
(root/'src/render/uraeva.json').write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')
u.log('URA_EVA_ACTORS '+str(len(out['set'])))
