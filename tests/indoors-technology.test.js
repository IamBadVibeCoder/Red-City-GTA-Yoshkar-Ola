import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {identify} from '../src/indoors/profiles.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {checkBounds} from './interior-bounds.js'

const city=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const all=city.doors.flatMap(d=>d.tenants.map(t=>({d,t,cat:venue(t).category})))
const branches=cat=>all.filter(entry=>entry.cat===cat)
const style=(d,t)=>{
  const p=identify(d,t)
  return p.lobby||p
}

test('Branch-specific visuals require an exact address and a matching organisation',()=>{
  const references=[
    ['hardmode','улица Баумана, 11Б','hall'],
    ['flash36','бульвар Чавайна, 36','archive'],
    ['alfa164','Первомайская улица, 164','hall'],
    ['alfa10','улица Эшкинина, 10Д','part'],
    ['vtb88','Комсомольская улица, 88','hall'],
    ['vtb22','улица Воинов-Интернационалистов, 22/2','part'],
    ['sber109','улица Карла Маркса, 109Б','part'],
  ]
  const shops=branches('electronics').concat(branches('bank'))
  for(const [code,address,level] of references){
    const hits=shops.filter(({d,t})=>style(d,t).code===code)
    assert.equal(hits.filter(({d})=>d.alternate==null).length,1,code)
    for(const {d,t} of hits){
      assert.equal(t.addr||d.b.addr,address,code)
      assert.equal(style(d,t).evidence,level,code)
      assert.ok(['typical','chain'].includes(style(d,{...t,addr:'Другой адрес'}).evidence),code)
      assert.equal(style(d,{...t,name:'Другой магазин'}).evidence,'typical',code)
    }
  }
  for(const code of ['mtsForum','mts','beeline','megafon','allo','dnshyper','mvideo','sber21']){
    const hit=shops.find(({d,t})=>style(d,t).code===code)
    assert.equal(style(hit.d,hit.t).evidence,'chain',code)
  }
})

test('All banks keep their fictional game footprint and existing venue behaviour',()=>{
  for(const {d,t} of branches('bank')){
    const p=identify(d,t),i=d.id%3
    assert.equal(p.evidence,'fiction')
    assert.equal(p.code,'bank'+i)
    assert.equal(p.w,[8.5,10.8,14.4][i])
    assert.equal(p.d,[10.4,11.86,13.3][i])
    const r=makeRoom(d,t)
    try{
      assert.ok(r.guards.length>0&&r.cases.length===0)
      for(const actor of r.guards){
        for(const n of r.waiting)assert.ok(Math.hypot(n.x-actor.x,n.z-actor.z)>1.24,t.name)
      }
      assert.equal(r.shop.loot,7900)
      assert.ok(r.react('rob')?.voice)
      assert.equal(r.react('rob'),null)
      const events=[]
      for(let j=0;j<90;j++){
        const result=r.update(.05,r.start)
        if(result)events.push(result)
      }
      assert.deepEqual(events,[{leave:true}])
      assert.ok(r.waiting.every(n=>n.handsUp>.8&&!n.phone))
    }finally{r.dispose()}
  }
})

for(const category of ['electronics','bank'])test(category+' interiors fit, release and admit a body through the whole centre lane',t=>{
  const list=branches(category),counts={},seen=new Set()
  let max=0,total=0,worst='',seats=0
  for(const {d,t:tenant} of list){
    const name=tenant.name+' #'+d.id
    const r=makeRoom(d,tenant)
    try{
      const p=r.profile.lobby||r.profile
      assert.equal(r.profile.family,category==='bank'?'vault':'tech')
      counts[p.evidence]=(counts[p.evidence]||0)+1
      seen.add(p.code)
      assert.equal(r.blocked(r.clerk.x,r.clerk.z,.42),false,name)
      assert.equal(r.blocked(0,r.counter.z-1),true,name)
      for(let z=r.counter.z;z<=r.exit.z;z+=.089)assert.equal(r.blocked(0,z,.48),false,name)
      for(const s of [-1,1])assert.equal(r.blocked(s*.817,r.counter.z+.075,.36),false,name)
      if(p.code==='hardmode'||p.code==='alfa164'||p.code==='sber109')assert.equal(r.waiting.length,2,name)
      if(r.profile.lobby&&r.waiting.length)assert.ok(r.scene.getObjectByName('Мягкие кресла'),name)
      seats+=r.waiting.length
      for(const n of r.waiting){
        assert.ok(Math.abs(n.x)>1&&r.blocked(n.x,n.z,.12),name)
        assert.ok(Math.abs(n.x)<r.width/2-.35&&Math.abs(n.z)<r.depth/2-.4,name)
        assert.ok(n.seated>.4&&n.seated<.53,name)
      }
      for(let j=0;j<90;j++){
        r.update(.08,r.counter)
        for(const a of r.visitors){
          assert.ok(Math.abs(a.x)>1&&!r.blocked(a.x,a.z,.35),name)
          for(const n of r.waiting)assert.ok(Math.hypot(n.x-a.x,n.z-a.z)>.75,name)
        }
      }
      let n=0,calls=0
      for(const mesh of r.scene.children)if(mesh.isMesh){
        const g=mesh.geometry
        n+=(g.index?.count??g.attributes.position.count)/3*(mesh.count??1)
        calls++
        if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite),name)
        for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),name)
        if(g.index)assert.ok(g.index.array.every(i=>i<g.attributes.position.count),name)
        checkBounds(mesh,r,name)
      }
      assert.ok(calls<=7,name)
      assert.ok(n>4500&&n<64000,name+' '+n)
      total+=n
      if(n>max){max=n;worst=name}
    }finally{
      r.dispose()
      assert.equal(r.scene.children.length,0,name)
    }
  }
  assert.ok(list.length>=(category==='bank'?60:80))
  assert.ok(seen.size>=(category==='bank'?12:19))
  t.diagnostic(list.length+' залов, '+seats+' сидящих, '+seen.size+' моделей, среднее '+Math.round(total/list.length)+' тр., до '+max+' в '+worst)
  t.diagnostic(JSON.stringify(counts))
})
