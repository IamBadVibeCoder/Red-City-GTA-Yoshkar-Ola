import test from 'node:test'
import assert from 'node:assert/strict'
import {World,contains} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {makeRoom} from '../src/indoors/index.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {HorizonBatch} from '../src/render/horizon-roofs.js'
import {silhouette} from '../src/render/visibility.js'
import {embeddedShell} from '../src/render/embedded-shells83.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const near=(b,detail)=>{
  const g=new District(w)
  gradedBuilding(g,b,detail)
  return g
}
const far=b=>{
  const batch=new HorizonBatch()
  silhouette(batch,b)
  return batch.idx.length
}

test('Кирова, 6 и Воинов-Интернационалистов, 22. Нет второй стены вблизи и на горизонте',()=>{
  assert.deepEqual(w.buildings.filter(embeddedShell).map(b=>b.id),[10604,28871,29039])
  for(const [id,owners] of [[29039,[29040]],[28871,[28869,28874]],[10604,[29883]]]){
    const b=w.buildings[id],shells=owners.map(i=>w.buildings[i])
    assert.ok(!embeddedShell({...b,p:b.p.slice(2)}))
    // Include the ends of the walls, allowing 10 cm OSM rounding.
    for(let i=0;i<b.p.length;i+=2){
      const j=(i+2)%b.p.length
      for(let k=0;k<=40;k++){
        const x=b.p[i]+(b.p[j]-b.p[i])*k/40
        const z=b.p[i+1]+(b.p[j+1]-b.p[i+1])*k/40
        assert.ok(shells.some(s=>[-.1,0,.1].some(dx=>[-.1,0,.1].some(dz=>contains(x+dx,z+dz,s)))),id)
      }
    }
    assert.equal(far(b),0)
    assert.equal(near(b,false).batches.size,0)
    if(id!==10604)assert.equal(near(b,true).batches.size,0)
    for(const s of shells){
      assert.ok(far(s)>0)
      for(const detail of [false,true])assert.ok(near(s,detail).batches.size>0)
    }
  }
})

test('Комсомольская, 85. Между окнами офиса осталась дверь, оба подъезда на месте',()=>{
  const home=w.buildings[29883],d=w.doors[1360],office=near(d.b,true)
  assert.deepEqual(home.doors.map(p=>p.id),[7105,7106])
  assert.equal(near(home,true).signs.filter(s=>s[0]==='85').length,2)
  assert.ok(office.signs.some(s=>s[0]===d.tenants[0].name))
  // All glazing (four windows and two door leaves) is flush with the
  // end wall. No office geometry projects across either residential side.
  const pos=office.batches.get('district').pos
  assert.equal(pos.length,6*4*3)
  let left=0,right=0,centre=0
  for(let i=0;i<pos.length;i+=3){
    const dx=pos[i]-d.x,dz=pos[i+2]-d.z
    const depth=dx*d.nx+dz*d.nz,x=dx*d.nz-dz*d.nx
    assert.ok(depth>.045&&depth<.20&&Math.abs(x)<8.7)
    if(x<-1.2)left++
    else if(x>1.2)right++
    else centre++
  }
  assert.deepEqual([left,right,centre],[8,8,8])
})

test('Сохраняются подходы, адреса входов и залы арендаторов',()=>{
  for(const id of [29040,28869,28874,29883,10604]){
    for(const d of w.buildings[id].doors){
      assert.ok(w.doors[d.id]===d&&d.b===w.buildings[id])
      assert.ok(approachPath(w,d)?.path.length)
      const p=d.porch||d.retailEntry?.p||d
      for(let i=6;i<=21;i++)assert.ok(!w.blocked(p.x+p.nx*i/10,p.z+p.nz*i/10,.38),d.id)
    }
  }
  for(const [id,name] of [[2038,'СИН'],[2013,'Хлебница'],[2014,'Планета Здоровья'],[1360,'Следственный комитет']]){
    const d=w.doors[id],tenant=d.tenants.find(t=>t.name===name)
    assert.ok(tenant)
    const room=makeRoom(d,tenant)
    try{
      assert.ok(!room.blocked(room.exit.x,room.exit.z,.38))
    }finally{room.dispose()}
  }
})
