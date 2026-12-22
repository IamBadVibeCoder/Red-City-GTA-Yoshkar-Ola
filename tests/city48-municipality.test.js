import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {directory,search} from '../src/geo/places.js'
import {insideCar,vehicleWidth} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import {earlierKirova15,courtDrives} from '../src/geo/municipality48.js'
import survey from '../src/geo/municipality48.json' with {type:'json'}

const {first,count}=w.sites.municipality48
const entries=[]
let next=first
for(const [id,address,levels,steps,rows,n] of survey.profiles)
  for(const [j,[side,u,key]] of rows.entries())
    entries.push({id,address,levels,steps,side,u,key,n:n+j,d:w.doors[key??next++]})

test('По 34 адресам сохранены прежние номера дверей и добавлены 80 новых подъездов',()=>{
  const list=directory(w),seen=new Set()
  assert.equal(new Set(entries.map(q=>q.address)).size,34)
  assert.equal(new Set(entries.map(q=>q.id)).size,40)
  assert.equal(count,80)
  assert.equal(next,first+count)
  assert.equal(new Set(entries.map(q=>q.d.id)).size,196)
  for(const {id,address,n,d,side,u,key,levels}of entries){
    const tag=address+' подъезд '+n
    assert.ok(!seen.has(tag),tag)
    seen.add(tag)
    assert.equal(d.label,'Подъезд № '+n,tag)
    assert.equal(d.b.id,id,tag)
    assert.equal(d.b.addr,address,tag)
    assert.equal(d.b.levels,levels,tag)
    assert.equal(d.porch.stairNo,n,tag)
    const at=edge(d.b.p,side)
    assert.ok(dist(d,at.point(u,.956))<.001,tag)
    assert.ok(d.nx*at.nx+d.nz*at.nz>.9999,tag)
    assert.equal(search(list,tag,d.b)[0]?.door?.id,d.id,tag)
    assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1,tag)
    if(key===null)continue
    assert.equal(d.id,key)
    const {x,z}=d.previousPorch
    const saved={location:{x,z},interior:{id:key,name:'Подъезд',type:'residential',x,z}}
    const after=updatedEntrance(w,saved)
    assert.equal(after.interior.id,key)
    assert.ok(dist(after.interior,d)<=2,tag)
    assert.equal(updatedEntrance(w,after),after)
  }
})

test('На ступенях и вдоль каждого подхода хватает места пешеходу рядом с припаркованными машинами',async()=>{
  await walkers()
  for(const d of [...entries.map(e=>e.d),...earlierKirova15.map(([id])=>w.doors[id])]){
    const tag=d.id+' '+d.b.addr
    const q=approachPath(w,d)
    assert.ok(q?.road&&q.path.length>1,tag)
    const check=(p,y=w.floor(p.x,p.z))=>{
      stream(p)
      assert.ok(open(p,y)&&headroom(p,y,.33)>1.82,tag)
      assert.ok(!w.near(p.x,p.z,4.7,'parking').some(c=>insideCar(p,{...c,variant:2},.366)),tag)
    }
    if(d.porch){
      const s=w.steps(d.x,d.z)
      assert.ok(s&&s.porch===d.porch&&s.count===2,tag)
      for(const u of [-.47,0,.47]){
        let h=0
        for(let j=0;j<=16;j++){
          const v=s.depth+.43-(s.depth-.073)*j/16,p=s.at(u,v),floor=w.floor(p.x,p.z)
          check(p,h)
          assert.ok(floor-h<=.128&&floor>=h-.002,tag)
          h=floor
          const lane=w.nearest(p.x,p.z,5,r=>r.r.drive)
          if(v<=s.depth&&lane)assert.ok(lane.d>=lane.s.r.width*.5+.38,tag)
        }
      }
    }
    for(let i=1;i<q.path.length;i++){
      const a=q.path[i-1],b=q.path[i],n=Math.max(1,Math.ceil(dist(a,b)/.159))
      for(let j=0;j<=n;j++)check({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n})
    }
  }
})

