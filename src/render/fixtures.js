import {wasteCart} from './waste.js'
import {tube as steelTube} from './masonry.js'
import stage from '../vehicles/live-set.json' with {type:'json'}
import {clipInstances} from './frustum.js'
import {changedSlot} from './instance-changes.js'
import {CrossWires} from './bridge-wires.js'
import {Stops} from '../vehicles/stops.js'
import {baton} from './conductor.js'
import {SquareChain} from './square-chain.js'
import {Plots} from './pickets.js'
import * as T from 'three'
import {Batch,clamp,shade} from './mesh.js'
import {specs} from '../destruction.js'

const iron=0x33373b, white=0xece8d9, blue=0x124b98
function signFace(b,bus,h,s){
  const y=h-.19
  const p=(x,z,layer=0)=>[bus?x*s:x,y+z,(.076+layer*.003)*s]
  const dark=0x13181e
  const beam=(color,x1,z1,x2,z2,w,layer=2)=>{
    const a=Math.atan2(z2-z1,x2-x1)
    const x=-Math.sin(a)*w*.5,z=Math.cos(a)*w*.5
    b.quad(color,p(x1+x,z1+z,layer),p(x1-x,z1-z,layer),p(x2-x,z2-z,layer),p(x2+x,z2+z,layer))
  }
  const dot=(x,z,r)=>{
    for(let i=0;i<8;i++){
      const pt=j=>p(x+r*Math.cos(j*Math.PI/4),z+r*Math.sin(j*Math.PI/4),3)
      b.quad(dark,pt(i),pt(i+1),p(x,z,3),p(x,z,3))
    }
  }
  if(bus){
    beam(white,-.241,.065,.241,.065,.392,0)
    beam(dark,-.185,.06,.185,.06,.18,1)
    for(let i=0;i<5;i++)beam(white,-.167+i*.069,.088,-.11+i*.069,.088,.079,2)
    dot(-.122,-.031,.034);dot(.122,-.031,.034)
    return
  }
  b.quad(white,p(-.285,-.224),p(.285,-.224),p(0,.271),p(0,.271))
  for(let i=-2;i<=2;++i)beam(dark,i*.083-.031,-.184,i*.083+.031,-.184,.025)
  dot(-.025,.105,.032)
  for(const [a,d,c,e,w] of [
    [-.02,.067,.012,-.039,.056],[-.008,.061,-.09,-.006,.021],
    [.006,.061,.071,.036,.023],[.063,.043,.075,-.026,.018],
    [.006,-.025,-.068,-.144,.032],[.019,-.046,.048,-.092,.033],[.04,-.087,.104,-.135,.028],
  ])beam(dark,a,d,c,e,w)
}
function tube(b,c,y1,z1,y2,z2,r){
  const a=Math.atan2(z2-z1,y2-y1)
  const pt=(i,y,z)=>[r*Math.cos(i),y-r*Math.sin(i)*Math.sin(a),z+r*Math.sin(i)*Math.cos(a)]
  for(let i=0;i<6;i++){
    const u=i*Math.PI/3,v=(i+1)*Math.PI/3
    b.quad(c,pt(u,y1,z1),pt(v,y1,z1),pt(v,y2,z2),pt(u,y2,z2))
  }
}
// One shared instance per bench, including the worn arrises and
// recessed bolt heads. FixtureView places its origin 28 mm above grade.
function parkBench(b,kind){
  const frame=0x333e3e,boot=0x313739
  function plank(c,y,z,size,back=false){
    const h=size*.5,r=.008
    const cross=[[-h,-.053],[h,-.053],[h,-r],[h-r,0],[-h+r,0],[-h,-r]]
    const pt=(x,a,d)=>back?[x,y+a,z+.115*a-d]:[x,y+d,z+a]
    const end=(x,i)=>pt(x,...cross[i])
    for(let i=0;i<6;i++){
      const j=(i+1)%6
      const factor=[.52,.68,1.14,1,1.24,.78][i]
      b.quad(shade(c,factor),end(-.949,i),end(.949,i),end(.949,j),end(-.949,j))
    }
    for(const sign of [-1,1]){
      const x=.949*sign
      b.quad(shade(c,.74),end(x,0),end(x,1),end(x,2),end(x,5))
      b.quad(shade(c,.91),end(x,5),end(x,2),end(x,3),end(x,4))
      const q=i=>pt(.731*sign+.012*Math.cos(i*Math.PI/3),.012*Math.sin(i*Math.PI/3),.0025)
      b.quad(0x3c3935,q(0),q(1),q(2),q(3))
      b.quad(0x72685a,q(3),q(4),q(5),q(0))
    }
  }
  const wood=kind==='blueSlats'?[0x297ea6,0x3078a3,0x3183b8,0x2d83ad,0x3780ad]:
    kind==='greenSlats'?[0x598454,0x578358,0x669466,0x638d61,0x598458]:[0x995031,0x9d5436,0x955032,0x955235,0x87462c]
  for(let i=0;i<5;i++)plank(wood[i],.401+.001*(i-2)**2,-.186+.102*i,.092)
  for(let i=0;i<3;i++)plank(wood[3-i],.587+.129*i,.148+.015*i,.113,true)
  for(const x of [-.731,.731]){
    b.box(frame,x,.44,.248,.067,.91,.068)
    b.box(frame,x,.164,-.149,.068,.36,.078)
    b.box(boot,x,.322,.016,.083,.061,.478)
    for(const z of [-.149,.248])b.box(boot,x,.001,z,.112,.037,.106)
    b.box(0x505859,x,.892,.248,.074,.021,.078)
  }
  b.box(boot,0,.147,.236,1.475,.035,.038)
}
function model(kind){
  const b=new Batch()
  const box=(...a)=>b.box(...a)
  if(kind==='equipment'){
    const {p,f}=stage.equipment,swatch=new T.Color()
    for(let i=0;i<f.length;i+=4){
      const offset=b.pos.length/3
      swatch.setHex(f[i])
      for(let j=1;j<=3;j++){
        const n=f[i+j]*3
        b.vertex(p[n],p[n+1],p[n+2],swatch)
      }
      b.idx.push(offset,offset+1,offset+2)
    }
  }else if(kind==='cone'){
    box(0x28272a,0,.018,0,.367,.037,.367)
    box(0xd54213,0,.048,0,.334,.028,.334)
    const rings=[.061,.194,.295,.391,.484,.578]
    const radius=y=>.147-.194*y
    for(let i=1;i<rings.length;i++){
      const lo=rings[i-1],hi=rings[i]
      b.cylinder(i%2?0xf45511:0xfff3d9,0,lo,0,radius(lo),hi-lo,radius(hi),12)
    }
    b.cylinder(0x4d271b,0,.578,0,.023,.004,.023,9)
  }else if(kind==='baton')baton(b)
  else if(kind==='batonBase')baton(b,'base')
  else if(kind==='batonArm'){
    baton(b,'arm')
    return b.geometry().translate(1.827,-1.037,0)
  }else if(kind==='liftPost'){
    box(0x392f2a,0,.064,0,.344,.152,.373)
    box(0xa93324,0,.564,0,.288,1.027,.287)
    box(0x5d5a56,0,1.047,0,.313,.229,.311)
    box(0xf4eadc,0,.789,0,.295,.141,.295)
    box(0xd78724,0,1.195,0,.092,.09,.092)
  }else if(kind==='liftArm'){
    box(white,1.805,0,0,3.61,.127,.073)
    for(let i=0;i<7;i++)box(0xb22d29,.205+i*.525,0,0,.225,.132,.079)
    box(0x784138,0,0,0,.116,.147,.089)
    box(0x423e3a,3.611,0,0,.052,.134,.078)
  }else if(kind==='glass'){
    for(const side of [-1,1]) {
      box(0x87a5a9,side*.44,1.36,0,.71,1.75,.026)
      box(white,side*.12,1.2,.04,.055,.5,.04)
      box(0x365764,side*.44,1.5,.018,.7,.045,.02)
    }
  }else if(kind==='bench'||kind==='greenSlats'||kind==='blueSlats'){
    parkBench(b,kind)
  }else if(kind==='cycleRack'){
    const paint=0x91362c
    for(const z of [-.24,.24])box(0x5c5148,0,.043,z,2.24,.076,.067)
    for(const x of [-1.078,1.078])box(paint,x,.393,.239,.064,.712,.068)
    box(paint,0,.706,.239,2.22,.066,.068)
    for(const x of [-.83,-.27,.27,.83])for(const side of [-.064,.064]){
      steelTube(b,0x444441,[x+side,.056,-.233],[x+side,.529,.201],.021,.021,5)
      steelTube(b,0x444441,[x+side,.529,.201],[x+side,.056,.235],.021,.021,5)
    }
  }else if(kind==='schoolFence'){
    // Painted steel uprights around kindergarten yards.
    const paint=[0xd4aa3c,0x29748e,0x3c8654,0xad4a41]
    for(const s of [-1,1])box(0x455657,s*1.196,.509,0,.057,1.019,.063)
    for(const y of [.123,.952])box(0x485958,0,y,0,2.447,.05,.058)
    for(let i=0;i<11;i++)box(paint[i%4],(i-5)*.199,.535,.026,.057,.901,.052)
  }else if(kind==='ironEdge'){
    const paint=0x343b37
    for(const x of [-1.199,1.199])box(paint,x,.34,0,.052,.697,.052)
    for(const y of [.107,.619])box(paint,0,y,0,2.45,.036,.038)
    for(let i=1;i<13;i++)box(paint,(i-6.5)*.182,.372,0,.022,.494,.021)
  }else if(kind==='pipeEdge'){
    const paint=0x34678c
    for(const x of [-1.195,1.195])steelTube(b,paint,[x,0,0],[x,.618,0],.029,.028,5)
    steelTube(b,paint,[-1.225,.606,0],[1.225,.606,0],.031,.031,6)
  }else if(kind==='timberEdge'){
    for(const y of [.163,.491])box(0x876b48,0,y,0,2.45,.063,.029)
    for(let i=0;i<12;i++){
      const x=2.45*((i+.5)/12-.5)
      box(i%3===0?0xc2aa7c:0xb39a6f,x,.311,.029,.125,.584,.039)
    }
  }else if(kind==='yellowCross'){
    const paint=0xe6c669
    for(const x of [-1.199,1.199])box(paint,x,.301,0,.053,.653,.062)
    for(const y of [.113,.585])box(paint,0,y,0,2.45,.037,.042)
    for(const k of [-1,1])steelTube(b,paint,[-1.171*k,.574,0],[1.171*k,.127,0],.024,.024,4)
  }else if(kind==='edging'){
    const paint=0x326354
    for(const x of [-1.197,1.197])box(0x374940,x,.301,0,.053,.653,.062)
    for(const y of [.113,.585])box(paint,0,y,0,2.45,.037,.042)
    for(const x of [-.817,0,.817])for(const side of [-1,1])
      steelTube(b,paint,[x,.574,0],[x+side*.389,.127,0],.018,.018,4)
  }else if(kind==='fence'){
    for(let x=-1.2;x<=1.21;x+=.3)box(0x596068,x,.55,0,.035,.78,.035)
    for(let y of [.15,.97])box(0x51555a,0,y,0,2.52,.083,.061)
    box(iron,1.2,.5,0,.071,1.05,.075)
  }else if(kind==='barrier'){
    box(0xa93324,-1.82,.511,0,.27,1.04,.24)
    box(white,0,1.06,0,3.8,.138,.082)
    for(let x=-1.65;x<1.82;x+=.53)box(0xb22d29,x,1.06,0,.23,.14,.088)
  }else if(kind==='dumpster'||kind==='domed'||kind==='blueCart'||kind==='rustCart'||kind==='recycle'){
    wasteCart(b,kind)
  }else if(kind==='stoneBin'){
    box(0x9d9790,0,.389,0,.554,.821,.554)
    box(0x69625e,0,.106,0,.586,.107,.586)
    for(const y of [.772,.828])box(y>.8?0xb7b2aa:0x827974,0,y,0,.604,.052,.604)
    box(0x3e4144,0,.861,0,.417,.027,.417)
    for(const k of [-1,1]){
      box(0xc0bcb2,0,.883,.247*k,.58,.044,.086)
      box(0xc0bcb2,.247*k,.883,0,.086,.044,.421)
    }
  }else if(kind==='bin'){
    b.cylinder(0x30443b,0,0,0,.245,.84,.285)
    b.cylinder(iron,0,.83,0,.29,.059)
    b.cylinder(0x101712,0,.894,0,.23,.005)
  }else if(kind==='concrete'||kind==='concreteLit'){
    box(0xa6a29a,0,4.15,0,.228,8.3,.237)
    box(0xd0cec1,0,1.86,.159,.229,3.72,.202)
    box(0x767367,0,.181,.076,.279,.362,.436)
    for(const y of [.5,2.4,3.51])box(0x4a4845,0,y,.077,.271,.075,.431)
    box(0x797e77,0,1.756,.403,.411,.576,.235)
    box(0xb1b5b3,0,1.765,.528,.368,.517,.028)
    for(const y of [6.58,7.18]){
      box(0x444442,0,y,0,.143,.095,.588)
      for(const side of [-1,1])b.cylinder(0x67483d,0,y,side*.253,.079,.164,.063,6)
    }
    if(kind==='concreteLit'){
      tube(b,0x44484a,7.71,0,8.33,-.683,.041)
      tube(b,0x44484a,8.33,-.683,8.431,-1.444,.041)
      box(0x52514c,0,8.413,-1.62,.354,.169,.84)
      box(0xffdfae,0,8.325,-1.64,.286,.043,.697)
    }
  }else if(kind==='standard'){
    b.cylinder(0x656764,0,0,0,.148,.49,.143,10)
    b.cylinder(0xb7b9b8,0,.487,0,.143,1.162,.133,10)
    b.cylinder(0x656764,0,1.648,0,.133,5.882,.084,10)
    b.cylinder(0x75797c,0,7.51,0,.092,.82,.055,8)
    tube(b,0x44484a,7.75,0,8.43,-1.47,.049)
    tube(b,0x424649,8.13,0,8.38,-1.37,.024)
    b.cylinder(0x393d3f,0,7.68,0,.117,.17,.117,8)
    b.cylinder(0x393d3f,0,8.07,0,.105,.097,.105,8)
    box(0x48494a,0,8.41,-1.62,.39,.166,.81)
    box(0xffdab1,0,8.318,-1.64,.33,.045,.71)
  }else if(kind==='lamp'){
    b.cylinder(iron,0,0,0,.162,.52,.109)
    b.cylinder(iron,0,.5,0,.091,4.84,.06)
    b.cylinder(0xffdd9d,0,5.32,0,.122,.43,.207,6)
    b.cylinder(iron,0,5.73,0,.254,.215,.035,6)
  }else{
    const h=kind==='light'?3.57:kind==='sign'?2.55:2.87
    b.cylinder(0x83827f,0,0,0,.058,h,.053)
    if(kind==='light'){
      box(0x161b22,0,h-.19,.06,.42,1.16,.27)
      for(let j=0;j<3;j++)box(0x2d3234,0,h+.16-.34*j,.197,.26,.26,.055)
    }else{
      box(kind==='sign'?0xdafa50:white,0,h-.19,0,.735,.755,.062)
      for(const s of [-1,1]) {
        box(blue,0,h-.19,s*.04,.599,.605,.022)
        signFace(b,kind==='stop',h,s)
      }
    }
  }
  return b.geometry()
}
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const glass=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.31,depthWrite:false,
  shininess:47,specular:0x9ca6a8})
