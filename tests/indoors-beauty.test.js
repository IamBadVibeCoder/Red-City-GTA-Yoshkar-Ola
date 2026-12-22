import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,PerspectiveCamera} from 'three'
import {World,dist} from '../src/geo/index.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {Cast} from '../src/render/people.js'
import archive from '../public/data/world.json' with {type:'json'}
import people from '../public/actors-v6.json' with {type:'json'}

const w=new World(archive)
const all=w.doors.flatMap(d=>d.tenants.filter(t=>venue(t).category==='cosmetics').map(t=>({t,d})))
function aisle(r,a,b,radius=.387){
  const n=Math.ceil(dist(a,b)/.088)
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,radius),r.door.id+' '+r.scene.name+' at '+x+', '+z)
  }
}
test('Косметика и бытовая химия. Кассы и тестеры доступны, три разных текста, не более одного набора флаконов',t=>{
  const modes=new Set()
  let max=0,tries=0,mirrors=0
  for(const {t:tenant,d} of all){
    const r=makeRoom(d,tenant)
    try{
      const p=r.profile
      assert.equal(p.family,'beauty')
      if(tenant.petrovaUnit==='ples26'||tenant.trade48==='rainbow'||tenant.festival69==='raduga'||tenant.nagorny50==='ples'||tenant.kyrli72==='ples')assert.equal(p.evidence,'hall')
      else assert.ok(['analogue','goods','chain'].includes(p.evidence))
      if(tenant.source==='ples12')assert.equal(p.code,'ples')
      if(/Л.?Этуаль/iu.test(tenant.name))assert.equal(p.code,'blue')
      modes.add(p.mode)
      aisle(r,r.exit,r.counter,.48)
      assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.396))
      const [o]=r.objects
      assert.ok(dist(r.start,o)>1.55&&dist(r.exit,o)>1.55&&dist(r.counter,o)>1.82)
      aisle(r,{x:0,z:o.z},o)
      assert.equal(o.caption,o.read())
      assert.equal(new Set([o.caption,o.read(),o.read()]).size,3)
      if(r.visitors.find(n=>n.job==='sampler'))tries++
      if(r.mirror){
        mirrors++
        assert.ok(!r.blocked(r.mirror.pose.x,r.mirror.pose.z,.35))
      }
      const bottles=r.scene.children.filter(c=>c.name==='Флаконы, тестеры и косметика')
      assert.equal(bottles.length,1)
      assert.ok(bottles[0].geometry.index.count>1800)
      let total=0
      for(const o of r.scene.children)if(o.isMesh){
        total+=(o.count||1)*(o.geometry.index?.count||o.geometry.attributes.position.count)/3
        assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
        if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
      }
      assert.ok(total<49000,d.id+' '+total)
      max=Math.max(max,total)
    }finally{r.dispose()}
  }
  assert.equal(modes.size,5)
  assert.ok(all.length>=59&&tries>=18&&mirrors>=4)
  t.diagnostic(all.length+' отделов, '+tries+' с пробой аромата, '+mirrors+' с круглым зеркалом, до '+max+' треугольников')
})

test('Посетители рассматривают упаковку и подносят бумажный тестер к носу, не пересекая лицо',()=>{
  const cast=new Cast(people,true)
  const tip=new Vector3(),nose=new Vector3()
  const observed=new Set()
  for(const {t,d} of all){
    const r=makeRoom(d,t)
    const n=r.visitors.find(a=>a.job==='sampler')
    if(!n||observed.has(n.variant)){r.dispose();continue}
    const g=cast.create(n),seen=new Set()
    let lifts=0
    try{
      for(let j=0;j<364;j++){
        r.update(.04,r.start)
        cast.pose(g,n,j*.04,.04)
        const a=n.task
        seen.add(a.kind)
        if(a.kind!=='scent'||a.phase<.449||a.phase>.639)continue
        const tool=g.userData.workItem
        assert.equal(tool.geometry.name,'strip')
        g.updateMatrixWorld(true)
        tip.set(0,.154,0).applyMatrix4(tool.matrixWorld)
        nose.set(0,.094,-.119).applyMatrix4(g.userData.bones.head.matrixWorld)
        const gap=tip.distanceTo(nose)
        assert.ok(gap>.018&&gap<.059,d.id+' '+gap)
        lifts++
      }
      assert.ok(lifts>=20&&seen.has('inspect')&&seen.has('browse'))
      r.react('rob')
      r.update(.22,r.start)
      cast.pose(g,n,14.77,.22)
      assert.ok(!g.userData.workItem.visible)
      observed.add(n.variant)
    }finally{cast.dispose(g);r.dispose()}
  }
  assert.ok(observed.size>=5)
})

test('Зеркало над тестерами использует текущую позу Дани и скрывается при удалении',()=>{
  const cast=new Cast(people,true),r=makeRoom(w.doors[919])
  const m=r.mirror,n={...m.pose,hero:true}
  const camera=new PerspectiveCamera(m.fov,1.8,.03,80),g=cast.create(n)
  try{
    cast.pose(g,n,1,1/30)
    g.updateMatrixWorld(true)
    camera.position.copy(m.camera)
    camera.lookAt(m.target.x,m.target.y,m.target.z)
    camera.updateMatrixWorld(true)
    m.reflect(g,camera)
    const image=r.scene.getObjectByName('Отражение над тестерами')
    assert.ok(image.visible)
    assert.equal(image.skeleton,g.userData.rig.skeleton)
    g.position.set(0,0,r.counter.z)
    m.reflect(g,camera)
    assert.ok(!image.visible)
  }finally{cast.dispose(g);r.dispose()}
})