test('Общий контур двух адресов не создаёт лишний этаж поверх крыш отдельных корпусов',()=>{
  for(const [id,parts] of [[21030,[21026,21027,21028,21029]],[21042,[10200,21041]]]){
    const b=w.buildings[id]
    assert.equal(b.volumes?.length,0)
    assert.equal(b.wingHeights,Math.min(...parts.map(n=>w.buildings[n].h)))
    for(const d of b.doors)
      assert.equal(parts.filter(n=>w.buildings[n].frontDoors?.includes(d)).length,1)
  }
  for(const id of [29764,29765,29961]){
    const b=w.buildings[id]
    for(const d of b.doors)
      assert.equal(b.volumes.filter(v=>v.doors.includes(d)&&styleFor(v).med).length,1,d.id)
  }
  for(const id of [...survey.profiles.map(p=>p[0]),21041,10200])for(const detail of [false,true]){
    const b=w.buildings[id],g=new District(w)
    building(g,b,detail)
    if(!b.volumes||b.volumes.length||detail)assert.ok(g.batches.size,id)
    if(id===29907||id===29747)assert.equal(styleFor(b).med.address,b.addr)
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite)&&batch.rgb.every(Number.isFinite),id)
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length),id)
    }
  }
})

test('Кирова, 15. Сохранение у прежней кассы восстанавливает магазин и свободный выход на ПК и телефоне',async()=>{
  const {Run}=await import('../src/run.js')
  const {warmRooms}=await import('../src/venue-loader.js')
  await warmRooms()
  const previous=[[2507.8,-61.1],[2494,-58.8],[2504.8,-53.9]]
  const now=['Звениговский','Ассоль-2','Фруктовый']
  for(const mobile of [false,true])for(const [j,[id,[x,z,name,type]]]of earlierKirova15.entries()){
    function game(saved){
      const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
      g.load(true,saved||{})
      return g
    }
    const original=game(),d=w.doors[id],prior={...d,x,z}
    const tenant={...d.tenants[0],x:previous[j][0],z:previous[j][1],name,type,savedTill:undefined}
    Object.assign(original.player,{x:x+prior.nx,z:z+prior.nz,car:null})
    original.enter(prior,tenant)
    original.money=13203
    const till=original.till
    original.save()
    const saved=JSON.parse(JSON.stringify(original.runs))
    original.leave()
    assert.equal(saved.explore.interior.name,name)
    const resumed=game(saved)
    assert.equal(resumed.door?.id,id)
    assert.equal(resumed.tenant?.name,now[j])
    assert.equal(resumed.money,13203)
    assert.equal(resumed.till,till)
    resumed.leave()
    assert.ok(dist(resumed.player,d)<4&&!w.blocked(resumed.player.x,resumed.player.z,.38))
  }
})

test('После сдвига проезды остались связными, их середина свободна для автомобиля',async()=>{
  await walkers()
  assert.equal(courtDrives.length,36)
  const lanes=new Set()
  for(const [ids,x,z,u,v]of courtDrives){
    assert.ok(Math.hypot(u-x,v-z)>0&&Math.hypot(u-x,v-z)<3.6)
    const junction=w.nodes.find(n=>n.x===u&&n.z===v)
    assert.ok(junction)
    for(const id of ids){
      const p=w.roads[id].p
      assert.ok(p.some((a,i)=>!(i%2)&&a===u&&p[i+1]===v),id)
    }
    for(const s of junction.links)if(s.r.drive)lanes.add(s)
  }
  assert.ok(lanes.size>30)
  const r=vehicleWidth({variant:2})*.505
  for(const s of lanes){
    const n=Math.ceil(s.len/.24)
    for(let j=0;j<=n;j++){
      const a=along(s,s.len*j/n,0)
      stream(a)
      assert.ok(!w.blocked(a.x,a.z,r,w.floor(a.x,a.z),true)&&!fixtures.at(a.x,a.z,r),String(s.id))
    }
  }
})
