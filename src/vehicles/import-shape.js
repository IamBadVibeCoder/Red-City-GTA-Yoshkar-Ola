import {footwell} from './footwell.js'
import {bucket} from './upholstery.js'
import {seatFrame} from './seat-frame.js'
import * as T from 'three'
import {Batch} from '../render/mesh.js'
import {imports,commuters} from './chassis.js'
import {commuterSeats} from './coach.js'
import {roadsideWheels} from './roadside.js'
import meshes from './imports.json' with {type:'json'}
import localMeshes from './commuters.json' with {type:'json'}

// Paint is authored in four shades, shared across every chassis. The masks
// are linear, so Parked can recover them from its black and grey test paints.
const templates=new Map()
function shell(batch,shape,tints){
  const {p,f}=shape
  const byKey=new Map(),swatch=new T.Color(),paint=[]
  for(let i=0;i<f.length;i+=4){
    const c=f[i],shade=tints[c]
    swatch.setHex(c)
    for(let j=1;j<=3;j++){
      const point=f[i+j],key=point*0x1000000+c
      let id=byKey.get(key)
      if(id===undefined){
        id=batch.pos.length/3
        byKey.set(key,id)
        const k=3*point
        batch.vertex(p[k],p[k+1],p[k+2],swatch)
        if(shade)paint.push(id*3,shade)
      }
      batch.idx.push(id)
    }
  }
  return paint
}

export const importInterior={
  importSedan:{eye:[-.373,1.207,-.093],upper:0x30363c,lower:0x262930,accent:0x878d91,seat:0x20232b},
  importLux:{eye:[-.405,1.244,-.145],upper:0x28272a,lower:0x694839,accent:0xa88258,seat:0x896347},
  importSuv:{eye:[-.39,1.369,-.114],upper:0x2a2b2e,lower:0x242528,accent:0x9b4726,seat:0x292a2b},
  importExtra:{eye:[-.381,1.242,-.109],upper:0x353c3e,lower:0x41484a,accent:0x99a6a6,seat:0x424340},
}
function trim(b,model){
  const {width,sill,z0,z1}=imports[model]
  const {eye,seat,upper,accent}=importInterior[model]
  const [pilot,h,d]=eye,y=sill+.018
  footwell(b,eye,model,width*.4375,sill+.001,z0+.019,z1-.019)
  b.box(upper,0,y,z0+.257,width*.843,.106,.47)
  b.box(0x121417,0,y,z1-.216,width*.849,.083,.357)
  b.box(0x101417,0,h+.131,z0+.582,.236,.073,.043)
  for(const side of [-1,1])for(const rear of [false,true]){
    bucket(b,seatFrame(eye,rear,side,model,false,false,true),seat,rear,false,false,accent)
  }
  for(let i=0;i<16;i++){
    const at=(a,r)=>[pilot+Math.cos(a)*r,y+.066+Math.sin(a)*r,d-.443+.079*Math.sin(a)]
    const a=i*Math.PI/8,t=(i+1)*Math.PI/8
    b.quad(0x161718,at(a,.167),at(t,.167),at(t,.137),at(a,.137))
  }
}

function farWheels(b,spec,s){
  const {width,span,wheel:r}=spec
  for(const z of [-span/2,span/2]){
    const pt=(i,R,x=0)=>[s*(width/2+x),r+r*R*Math.cos(i*Math.PI/4),z+r*R*Math.sin(i*Math.PI/4)]
    for(let i=0;i<8;i++){
      b.quad(0x111416,pt(i,.96,-.198),pt(i+1,.96,-.198),pt(i+1,.96),pt(i,.96))
      b.quad(0x191c20,pt(i,.96),pt(i+1,.96),pt(i+1,.593,.002),pt(i,.593,.002))
    }
    for(let i=1;i<7;i+=2)b.quad(0x959b9e,pt(0,.593,.002),pt(i,.593,.002),pt(i+1,.593,.002),pt(i+2,.593,.002))
  }
}

function create(model,level){
  const spec=imports[model]||commuters[model]
  const library=imports[model]?meshes:localMeshes
  const shape=library[model+'-'+level],near=level==='near'
  const b=new Batch(),glass=new Batch(),windows=[]
  const mask=shell(b,shape,library.paint)
  const cut=b.idx.length
  for(const [bit,...corners] of shape.windows){
    if(near){
      const start=glass.pos.length/3
      glass.quad(bit===4?0x3e4b50:bit===5?0x2d3e48:0x344248,...corners)
      windows.push({bit,start,end:start+4,corners})
    }else b.quad(0x30414d,...corners,[2,0,2,0,2,1,2,1],.57)
  }
  if(near)(commuters[model]?commuterSeats:trim)(b,model)
  else{
    for(const [key,,tint,...corners] of shape.lenses){
      const role=key==='head'?3:key==='tail'||key==='stop'?4:0
      b.quad(tint,...corners,[role,0,role,0,role,1,role,1])
    }
    for(const s of [-1,1]){
      if(!shape.integralWheels){
        if(level==='far')farWheels(b,spec,s)
        else roadsideWheels(b,spec.variant,s,model)
      }
      const z=s*(spec.length/2+(commuters[model]?.044:.024)),y=s<0?.365:.606
      b.quad(0xc8c8c0,[-.26,y-.056,z],[.26,y-.056,z],[.26,y+.056,z],[-.26,y+.056,z])
    }
  }
  const geo=b.geometry()
  if(near){
    geo.glass=glass.geometry()
    geo.userData={cabinCuts:[[cut,b.idx.length]],windows,sill:spec.sill-.026,importLenses:shape.lenses}
  }
  return {geo,mask}
}

export function importGeometry(model,color,level){
  const key=model+'-'+level
  if(!templates.has(key))templates.set(key,create(model,level))
  const {geo,mask}=templates.get(key)
  // Geometry is immutable. Share all but colour between paint options.
  // Vehicle damage and cabin cutaways already use a local clone.
  const g=new T.BufferGeometry(),rgb=geo.attributes.color.clone()
  for(const k of ['position','uv','normal'])g.setAttribute(k,geo.attributes[k])
  g.setIndex(geo.index)
  const body=new T.Color(color)
  for(let i=0;i<mask.length;i+=2){
    const a=mask[i],k=mask[i+1]
    rgb.array[a]=body.r*k
    rgb.array[a+1]=body.g*k
    rgb.array[a+2]=body.b*k
  }
  g.setAttribute('color',rgb)
  g.userData=geo.userData
  g.boundingSphere=geo.boundingSphere
  g.glass=geo.glass
  return g
}
