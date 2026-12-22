import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {businessHours,closedAt,venueHours,waitingBlocked,schedule,weeklyStatus} from '../src/geo/opening-hours.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data),stores=[...new Set(w.doors.flatMap(d=>d.tenants))]
test('Городские часы. У всех точек определено начало следующей смены, включая субботу и воскресенье',()=>{
  let mapped=0,allDay=0,count=0
  for(const t of stores){
    const {lines,listed}=businessHours(t)
    if(listed)mapped++
    if(!lines.length)allDay++
    for(let d=0;d<7;d++)for(let m=0;m<1440;m+=67){
      const status=weeklyStatus(lines,d,m)
      if(!status.open){
        assert.ok(status.wait>0&&status.wait<=10080)
        const arrival=m+status.wait
        assert.ok(weeklyStatus(lines,d+Math.floor(arrival/1440),arrival%1440).open)
      }
      count++
    }
  }
  assert.ok(mapped>1300&&stores.length>3000&&allDay>15&&allDay<stores.length/3)
  console.log({mapped,allDay,tenantCount:stores.length,count})
})
test('Разрыв на обед, выходные и переход с субботы на воскресенье',()=>{
  const shifts=schedule('Mo-Fr 8:00-13:00,13:30-20:00; Sa,Su 17:00-02:00')
  assert.equal(weeklyStatus(shifts,0,13*60+.5).wait,29.5)
  assert.equal(weeklyStatus(shifts,0,13*60+30).open,true)
  assert.equal(weeklyStatus(shifts,2,119).label,'Открыто до 02:00')
  assert.equal(weeklyStatus(shifts,2,120).wait,900)
  assert.equal(weeklyStatus(shifts,3,121).wait,359)
  assert.equal(weeklyStatus(schedule('Mo-Fr 08:00-19:00'),0,1200).wait,3600)
  assert.equal(schedule('Mo-Fr 09:00-16:79'),null)
  assert.equal(schedule('sunrise-sunset'),null)
})
test('Часы на карте и у двери совпадают для Ленты, ReLab и ПВЗ',()=>{
  const sample=(id,day,minutes)=>venueHours(w.doors[id].tenants[0],{day,minutes})
  assert.equal(sample(1466,0,420).label,'Открыто до 00:00')
  assert.equal(sample(1466,0,1410).open,true)
  assert.equal(sample(1466,0,0).wait,420)
  assert.equal(sample(1723,0,300).open,false)
  assert.equal(sample(1723,1,300).open,true)
  assert.equal(sample(1723,2,360).open,false)
  assert.equal(sample(213,1,479).wait,1)
  assert.equal(sample(213,1,480).open,true)
})
test('Ночное задание открывает только согласованный адрес, при погоне нельзя пропустить время',()=>{
  const door=w.doors[213],t=door.tenants[0],g={day:0,minutes:123,enemies:[],life:{},world:w}
  assert.equal(closedAt(g,door,t).wait,357)
  g.goal={kind:'enter',venue:t.name,x:door.x,z:door.z}
  assert.equal(closedAt(g,door,t),null)
  g.goal.x+=500
  assert.ok(closedAt(g,door,t))
  assert.equal(waitingBlocked(g),undefined)
  g.life.wanted=2
  assert.ok(waitingBlocked(g))
  g.life.wanted=0;g.remaining=44.2
  assert.ok(waitingBlocked(g))
})
test('Вход из-под вывески с парковки и возвращение из сохранения через ту же дверь',async()=>{
  const {Run}=await import('../src/run.js')
  const {warmRooms}=await import('../src/venue-loader.js')
  await warmRooms()
  const door=w.doors[1466].b.mainHall
  assert.ok(door?.mainHall&&door.alternate===1466)
  assert.ok(door.nz<-.96)
  const make=()=>new Run({world:w,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
  const g=make()
  g.load(true)
  Object.assign(g.player,{x:door.x,z:door.z})
  assert.equal(g.interaction[1],'door')
  g.action()
  assert.equal(g.tenant.type,'supermarket')
  assert.equal(g.door.id,door.id)
  assert.equal(g.otherExit.id,1466)
  const {roomSnapshot,resumeRoom}=await import('../src/room-snapshot.js')
  const save=roomSnapshot(g)
  const h=make()
  h.load(true)
  Object.assign(h.player,{x:door.x,z:door.z})
  assert.ok(resumeRoom(h,save))
  assert.equal(h.door.id,door.id)
  assert.equal(h.otherExit.id,1466)
  assert.ok(h.room.directory.length>=6)
  g.room.dispose()
  h.room.dispose()
})
