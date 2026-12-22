// Sweep actual wheel contact patches over every OSM lane on the three
// road bridges. Independently collect the geometry emitted for overhead
// wires. A missing span must not be hidden by a collector's own metadata.
import {World} from '../src/geo/index.js'
import {vehicleWidth} from '../src/life/math.js'
import {canFit} from '../src/life/traffic.js'
import {specFor} from '../src/vehicles/handling.js'
import {roadPose,deckLocal} from '../src/vehicles/deck.js'
import {transitLines,wireAnchor} from '../src/life/transit.js'
import {collectorTip} from '../src/vehicles/collectors.js'
import {trolleyWires} from '../src/vehicles/wires.js'
import {blankScooter} from '../src/life/scooter-motion.js'
import {cycleDeck} from '../src/life/cycle-deck.js'
import {ridingZone} from '../src/life/scooter-map.js'
import map from '../public/data/world.json' with {type:'json'}

const w=new World(map),detail=process.argv.includes('--detail')
const bodies=[
  {variant:0,cab:true},{variant:0,model:'executive'},{variant:1,model:'touring'},{variant:2,model:'bread'},
  {variant:2,model:'tipper'},{variant:3,police:true},{variant:4,transit:true},
  {variant:4,transit:true,bus:true,shortBus:true,routeNumber:'2А'}
]
function* lanes(b){
  for(const id of b.ways){
    const road=w.roads[id],p=road.p
    const l=Math.hypot(p[2]-p[0],p[3]-p[1]),u=(p[2]-p[0])/l,v=(p[3]-p[1])/l
    const n=road.lanes||1
    for(let i=0;i<n;i++){
      const lateral=road.width*((i+.5)/n-.5)
      const dir=!road.oneway&&lateral<0?-1:1
      function at(t){
        const p0=dir>0?0:2
        return {x:p[p0]+u*dir*t-v*lateral,z:p[p0+1]+v*dir*t+u*lateral,yaw:Math.atan2(dir*u,-dir*v)}
      }
      yield {l,at,id,index:i,walk:!road.drive}
    }
  }
}

function wires(b){
  const spans=[]
  function add(x,y,z,a,h,c){
    const u=a-x,v=c-z,j=h-y
    spans.push({x,y,z,u,v,j,l:u*u+v*v+j*j})
  }
  const batch={box(){},strip(t,x,z,a,b,r,y){if(r<.04)add(x,y,z,a,y,b)},quad(t,a,b,c,d){
    if(a[1]!==b[1]||Math.hypot(a[0]-b[0],a[2]-b[2])>.033)return
    add((a[0]+b[0])/2,a[1],(a[2]+b[2])/2,(c[0]+d[0])/2,c[1],(c[2]+d[2])/2)
  }}
  const center=b.at(b.length*.5)
  for(const s of w.near(center.x,center.z,b.length,'segments'))trolleyWires({world:w,use:()=>batch},s)
  function distance(x,y,z){
    let best=1e6
    for(const s of spans){
      const dx=x-s.x,dy=y-s.y,dz=z-s.z
      const t=Math.max(0,Math.min(1,(dx*s.u+dy*s.j+dz*s.v)/s.l))
      best=Math.min(best,Math.hypot(dx-s.u*t,dy-s.j*t,dz-s.v*t))
    }
    return best
  }
  return distance
}

for(const b of Object.values(w.sites.roadBridges)){
  const batch={bridge:b.name,all:0,blocked:0,deck:0,wheelError:0,bike:0,bikeError:0,dismount:0,
    wires:0,rodError:0,miss:0,height:0,roll:0,grade:0,lines:{}}
  for(const lane of lanes(b)){
    for(let i=-6;i<lane.l+6;i+=.41){
      const p=lane.at(i)
      if(!w.roadDeck(p.x,p.z)&&i>=0&&i<=lane.l)batch.deck++
      if(!lane.walk)for(const body of bodies){
        const c={...body,...p},u=Math.sin(c.yaw),v=Math.cos(c.yaw)
        roadPose(w,c)
        const spec=specFor(c),half=vehicleWidth(c)*.5-.343*spec.wheel
        batch.all++
        if(!canFit(w,c,c,c.yaw)){
          batch.blocked++
          if(detail&&batch.blocked<7)console.error('blocked',b.name,lane.id,lane.index,i,c.variant,c.model)
        }
        for(const z of spec.axles||[-spec.span*.5,spec.span*.5]){
          for(const x of [-half,half]){
            const wheel=deckLocal({x,y:0,z},c)
            const ground=b.height(c.x+wheel.x*v-wheel.z*u,c.z+wheel.x*u+wheel.z*v)
            const error=Math.abs((c.ground||0)+wheel.y-ground)
            if(detail&&error>batch.wheelError&&error>.023)console.error('wheel',b.name,lane.id,lane.index,i,c.variant,c.model,error)
            batch.wheelError=Math.max(batch.wheelError,error)
          }
        }
        batch.height=Math.max(batch.height,c.ground||0)
        batch.roll=Math.max(batch.roll,Math.abs(c.crossfall||0))
        batch.grade=Math.max(batch.grade,Math.abs(c.grade||0))
      }
      for(const model of lane.walk?['city','go']:['road']){
        const s=blankScooter({...p,ground:w.floor(p.x,p.z)},'trial',model)
        s.mount=1
        cycleDeck(w,s)
        batch.bike++
        if(ridingZone(w,s).block&&i>1&&i<lane.l-1){
          batch.dismount++
          if(detail&&batch.dismount===1){
            const scopes=w.near(p.x,p.z,10,'segments').filter(q=>q.r.name||q.r.type==='steps').map(q=>q.r.name||q.r.type)
            console.error('zone',b.name,lane.id,i,p.x,p.z,s.ground,[...new Set(scopes)],w.steps(p.x,p.z))
          }
        }
        const y=s.ground+(s.rimLift??s.deckLift)+.016
        const error=Math.abs(w.walkSurface(p.x,p.z)-y)
        batch.bikeError=Math.max(batch.bikeError,error)
      }
    }
  }
  const distance=wires(b)
  for(const line of transitLines)for(const section of line.sections){
    const middle=section.start+section.len*.5
    const m=wireAnchor(w,line,middle)
    if(Math.hypot(m.x-b.x,m.z-b.z)>b.length)continue
    for(let at=section.start;at<section.start+section.len;at+=.66){
      const c={...wireAnchor(w,line,at),line,at,variant:4,transit:true}
      if(w.roadDeck(c.x,c.z)!==b)continue
      roadPose(w,c)
      const u=Math.sin(c.yaw),v=Math.cos(c.yaw)
      for(const side of [-1,1]){
        const pivot={x:side*.264,y:3.22,z:-.58}
        const tip=collectorTip(w,c,side,pivot)
        const error=Math.abs(Math.hypot(tip.x-pivot.x,tip.y-pivot.y,tip.z-pivot.z)-6.644)
        batch.rodError=Math.max(batch.rodError,error)
        const p=deckLocal(tip,c)
        const miss=distance(c.x+p.x*v-p.z*u,(c.ground||0)+p.y+.034+.015,c.z+p.x*u+p.z*v)
        if(detail&&miss>.007&&miss>batch.miss)console.error('wire',line.ref,c.x,c.z,miss)
        batch.wires++
        batch.lines[line.ref]=(batch.lines[line.ref]||0)+1
        batch.miss=Math.max(batch.miss,miss)
      }
    }
  }
  console.log(JSON.stringify(batch))
}
