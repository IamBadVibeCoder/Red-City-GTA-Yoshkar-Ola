import {BufferGeometry,Float32BufferAttribute,DynamicDrawUsage,Mesh,MeshPhongMaterial,DoubleSide,Color} from 'three'
import {random} from '../render/mesh.js'

const hz=1/120
const tau=Math.PI*2
// A single dynamic mesh is allocated on first impact. The case is solid
// under the display tray, so fragments that slide over its lip keep falling.
export function fracture(r,c,player){
  const count=78
  const rnd=random((r.door.id+1)*16161+c.index*2343)
  const sections=[],points=[],colors=[]
  const compact=r.profile.jewel!=null
  const lip=compact?1.187:1.28,tray=compact?.877:.855
  const impactX=Math.max(-.371,Math.min(.371,(player?.x??0)-c.x))
  const impactZ=Math.max(-.722,Math.min(.722,(player?.z??0)-c.z))
  for(let i=0;i<count;i++){
    const x=(rnd()-.5)*.732,z=(rnd()-.5)*1.41
    const y=i%3?lip:tray+(lip-tray)*rnd()
    const l=.027+.067*rnd(),w=.012+.041*rnd()
    const a=1.94+rnd()*2.2,b=.2+rnd()*.68,h=.56+rnd()*.49
    const angle=Math.atan2(z-impactZ,x-impactX)+(rnd()-.5)*1.42
    const speed=.45+rnd()*1.7
    const q={x,y,z,dx:Math.cos(angle)*speed,dz:Math.sin(angle)*speed,dy:rnd()*1.86-.48,
      yaw:rnd()*tau,tilt:y===lip?0:Math.PI*.5,wy:(rnd()-.5)*a*5,wt:(rnd()-.5)*a*19,
      p:[[-l*b,-w*h],[l*(1-b),-w*.89],[l*(rnd()-b),w*.991]],bounces:0}
    sections.push(q)
    const col=new Color(i%9===1?0xe9f9ff:i%3===0?0xc1dbdd:0x78a2a3)
    for(const k of [.66,1.33,.891]){
      points.push(0,0,0);colors.push(col.r*k,col.g*k,col.b*k)
    }
  }
  const geo=new BufferGeometry()
  const pos=new Float32BufferAttribute(points,3).setUsage(DynamicDrawUsage)
  geo.setAttribute('position',pos)
  geo.setAttribute('color',new Float32BufferAttribute(colors,3))
  const material=new MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.81,
    side:DoubleSide,specular:0xffffff,shininess:27,flatShading:true,depthWrite:false})
  material.forceSinglePass=true
  const mesh=new Mesh(geo,material)
  mesh.name='Осколки витрины'
  mesh.position.set(c.x,0,c.z)
  mesh.frustumCulled=false
  r.extra.push(mesh)
  r.scene.add(mesh)
  function render(){
    let i=0
    for(const f of sections){
      const a=Math.sin(f.yaw),b=Math.cos(f.yaw),d=Math.cos(f.tilt),e=Math.sin(f.tilt)
      for(const [x,z] of f.p){
        pos.setXYZ(i++,f.x+x*b-z*d*a,f.y+z*e,f.z+x*a+z*d*b)
      }
    }
    pos.needsUpdate=true
  }
  const spanX=r.width*.5-.098,spanZ=r.depth*.5-.098
  function move(f){
    const wasX=f.x,wasZ=f.z
    f.x+=f.dx*hz;f.z+=f.dz*hz
    for(const [a,limit] of [['x',spanX],['z',spanZ]]){
      const at=c[a]+f[a]
      if(Math.abs(at)>limit){
        f[a]=Math.sign(at)*limit-c[a]
        f['d'+a]*=-.24
      }
    }
    const over=Math.abs(f.x)<.401&&Math.abs(f.z)<.779
    if(over&&f.y<tray-.02){
      if(Math.abs(wasX)>=.401){f.x=wasX;f.dx*=-.23}
      else{f.z=wasZ;f.dz*=-.23}
    }
    f.yaw+=f.wy*hz;f.tilt+=f.wt*hz
    f.dy-=9.81*hz
    f.y+=f.dy*hz
    const base=over&&f.y>=tray-.039?tray:.005
    const h=base+.002*f.bounces
    if(f.y<h+.015*Math.abs(Math.sin(f.tilt))&&f.dy<0){
      f.y=h
      f.bounces++
      f.dx*=.63;f.dz*=.63
      f.dy*=-.33
      f.wy*=.48;f.wt*=.37
      if(f.bounces>=3||f.dy<.1){
        f.still=true
        f.tilt=0
        f.y=base+.0021*(1+f.bounces)
      }
    }
  }
  render()
  let elapsed=0,steps=0
  return dt=>{
    elapsed+=Math.max(0,dt)
    const end=Math.min(Math.floor((elapsed+1e-8)/hz),220)
    if(steps===end)return true
    while(steps<end){
      for(const f of sections)if(!f.still)move(f)
      steps++
    }
    render()
    return steps<220&&sections.some(f=>!f.still)
  }
}

export function caseDisplay(r,x,z,side,index,glass,loot){
  const c={x,z,side,index,broken:false,taken:false,move:null,
    shatter(player){
      if(c.broken)return false
      c.broken=true;glass.visible=false
      c.move=fracture(r,c,player)
      return true
    },
    breakOpen(player){
      c.shatter(player)
      loot.visible=false
      c.taken=true
    }}
  r.cases.push(c)
}
