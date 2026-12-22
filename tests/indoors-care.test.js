import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {carePlan} from '../src/indoors/care-plan.js'
import {careGame} from '../src/indoors/procedures.js'
import {receptionWing} from '../src/indoors/care-corners.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive)
const all=world.doors.flatMap(d=>d.tenants.filter(t=>carePlan(d,t)).map(t=>({t,d})))
const plan=(id,change={})=>{
  const d=world.doors[id]
  return carePlan(d,{...d.tenants.find(t=>carePlan(d,t)),...change})
}
function sweep(r,a,b){
  const n=Math.max(1,Math.ceil(dist(a,b)/.073))
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,.432),r.door.id+' '+r.scene.name+' at '+x+', '+z)
  }
}

test('Адресные фото отделены от сетевых ориентиров и других этажей',()=>{
  const seen=new Set()
  for(const [id,code,evidence] of [[692,'marx','hall'],[2266,'petrov','hall'],[2380,'lobach','hall'],
    [1485,'kirova','hall'],[2261,'aibolit','chain'],[750,'alpha','hall'],[1775,'belaya','hall'],
    [2131,'medal','hall'],[1979,'mtk','hall'],[2467,'mrt','part'],[2260,'inter','part'],
    [161,'zoo','historic'],[116,'vet-clock','part'],[472,'hearing','part'],[134,'rkb','chain']]){
    const p=plan(id)
    assert.equal(p.code,code,'d'+id)
    assert.equal(p.evidence,evidence,'d'+id)
    assert.notEqual(plan(id,{addr:'Другая улица'}).code,p.code)
    if(id===692||id===2266||id===2380)seen.add(p.bench)
  }
  assert.equal(seen.size,3)
  for(const id of [2266,2267])assert.equal(plan(id).mode,id===2266?'office':'lab')
  assert.equal(carePlan(world.doors[354],{name:'Другие услуги',type:'beauty'}),undefined)
})

test('У каждого зала есть касса, сиденья, проходы и отдельное действие у стойки',t=>{
  const codes=new Set(),modes=new Set()
  let stations=0,maximum=0
  for(const {t,d} of all){
    assert.equal(venue(t).category,'medical')
    const r=makeRoom(d,t)
    try{
      const k='d'+d.id+' '+t.name
      assert.equal(r.profile.family,'care',k)
      const [o]=r.objects
      assert.ok(o.prompt,k)
      assert.ok(Math.abs(o.ground)<.001)
      assert.ok(dist(o,r.counter)>1.86&&dist(o,r.exit)>1.32,k)
      assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.344),k)
      const turn={x:0,z:o.z}
      sweep(r,r.start,r.counter);sweep(r,turn,o);sweep(r,r.counter,r.exit)
      assert.ok(r.waiting.length&&r.waiting.length<=4,k)
      assert.ok(r.waiting.every(n=>n.seated>.42&&n.seated<.54&&r.blocked(n.x,n.z,.05)),k)
      if(receptionWing(r))assert.equal(r.waiting[0].classmate,'type')
      const g={room:r,tenant:t,player:{hp:30,...o},ui:{counter(a){g.open=a}}}
      if(o.station){
        stations++
        o.read(g)
        assert.equal(g.open,o)
        assert.equal(careGame(g,o)?.mode,o.station,k)
        assert.equal(careGame(g,{...o}),undefined,k)
        assert.equal(careGame(g),undefined,k)
      }else{
        assert.notEqual(o.read(),o.read())
        assert.equal(careGame(g,o),undefined,k)
      }
      const batches=r.scene.children.filter(c=>c.isInstancedMesh)
      assert.ok(batches.length<=6,k)
      const tris=batches.reduce((value,c)=>value+c.count*(c.geometry.index?.count??c.geometry.attributes.position.count)/3,0)
      assert.ok(tris<69000,k)
      maximum=Math.max(maximum,tris)
      codes.add(r.profile.code);modes.add(r.profile.mode)
    }finally{
      r.dispose()
      assert.equal(r.scene.children.length,0)
    }
  }
  assert.ok(all.length>=110&&stations>=90&&modes.size>=12&&codes.size>=27)
  t.diagnostic(JSON.stringify({total:all.length,stations,codes:codes.size,types:modes.size,maximum}))
})

test('Посетители, включая живую очередь, не заходят на тренажёр и сиденья',t=>{
  let lines=0
  for(const {t,d} of all){
    const r=makeRoom(d,t)
    try{
      if(r.queue)lines++
      const o=r.objects[0]
      const k='d'+d.id+' '+t.name
      for(let j=0;j<310;j++){
        r.update(.087,r.start,800)
        for(const n of r.visitors){
          assert.ok(!r.blocked(n.x,n.z,.341),k)
          assert.ok(dist(n,o)>.92,k+' '+dist(n,o))
          assert.ok(Math.abs(n.x)>1,k)
        }
      }
      assert.ok(r.waiting.every(n=>n.task?.clock!==undefined),k)
    }finally{r.dispose()}
  }
  assert.ok(lines>0)
  t.diagnostic(lines+' очередей')
})
