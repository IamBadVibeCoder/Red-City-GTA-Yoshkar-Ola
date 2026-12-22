import {crossingPosts} from './geo/street-marks.js'
import {track,practiceCones} from './geo/training.js'
import {setupLift,moveLift,liftHit,liftRay} from './lift.js'
import {streetlightStations,streetlightOffset} from './geo/standard.js'
import {bridgePosts} from './geo/bridge-posts.js'
import {vehicleLength,vehicleWidth} from './life/math.js'
import scene from './render/uraeva.json' with {type:'json'}
import {along,dist} from './geo/index.js'
import {signalAt} from './life/signals.js'

// Width, depth, height, durability; dimensions match the render meshes.
export const specs={
  cone:[.336,.336,.584,7],
  blueCart:[1.315,1.053,1.336,84],rustCart:[1.315,1.053,1.336,84],dumpster:[1.315,1.053,1.336,84],domed:[1.347,1.113,1.478,93],recycle:[1.046,1.01,1.359,72],
  equipment:[1.597,.928,1.09,108],
  stoneBin:[.604,.604,.901,79],
  cycleRack:[2.24,.606,.742,43],
  edging:[2.45,.085,.65,31],
  chain:[2.365,.218,.884,33],
  picket:[2.45,.104,1.53,43],
  standard:[.28,.28,8.52,110],sign:[.39,.24,2.7,30], light:[.39,.32,3.8,65], lamp:[.3,.3,5.9,82],
  bench:[1.9,.61,1,62], fence:[2.45,.14,1.03,45], glass:[1.9,.08,1.82,18],
  barrier:[3.85,.22,1.13,38], stop:[.44,.33,3,44], bin:[.55,.55,1,24]
}
const fixtureKey=(kind,q)=>kind+'_'+Math.round(q.x*10)+'_'+Math.round(q.z*10)
// The closest centreline can belong to a narrow side road. Test
// against the full widths of the intersecting streets before placing
// a signal, using the same single spatial query as a nearest lookup.
function roadway(world,x,z,span=null,approach=null,margin=.12){
  for(const s of world.near(x,z,18,'segments')){
    if(!s.r.drive)continue
    // A long trolleybus sweeps inside the corner even when all wheels
    // are on asphalt. Reserve the elbow beside a crossing side street.
    const junction=approach&&Math.abs(approach.dx*s.dx+approach.dz*s.dz)<.72
    const d=Math.max(1.58,s.r.width*.5+(junction?1.34:span?.27:margin))
    for(let i=span?-1:0;i<=(span?1:0);i++){
      const u=x-s.a.x+(span?span.dx*1.225*i:0)
      const v=z-s.a.z+(span?span.dz*1.225*i:0)
      const t=Math.max(0,Math.min(s.len,u*s.dx+v*s.dz))
      if((u-t*s.dx)**2+(v-t*s.dz)**2<d*d)return true
    }
  }
  return false
}

// Map pins belong at their surveyed locations. Move only the arriving
// pedestrian, once nearby signs, bins and fences have been streamed in.
export function clearArrival(g,atStop=false){
  const {player:p,world:w,fixtures}=g
  if(p.car||p.ground>2.65)return
  const obstacle=fixtures.at(p.x,p.z,atStop?.56:.28)
  const stop=atStop||obstacle?.kind==='stop'
  const inLane=(x,z)=>roadway(w,x,z,null,null,.57)
  if(!obstacle&&(!stop||!inLane(p.x,p.z)&&!w.blocked(p.x,p.z,.52,p.ground))&&g.open(p.x,p.z))return
  // Start parallel to the kerb, so a nearby pole does not push us out
  // into traffic or across the street. Leave room for a first step.
  const road=w.nearest(p.x,p.z,24,s=>s.r.drive)
  const yaw=road?Math.atan2(road.s.dx,-road.s.dz):0
  let fallback
  for(const d of [1.12,1.64,2.2,3,4,5.4,7,9,12]){
    for(let i=0;i<32;i++){
      const a=yaw+(i%2)*Math.PI+(i>>1)*Math.PI/16
      const x=p.x+Math.sin(a)*d,z=p.z-Math.cos(a)*d
      if(fixtures.at(x,z,.56)||w.blocked(x,z,.52,p.ground)||!g.open(x,z))continue
      if(inLane(x,z)){
        fallback??={x,z}
        continue
      }
      p.x=x;p.z=z;p.ground=w.floor(x,z,p.ground)
      return
    }
  }
  if(fallback)Object.assign(p,fallback,{ground:w.floor(fallback.x,fallback.z,p.ground)})
}

