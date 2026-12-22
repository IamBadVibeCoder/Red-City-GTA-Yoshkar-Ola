import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {counterProfile,counterStyle} from '../src/indoors/food-fresh.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const shops=world.doors.flatMap(d=>d.tenants.filter(t=>
  counterStyle({scene:{name:t.name},shop:venue(t),tenant:t})).map(t=>({t,d})))

test('The photo of an identified counter does not become an address match for another branch',()=>{
  const addresses=[
    ['Йола-маркет','улица Эшкинина, 19','eshkinina','historic'],
    ['Семол','Первомайская улица, 115','eco','hall'],
    ['Сырная лавка','улица Эшкинина, 10Г','cheese','part'],
  ]
  for(const [name,addr,code,evidence] of addresses){
    const hits=shops.filter(({t,d})=>t.name===name&&(t.addr||d.b.addr)===addr&&
      (d.alternate==null||!world.doors[d.alternate].tenants.includes(t)))
    assert.equal(hits.length,1,name)
    const {t,d}=hits[0],p=counterProfile(d,t)
    assert.equal(p.code,code)
    assert.equal(p.evidence,evidence)
    assert.equal(counterProfile(d,{...t,addr:'улица Ленина, 1'}),undefined)
  }
  const akash=shops.filter(({t})=>t.name==='Акашево'&&t.source==='akashevo')
  assert.equal(akash.length,7)
  for(const {t,d} of akash)assert.equal(counterProfile(d,t).evidence,'chain')
  for(const t of [{name:'Акашево',type:'school'},{name:'Магнит',type:'supermarket'}]){
    assert.equal(counterStyle({scene:{name:t.name},shop:venue(t),tenant:t}),undefined)
  }
})

test('Glass counters have visible stock, finite transforms, side access and a clear queue in every mapped shop',t=>{
  let count=0,total=0,max=0,worst=''
  const byType=new Map()
  for(const {d,t:shop} of shops){
    const r=makeRoom(d,shop),name=shop.name+' #'+d.id
    try{
      const code=counterStyle({...r,tenant:shop})?.code
      assert.ok(code,name)
      byType.set(code,(byType.get(code)||0)+1)
      assert.equal(r.blocked(r.clerk.x,r.clerk.z,.42),false,name)
      assert.equal(r.blocked(0,r.counter.z-1.03),true,name)
      for(let z=r.counter.z;z<r.exit.z;z+=.071)assert.equal(r.blocked(0,z,.48),false,name)
      for(const s of [-1,1])assert.equal(r.blocked(s*.817,r.counter.z+.075,.36),false,name)
      for(const actor of r.visitors)assert.ok(Math.abs(actor.x)>1&&!r.blocked(actor.x,actor.z,.35),name)
      const glass=r.scene.children.filter(c=>c.name==='Стекло витрин')
      assert.equal(glass.length,1,name)
      assert.equal(glass[0].material.depthWrite,false,name)
      assert.ok(glass[0].geometry.attributes.position.count>=24,name)
      let n=0,calls=0
      for(const mesh of r.scene.children)if(mesh.isMesh){
        calls++
        const g=mesh.geometry
        n+=(g.index?.count??g.attributes.position.count)/3*(mesh.count??1)
        if(mesh.isInstancedMesh)
          assert.ok(mesh.instanceMatrix.array.every(Number.isFinite),name)
        else assert.ok(g.attributes.position.array.every(Number.isFinite),name)
      }
      assert.ok(calls<=7,name)
      assert.ok(n>4500&&n<64000,name+' '+n)
      total+=n
      count++
      if(n>max){max=n;worst=name}
    }finally{
      r.dispose()
      assert.equal(r.scene.children.length,0,name)
    }
  }
  assert.ok(count>=145)
  assert.ok(byType.get('yola')>=80)
  assert.ok(byType.get('akash')>=17)
  assert.ok(byType.get('semol')>=14)
  t.diagnostic(count+' залов, среднее '+Math.round(total/count)+' треугольников, до '+max+' в '+worst)
  t.diagnostic(JSON.stringify(Object.fromEntries(byType)))
})
