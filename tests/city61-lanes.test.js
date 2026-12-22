import assert from 'node:assert/strict'
import test from 'node:test'
import {w,dist,stream,fixtures,walkers,open,headroom,along,planTurn,driveable} from '../tools/city41/access-core.mjs'

// Load the module after access-core exposes the private planner in memory.
const {makeCar}=await import('../src/life/traffic.js')
const {lotClear,laneAt,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')

import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {forestTile} from '../src/geo/wood.js'
import plants from '../src/geo/eshpaya-gardens61.json' with {type:'json'}

const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)},time:1,random:()=>.6}

import {edge} from '../src/geo/blocks.js'
const streets=[24737, 24738, 24739, 24740, 24741, 24742, 75423, 75424, 75425, 75426, 75412, 1740, 83752, 83753, 83754, 83755, 12161, 12162, 12105, 12106, 12135, 10162, 10163, 10164, 75421, 75422, 21355, 21356, 21357, 9098, 24636, 24637, 24638, 82830, 82831, 82832, 12277, 12278, 10165]
const park=w.sites.eshpayaParking

function* sweep(points,s,dir,next,sign){
  let last
  for(const [i,p]of points.entries()){
    const a=points[i-1]||{x:p.x-dir*s.dx,z:p.z-dir*s.dz}
    const b=points[i+1]||{x:p.x+sign*next.dx,z:p.z+sign*next.dz}
    const yaw=p.yaw??Math.atan2(b.x-a.x,a.z-b.z)
    if(!last)yield {...p,yaw}
    else{
      const n=Math.max(1,Math.ceil(dist(p,last)/.1))
      const turn=Math.atan2(Math.sin(yaw-last.yaw),Math.cos(yaw-last.yaw))
      for(let j=1;j<=n;j++){
        const f=j/n
        yield {x:last.x+f*(p.x-last.x),z:last.z+f*(p.z-last.z),yaw:last.yaw+f*turn}
      }
    }
    last={...p,yaw}
  }
}

test('Оба узких проезда Эшпая у перекрёстков сохраняют места для поворота',()=>{
  const s=w.segments
  assert.equal(s[24738].r.width,2.78)
  assert.equal(s[75422].r.width,2.58)
  for(const dir of [-1,1])assert.ok(dist(laneAt(s[75422],5,dir),along(s[75422],5))<.001)
  assert.equal(s[24738].b,s[24739].a)
  assert.equal(s[75421].b,s[75422].a)
  assert.equal(s[75422].b,s[10163].b)
  assert.equal(s[24739].b,s[84085].b)
  assert.equal(s[75424].b,s[92749].b)
  assert.equal(s[75426].a,s[75425].b)
})

test('Оба направления во дворах Эшпая и перед гимназией доступны фургону',()=>{
  let samples=0
  for(const id of streets){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.1);j++){
      const p=laneAt(s,Math.min(s.len,j*.1),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,j])
      samples++
    }
  }
  assert.ok(samples>22000)
})

test('Семь продольных мест вдоль газона у трёх домов доступны при полной парковке',()=>{
  let probes=0
  assert.equal(park.count,7)
  for(let slot=0;slot<7;slot++){
    const id=park.first+slot
    const c=cars[id],hit=aisleAt(w,c)
    assert.equal(hit?.s.id,slot<4?12161:slot<6?12105:83753)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19)
    stream(c)
    for(const dir of [slot<6?-1:1]){
      const route=parkingPath(c,hit,dir)
      assert.ok(route)
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const p=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,p,near),[id,dir,j])
        probes++
      }
    }
  }
  assert.ok(probes>625)
})

test('Новые кроны, асфальтовые участки и парковки не мешают проходу к дверям',async()=>{
  await walkers()
  let count=0,samples=0
  for(const [id,x,z,h]of plants.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(p=>p.x===x&&p.z===z&&p.site==='planted'),[id,x,z])
  }
  for(const id of [125,126,127,130,285,286,3098,779,19536])for(const d of w.buildings[id].doors){
    count++
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>1,d.id)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(dist(a,b)/.115))
      for(let j=0;j<=n;j++){
        const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
        stream(p)
        const y=w.floor(p.x,p.z)
        assert.ok(open(p,y)&&headroom(p,y,.31)>1.82,[d.id,p.x,p.z])
        assert.ok(!w.near(p.x,p.z,4.7,'parking').some(q=>insideCar(p,{...q,variant:2},.364)),[d.id,p.x,p.z])
        samples++
      }
    }
  }
  assert.ok(count>=34)
  assert.ok(samples>380)
})

test('Семь домов и гимназия, бульвар Победы и улица Якова Эшпая — повороты фургона на игровой траектории',()=>{
  let moves=0,probes=0
  for(const id of streets){
    const s=w.segments[id]
    for(const dir of s.r.oneway?[1]:[-1,1]){
      const node=dir>0?s.b:s.a
      stream(node)
      const near=cars.filter(car=>dist(car,node)<25)
      for(const next of node.links){
        if(next===s||!driveable(next))continue
        const sign=next.a===node?1:-1
        if(sign<0&&next.r.oneway)continue
        const dot=dir*sign*(s.dx*next.dx+s.dz*next.dz)
        if(dot<-.76)continue
        moves++
        const from=Math.min(s.len*.89,20)
        const c=makeCar(life,s,dir>0?s.len-from:from,dir,2)
        planTurn(life,c.route,c,{s:next,dir:sign,dot})
        assert.ok(c.route.points.length)
        for(const p of sweep(c.route.points,s,dir,next,sign)){
          assert.ok(lotClear(life,c,p,near),[id,dir,next.id,sign,p.x,p.z])
          probes++
        }
      }
    }
  }
  assert.ok(moves>=119&&probes>7250,[moves,probes])
})

test('У тридцати деревьев можно пройти по трём полосам тротуаров и через калитку гимназии',async()=>{
  await walkers()
  const strips=plants.tall.filter(q=>q[6])
  const walks=new Set()
  assert.equal(strips.length,30)
  assert.equal(strips.filter(q=>q[6]==='thinStrip').length,24)
  for(const [id,x,z,h,,,site]of strips){
    stream({x,z})
    assert.ok(h>0&&w.trunks.hit(x,z,.12,0),[id,x,z])
    assert.ok(!fixtures.at(x,z,.67))
    for(const s of w.layers.segments.at(x,z)){
      const u=Math.min(s.len,Math.max(0,(x-s.a.x)*s.dx+(z-s.a.z)*s.dz))
      const space=dist({x,z},along(s,u))-s.r.width*.5
      assert.ok(space>=(s.r.drive?2.55:site==='strip'?1.086:.9),[id,s.id,x,z,space])
      if(!s.r.drive&&space<2.1)walks.add(s.id)
    }
  }
  assert.deepEqual([...walks].sort(),[26124,73021,73022,79283])
  assert.equal(w.sites.eshpaya61.school.panels.length,30)
  for(const id of [...walks,82841,82842,82844,82845,82850,82851]){
    const s=w.segments[id],count=Math.ceil(s.len/.119)
    for(const d of [-.47,0,.47])for(const direction of [-1,1]){
      const dz=d*direction
      for(let j=0;j<=count;j++){
        const p=along(s,(direction===1?j:count-j)*s.len/count,dz)
        stream(p)
        const h=w.floor(p.x,p.z)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,[id,j,direction,d])
      }
    }
  }
})
