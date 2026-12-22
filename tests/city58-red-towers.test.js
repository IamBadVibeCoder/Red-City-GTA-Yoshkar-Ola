import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,headroom,stream,walkers,fixtures} from '../tools/city41/access-core.mjs'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {styleFor} from '../src/render/district.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
const blocks=[29782,29783].map(id=>w.buildings[id])
const game=mobile=>new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})

test('У домов 40 и 42 кирпичная жилая часть, низкий торговый зал и один подъезд на боковой стене',()=>{
  assert.equal(w.sites.redTowers58.count,2)
  for(const [k,b] of blocks.entries()){
    assert.equal(b.year,1975)
    assert.equal(b.porches.length,1)
    const p=b.porches[0],d=b.doors.find(d=>d.porch===p)
    assert.equal(p.i,6)
    assert.equal(p.stairNo,1)
    assert.equal(d.theme,'residential')
    const [tower,wing]=b.volumes
    assert.equal(tower.levels,9)
    assert.equal(wing.levels,1)
    assert.equal(styleFor(tower).panel,false)
    assert.ok(tower.doors.includes(d)&&!wing.doors.includes(d))
    assert.ok(wing.doors.includes(w.doors[k?2130:2128]))
    for(const detail of [true,false]){
      const g=new District(w)
      gradedBuilding(g,b,detail)
      let n=0
      for(const {pos} of g.batches.values()){
        assert.ok(pos.every(Number.isFinite))
        n+=pos.length
      }
      assert.ok(n>1500&&n<430000,n)
      if(detail)assert.equal(g.signs.filter(s=>s[0]==='ПОДЪЕЗД 1').length,1,b.id)
    }
  }
})

test('Оба банка и магазины выходят на Красноармейскую. Зубная клиника со двора',async()=>{
  await walkers()
  for(const d of blocks.flatMap(b=>b.doors)){
    if(d.id===2131)assert.ok(d.nz<-.9)
    else if(!d.porch)assert.ok(d.nz>.9)
    for(let i=0;i<18;i++){
      const delta=.71+.089*i,x=d.x+d.nx*delta,z=d.z+d.nz*delta
      stream({x,z})
      const h=w.floor(x,z)
      assert.ok(open({x,z},h)&&headroom({x,z},h,.33)>1.82,[d.id,i])
    }
  }
})

test('Старое сохранение в Ак Барсе и трёх отделах открывает прежний зал, выход ведёт к новой двери',async()=>{
  await warmRooms()
  for(const [id,x,z] of [[2128,261.709,-847.115],[2129,296.814,-826.28]]){
    const d=w.doors[id]
    for(const mobile of [false,true])for(const t of d.tenants){
      const g=game(mobile)
      g.load(true,{})
      g.money=24301
      Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
      g.enter(d,t)
      g.save()
      const saved=JSON.parse(JSON.stringify(g.runs)),data=saved.explore
      Object.assign(data.interior,{x,z})
      Object.assign(data.location,{x:x+.7,z:z-.9})
      const changed=updatedEntrance(w,data)
      assert.ok(dist(changed.interior,d)<.01)
      assert.equal(updatedEntrance(w,changed),changed)
      const other={...data,interior:{...data.interior,name:'Другой магазин'}}
      assert.equal(updatedEntrance(w,other),other)
      const r=game(mobile)
      r.load(true,saved)
      assert.equal(r.door?.id,id)
      assert.equal(r.tenant.name,t.name)
      assert.equal(r.money,g.money)
      r.leave()
      assert.ok(dist(r.player,d)<3.2)
      r.fixtures.refresh(r.player)
      assert.equal(r.interaction?.[2]?.id,id,'повторный вход '+id)
    }
  }
})

import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
test('Карманы у торговых крыльев. Выезд и встречный проезд с полной стоянкой',async()=>{
  await walkers()
  const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const {first,count}=w.sites.towerLots58
  assert.equal(count,7)
  const issues=[]
  for(const c of cars.slice(first,first+count)){
    stream(c)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19),hit=aisleAt(w,c)
    assert.ok(hit,[c.x,c.z])
    let exits=0
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      exits++
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const p=samplePath(route.path,j/n*route.length)
        if(!lotClear(life,c,p,near)){issues.push([hit.s.id,dir,j,c.x,c.z]);break}
      }
    }
    assert.ok(exits>0,[c.x,c.z])
  }
  for(const id of [81642,81643,81644,9390,9391,9392,9393,9398,9430,24950,24951]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.1);j++){
      const p=laneAt(s,Math.min(s.len,j*.1),dir)
      stream(p)
      if(!lotClear(life,{variant:2},p,near)){issues.push([id,dir,j]);break}
    }
  }
  assert.deepEqual(issues,[])
})