const unlit=new T.MeshBasicMaterial({})
const direction=new T.Vector3(),temp=new T.Object3D(),color=new T.Color()
const lights={green:[0x40ff86,2.68],red:[0xff3732,3.36],amber:[0xffbf23,3.02]}

// Keep the last inputs per draw slot, not per fixture. Streaming can
// reorder poles, and a crossing can preempt street lights in the same mesh.
function place(mesh,x,y,z,yaw,sx=1,sy=1,sz=1,tint,brightness=1){
  if(mesh.count>=mesh.instanceMatrix.count)return
  const i=mesh.count++,slot=mesh.fixtureSlots[i]??={}
  if(slot.x!==x||slot.y!==y||slot.z!==z||slot.yaw!==yaw||slot.sx!==sx||slot.sy!==sy||slot.sz!==sz){
    slot.x=x;slot.y=y;slot.z=z;slot.yaw=yaw
    slot.sx=sx;slot.sy=sy;slot.sz=sz
    temp.position.set(x,y,z)
    temp.rotation.set(0,yaw,0)
    temp.scale.set(sx,sy,sz)
    temp.updateMatrix()
    mesh.setMatrixAt(i,temp.matrix)
    changedSlot(mesh.instanceMatrix,i)
  }
  if(tint!==undefined&&(slot.tint!==tint||slot.brightness!==brightness)){
    slot.tint=tint;slot.brightness=brightness
    mesh.setColorAt(i,color.set(tint).multiplyScalar(brightness))
    changedSlot(mesh.instanceColor,i)
  }
}

