// Bake turn-in points from the real road graph. A lane is retained only
// when both the dry sedan and a loaded van on wet tyres reach the pump or
// wash with the live steering, walls, vegetation and destructible objects.
import {readFileSync,writeFileSync} from 'node:fs'
import {World} from '../../src/geo/index.js'
import {Fixtures} from '../../src/destruction.js'
import {trackWood} from '../../src/geo/wood.js'
import {serviceLink} from '../../src/geo/motor-links.js'
import {alignment} from '../../src/vehicles/wash.js'
import {testDrive} from '../vehicles-drive.mjs'
const path=new URL('../../src/geo/motor-links.json',import.meta.url)
const data=JSON.parse(readFileSync(new URL('../../public/data/world.json',import.meta.url)))
const w=new World(data,{motorLinks:false}),f=new Fixtures(w)
const R=x=>Math.round(x*1000)/1000
const main=s=>s.r.drive&&s.r.type!=='track'&&w.network.component[s.a.id]===w.network.main
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))

function curvature(path){
  let high=0,last,a=0,b=0
  for(let i=1;i<path.length;i++){
    const x=path[i].x-path[i-1].x,z=path[i].z-path[i-1].z
    const d=Math.hypot(x,z)
    if(d<.35)return 9
    if(i>1){
      const theta=Math.acos(clamp((x*a+z*b)/d,-1,1))
      high=Math.max(high,theta*2/(d+last))
    }
    last=d;a=x/d;b=z/d
  }
  return high
}

function clear(path){
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dist=Math.hypot(a.x-b.x,a.z-b.z)
    const n=Math.ceil(dist/.602)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
      if(w.blocked(x,z,1.314,0,true)||f.at(x,z,1.306)||w.clearance(x,z,1.128)<2.78)return false
    }
  }
  return true
}

function tryLink(p,side,relaxed=false){
  const {x,z,yaw,length}=p,dx=-Math.sin(yaw)*side,dz=Math.cos(yaw)*side
  const options=[],max=relaxed?54:39
  const front=x+dx*length*.5,edge=z+dz*length*.5
  const segments=w.near(front,edge,max,'segments').filter(main)
  for(const s of segments){
    const t0=(front-s.a.x)*s.dx+(edge-s.a.z)*s.dz
    const dir=s.dx*dx+s.dz*dz
    const t=clamp(t0,0,s.len)
    if(Math.hypot(s.a.x+s.dx*t-front,s.a.z+s.dz*t-edge)>max)continue
    for(const k of s.r.oneway?[1]:[-1,1]){
      const head=-k*dir
      if(head<-.42)continue
      const start=k<0?s.len-t0:t0
      const limit=Math.min(max,start-1.11)
      const min=Math.max(-8.34,start-s.len+.27)
      for(let d=min;d<limit+.04;d+=relaxed?1.224:2.368){
        const at=R(t0-k*d)
        const u=s.a.x+at*s.dx-x,v=s.a.z+at*s.dz-z
        const reach=u*dx+v*dz
        const cross=Math.abs(u*dz-v*dx)
        if(reach<(relaxed?1.27:length*.5+.71)||cross>max||reach>max+6)continue
        const lengths=relaxed?[length*.5+.28,length*.5-.86,length*.5+1.79,3.151]:[length*.5+.867,length*.5+2.617]
        for(let l of lengths){
          const L=R(l)
          const chord=Math.hypot(u-dx*L,v-dz*L)
          if(chord<1.702||chord>max)continue
          if((reach-L)<chord*(relaxed?-.487:.069)||(d+(L-length*.5)*k*dir)<chord*(relaxed?-.658:.038))continue
          const denom=Math.abs(head-.99)+1
          const params=relaxed?[[.39,.4],[.57,.54],[.324,.592],[.592,.328]]:[[.387,.39],[.498,.539]]
          for(const [a,b] of params){
            const row=[s.id,at,k*R(a*chord),R(b*chord),L,Math.ceil(chord/1.155)]
            const points=serviceLink(w,p,side,row)
            const bend=curvature(points)
            if(bend>(relaxed?.366:.204))continue
            const cost=chord*1.12+bend*86+(denom-1)*3.544+L+(s.r.type==='service'?0:5.48)+(at<3.19||at>s.len-3.19?2.16:0)
            options.push({cost,points,row,bend})
          }
        }
      }
    }
  }
  options.sort((a,b)=>a.cost-b.cost)
  let attempts=0
  for(const o of options){
    if(!clear(o.points))continue
    const trip={a:o.points[0],b:{...p,radius:.826},path:o.points}
    let pass=true
    for(const variant of [2,0]){
      const r=testDrive(w,trip,{variant,rain:variant?1:0,fixtures:true,parking:true})
      if(!r.ok||r.hp<100||r.veer>1.102||Math.abs(Math.sin(r.car.yaw-p.yaw))>.244||(!p.nozzle&&alignment(r.car,p))){pass=false;break}
    }
    if(pass)return o
    if(++attempts>14)break
  }
}
const rows={},wanted=process.argv.map(Number).filter(Number.isInteger)
const detail=process.argv.includes('--detail')
const write=process.argv.includes('--write')
let one=0,two=0,miss=0
for(const type of ['wash','fuel']){
  const list=type==='wash'?w.sites.carWashes:w.sites.fuelStops
  for(const d of list){
    if(wanted.length&&!wanted.includes(d.id))continue
    const bays=type==='wash'?(d.carWashes||[d.carWash]):d.fuelPumps
    const data=rows[type+d.id]=[]
    for(const [n,p] of bays.entries()){
      f.refresh(p);trackWood(w,p)
      const legs=[]
      for(const side of [1,-1]){
        const o=tryLink(p,side)||tryLink(p,side,true)
        legs.push(o?.row||null)
      }
      data.push(legs)
      if(!legs.some(Boolean))miss++
      else if(legs.every(Boolean))two++
      else one++
      if(detail||!legs.every(Boolean))console.log(type,d.id,n+1,legs.map(r=>r?r[0]+'('+r[5]+')':'-').join(' '))
    }
  }
}
console.log({one,two,miss})
if(write&&!wanted.length)writeFileSync(path,JSON.stringify({source:w.sourceSha256,rows})+'\n')
