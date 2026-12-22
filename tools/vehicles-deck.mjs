// Sweep the actual skinned soles and wheel circles over both directions
// of the three river crossings. Node-side rig check without a GPU.
import {Vector3,Matrix4} from 'three'
import {coffeeLevel,coffeeSteps} from '../src/geo/coffee-pier.js'
import {stage,stageAt} from '../src/geo/landing-stage.js'
import {bankGradient} from '../src/life/shore-watch.js'
import {pierSurface} from '../src/life/pier.js'
import {World} from '../src/geo/index.js'
import {Cast} from '../src/render/people.js'
import {plantOnBridge} from '../src/vehicles/bridge-stance.js'
import {blankScooter,link} from '../src/life/scooter-motion.js'
import {pushBack} from '../src/life/two-wheel.js'
import {cycleDeck} from '../src/life/cycle-deck.js'
import library from '../public/actors-v6.json' with {type:'json'}
import map from '../public/data/world.json' with {type:'json'}

const cast=new Cast(library),world=new World(map),dt=1/30
const {cos,sin,abs}=Math
const coffee=process.argv.includes('--coffee')
const pier=coffee||process.argv.includes('--pier')
const bank=process.argv.includes('--bank')
function slopes(){
  const rows=[]
  const sites=[[391.33,1153.44],[429.423,1178.613],[440.997,1180.73],[599.393,1188.433],[1122.724,1616.244],[1292.923,1781.33],[957.502,444.242]]
  for(const [x,z] of sites){
    const info={}
    world.riverBank(x,z,info)
    const {dx,dz}=bankGradient(info.a,info.b,x,z),grade=Math.hypot(dx,dz)
    for(const angle of [0,.82,Math.PI*.5]){
      const c=(dx*cos(angle)-dz*sin(angle))/grade,s=(dx*sin(angle)+dz*cos(angle))/grade
      const at=t=>({x:x+c*t,z:z+s*t})
      rows.push({c,s,at,grade,begin:-1.36/grade,end:.65/grade,id:'shore '+x+' '+angle})
    }
  }
  return rows
}
const decks=coffee?[{...coffeeSteps.stairs,at:u=>coffeeSteps.stairs.at(u,0),
  id:'coffee',begin:.25,end:7.825}]:bank?slopes():pier?[{at:d=>stageAt(0,d),c:stage.s,s:-stage.c,id:'landing',begin:stage.foot-.5,end:stage.high-.4},
  {at:d=>stageAt(stage.spans[0],d),c:stage.s,s:-stage.c,id:'ramp',begin:-8.05,end:stage.back+.5}]:
  world.sites.riverBridges.filter(b=>b.walk)
const surface=coffee?(x,z)=>coffeeLevel(x,z,true)??0:bank?(x,z)=>world.riverBank(x,z):pier?pierSurface:(x,z)=>world.walkSurface(x,z)
const corrected=!process.argv.includes('--flat'),trace=process.argv.includes('--detail')
const timings=[],poses=[],shoes=[],tyres=[],wrists=[]
const pos=new Vector3()
function stats(values){
  if(!values.length)return []
  values.sort((a,b)=>a-b)
  return [0,.01,.05,.5,.95,.99,.999999].map(f=>+values[Math.floor(values.length*f)].toFixed(5))
}

function soleIndices({rig,bones}){
  const keep=[]
  const a=rig.geometry.attributes.skinIndex,tr=new Matrix4()
  for(const foot of [bones.footR,bones.footL]){
    const id=rig.skeleton.bones.indexOf(foot)
    tr.copy(foot.matrixWorld).invert().multiply(rig.matrixWorld)
    for(let i=0;i<a.count;i++){
      if(a.getX(i)!==id&&a.getY(i)!==id)continue
      rig.getVertexPosition(i,pos)
      if(pos.applyMatrix4(tr).y<-.094)keep.push(i)
    }
  }
  return keep
}
function clearance(rig,soles){
  let low=Infinity
  for(const i of soles){
    rig.getVertexPosition(i,pos)
    pos.applyMatrix4(rig.matrixWorld)
    low=Math.min(low,pos.y-surface(pos.x,pos.z))
  }
  return low
}
function wheels(s){
  const motor=s.kind==='motorcycle',go=s.kind==='scooter'
  const u=sin(s.yaw),v=-cos(s.yaw)
  const back=pushBack(s),right=(1-s.mount)*s.side*.51
  const x=s.x-back*u-right*v,z=s.z-back*v+right*u
  const pitch=corrected?s.rimGrade??s.grade:s.grade
  const center=s.ground+.017+(corrected?s.rimLift??s.deckLift:s.deckLift)
  const result=[]
  for(const sign of [-1,1]){
    const r=go?sign>0?.15:.13:motor?.33:.342
    const d=go?sign>0?.451:-.432:motor?sign>0?.738:-.707:sign>0?.536:-.52
    const axle=d*cos(pitch)-r*sin(pitch),y=center+d*sin(pitch)+r*cos(pitch)
    let low=Infinity
    for(let i=-110;i<=110;i++){
      const a=i/72,t=axle+sin(a)*r
      const h=surface(x+t*u,z+t*v)
      low=Math.min(low,y-r*cos(a)-h)
    }
    result.push(low)
  }
  return result
}

