import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {foodCode,foodProfile} from '../src/indoors/food-profiles.js'
import {localMenu} from '../src/indoors/refreshment.js'
import {PerspectiveCamera} from 'three'
import {makeRoom,venue} from '../src/indoors/index.js'
import {driverBeats} from '../src/story/driver.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const shops=world.doors.flatMap(d=>d.tenants.map(t=>({d,t}))).filter(({t})=>
  t.name==='Магнит'||['bakery','cafe'].includes(venue(t).category))

test('Campaign cafés, bakery and grocery use the matching branch with a stated source quality',()=>{
  for(const [name,code,evidence] of [
    ['Подкогольная','pod','historic'],['Блин Бери','blin','chain'],
    ['Хлебница','khleb','chain'],['Магнит','magnit','chain'],
  ]){
    const g=driverBeats.find(g=>g.kind==='enter'&&g.venue===name)
    assert.ok(g,name)
    const target=shops.find(({d,t})=>name===t.name&&Math.hypot(g.x-d.x,g.z-d.z)<3)
    assert.ok(target,g.id)
    const p=foodProfile(target.d,target.t)
    assert.equal(p?.code,code,name)
    assert.equal(p.evidence,evidence,name)
  }
  assert.equal(foodProfile({b:{addr:'улица Воинов-Интернационалистов, 27'}},
    {name:'Хлебница',x:2160.6,z:-60.4}),undefined)
  assert.equal(foodProfile({b:{addr:'улица Кирова, 6'}},{name:'Блин Бери'}),undefined)
  assert.equal(foodProfile({b:{addr:'улица Волкова, 166'}},{name:'Гости'}),undefined)
  assert.equal(foodCode({scene:{name:'Магнит Косметик'},shop:{category:'cosmetics'}}),undefined)
})

test('All mapped food rooms have a generous clear aisle, an occupied counter and bounded geometry',t=>{
  const codes=new Map(),evidence=new Map()
  let total=0,max=0,worst=''
  for(const {d,t:tenant} of shops){
    const room=makeRoom(d,tenant)
    try{
      const code=foodCode({...room,tenant})
      assert.ok(code,tenant.name)
      codes.set(code,(codes.get(code)||0)+1)
      if(room.profile){
        assert.equal(room.profile.family,'food')
        const rating=room.profile.evidence
        assert.ok(['hall','historic','part','chain','table','equipment','analogue'].includes(rating))
        evidence.set(rating,(evidence.get(rating)||0)+1)
      }
      for(let z=room.counter.z;z<room.exit.z;z+=.075)assert.equal(room.blocked(0,z,.48),false,tenant.name)
      assert.equal(room.blocked(room.clerk.x,room.clerk.z,.42),false,tenant.name)
      assert.equal(room.blocked(0,room.counter.z-1.03),true,tenant.name)
      for(const actor of room.visitors){
        assert.equal(room.blocked(actor.x,actor.z,.35),false,tenant.name)
        assert.ok(Math.abs(actor.x)>1,tenant.name)
      }
      let n=0,calls=0
      for(const mesh of room.scene.children)if(mesh.isMesh){
        calls++
        const g=mesh.geometry
        n+=(g.index?.count??g.attributes.position.count)/3*(mesh.count??1)
        if(mesh.isInstancedMesh)
          assert.ok(mesh.instanceMatrix.array.every(Number.isFinite),tenant.name)
      }
      assert.ok(calls<=6,tenant.name)
      assert.ok(n>1500&&n<64000,tenant.name+' '+n)
      total+=n
      if(n>max){max=n;worst=tenant.name}
    }finally{
      room.dispose()
      assert.equal(room.scene.children.length,0)
    }
  }
  assert.ok(codes.size>=45)
  assert.ok(codes.get('magnit')>=50)
  assert.ok(codes.get('khleb')>=11)
  assert.ok(evidence.get('hall')>=10)
  t.diagnostic(shops.length+' залов, '+codes.size+' типов оформления, среднее '+Math.round(total/shops.length)+
    ' треугольников, максимум '+max+' в «'+worst+'». Геометрия надписей проверяется в браузере отдельно.')
  t.diagnostic(JSON.stringify(Object.fromEntries(evidence)))
})
test('«Простая еда» различает шесть залов, витрины навынос и открытки в зале на набережной',()=>{
  const dining=new Map([[799,'market20a'],[9412,'market20a'],[978,'lenin'],[1963,'brugge'],[2143,'nikonov'],[2359,'market']])
  let counters=0
  for(const {d,t} of shops){
    if(!/^простая еда$/iu.test(t.name)||d.foodTruck)continue
    const r=makeRoom(d,t)
    try{
      const line=dining.get(d.id)??'take'
      assert.equal(r.profile?.line,line)
      assert.equal(r.profile.evidence,d.id===799?'hall':d.id===1963?'part':'chain')
      assert.equal(r.scene.children.filter(c=>c.name==='Стекло витрин').length,1)
      if(line==='take'){
        counters++
        assert.equal(r.waiting.length,0)
      }else{
        assert.equal(r.waiting.filter(n=>!!n.table).length,2)
        assert.ok(r.waiting.every(n=>n.table.snack===false))
        dining.delete(d.id)
      }
      if(d.id===1963){
        const o=r.objects[0]
        assert.equal(o.prompt,'Почитать открытки')
        assert.equal(o.ground,0)
        assert.ok(Math.hypot(o.x-r.counter.x,o.z-r.counter.z)>1.82)
        for(let x=0;x>o.x;x-=.08)assert.equal(r.blocked(x,o.z,.406),false)
        assert.equal(r.blocked(o.x,o.z,.406),false)
        const lines=Array.from({length:3},()=>o.read())
        assert.equal(new Set(lines).size,3)
        assert.equal(o.read(),lines[0])
      }
    }finally{r.dispose()}
  }
  assert.equal(dining.size,0)
  assert.ok(counters>=5)
})