export class FixtureView {
  meshes={}
  constructor(scene) {
    this.plots=new Plots(scene)
    this.chains=new SquareChain(scene)
    this.crossWires=new CrossWires(scene)
    this.stops=new Stops(scene)
    for(const kind of Object.keys(specs)){
      if(kind==='picket'||kind==='chain')continue
      this.meshes[kind]=new T.InstancedMesh(model(kind),kind==='glass'?glass:material,kind==='equipment'?8:256)
    }
    for(const kind of ['concrete','concreteLit'])this.meshes[kind]=new T.InstancedMesh(model(kind),material,16)
    this.meshes.yellowCross=new T.InstancedMesh(model('yellowCross'),material,64)
    this.meshes.timberEdge=new T.InstancedMesh(model('timberEdge'),material,32)
    this.meshes.pipeEdge=new T.InstancedMesh(model('pipeEdge'),material,24)
    this.meshes.greenSlats=new T.InstancedMesh(model('greenSlats'),material,8)
    this.meshes.blueSlats=new T.InstancedMesh(model('blueSlats'),material,4)
    this.meshes.ironEdge=new T.InstancedMesh(model('ironEdge'),material,64)
    this.meshes.schoolFence=new T.InstancedMesh(model('schoolFence'),material,48)
    this.meshes.baton=new T.InstancedMesh(model('baton'),material,1)
    for(const kind of ['liftArm','liftPost','batonArm','batonBase']){
      this.meshes[kind]=new T.InstancedMesh(model(kind),material,kind.startsWith('baton')?1:64)
    }
    this.meshes.glow=new T.InstancedMesh(new T.SphereGeometry(.138,7,5),unlit,256)
    this.meshes.shards=new T.InstancedMesh(new T.TetrahedronGeometry(.088),material,360)
    this.batches=Object.values(this.meshes)
    for(const [name,mesh] of Object.entries(this.meshes)){
      clipInstances(mesh)
      mesh.fixtureSlots=[]
      mesh.count=0;mesh.castShadow=!['glow','shards','glass'].includes(name)
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(mesh)
    }
  }
  update(fixtures,night){
    this.plots.update(fixtures)
    this.chains.update(fixtures)
    this.crossWires.update(fixtures)
    this.stops.update(fixtures)
    const m=this.meshes
    for(const obj of this.batches)obj.count=0
    // Alternate the red lenses on either side of the crossing. Reserve
    // slots before street lighting fills the shared instanced buffer.
    if(fixtures.railSignals&&fixtures.focus)for(const signal of fixtures.railSignals){
      const {crossing:c}=signal
      if(!signal.active||!c.kind||Math.abs(c.x-fixtures.focus.x)>155||Math.abs(c.z-fixtures.focus.z)>155)continue
      const u=(Math.floor(signal.time*2.56)%2?1:-1)*.299
      for(const post of c.posts){
        const x=Math.cos(post.angle),z=Math.sin(post.angle)
        place(m.glow,post.x+x*u-z*.216,2.238,post.z+z*u+x*.216,0,1.126,1.126,1.126,0xff2112,5.52)
      }
    }
    if(fixtures.footSignals&&fixtures.focus)for(const signal of fixtures.footSignals){
      const q=signal.crossing
      if(!signal.active||Math.abs(q.x-fixtures.focus.x)>128||Math.abs(q.z-fixtures.focus.z)>128)continue
      const colour=Math.floor(signal.time*3.13)%2?1.38:5.25
      for(const post of q.posts){
        const d=post.dir*.111
        place(m.glow,post.x-q.dx*d,1.462+q.ground,post.z-q.dz*d,0,.646,.646,.646,0xff2112,colour)
      }
    }
    for(const o of fixtures.objects.values()){
      const ground=o.ground||0
      if(o.liftGate&&o.hp>0){
        drawLift(m,o,ground)
        continue
      }
      const mesh=o.vergePole?(o.street?m.concreteLit:m.concrete):o.baton?m.baton:o.yellowCross?m.yellowCross:o.timberEdge?m.timberEdge:o.pipeEdge?m.pipeEdge:o.greenSlats?m.greenSlats:o.blueSlats?m.blueSlats:o.ironEdge?m.ironEdge:o.schoolFence?m.schoolFence:m[o.kind]
      if(mesh&&mesh.count>=mesh.instanceMatrix.count||!mesh&&o.hp>0)continue
      const width=o.kind==='edging'?(o.width??2.45)/2.45:1
      if(o.hp||!o.fallen){
        if(o.state&&m.glow.count<256){
          const [c,h]=lights[o.state]
          place(m.glow,o.x-o.sin*.21,h+ground,o.z+o.cos*.21,-o.angle,1,1,1,c)
        }
        if(o.kind==='standard'&&!(o.vergePole>0)&&night>.25&&m.glow.count<256){
          place(m.glow,o.x+o.sin*1.65,ground+8.262,o.z-o.cos*1.65,-o.angle,1.05,.29,2.1,0xffcb73,3)
        }
        if(o.kind==='lamp'&&night>.25&&m.glow.count<256){
          place(m.glow,o.x,ground+5.61,o.z,-o.angle,1.59,1.59,1.59,0xffcd6e,2)
        }
        place(mesh,o.x,ground+.028,o.z,-o.angle,width)
        continue
      }
      const t=o.fallen<0?100:fixtures.clock-o.fallen
      if(o.kind==='cone'){
        const speed=clamp(t/.87,0,1),height=clamp(t/.33,0,1),angle=o.direction||0
        const step=(o.kick||.584)*speed*(2-speed)
        const bounce=Math.abs(Math.sin(speed*Math.PI*2))*(1-speed)*.51
        temp.position.set(o.x+Math.sin(angle)*step,ground+.034+.153*height+bounce,o.z+Math.cos(angle)*step)
        temp.rotation.set(0,angle,0)
        temp.rotateX(height*1.824+.48*bounce)
      }else{
        if(t<1.7){
          const pieces=m.shards
          for(let i=0;i<12&&pieces.count<360;i++) {
            const a=i*2.39+o.angle,k=1+i%4
            temp.position.set(o.x+Math.sin(a)*k*t,ground+.08+Math.max(0,1.07+(2+i%4)*t-7*t*t),o.z+Math.cos(a)*k*t)
            temp.rotation.set(a*t*2,a,t*k)
            if(o.kind==='equipment')temp.scale.set(1.33,.81,4.59)
            else if(o.kind==='picket')temp.scale.set(.73,3.48,.5)
            else temp.scale.set(1,1,1.58)
            temp.updateMatrix()
            pieces.setMatrixAt(pieces.count,temp.matrix)
            pieces.setColorAt(pieces.count++,color.set(o.kind==='glass'?0xbacddf:o.kind==='picket'?0x9b7c54:0x544d46))
          }
        }
        if(o.kind==='equipment'||o.kind==='glass'||o.kind==='picket'||o.kind==='chain')continue
        const angle=clamp(t*t*3.86,0,Math.PI*.49)
        temp.position.set(o.x,ground+.052,o.z)
        temp.rotation.set(0,-o.angle,0)
        temp.rotateOnWorldAxis(direction.set(Math.cos(o.direction||0),0,-Math.sin(o.direction||0)),angle)
      }
      temp.scale.set(width,1,1)
      temp.updateMatrix()
      // Falling props overwrite a static slot. A restored cone must replace
      // the fallen transform even when it returns to its original position.
      mesh.fixtureSlots[mesh.count]=undefined
      changedSlot(mesh.instanceMatrix,mesh.count)
      mesh.setMatrixAt(mesh.count++,temp.matrix)
    }
    for(const obj of this.batches)obj.visible=obj.count>0
    if(m.shards.count){
      m.shards.instanceMatrix.needsUpdate=true
      m.shards.instanceColor.needsUpdate=true
    }
  }
}

