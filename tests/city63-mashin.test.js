import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {closedAt} from '../src/geo/opening-hours.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {makeRoom} from '../src/indoors/index.js'
import {localGoods} from '../src/indoors/goods.js'
import {localMenu} from '../src/indoors/refreshment.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),q=w.sites.mashin63
const front=key=>q.doors.find(d=>d.mashin63.key===key)

test('Машиностроителей, 77 и 79. Два ряда магазинов, выходы, часы и общие входы',()=>{
  assert.equal(q.doors.length,15)
  assert.equal(w.mashin63.length,5)
  for(const [id,key,i] of [[1515,'book',4],[1518,'balloons',4],[1519,'april',4],[1340,'canteen',2],[7557,'kitchen',2],[9271,'plus',2],[9272,'socks',2],[9273,'allDay',3],[9274,'seafood',3]]){
    const d=front(key)
    assert.equal(d.id,id)
    assert.equal(d.mashin63.i,i)
    assert.equal(d.b.levels,1)
    assert.ok(!w.blocked(d.x+d.nx,d.z+d.nz,.38))
  }
  assert.deepEqual(front('seafood').tenants.map(t=>t.name),['Рыба','Хлеб и булочка'])
  const d=front('canteen')
  assert.deepEqual(d.tenants.map(t=>t.name),['Народная столовая','Миндальница'])
  const time=(door,i,minutes)=>closedAt({day:3,minutes},door,door.tenants[i])
  assert.ok(!time(d,0,455)&&time(d,1,455))
  assert.ok(time(d,0,1165)&&!time(d,1,1165))
  assert.ok(!time(front('allDay'),0,87))
  assert.ok(time(front('clinic'),0,1165))
})

test('МСЧ №1. Пологий пандус от площадки у входа до тротуара доступен по всей длине',()=>{
  const d=front('clinic'),r=d.clinicRamp
  assert.equal(d.id,1965)
  assert.equal(d.mashin63.i,7)
  assert.equal(d.stairs.count,4)
  assert.equal(r.count,0)
  assert.ok(r.depth>=7.61&&r.height>.56&&r.half>.71)
  for(const offset of [-.22,0,.22])for(let i=0;i<=100;i++){
    const p=r.at(offset,r.depth*i/100)
    assert.ok(!w.blocked(p.x,p.z,.38),[i,offset])
    assert.ok(Math.abs(w.floor(p.x,p.z,.58)-r.height*(1-i/100))<.002,[i,offset])
  }
})

test('Двадцать помещений. Проход к стойке, выход, витрины орехов и товары для праздника',()=>{
  const names=[]
  for(const door of q.doors)for(const tenant of door.tenants){
    names.push(tenant.name)
    const room=makeRoom(door,tenant),reachable=access(room)
    try{
      for(const p of [room.start,room.counter,room.exit,...(room.objects??[])])assert.ok(reachable(p),tenant.name)
      for(const mesh of room.scene.children)if(mesh.geometry)checkBounds(mesh,room,tenant.name)
      if(tenant.name==='Поликлиника МСЧ №1')assert.equal(room.profile.code,'unit63')
      if(tenant.name==='Народная столовая'){
        assert.equal(room.profile.code,'narod')
        assert.ok(room.objects.length>=4)
      }
      if(tenant.name==='Рыба'){
        assert.equal(room.profile.code,'seafood63')
        const items=localMenu({door,tenant,room})
        const byId=id=>items.find(o=>o.id===id)
        assert.ok(byId('pollock')&&byId('herring')&&byId('fish-dried'))
        assert.ok(byId('beer-light')?.alcohol)
        assert.ok(byId('beer-zero')&&!byId('beer-zero').alcohol)
        assert.ok(!byId('tap-dark')&&!byId('wine-red'))
      }
      if(tenant.name==='Хлеб и булочка')assert.ok(!localMenu({door,tenant,room}).some(o=>o.alcohol))
      if(tenant.name==='Миндальница'){
        const ids=localMenu({door,tenant,room}).map(o=>o.id)
        for(const id of ['almond-case','almond','dried-date','pecans','hazelnut'])assert.ok(ids.includes(id),id)
      }
      if(tenant.name==='Улыбки'){
        assert.equal(room.profile.code,'balloons63')
        const goods=localGoods(tenant)
        assert.equal(goods.length,8)
        assert.ok(goods.some(o=>o.id==='silver-number'))
      }
    }finally{room.dispose()}
  }
  assert.equal(new Set(names).size,20)
})

test('Старые ключи отделов, адреса и состояние касс сохраняются после переезда',()=>{
  assert.equal(q.earlier.length,13)
  for(const {old,d,t} of q.earlier){
    const location={x:old.x,z:old.z,yaw:0}
    const move=interior=>updatedEntrance(w,{location,interior})
    const out=move(old)
    assert.equal(out.interior.name,t.name)
    assert.equal(out.interior.id,d.id)
    assert.ok(dist(out.location,d)<2)
    assert.equal(move({...old,x:old.x+1}).location,location)
    assert.equal(move({...old,name:'Иное заведение'}).location,location)
    assert.equal(Reflect.get(Run.prototype,'till',{tenant:t}),[t.x,t.z,old.name].join('|'))
  }
})