function intersects(o,x,z,r) {
  if(o.liftGate)return liftHit(o,x,z,r)
  const d=specs[o.kind],a=x-o.x,b=z-o.z
  const dx=Math.max(0,Math.abs(a*o.cos+b*o.sin)-(o.width??d[0])*.5)
  const dz=Math.max(0,Math.abs(b*o.cos-a*o.sin)-d[1]*.5)
  return dx*dx+dz*dz<r*r
}
// The broad phase already intersected the footprint. A shot through
// the gap above or below the chain should continue into the street.
function rayChain(half,local,velocity,near,far){
  const [x,y,z]=local,[u,v,w]=velocity
  let a,b,distance=Infinity
  function clip(p,k,r){
    if(Math.abs(k)<1e-6)return Math.abs(p)<=r
    const l=(-r-p)/k,t=(r-p)/k
    a=Math.max(a,Math.min(l,t))
    b=Math.min(b,Math.max(l,t))
    return a<=b
  }
  for(const post of [-half,half]){
    a=near
    b=far
    if(clip(x-post,u,.112)&&clip(z,w,.112))distance=Math.min(distance,a)
  }
  // Clip against eight short inclined links, following the visible sag.
  for(let i=0;i<8;i++){
    const t=(i-3.5)/4,grade=.688*t/half
    const h=.431+.344*(t*t+.015625)
    const p=x-half*t
    a=near
    b=far
    if(clip(p,u,half/8+.032)&&clip(z,w,.057)&&clip(y-h-p*grade,v-u*grade,.057)){
      distance=Math.min(distance,a)
    }
  }
  return distance
}
export function rayBox(o,origin,dir,range) {
  if(o.liftGate)return liftRay(o,origin,dir,range)
  const size=specs[o.kind]
  const x=origin.x-o.x,z=origin.z-o.z
  const local=[x*o.cos+z*o.sin,origin.y-(o.ground||0)-size[2]/2-(o.kind==='glass'?.21:0),z*o.cos-x*o.sin]
  const direction=[dir.x*o.cos+dir.z*o.sin,dir.y,dir.z*o.cos-dir.x*o.sin]
  let near=0,far=range
  for(let i=0;i<3;i++){
    const half=(i===0?o.width??size[0]:size[3-i])*.5+.036,p=local[i],delta=direction[i]
    if(Math.abs(delta)<.00001){if(Math.abs(p)>half)return Infinity;continue}
    const a=(-half-p)/delta,b=(half-p)/delta
    near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b))
    if(near>far)return Infinity
  }
  if(o.kind==='chain'){
    local[1]+=size[2]*.5
    return rayChain(o.width*.5,local,direction,near,far)
  }
  return near
}
export class Fixtures {
  objects=new Map()
  lifts=[]
  history=new Map()
  changed=0
  clock=0
  constructor(world,onImpact=()=>{}){
    this.world=world
    this.onImpact=onImpact
  }
  snapshot(){return [...this.history].slice(-256)}
  restore(entries=[]){
    this.history=new Map(entries)
    this.focus=null
    this.setPieces=null
    this.objects.clear()
    this.lifts.length=0
    this.changed++
  }
  refresh(p) {
    if(this.focus&&dist(this.focus,p)<22)return
    this.focus={x:p.x,z:p.z}
    const next=new Map(),w=this.world
    const put=(kind,q,angle=0,signal=null,saveKey=null)=>{
      if(dist(p,q)>(q.bridgeLamp?480:142))return
      const id=saveKey??fixtureKey(kind,q)
      const {x,z}=kind==='light'&&w.approachSignals?.[id]||q
      if(kind!=='stop'&&w.onTurnPad?.(x,z,.35))return
      if(this.objects.has(id)){next.set(id,this.objects.get(id));return}
      // Procedural frontages occasionally cross a siding. Check the full
      // width of a panel, leaving the adjacent footway and station intact.
      if(w.rail&&(kind==='fence'||kind==='picket'||kind==='lamp'||kind==='standard')&&
        w.rail(x,z,kind==='fence'||kind==='picket'?1.31:.511))return
      if(kind!=='picket'&&kind!=='glass'&&(w.blocked(x,z,.12)||w.riverBank?.(x,z)<-.08))return
      const hp=this.history.get(id)??specs[kind][3]
      const deck=w.roadDeck?.(x,z)
      const ground=deck?deck.height(x,z):0
      const o={id,x,z,ground,kind,angle,hp,signal,street:q.street,width:q.width,sin:Math.sin(angle),cos:Math.cos(angle),fallen:hp<=0?-1:0}
      if(q.vergePole)o.vergePole=q.vergePole
      if(q.baton)o.baton=true
      if(q.yellowCross)o.yellowCross=true
      if(q.timberEdge)o.timberEdge=true
      if(q.pipeEdge)o.pipeEdge=true
      if(q.greenSlats)o.greenSlats=true
      if(q.blueSlats)o.blueSlats=true
      if(q.ironEdge)o.ironEdge=true
      if(q.schoolFence)o.schoolFence=true
      if(q.liftGate)setupLift(o,q)
      if(q.bridgeLamp){o.bridgeLamp=q.bridgeLamp;o.crossWire=q.crossWire}
      next.set(id,o)
    }
    if(w.sites?.academic?.fence&&Math.abs(p.x-29)<229&&Math.abs(p.z-359)<220){
      for(const q of w.sites.academic.fence.panels)put('chain',q,q.angle)
    }
    if(w.layers?.liftGates){
      for(const gate of w.near(p.x,p.z,146,'liftGates'))put('barrier',gate,gate.angle)
      for(const crossing of w.sites.railCrossings??[]){
        for(const arm of crossing.arms)put('barrier',arm,arm.angle)
      }
    }else{
      if(w.sites?.baton)put('barrier',w.sites.baton,w.sites.baton.angle)
      if(w.sites?.kokshayGate)put('barrier',w.sites.kokshayGate,w.sites.kokshayGate.angle)
    }
    if(w.sites?.training&&Math.abs(p.x-track.x-51)<224&&Math.abs(p.z-track.z-25)<196){
      for(const q of practiceCones)put('cone',q,track.angle)
    }
    for(const q of bridgePosts(w))put('standard',q,q.angle)
    for(const q of w.sites?.bikeRacks||[])if(dist(q,p)<142)put('cycleRack',q,q.angle)
    if(w.layers?.yardBins)for(const q of w.near(p.x,p.z,146,"yardBins"))put(q.kind,q,q.angle)
    if(w.layers?.courtRails)for(const panel of w.near(p.x,p.z,146,'courtRails'))
      put(panel.tall?'fence':'edging',panel,panel.angle)
    if(w.layers?.plotFence)for(const panel of w.near(p.x,p.z,146,'plotFence')){
      if(dist(p,panel)<=142)put('picket',panel,panel.angle)
    }
    for(const [type,x,,z,,,,angle] of scene.set){
      if(type==='post')put('standard',{x,z},angle)
      if(type==='bench')put('bench',{x,z},angle)
    }
    for(const d of w.near(p.x,p.z,150,'doors')){
      if(!d.tenants.length||d.stairs||d.noGlass||d.id===213&&d.b?.id===372)continue
      put('glass',{x:d.x+d.nx*.327,z:d.z+d.nz*.327},Math.atan2(-d.nx,d.nz))
    }
    for(const [field,type] of [['benches','bench'],['crossings','sign'],['lights','light'],['stops','stop']]){
      for(const q of w.near(p.x,p.z,150,field)){
        if(dist(p,q)>155)continue
        // A stop can be mapped to the back of a long shelter (Петрова).
        // Keep its sign at the roadside, facing the correct carriageway.
        const n=w.nearest(q.x,q.z,type==='stop'?24:20)
        const yaw=n?Math.atan2(n.s.dx,-n.s.dz):0
        if(type==='bench'){ put(type,q,q.angle??yaw+Math.PI/2);continue }
        if(!n)continue
        const sign=type==='sign'&&(w.sites?.parkway?.signs.get(q)||w.sites?.chavaynAlley?.signs.get(q)||w.sites?.leninaSigns?.get(q))
        if(sign){put(type,sign,sign.angle,q);continue}
        const offset=n.s.r.width*.5+.65
        // A post beside one road can fall in the middle of a second road at
        // a junction. Slide it along the pavement to a free shoulder.
        const roadside=(kind,t,d,preferred)=>{
          for(const shift of [0,-1.7,1.7,-3.6,3.6,-6.7,6.7,-9.5,9.5,-12.4,12.4,-15.4,15.4]){
            const point=!shift&&preferred?preferred:along(n.s,t+shift,d)
            if(w.blocked(point.x,point.z,.32))continue
            if(roadway(w,point.x,point.z))continue
            const signs=kind==='sign'&&crossingPosts(w,q,roadway)
            if(signs?.length){
              const key='sign_'+Math.round(point.x*10)+'_'+Math.round(point.z*10)
              put(kind,signs[0],signs[0].angle,q,key)
              if(signs[1])put(kind,signs[1],signs[1].angle,q,key+'_left')
            }else put(kind,point,yaw,q)
            return true
          }
        }
        const side=type==='stop'&&(q.z-n.z)*n.s.dx-(q.x-n.x)*n.s.dz<0?-1:1
        const posts=type==='stop'&&w.sites?.stopPosts57?.get(q)
        const preferred=type==='stop'&&n.d>=offset&&n.d<=20?q:null
        const placed=roadside(type,n.t-(type==='light'?4:0),side*offset,posts?.sign||preferred)
        // A signal on a narrow connector between two carriageways may
        // only fit on the outer pavement of the wider road.
        if(!placed&&type==='light')roadside(type,n.t-4,offset+3.45)
        if(type==='stop')roadside('bin',n.t+1.6,side*(offset+.4),posts?.bin)
      }
    }
    for(const s of w.near(p.x,p.z,150,'segments')){
      if(!s.r.drive||s.r.bridge||s.r.passage||s.len<6)continue
      const yaw=Math.atan2(s.dx,-s.dz)
      if(s.r.type==='service'||s.r.type==='track')continue
      for(const at of streetlightStations(s)){
        const q=along(s,at,streetlightOffset(s,at))
        if(dist(q,p)>151)continue
        const lane=w.nearest(q.x,q.z,12)
        if(lane&&lane.d>lane.s.r.width*.5+.32){
          const key=s.vergePoles?.get(at)
          if(key){
            q.vergePole=key
            q.street=key<0
            put('standard',q,yaw-Math.sign(key)*Math.PI*.5)
          }else if(s.r.width>=7.6){
            if(s.r.name==='бульвар Ураева'&&scene.lights.some(c=>dist(c,q)<14.6))continue
            q.street=true
            put('standard',q,yaw-(s.id%2?1:-1)*Math.PI*.5,null,s.poleKeys?.[at])
          }else put('lamp',q,yaw,null,s.poleKeys?.[at])
        }
      }
      if(s.len>=24&&s.id%4===0&&!s.r.bareVerge){
        for(let i=0;i<4;i++){
          const t=6+i*2.52,d=s.r.width*.5+.55,fit=s.fenceFit
          const q=fit?along(s,t+fit.along,d+fit.across):along(s,t,d)
          if(dist(q,p)>144)continue
          if(!roadway(w,q.x,q.z,s))put('fence',q,yaw+Math.PI/2,null,fit?fixtureKey('fence',along(s,t,d)):null)
        }
      }
    }
    if(this.setPieces)for(const item of this.setPieces)put(item.kind,item,item.angle)
    this.objects=next
    this.lifts.length=0
    for(const o of next.values())if(o.liftGate)this.lifts.push(o)
    // Include the bumper and corners of every rotated obstacle in each
    // 16 m cell. No centre-only lookup at the cell boundary.
    const sectors=this.sectors=new Map()
    if(next.size>=64)for(const o of next.values()){
      for(let i=Math.floor((o.x-5)/16);i<=Math.floor((o.x+5)/16);++i)
        for(let j=Math.floor((o.z-5)/16);j<=Math.floor((o.z+5)/16);++j){
          const key=i*10000+j
          if(!sectors.has(key))sectors.set(key,[])
          sectors.get(key).push(o)
        }
    }
    this.changed++
  }
  colliders(x,z){
    if(!this.sectors||this.objects.size<64)return this.objects.values()
    return this.sectors.get(Math.floor(x/16)*10000+Math.floor(z/16))||[]
  }
  at(x,z,r=.32) {
    for(const o of this.colliders(x,z)){
      const limit=o.liftGate?4.7:3
      if(o.hp<=0||o.kind==='glass'||o.kind==='cone'||Math.abs(o.x-x)>limit||Math.abs(o.z-z)>limit)continue
      if(intersects(o,x,z,r))return o
    }
    return null
  }
  trace(origin,dir,distance) {
    let result=null
    for(const o of this.objects.values()){
      if(o.hp<=0)continue
      const d=rayBox(o,origin,dir,distance)
      if(d<distance)result={o,d:distance=d}
    }
    return result
  }
  damage(o,amount,dir,vehicle=null,shooter=null) {
    if(o.hp<=0)return false
    o.hp=Math.max(0,o.hp-amount)
    this.history.set(o.id,o.hp)
    if(this.history.size>512)this.history.delete(this.history.keys().next().value)
    if(o.hp===0){
      if(o.kind==='chain')this.chainDamage=this.changed+1
      if(o.kind==='picket')this.brokenAt=this.clock
      o.fallen=this.clock+.001
      o.direction=Math.atan2(dir.x,dir.z)
    }
    this.changed++
    this.onImpact(o,dir,vehicle,shooter)
    return o.hp===0
  }
  resetCones(){
    for(const id of this.history.keys())if(id.startsWith('cone_'))this.history.delete(id)
    for(const o of this.objects.values())if(o.kind==='cone'){
      o.fallen=0;o.hp=specs.cone[3]
    }
    this.changed++
  }
  vehicle(car,x,z,yaw,speed) {
    const sign=speed<0?-1:1, v=Math.abs(speed)
    const dir={x:sign*Math.sin(yaw),z:-sign*Math.cos(yaw)}
    const r=vehicleWidth(car)*.485,front=vehicleLength(car)*.5-r*.801
    for(const o of this.colliders(x,z)){
      if(o.hp===0||Math.abs(o.x-x)>5||Math.abs(o.z-z)>5)continue
      if(o.kind==='cone'){
        // A flexible cone falls away at walking speed, in either gear.
        const u=(o.x-x)*dir.x+(o.z-z)*dir.z,w=(o.z-z)*dir.x-(o.x-x)*dir.z
        const a=Math.max(0,Math.abs(u)-vehicleLength(car)*.5),b=Math.max(0,Math.abs(w)-vehicleWidth(car)*.5)
        if(a*a+b*b<.17**2&&v>.03){
          o.kick=Math.min(2.94,.436+v*.283)
          this.damage(o,o.hp,dir,car)
        }
        continue
      }
      if(!intersects(o,x+dir.x*front,z+dir.z*front,r)&&!intersects(o,x,z,r)&&
        (front<1.85||!intersects(o,x+dir.x*front*.5,z+dir.z*front*.5,r)))continue
      if(v<1.6||this.clock<(o.again??0))return true
      o.again=this.clock+.27
      if(!this.damage(o,v*v*1.72,dir,car))return true
      car.speed*=o.kind==='glass'?.99:.86
    }
    return false
  }
  senseLifts(dt,life){
    this.railSignals=life.railSignals
    this.footSignals=life.footSignals
    for(const o of this.lifts)if(o.hp>0)moveLift(o,dt,life)
  }
  tick(dt,life){
    this.clock+=dt
    this.senseLifts(dt,life)
    for(const o of this.objects.values()){
      if(o.hp>0&&o.kind==='light')o.state=signalAt(life.time,o.signal)
    }
  }
}
