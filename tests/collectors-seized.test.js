import test from 'node:test'
import assert from 'node:assert/strict'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {serviceWorld} from '../src/life/transit.js'
import {contactHeight,poleReach,shoeHeight} from '../src/vehicles/wires.js'

// A reloaded vehicle has no service cursor. The traction simulation
// provides both shoes in local coordinates independently of the model.
function fixture(t,offset){
  const c={x:100,z:-49,yaw:0,hp:100,speed:0,variant:4,transit:true,routeNumber:'10',
    driven:true,seized:true,bus:false,riders:[],line:null}
  const pair={tips:[-1,1].map(side=>{
    const x=side*.338+(offset??0),y=contactHeight-shoeHeight-.015
    const z=Math.sqrt(poleReach**2-(x-side*.264)**2-(y-3.22)**2)-.58
    return {x,y,z,u:0,v:-1,w:0,wireX:c.x+x,wireZ:c.z+z,rise:0,score:0}
  })}
  if(offset!=null)c.wireContact=pair
  const model=makeCar(c)
  t.after(()=>disposeCar(model))
  assert.equal(serviceWorld(c),undefined)
  const rig=model.userData.vehicle.collectors
  let time=0
  function frame(dt=1/30){
    poseCar(model,c,time+=dt)
    assert.ok(rig.pos.array.every(Number.isFinite))
    for(const [k,p] of rig.tips.entries()){
      // The four vertices at the tip of the shaft must end at the shoe.
      for(const [j,value] of [p.x,p.y,p.z].entries()){
        const i=k*6*8*3+12+j,a=rig.pos.array
        assert.ok(Math.abs((a[i]+a[i+3]+a[i+6]+a[i+9])*.25-value)<1e-5)
      }
    }
  }
  return {c,pair,frame,rig}
}

function connected(rig,pair){
  for(const [k,p] of rig.tips.entries()){
    assert.ok(!p.pending)
    for(const field of ['x','y','z','u','v','w','wireX','wireZ','rise','score'])
      assert.equal(p[field],pair.tips[k][field],field)
  }
}

test('Остановка после загрузки · башмаки используют пару контактов физики без маршрутного графа',t=>{
  const {pair,rig,frame}=fixture(t,.6)
  connected(rig,pair)
  frame()
  connected(rig,pair)
  const version=rig.pos.version
  frame()
  assert.equal(rig.pos.version,version)
  // The selected line can change while the body stays stationary.
  for(const q of pair.tips){q.x+=.12;q.wireX+=.12}
  frame()
  connected(rig,pair)
  assert.equal(rig.pos.version,version+1)
})

test('Обрыв и повторный контакт на месте · штанги плавно ложатся на крышу и поднимаются',t=>{
  const {c,pair,rig,frame}=fixture(t,1.3)
  const original=structuredClone(pair)
  frame()
  connected(rig,pair)
  for(const up of [false,true]){
    c.wireContact=up?pair:null
    const end=up?.85:1.3
    for(let i=1;i<=Math.ceil(30*end)+1;i++){
      const old=rig.tips.map(p=>p.y)
      frame()
      for(const [k,p] of rig.tips.entries()){
        const diff=(p.y-old[k])*(up?1:-1)
        assert.ok(diff>=-1e-6&&diff<.19)
        if(i/30<end-.001)assert.ok(p.pending)
        const q=rig.pivots[k]
        assert.ok(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)>6.29)
      }
    }
    if(up)connected(rig,pair)
    else for(const [k,p] of rig.tips.entries()){
      assert.ok(!p.pending&&Math.abs(p.y-rig.pivots[k].y-.168)<.001)
      assert.equal(p.wireX,undefined)
    }
    const version=rig.pos.version
    frame()
    assert.equal(rig.pos.version,version)
  }
  assert.deepEqual(pair,original)
})

test('Нет контакта при загрузке, потеря одной жилы во время подъёма · обе штанги уходят вместе',t=>{
  const {c,pair,rig,frame}=fixture(t)
  frame()
  assert.ok(rig.tips.every(p=>!p.pending&&p.y<3.4))
  c.wireContact=pair
  for(let i=0;i<10;i++)frame()
  const prev=rig.tips.map(p=>p.y)
  c.wireContact={tips:[pair.tips[0],null]}
  frame()
  for(const [k,p] of rig.tips.entries())assert.ok(p.pending&&Math.abs(p.y-prev[k])<.01)
  for(let i=0;i<13;i++)frame(.12)
  assert.ok(rig.tips.every(p=>!p.pending&&p.y<3.4))
})

test('Переход на соседнюю ветку между кадрами · башмаки проходят под проводами',t=>{
  const {c,pair,rig,frame}=fixture(t,-1.23)
  const was=rig.tips.map(q=>q.x)
  c.wireContact=structuredClone(pair)
  for(const [k,q] of c.wireContact.tips.entries()){
    q.x+=2.46;q.wireX+=2.46;q.z=pair.tips[1-k].z;q.wireZ=pair.tips[1-k].wireZ
  }
  for(let i=1;i<=27;i++){
    c.wireRaise=Math.max(0,.85-i/30)
    frame()
    for(const [k,p] of rig.tips.entries()){
      assert.ok(Math.abs(p.x-was[k])<.2)
      if(i===13)assert.ok(p.pending&&p.y<pair.tips[k].y-.22)
      was[k]=p.x
    }
  }
  connected(rig,c.wireContact)
})
