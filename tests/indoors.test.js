import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Box3, Vector3 } from 'three'
import { makeRoom, venue } from '../src/indoors/index.js'
import { makeClue } from '../src/indoors/clues.js'
import { plan } from '../src/indoors/plan.js'
import { chapters } from '../src/story/script.js'
import { World } from '../src/geo/index.js'

function sweep(room, a,b, radius=.4) {
  const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.15)
  for(let i=0;i<=n;i++) {
    const x = a.x+(b.x-a.x)*i/n, z = a.z+(b.z-a.z)*i/n
    if(room.blocked(x,z,radius))throw new Error(room.scene.name+' obstructed at '+x+', '+z)
  }
}

test('All mapped tenants have a bounded, walkable room with a reachable counter and exit', t => {
  const world = new World(JSON.parse(readFileSync(new URL('../public/data/world.json', import.meta.url))))
  const categories=new Set()
  let n=0,triangles=0,max=0,worst=''
  for (const door of world.doors) for (const tenant of door.tenants) {
    const r=makeRoom(door,tenant)
    assert.ok(r.scene.isScene && r.scene.name)
    assert.ok(r.width>=(r.profile?.sideEntry?3.5:5.2) && r.depth>=6.4 && r.height>=3.2)
    assert.ok(r.shop.price>=0 && r.shop.loot>=0 && r.shop.action)
    assert.equal(r.blocked(0,r.clerk.z),false)
    assert.equal(r.blocked(0,r.counter.z-1),true)
    assert.equal(r.blocked(0,r.depth/2),true)
    assert.equal(r.blocked(r.width/2,0),true)
    sweep(r,r.start,r.counter)
    sweep(r,r.counter,r.exit)
    categories.add(r.shop.category)
    let roomTriangles=0
    const batches = r.scene.children.filter(c=>c.isInstancedMesh)
    assert.ok(batches.length>=2 && batches.length<=6)
    for(const mesh of batches) {
      const g=mesh.geometry
      roomTriangles+=mesh.count*(g.index?.count??g.attributes.position.count)/3
    }
    if(roomTriangles>max){max=roomTriangles;worst=tenant.name}
    triangles+=roomTriangles
    n++
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
  assert.ok(n>2500)
  assert.ok(categories.size>=40)
  assert.ok(max<80000,'Largest scene '+worst+' has '+max+' triangles')
  t.diagnostic(n+' организаций, '+categories.size+' категорий, среднее '+Math.round(triangles/n)+' треугольников, максимум '+max+' в '+worst)
})

test('Tenant floor area reflects the building, courtyard and the other organisations', () => {
  const tenant={type:'clothes',name:'Мир свадьбы'}
  const door={tenants:[tenant],nx:0,nz:1,b:{p:[0,0,20,0,20,12,0,12]}}
  const whole=plan(door)
  assert.equal(whole.footprint,240)
  assert.equal(whole.shop.category,'bridal')
  door.b.holes=[[1,1,1,5,6,5,6,1]]
  const courtyard=plan(door)
  assert.equal(courtyard.footprint,220)
  assert.ok(courtyard.width*courtyard.depth < whole.width*whole.depth)
  door.tenants.push({type:'supermarket'})
  const shared=plan(door)
  assert.ok(shared.width*shared.depth < courtyard.width*courtyard.depth)
  assert.ok(plan(door,door.tenants[1]).width*plan(door,door.tenants[1]).depth>shared.width*shared.depth)
  assert.equal(venue({type:'police'}).loot,0)
  assert.equal(venue({type:'bank'}).category,'bank')
  assert.ok(venue({type:'pharmacy'}).heal>0)
})

test('Each inspect location has a visible model at ground level, with explicit cleanup', () => {
  for(const step of chapters.flatMap(c=>c.beats)) {
    const clue = makeClue(step)
    if(step.kind!=='inspect') {
      assert.equal(clue,null)
      continue
    }
    assert.ok(clue.position.equals(new Vector3(step.x,0,step.z)))
    const box=new Box3().setFromObject(clue)
    assert.ok(!box.isEmpty() && box.max.y>.04 && box.min.y>=-.01,step.id)
    clue.userData.dispose()
    assert.equal(clue.children.length,0)
  }
})

test('Visitors, checkout dialogue and alarms never obstruct the door or centre aisle',t=>{
  const world = new World(JSON.parse(readFileSync(new URL('../public/data/world.json', import.meta.url))))
  const reactionTimes=new Set()
  let guests=0,moved=0,alarms=0
  for(const door of world.doors)for(const tenant of door.tenants){
    const r=makeRoom(door,tenant)
    assert.ok(!r.alarm&&r.visitors.length<=4)
    assert.ok(r.clerk.clerkName&&!r.blocked(r.clerk.x,r.clerk.z,.31))
    const pos=r.visitors.map(n=>n.x)
    guests+=r.visitors.length
    for(let i=0;i<190;i++){
      const p=i<120?r.start:r.counter
      const event=r.update(.05,p,i<120?710:1290)
      if(event)assert.ok(event.voice&&event.actor&&event.role&&!event.leave)
      if(i%6!==0)continue
      for(const [j,n] of r.visitors.entries()){
        const height=n.ground||0
        assert.ok(!r.blocked(n.x,n.z,.36,height),tenant.name)
        if(height>0&&n.job==='outlet'){
          // An upstairs attendant stands behind the upstairs counter.
          // Check that floor and the obstruction between staff and guests.
          assert.equal(r.floor(n.x,n.z,height),height,tenant.name)
          const desk=r.objects.find(o=>o.seller===n.seller&&o.ground===height)
          assert.ok(desk&&Math.hypot(n.x-desk.x,n.z-desk.z)<2.4,tenant.name)
          assert.ok(r.blocked((desk.x+n.x)*.5,(desk.z+n.z)*.5,.36,height),tenant.name)
          assert.ok(!r.blocked(desk.x,desk.z,.4,height),tenant.name)
        }else{
          assert.ok(Math.abs(n.x)>=1,tenant.name)
          assert.ok(n.z<=r.start.z&&n.z>r.counter.z)
        }
        for(let k=0;k<j;k++){
          const v=r.visitors[k]
          assert.ok(Math.hypot(n.x-v.x,n.z-v.z)>.96)
        }
      }
    }
    moved+=r.visitors.filter((n,i)=>n.x!==pos[i]).length
    const buy=r.react('buy')
    assert.ok(buy.voice&&buy.actor===r.clerk&&!r.alarm)
    const alert=r.react('rob')
    if(!r.shop.loot){
      assert.equal(alert,null)
      assert.ok(!r.alarm)
    }else{
      alarms++
      assert.ok(alert.voice&&alert.actor===r.clerk&&r.alarm)
      assert.equal(r.react('rob'),null)
      assert.equal(r.react('buy'),null)
      let end=0
      for(let i=1;i<=86;i++){
        const event=r.update(.05,r.counter)
        if(event?.leave){
          assert.equal(end,0)
          end=i
        }
      }
      assert.ok(end>=43&&end<=63)
      assert.ok(r.clerk.handsUp>0)
      assert.ok(r.visitors.every(n=>n.speed===0&&n.handsUp>.8&&n.crouch>.25))
      reactionTimes.add(Math.round(end/5))
    }
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
  assert.equal(reactionTimes.size,3)
  assert.ok(moved>guests*.45)
  t.diagnostic(guests+' посетителей, '+moved+' переместились, '+alarms+' тревог')
})

test('Residential entrances permit every floor and never spawn a cashier',()=>{
  const door={id:73,nx:1,nz:0,b:{id:403,p:[0,0,45,0,45,31,0,31],levels:12}}
  for(const hasLift of [false,true])for(const floor of [1,2,5,12]){
    const tenant={floor,hasLift,name:'Подъезд · 5',type:'residential'}
    const r=makeRoom(door,tenant)
    assert.equal(r.clerk,null)
    assert.equal(r.visitors.length,0)
    sweep(r,r.start,r.counter)
    sweep(r,r.counter,r.exit)
    assert.equal(r.react('rob'),null)
    assert.equal(r.update(1,r.counter),null)
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
})

test('Слобода на Красноармейской слободе продаёт снаряжение, в соседней гостинице свой интерьер',()=>{
  const world = new World(JSON.parse(readFileSync(new URL('../public/data/world.json', import.meta.url))))
  const list=world.doors.flatMap(d=>d.tenants.filter(t=>t.name==='Слобода').map(t=>makeRoom(d,t)))
  const store=list.find(r=>r.profile?.family==='marine')
  assert.equal(store.shop.item,'Спасжилет')
  assert.equal(list.filter(r=>r.shop.category==='hotel').length,1)
  const stock=store.scene.getObjectByName('Лодки и подвесные моторы').geometry
  assert.ok(stock.index.count/3<20000)
  for(const a of Object.values(stock.attributes))assert.ok(a.array.every(Number.isFinite))
  stock.computeBoundingBox()
  assert.ok(stock.boundingBox.min.y>=0&&stock.boundingBox.max.y<store.height)
  assert.ok(stock.boundingBox.max.x<store.width/2&&stock.boundingBox.min.x>-store.width/2)
  assert.ok(stock.boundingBox.max.z<store.depth/2&&stock.boundingBox.min.z>-store.depth/2)
  for(const r of list)r.dispose()
})
