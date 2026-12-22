import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {World,dist} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {Cast} from '../src/render/people.js'
import archive from '../public/data/world.json' with {type:'json'}
import people from '../public/actors-v6.json' with {type:'json'}

const w=new World(archive),cast=new Cast(people,true)
const types=['hairdresser','optician','beauty','tattoo','massage']
const make=(id,type)=>makeRoom(w.doors[id],w.doors[id].tenants.find(t=>t.type===type))
function step(g,n,t){
  cast.pose(g,n,t,1/60)
  g.updateMatrixWorld(true)
  for(const b of Object.values(g.userData.bones))assert.ok(b.matrixWorld.elements.every(Number.isFinite))
}
function sweep(r,a,b){
  const n=Math.ceil(dist(a,b)/.092)
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,.391),r.door.id+' '+r.scene.name+' at '+x+', '+z)
  }
}
test('Салоны и оптика. Ко всем стойкам и журнальным столикам можно подойти, зал обходится без тяжёлой геометрии',t=>{
  let count=0,max=0,cuts=0,frames=0
  const modes=new Set()
  for(const d of w.doors)for(const tenant of d.tenants){
    if(!types.includes(tenant.type))continue
    count++
    const r=makeRoom(d,tenant)
    assert.equal(r.profile.family,'salon')
    const {mode}=r.profile
    modes.add(mode)
    assert.ok(['analogue','part','chain'].includes(r.profile.evidence))
    sweep(r,r.exit,r.counter)
    assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.344))
    const page=r.objects[0]
    assert.ok(dist(r.start,page)>1.55)
    assert.ok(dist(r.exit,page)>1.55)
    sweep(r,r.start,page)
    const story=page.read()
    assert.equal(story,page.caption)
    assert.equal(new Set([story,page.read(),page.read()]).size,3)
    assert.equal(story,page.read())
    assert.equal(!!r.mirror,tenant.type==='hairdresser')
    if(mode==='hairdresser'){
      cuts++
      sweep(r,r.counter,r.mirror.pose)
      assert.ok(!r.blocked(r.mirror.camera.x,r.mirror.camera.z,.217))
      assert.ok(r.visitors.find(n=>n.job==='barber'))
      assert.ok(r.waiting[0].styleVisitor)
    }
    if(mode==='optician'){
      frames++
      assert.equal(r.shop.item,'Футляр для очков')
      assert.equal(r.clerk.clerkName,'Консультант')
      assert.ok(r.scene.getObjectByName('Солнцезащитные очки и оправы')?.geometry.index.count>24000)
    }
    for(const n of r.waiting)assert.ok(r.blocked(n.x,n.z,.19))
    let tris=0
    for(const o of r.scene.children)if(o.isMesh){
      assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
      if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
      tris+=(o.count||1)*(o.geometry.index?.count||o.geometry.attributes.position.count)/3
    }
    max=Math.max(max,tris)
    for(let i=0;i<165;i++){
      r.update(.064,r.start)
      for(const n of r.visitors)assert.ok(!r.blocked(n.x,n.z,.363))
    }
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
  assert.ok(cuts>=49&&frames>=13&&count>=87)
  assert.ok(max<35000,max)
  assert.equal(modes.size,7)
  t.diagnostic(count+' залов, '+cuts+' со стрижкой и '+frames+' с оправами, максимум '+max+' треугольников без людей')
})

test('Адресная фотография отделяется от фотографии сети и местного аналога',()=>{
  const addresses=[
    [2008,'hairdresser','v9'],[7480,'hairdresser','l68'],[7481,'hairdresser','kt127'],
    [595,'beauty','my86'],[844,'massage','bliss122'],[852,'beauty','love132'],
    [54,'hairdresser','chio','chain'],[1233,'hairdresser','chio','chain'],[1241,'hairdresser','chio','chain'],
    [354,'beauty','be','chain'],[7486,'beauty','be','chain'],[7484,'optician','bay','chain'],
    [7485,'optician','bay','chain'],[2260,'optician','bay','chain'],
    [1451,'optician','family','analogue'],[72,'optician','lens','analogue'],
    [2193,'tattoo','ink','analogue']
  ]
  for(const [id,type,code,evidence='part'] of addresses){
    const r=make(id,type)
    assert.equal(r.profile.code,code,id)
    assert.equal(r.profile.evidence,evidence,id)
    r.dispose()
  }
  // An unrelated salon in the same building must not inherit the design.
  const other=makeRoom(w.doors[2008],{type:'hairdresser',name:'Другая парикмахерская'})
  assert.equal(other.profile.evidence,'analogue')
  other.dispose()
})