// Gate geometry shares its pivot, angular motion, extent and articulation
// with liftRay. Each movable kind stays in one instanced draw call.
function drawLift(meshes,o,ground){
  const pitch=Math.atan2(o.armY,o.armX),length=(o.tip-o.pivot)*(o.folding?.5:1)
  function part(mesh,u,y,d,rotation=0,scale=1){
    if(mesh.count>=mesh.instanceMatrix.count)return
    temp.position.set(o.x+o.cos*u-o.sin*d,ground+.028+y,o.z+o.sin*u+o.cos*d)
    temp.rotation.set(0,-o.angle,rotation,'YXZ')
    temp.scale.set(scale,1,1)
    temp.updateMatrix()
    changedSlot(mesh.instanceMatrix,mesh.count)
    mesh.setMatrixAt(mesh.count++,temp.matrix)
  }
  if(o.baton){
    part(meshes.batonBase,0,0,0)
    part(meshes.batonArm,o.pivot,o.postH,0,pitch)
  }else{
    part(meshes.liftPost,o.pivot,0,0)
    part(meshes.liftArm,o.pivot,o.postH,0,pitch,length/3.61)
    if(o.folding)part(meshes.liftArm,o.pivot+length*o.armX,o.postH+length*o.armY,.113,-pitch,length/3.61)
  }
  temp.rotation.order='XYZ'
}