test('Кофейни на Царьградском. Адресные слайды и выставка, в торговом центре своя стойка',()=>{
  for(const [id,code,evidence] of [[7566,'coffeeville','part'],[7567,'lecture','hall'],[1451,'tasting','chain']]){
    const {d,t}=shops.find(({d,t})=>d.id===id&&['pol-neba','coffeeville'].includes(t.source))
    const r=makeRoom(d,t)
    try{
      assert.equal(r.profile.code,code)
      assert.equal(r.profile.evidence,evidence)
      assert.notEqual(foodProfile(d,{...t,addr:'Другой проспект, 33'})?.code,code)
      assert.equal(r.waiting.length,2)
      const hints=[],p={...r.start,speed:0}
      const g={door:d,tenant:t,room:r,player:p,settings:{audio:false}}
      assert.deepEqual(localMenu(g).slice(0,4).map(c=>c.id),['coffee','honey','cocoa','bun'])
      assert.ok(localMenu(g).some(c=>c.id==='latte'))
      if(id===1451){
        assert.ok(!r.objects)
        continue
      }
      assert.equal(r.objects.length,id===7567?1:3)
      const camera=new PerspectiveCamera(65,844/390,.07,92)
      for(let j=0;j<4;j++){
        const o=r.objects[j%r.objects.length]
        assert.ok(!r.blocked(o.x,o.z,.411))
        for(let x=0;x<o.x;x+=.083)assert.ok(!r.blocked(x,o.z,.362))
        Object.assign(p,{x:o.x,z:o.z})
        hints.push(o.read(g))
        r.update(.1,p)
        assert.ok(r.drill(camera,p))
        assert.ok(camera.position.toArray().every(Number.isFinite))
      }
      assert.equal(new Set(hints).size,3)
      assert.equal(hints[3],hints[0])
      if(id===7567)assert.ok(hints[2].includes('1928'))
      r.update(.016,r.exit)
      assert.equal(r.drill(camera,r.exit),false)
    }finally{
      r.dispose()
      assert.equal(r.scene.children.length,0)
    }
  }
})