test('Машинка движется у затылка клиента, пауза и тревога убирают её из руки',t=>{
  let near=9,far=0,samples=0
  for(const id of [2008,54,7480]){
    const r=make(id,'hairdresser')
    const guest=r.waiting[0],stylist=r.visitors.find(n=>n.job==='barber')
    const head=cast.create(guest),body=cast.create(stylist)
    for(let i=0;i<731;i++){
      r.update(1/60,r.start)
      step(head,guest,i/60)
      step(body,stylist,i/60)
      const tool=body.userData.workItem
      if(stylist.task.kind==='listen')assert.ok(!tool?.visible)
      if(!tool?.visible||tool.scale.y<.992)continue
      assert.equal(tool.geometry.name,'clipper')
      assert.ok(tool.geometry.index.count<=201*3)
      const blade=new Vector3(0,.098,-.021).applyMatrix4(tool.matrixWorld)
      const scalp=new Vector3(0,.117,-.002).applyMatrix4(head.userData.bones.head.matrixWorld)
      const gap=blade.distanceTo(scalp)
      near=Math.min(near,gap)
      far=Math.max(far,gap)
      samples++
    }
    assert.ok(body.userData.workItem.visible)
    r.react('rob')
    r.update(.056,r.start)
    step(body,stylist,12.41)
    assert.ok(!body.userData.workItem.visible)
    assert.ok(!head.userData.workItem?.visible)
    cast.dispose(head)
    cast.dispose(body)
    r.dispose()
  }
  assert.ok(samples>900&&near>.073&&far<.189,[samples,near,far].join('/'))
  t.diagnostic(samples+' замеров радиуса от центра затылка до машинки, '+near.toFixed(3)+'…'+far.toFixed(3)+' м')
})

test('Пара за столом маникюра работает и разговаривает по очереди',()=>{
  const r=make(354,'beauty')
  const [a,b]=r.waiting
  const g=cast.create(a),h=cast.create(b)
  const turns=new Set()
  let contact=Infinity
  for(let i=0;i<771;i++){
    r.update(1/60,r.start)
    step(g,a,i/60)
    step(h,b,i/60)
    assert.ok(!(a.task.talking&&b.task.talking))
    if(a.task.talking)turns.add('stylist')
    if(b.task.talking)turns.add('customer')
    if(g.userData.workItem?.visible&&g.userData.workItem.scale.y>.98){
      const tool=g.userData.workItem
      assert.equal(tool.geometry.name,'brush')
      const tip=new Vector3(0,-.091,0).applyMatrix4(tool.matrixWorld)
      const fingers=new Vector3(0,-.159,0).applyMatrix4(h.userData.bones.handL.matrixWorld)
      contact=Math.min(contact,tip.distanceTo(fingers))
    }
  }
  assert.ok(contact<.046,contact)
  assert.deepEqual([...turns],['stylist','customer'])
  r.react('rob')
  step(g,a,13.07)
  assert.ok(!g.userData.workItem.visible)
  cast.dispose(g)
  cast.dispose(h)
  r.dispose()
})

test('Зеркало для парикмахерской показывает именно голову и использует исходные кости и текстуры',()=>{
  const r=make(7481,'hairdresser'),m=r.mirror
  const n={role:'Даня',...m.pose,speed:0}
  const g=cast.create(n),camera=new PerspectiveCamera(m.fov,844/390,.03,100)
  step(g,n,1.05)
  camera.position.copy(m.camera)
  camera.lookAt(m.target.x,m.target.y,m.target.z)
  camera.updateMatrixWorld(true)
  const reflected=[-.056,.128,.269].map(y=>{
    const a=new Vector3(0,y,-.069).applyMatrix4(g.userData.bones.head.matrixWorld)
    a.x=2*m.x-a.x
    return a.project(camera)
  })
  assert.ok(reflected.every(a=>Math.abs(a.x)<.167&&Math.abs(a.y)<.823))
  assert.ok(reflected[2].y-reflected[0].y>.938)
  m.reflect(g,camera)
  const pane=r.scene.children.find(c=>c.isSkinnedMesh)
  assert.ok(pane.visible)
  assert.equal(pane.geometry,g.userData.rig.geometry)
  assert.equal(pane.skeleton,g.userData.rig.skeleton)
  assert.ok(pane.material.isMeshStandardMaterial)
  m.reflect(null,camera)
  assert.ok(!pane.visible)
  r.dispose()
  assert.equal(r.scene.children.length,0)
  cast.dispose(g)
})
