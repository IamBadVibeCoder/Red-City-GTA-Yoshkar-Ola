import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {identify} from '../src/indoors/profiles.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const all=world.doors.flatMap(d=>d.tenants.map(t=>[d,t]))
const hotels=all.filter(([,t])=>venue(t).category==='hotel')

function access(r,a,b,radius=.365){
  const n=Math.ceil(dist(a,b)/.058)
  for(let i=0;i<=n;i++){
    const t=i/n
    const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
    assert.ok(!r.blocked(x,z,radius),r.scene.name+' x='+x+' z='+z)
  }
}
function budget(r){
  let count=0,calls=0,batches=0
  for(const o of r.scene.children)if(o.isMesh){
    calls++
    if(o.isInstancedMesh)batches++
    const g=o.geometry
    assert.ok(g.attributes.position.count>0)
    if(!o.isInstancedMesh)assert.ok(g.attributes.position.array.every(Number.isFinite))
    else assert.ok(o.instanceMatrix.array.every(Number.isFinite))
    count+=(g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)
  }
  assert.ok(calls<12&&batches<=(r.suite?7:6))
  assert.ok(count<(r.suite?26500:70000),r.scene.name+' '+count)
  return count
}
function cleanup(r){
  r.dispose()
  assert.equal(r.scene.children.length,0)
}

test('В отдельном номере свободны проходы, до кровати и воды нужно дойти, вода исчезает единожды',t=>{
  const codes=new Set()
  let verified=0,max=0
  for(const [d,tenant] of hotels){
    const r=makeRoom(d,{...tenant,stay:true})
    const {profile:p,start,exit,counter,suite}=r
    assert.ok(suite&&p.family==='suite')
    if(p.evidence==='part')verified++
    codes.add(p.code)
    const {bed,pickup}=suite
    assert.equal(bed,counter)
    assert.equal(r.clerk,null)
    assert.deepEqual(r.visitors,[])
    assert.ok(!r.alarm&&!r.react('rob'))
    assert.ok(suite.label.endsWith(p.floor+' этаж'))
    assert.equal(p.floor===1,p.windowRise===0)
    assert.ok(p.floor<=d.b.levels&&p.windowRise>=0)
    assert.ok(p.windowRise+1.56+(d.stairs?.height||0)<d.b.h)
    assert.ok(dist(start,exit)>1.32&&dist(start,bed)>1.62&&dist(start,pickup)>1.17)
    assert.ok(dist(pickup,bed)>1.17)
    access(r,start,bed)
    access(r,bed,pickup)
    access(r,pickup,exit)
    access(r,exit,start)
    access(r,start,{x:0,z:r.depth/2-.936})
    assert.ok(r.blocked(-1.51,.272,.325),'Матрас')
    assert.ok(r.blocked(2.171,pickup.z,.12),'Столик')
    assert.ok(r.blocked(-1.437,-2.681,.27),'Шкаф')
    const n=r.scene.children.length
    r.update(.05,start,120)
    max=Math.max(max,budget(r))
    assert.ok(pickup.take())
    assert.equal(r.scene.children.length,n-1)
    assert.ok(!pickup.take())
    assert.equal(r.scene.children.length,n-1)
    cleanup(r)
  }
  t.diagnostic(hotels.length+' спален, '+codes.size+' вариантов, по фото '+verified+', до '+max+' треугольников')
  assert.ok(verified>=15&&codes.size>=17)
})

test('У гостиниц отдельные фойе. Общежития и приход не продают ночёвки',t=>{
  let desk=0,parish=0,max=0
  for(const [door,tenant] of all){
    const watch=tenant.type==='dormitory'||tenant.name==='Лютеранский приход'
    if(!watch&&venue(tenant).category!=='hotel')continue
    const r=makeRoom(door,tenant)
    assert.equal(r.profile.family,watch?'watch':'inn')
    assert.ok(!r.suite&&r.clerk)
    if(watch){
      const quiet=tenant.name==='Лютеранский приход'
      assert.equal(r.clerk.clerkName,quiet?'Служитель':'Вахтёр')
      assert.equal(venue(tenant).loot+venue(tenant).price,0)
      assert.equal(identify(door,{...tenant,stay:true}).family,'watch')
      if(quiet)parish++
      else desk++
    }
    access(r,r.start,r.counter,.4)
    access(r,r.counter,r.exit,.4)
    assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.39))
    max=Math.max(max,budget(r))
    cleanup(r)
  }
  t.diagnostic('Максимум в фойе '+max+' треугольников')
  assert.ok(desk>=8&&parish>=1)
})

test('Воскресенский, 11 имеет пять залов, в соседних отелях отдельные кафе',t=>{
  const ids=new Map([[2166,['azimut','film']],[7472,['club']],[7473,['trattoria','lemon']],
    [1427,['rubiton']],[1428,['rubiton-grill']],[1564,['revizor-cafe']],[1565,['revizor']]])
  const halls=[]
  for(const [id,names] of ids){
    const d=world.doors[id]
    for(const code of names){
      const item=d.tenants.find(t=>identify(d,t)?.code===code)
      assert.ok(item,code)
      const r=makeRoom(d,item)
      assert.ok(!r.suite)
      if(code==='club')assert.equal(r.profile.evidence,'analogue')
      const moved=identify(d,{...item,addr:'Другой адрес, 12'})
      assert.ok(moved?.code!==code,'Адресная модель не должна закрепиться за чужим входом')
      access(r,r.start,r.counter,.423)
      access(r,r.counter,r.exit,.423)
      for(const n of r.waiting||[]){
        assert.ok(r.blocked(n.x,n.z,0))
        assert.ok(Math.abs(n.x)>1&&n.seated>0)
      }
      if(code==='film'){
        const movie=r.scene.children.find(m=>m.material?.uniforms?.elapsed)
        assert.ok(movie)
        assert.equal(movie.material.uniforms.elapsed.value,0)
        r.update(.5,r.start,1400)
        assert.equal(movie.material.uniforms.elapsed.value,.5)
        const s=r.screen
        s.play()
        assert.equal(s.remaining,s.duration)
        assert.ok(!r.waiting.some(n=>dist(n,s.seat)<.89))
        r.update(38,r.start,1400)
        assert.equal(s.remaining,0)
        s.stop()
        r.update(1,r.start,1400)
        assert.equal(s.remaining,s.duration-1)
        assert.equal(s.playing,false)
        assert.equal(r.waiting.length,2)
      }
      halls.push(code+' '+budget(r))
      cleanup(r)
    }
  }
  t.diagnostic(halls.join(', '))
})