const modelsToProbe=['hero','passenger','officer','runner','go','city','trail','road','classic','enduro']
for(const model of coffee||bank?modelsToProbe.slice(0,4):pier?modelsToProbe.slice(0,7):modelsToProbe){
  const person={
    hero:{role:'Даня'},passenger:{appearance:'Соня'},officer:{police:true,unit:'dps'},runner:{variant:17}
  }[model]
  const actorFeet=[],wheelsAt=[],handError=[]
  const fast=model==='runner'
  for(const b of decks)for(const dir of [-1,1]){
    if(bank&&b.grade>.85&&model!=='hero')continue
    const n={...person||{role:'Даня'},x:0,z:0,yaw:Math.atan2(b.c*dir,-b.s*dir),
      speed:fast?4.35:1.52,hp:100,ground:0,seatLOD:0,gesture:'walk'}
    const actor=cast.create(n)
    const {rig,bones}=actor.userData
    const unit=person?null:blankScooter(n,1,model)
    if(unit){
      const onFoot=unit.kind!=='motorcycle'
      link(unit,n,{walking:onFoot})
      unit.speed=n.speed=onFoot?1.52:6
      unit.footDown=0
      n.gesture=onFoot?'walk':'idle'
    }
    let indices
    actor.userData.seed=.6
    actor.userData.phase=0
    const begin=pier||bank?b.begin:b.first?-b.first+1:b.length*.5-6,end=pier||bank?b.end:b.first?-1.38:b.length*.5+6
    for(let i=0;i*n.speed*dt<end-begin;i++){
      const offset=dir>0?begin+i*n.speed*dt:end-i*n.speed*dt
      Object.assign(n,b.at(offset))
      n.ground=world.floor(n.x,n.z)
      if(unit){
        Object.assign(unit,{x:n.x,z:n.z,ground:n.ground})
        const t=performance.now()
        cycleDeck(world,unit)
        poses.push(performance.now()-t)
        const test=wheels(unit)
        if(!corrected)unit.rimGrade=unit.rimLift=undefined
        tyres.push(...test);wheelsAt.push(...test)
        if(trace&&(Math.min(...test)<-.015||Math.max(...test)>.019))console.log(JSON.stringify({model,id:b.id,dir,frame:i,offset,
          wheel:test,grade:unit.grade,angle:unit.rimGrade,lift:unit.rimLift,ground:n.ground}))
      }
      cast.pose(actor,n,i*dt,dt)
      if(unit?.mount>0)continue
      const hand=unit?bones.handR.getWorldPosition(new Vector3()):null
      if(corrected){
        const t=performance.now()
        plantOnBridge(world,actor,n,dt)
        timings.push(performance.now()-t)
      }
      actor.updateMatrixWorld(true)
      if(hand){
        const error=bones.handR.getWorldPosition(pos).distanceTo(hand)
        handError.push(error);wrists.push(error)
      }
      rig.skeleton.update()
      indices??=soleIndices(actor.userData)
      const low=clearance(rig,indices)
      if(!Number.isFinite(low))throw Error('Missing sole or nonfinite IK')
      actorFeet.push(low);shoes.push(low)
      if(trace&&(low<-.021||low>.12&&!fast))
        console.log(JSON.stringify({model,id:b.id,dir,frame:i,offset,low,lift:actor.userData.bridge?.lift}))
    }
    cast.dispose(actor)
  }
  const summary={model,soles:stats(actorFeet),wrists:stats(handError),tyres:stats(wheelsAt)}
  console.log(JSON.stringify(summary))
}
console.log(JSON.stringify({corrected,poses:shoes.length,wheels:tyres.length,grips:wrists.length,
  soles:stats(shoes),tyres:stats(tyres),wrists:stats(wrists),footMs:stats(timings),rimMs:stats(poses)}))

if(corrected&&(Math.min(...shoes)<-.02||Math.min(...tyres)<-.012||Math.max(...tyres)>.012||
   Math.max(...wrists)>.004))process.exitCode=1
