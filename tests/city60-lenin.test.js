import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist} from '../tools/city41/access-core.mjs'
import {aisleAt,lotClear,laneAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {leninEntrances60} from '../src/geo/lenin-homes60.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {updatedEntrance} from '../src/room-snapshot.js'

test('На Ленинском, 17, 32 и 59 нумерация не сбрасывается на соседнем крыле, под арками свободно',async()=>{
  await walkers()
  for(const [ids,count]of [[[23569,23570],4],[[104],3],[[1235,1236],6]]){
    const buildings=ids.map(id=>w.buildings[id])
    const doors=buildings.flatMap(b=>b.doors.filter(d=>d.porch))
    assert.deepEqual(doors.map(d=>d.porch.stairNo).sort(),Array.from({length:count},(_,i)=>i+1))
    for(const b of buildings){
      for(const detail of [false,true]){
        const g=new District(w)
        gradedBuilding(g,b,detail)
        let n=0
        for(const {pos} of g.batches.values()){
          assert.ok(pos.every(Number.isFinite))
          n+=pos.length
        }
        assert.ok(n>1200&&n<400000,[b.id,n])
        if(detail)for(const p of b.porches)
          assert.equal(g.signs.filter(s=>s[0]==='ПОДЪЕЗД '+p.stairNo).length,1,b.id+' '+p.stairNo)
      }
    }
    const span=buildings[0].spans[0]
    assert.equal(span.h,buildings[0].h)
    assert.equal(span.base,3.8)
    stream(span)
    assert.ok(open(span,0))
    assert.equal(headroom(span),3.8)
  }
  for(const id of [82877,53308,75152]){
    const s=w.segments[id]
    for(let i=0;i<101;i++){
      const p={x:s.a.x+s.dx*s.len*i/100,z:s.a.z+s.dz*s.len*i/100}
      stream(p)
      const y=w.floor(p.x,p.z)
      assert.ok(open(p,y)&&headroom(p,y,.33)>1.82,[id,i])
    }
  }
})

test('По Ленинскому, 59 проезд и выезд из трёх новых карманов при занятой стоянке, по Ленинскому, 17 сквозной проезд в обе стороны',async()=>{
  await walkers()
  const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const id=w.sites.leninHomes60.lots
  assert.ok(Number.isInteger(id)&&id+3<=cars.length)
  for(const c of cars.slice(id,id+3)){
    const h=aisleAt(w,c),near=cars.filter(o=>c!==o&&dist(o,c)<21)
    assert.ok(h)
    stream(c)
    assert.ok(lotClear(life,c,c,near))
    const path=parkingPath(c,h,1)
    assert.ok(path)
    const n=Math.ceil(path.length/.1)
    for(let i=0;i<=n;i++)assert.ok(lotClear(life,c,samplePath(path.path,path.length*i/n),near))
  }
  for(const id of [79564,79565,79566,79567,79568,28478,65723,72404]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.08);j++){
      const p=laneAt(s,Math.min(s.len,j*.08),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,j])
    }
  }
})

test('Старое сохранение привязано к своему входу на Ленинском даже после добавления трёх подъездов',()=>{
  let total=0,moved=0
  for(const [id,,,,rows]of leninEntrances60)for(const [,,key]of rows){
    if(key==null)continue
    const d=w.doors[key],prior=d.previousPorch
    assert.ok(prior&&d.b.id===id,key)
    const outside={location:{...prior},money:25001}
    assert.equal(updatedEntrance(w,outside),outside)
    const save={...outside,interior:{type:'residential',name:'Подъезд',id:key,...prior}}
    const q=updatedEntrance(w,save)
    assert.equal(q.money,save.money)
    assert.equal(q.interior.id,key)
    if(dist(prior,d)>=2){
      assert.ok(dist(q.interior,d)<.001)
      moved++
    }else assert.equal(q,save)
    total++
  }
  assert.equal(total,10)
  assert.ok(moved>=4)
})

import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'

test('Ленинский, 17 — спуск к радиодеталям, подъём в магазин, сохранение внутри и выход обратно',async a=>{
  await warmRooms()
  let steps=0
  for(const mobile of [false,true])for(const id of [1950,1953]){
    const d=w.doors[id],s=d.stairs,t=d.tenants[0]
    const game=(saved={})=>{
      const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
      g.load(true,saved)
      g.day=4
      g.minutes=689
      return g
    }
    const dt=mobile?1/30:1/60
    function walk(g,end){
      const p=g.player
      for(let f=0;f<450&&dist(p,end)>.092;f++){
        const prev=p.ground
        g.cameraYaw=Math.atan2(end.x-p.x,p.z-end.z)
        g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
        steps++
        assert.ok(!p.climb&&!p.y&&Math.abs(prev-p.ground)<.145,[id,f,p.x,p.z,p.ground,prev])
      }
      assert.ok(dist(p,end)<.144,[id,p.x,p.z,p.ground,dist(p,end)])
    }
    const g=game(),foot=s.at(0,s.depth+.43)
    Object.assign(g.player,{...foot,car:null,ground:0,y:0,speed:0})
    walk(g,s.at(0,d.cellar60?1.367:.93))
    assert.ok(Math.abs(g.player.ground-s.height)<.016,id)
    assert.equal(g.interaction?.[2]?.id,d.id)
    if(d.tenants.length>1)g.ui={directory:door=>{assert.equal(door,d);g.enter(door,t)}}
    g.action()
    assert.ok(g.room&&g.tenant===t)
    g.save()
    const other=game(JSON.parse(JSON.stringify(g.runs)))
    assert.equal(other.door?.id,d.id)
    assert.ok(other.tenant===t)
    other.leave()
    assert.ok(!other.room&&dist(other.player,d)<2.78)
    if(d.cellar60)assert.ok(other.player.ground< -1.9)
    walk(other,foot)
    assert.equal(other.player.ground,0)
    g.leave()
  }
  a.diagnostic(JSON.stringify({steps}))
})

import {Graphics} from '../src/render/graphics.js'
import {PerspectiveCamera,Vector3} from 'three'

test('Камера на заглублённой лестнице следует за плечом по высоте и не смотрит в пол',()=>{
  const s=w.doors[1950].stairs
  const g=new Run({world:w,mobile:true,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.life.cars=[];g.life.people=[]
  const p=g.player
  for(const ratio of [16/9,844/390]){
    const camera=new PerspectiveCamera(55,ratio,.03,1000)
    const gfx=Object.assign(Object.create(Graphics.prototype),{world:w,camera})
    for(const v of [1.367,2.1,3.8,4.23,5.1,5.94]){
      Object.assign(p,s.at(0,v),{car:null,y:0,scooter:null})
      p.ground=w.floor(p.x,p.z)
      g.fixtures.refresh(p)
      for(let j=0;j<36;j++){
        g.t+=.42
        g.cameraYaw=p.yaw=Math.PI*j/18
        g.pitch=.1
        gfx.lens(g)
        const {x,y,z}=camera.position
        const head=new Vector3(p.x,p.ground+1.66,p.z).project(camera)
        assert.ok(y>=w.floor(x,z,p.ground)+.17,[j,v,x,y,z])
        assert.ok(Math.abs(head.y)<.82&&Math.abs(head.x)<.91,[j,v,gfx.camDist,head.x,head.y])
      }
    }
  }
})
