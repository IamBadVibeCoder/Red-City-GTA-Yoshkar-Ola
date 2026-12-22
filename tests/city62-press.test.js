import assert from 'node:assert/strict'
import test from 'node:test'
import {w,dist,stream,fixtures,walkers,open,headroom,along,planTurn,driveable} from '../tools/city41/access-core.mjs'

// Load the module after access-core exposes the private planner in memory.
const {makeCar}=await import('../src/life/traffic.js')
const {lotClear,laneAt,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')

import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {forestTile} from '../src/geo/wood.js'
import plants from '../src/geo/press-gardens62.json' with {type:'json'}

const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)},time:1,random:()=>.6}

import {edge} from '../src/geo/blocks.js'
const streets=[81680,81681,81682,71946,71947,9526,71984,71985,9512,9513,19781,19782,252,253,254,51258,51259,51260,82080,82081,82082,82083,82084,81683,71982,71983,19780,9410,9411,9412,81638,81639,9402,9403,24954,79714,24583,24584,9394,9395,9388,9389]
const park=w.sites.pressParking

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


import {pressProfiles} from '../src/geo/press62.js'
const {makeRoom}=await import('../src/indoors/index.js')
const {updatedEntrance}=await import('../src/room-snapshot.js')
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
const {point}=await import('../src/life/math.js')
const {trafficOffset}=await import('../src/life/traffic.js')

function approach(p){
  stream(p)
  for(const gate of fixtures.lifts)if([11228730444,13012976090].includes(gate.osm)&&gate.lift!==1){
    const c={variant:2,driven:true,hp:100,speed:3.74,yaw:gate.angle,
      x:gate.x-6.5*Math.sin(gate.angle),z:gate.z+6.5*Math.cos(gate.angle)}
    for(let i=0;i<36;i++)fixtures.senseLifts(1/30,{...life,cars:[c]})
    assert.equal(gate.lift,1)
  }
}

test('Волкова, 118, оба дворовых проезда типографии и входы пяти домов',()=>{
  const s=w.segments
  assert.equal(s[71983].r.width,2.73)
  assert.equal(s[81681].r.width,2.93)
  assert.equal(s[81681].a,s[71947].b)
  assert.equal(s[82082].a,s[82081].b)
  assert.equal(s[71983].b,s[71984].a)
  assert.equal(s[9394].a,s[9388].b)
  assert.equal(s[9389].a,s[9388].b)
  assert.equal(w.sites.press62.count,3)
  assert.equal(w.buildings[1251].structure,'wood')
  let number=w.sites.press62.first
  for(const [id,address,n,count,entries]of pressProfiles)for(const [j,[i,u,key]]of entries.entries()){
    const d=w.doors[key??number++],b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(d.b,b)
    assert.equal(b.levels,n)
    assert.equal(d.porch.stairNo,j+1)
    assert.ok(dist(d,edge(b.p,i).point(u,.956))<.001)
    assert.equal(w.steps(d.x,d.z)?.count,count)
    assert.ok(!w.blocked(d.x,d.z,.45))
    if(key!==null){
      assert.ok(d.previousPorch)
      const {x,z}=d.previousPorch
      const old={location:{x,z},interior:{id:key,name:'Подъезд',type:'residential',x,z}}
      const saved=updatedEntrance(w,old),street={location:{x,z}}
      assert.equal(saved.interior.id,key)
      if(dist(d.previousPorch,d)>=2)assert.ok(dist(saved.interior,d)<.01)
      assert.equal(updatedEntrance(w,street),street)
      assert.equal(updatedEntrance(w,saved),saved)
    }
  }
  assert.equal(number,w.sites.press62.first+3)
})

test('Открытая сцена, амфитеатр и приёмная TravelLine доступны пешком',()=>{
  const b=w.buildings[29778],d=w.doors[2124],r=makeRoom(d)
  assert.equal(d.b,b)
  assert.equal(b.levels,4)
  assert.equal(b.h,16.48)
  assert.equal(d.stairs.count,4)
  assert.equal(b.decks62.length,2)
  for(const t of b.decks62)for(const offset of [-.78,0,.78]){
    let lastY=0
    for(let i=0;i<=37;i++){
      const p=t.at(offset*t.half,t.depth-(t.depth-.76)*i/37)
      const y=w.floor(p.x,p.z)
      assert.ok(y>=lastY-.001&&y-lastY<.171)
      assert.ok(!w.blocked(p.x,p.z,.32,y))
      lastY=y
    }
    assert.ok(Math.abs(lastY-t.height)<.016)
  }
  const screen=b.decks62[1].at(0,.15)
  assert.ok(w.blocked(screen.x,screen.z,.28))
  try{
    assert.equal(r.profile.code,'travel62')
    const path=access(r)
    assert.ok(path(r.counter)&&path(r.exit))
    for(const m of r.scene.children)if(m.isMesh&&m.isInstancedMesh){
      assert.ok(m.instanceMatrix.array.every(Number.isFinite))
      checkBounds(m,r,'TravelLine')
    }
  }finally{r.dispose()}
})

test('Оба направления в проездах у типографии, на Волкова и Комсомольской доступны фургону',async()=>{
  await walkers()
  let samples=0
  for(const id of streets){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    if(!s.r.drive)continue
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.1);j++){
      const p=laneAt(s,Math.min(s.len,j*.1),dir)
      if(s.r.fitted)Object.assign(p,point(s,Math.min(s.len,j*.1),dir*trafficOffset(s)))
      approach(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,j])
      samples++
    }
  }
  assert.ok(samples>23000)
})

test('Семь мест в глубине бывшей типографии доступны при полной парковке',()=>{
  let probes=0
  assert.equal(park.count,7)
  for(let slot=0;slot<7;slot++){
    const id=park.first+slot
    const c=cars[id],hit=aisleAt(w,c)
    assert.equal(hit?.s.id,71984)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19)
    stream(c)
    for(const dir of [-1,1]){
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
  assert.ok(probes>1300)
})

test('Новые кроны, асфальтовые участки и парковки не мешают проходу к дверям',async()=>{
  await walkers()
  let count=0,samples=0
  for(const [id,x,z,h]of plants.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(p=>p.x===x&&p.z===z&&p.site==='planted'),[id,x,z])
  }
  for(const id of [811,1251,729,821,5733,29778,29779])for(const d of w.buildings[id].doors){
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
  assert.ok(count===18)
  assert.ok(samples>180)
})

test('У типографии и соседних жилых домов — повороты фургона на игровой траектории',()=>{
  let moves=0,probes=0
  for(const id of streets){
    const s=w.segments[id]
    if(!s.r.drive)continue
    for(const dir of s.r.oneway?[1]:[-1,1]){
      const node=dir>0?s.b:s.a
      approach(node)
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
  assert.ok(moves>=127&&probes>9000,[moves,probes])
})
