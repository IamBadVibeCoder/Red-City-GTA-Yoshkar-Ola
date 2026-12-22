import * as T from 'three'
import {imports,commuters} from './chassis.js'
import {Batch} from '../render/mesh.js'

// Centre and wing mirrors sample overlapping parts of one mirrored rear
// camera. No extra full-resolution view and no shadow pass in a mirror.
const width=[160,240,336],height=[52,76,108],range=[65,94,126]
export function fitMirrors(actor,data,car,mount,trim){
  const b=new Batch(),frame=new Batch(),v=data.variant
  const sideMirror=(s,x,y,z,w,h,tilt,rise=0)=>{
    const rim=[[-1,-.4],[-.83,-.93],[.653,-1],[.938,-.741],[1,-.084],[.908,.768],[.68,.928],[-.663,1],[-1,.622]]
    const pos=(u,k)=>[s*(x+w*u),y+k*h+u*rise,z-tilt*u]
    const uv=(u,k)=>[.5-s*(.321+.161*u),.47+.292*k]
    for(let i=0;i<rim.length;i++){
      const a=rim[i],d=rim[(i+1)%rim.length]
      b.quad(0xdce9eb,pos(...a),pos(...d),pos(0,0),pos(0,0),[...uv(...a),...uv(...d),...uv(0,0),...uv(0,0)])
    }
  }
  for(const s of [-1,1]){
    if(v===2)sideMirror(s,1.126,1.434,-2.038,.036,.191,0)
    else if(commuters[data.style]){
      // Match the glass plane baked by Local.mirror in tools/commuters.py.
      const {z0,sill}=data.spec
      sideMirror(s,data.width+.099,sill+.132,z0+.416,.095,.051,-.02,.008)
    }else{
      const sill=data.detailed.userData.sill+.026
      const nose=imports[data.style]?.z0??(data.style==='cross'?-1.053:[-1.12,-1.05,-1.59,-1.15][v])
      sideMirror(s,data.width+.114,sill+.13,nose+.426,.085,.054,.018)
    }
  }
  const front=data.detailed.userData.windows.find(p=>p.bit===4).corners
  const top=front[3]
  const x=-.111,y=v===2?1.824:top[1]-.031,z=v===2?-1.931:top[2]+.019
  frame.box(0x121417,x,y+.031,z-.046,.027,.107,.041)
  frame.box(0x101215,x,y,z-.024,.244,.079,.041)
  frame.box(0x28282a,x,y-.038,z-.018,.182,.014,.025)
  const l=x-.112,r=x+.112,lo=y-.032,hi=y+.032
  b.quad(0xd0dadd,[l,lo,z],[r,lo,z],[r,hi,z],[l,hi,z],[.751,.28,.249,.28,.249,.758,.751,.758])
  frame.build(trim,actor,false,false)
  const surface=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:0x626e74})
  const screen=b.build(surface,actor,false,false)
  return {screen,surface,eye:mount[1]+.067,last:-1,quality:-1}
}

// The calling renderer is shared with the main view and the wet street
// pass. Always restore its target, shadow update mode and city fog.
export function cabinMirror(renderer,scene,group,time,quality,landmarks,surfaces){
  const mirror=group?.userData.vehicle?.cabin?.mirror
  if(!mirror)return false
  const q=quality||0
  if(mirror.quality!==q){
    const target=mirror.target??=new T.WebGLRenderTarget(width[q],height[q],{depthBuffer:true})
    target.setSize(width[q],height[q])
    mirror.quality=q
    mirror.surface.map=target.texture
    mirror.surface.color.setHex(0xf0f2f6)
    mirror.surface.needsUpdate=true
    mirror.camera=new T.PerspectiveCamera(29,width[q]/height[q],.314,range[q])
    mirror.last=-1
  }
  const heading=group.rotation.y
  const change=Math.abs(heading-(mirror.heading??heading))
  const elapsed=time-mirror.last
  if(elapsed>=0&&elapsed<[.233,.142,.094][q]&&(change<.074||elapsed<.063))return false
  mirror.last=time
  mirror.heading=heading
  const cam=mirror.camera,pos=group.position
  cam.position.set(pos.x+Math.sin(heading)*.23,pos.y+mirror.eye,pos.z+Math.cos(heading)*.23)
  cam.rotation.set(-.044-group.rotation.x,heading+Math.PI,0,'YXZ')
  cam.updateMatrixWorld()
  const before=renderer.getRenderTarget()
  const auto=renderer.shadowMap.autoUpdate
  const visible=group.visible
  const background=scene.background,oldFog=scene.fog?.density
  const hidden=[],vehicles=[]
  const restore=landmarks?.forMirror()
  try{
    group.visible=false
    renderer.shadowMap.autoUpdate=false
    if(scene.fog){
      scene.background=scene.fog.color
      scene.fog.density=Math.max(oldFog||0,1.37/cam.far)
    }
    // A mirror is only a few hundred pixels wide. Use the single-mesh
    // vehicle LOD and omit tiny cornices, signs and far pedestrians.
    scene.traverseVisible(obj=>{
      const vehicle=obj.userData.vehicle
      if(vehicle){
        const {lod}=vehicle
        vehicles.push([lod,lod.autoUpdate,lod.levels.map(l=>l.object.visible)])
        lod.autoUpdate=false
        const distant=cam.position.distanceToSquared(obj.position)>42**2
        for(let i=0;i<lod.levels.length;i++)lod.levels[i].object.visible=i===(distant?2:1)
      }
      if(!obj.isMesh)return
      const m=obj.material
      if(m===surfaces?.details||m?.userData?.distant||m?.transparent||
        obj.userData.ownMaterial||obj.isSkinnedMesh&&cam.position.distanceToSquared(obj.parent.position)>24**2){
        obj.visible=false
        hidden.push(obj)
      }
    })
    renderer.setRenderTarget(mirror.target)
    renderer.clear()
    renderer.render(scene,cam)
    return true
  }finally{
    renderer.setRenderTarget(before)
    renderer.shadowMap.autoUpdate=auto
    for(const obj of hidden)obj.visible=true
    for(const [lod,auto,flags] of vehicles){
      lod.autoUpdate=auto
      lod.levels.forEach((v,i)=>{v.object.visible=flags[i]})
    }
    restore?.()
    group.visible=visible
    scene.background=background
    if(scene.fog)scene.fog.density=oldFog
  }
}
