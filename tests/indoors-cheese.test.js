import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {World,dist} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {Cast} from '../src/render/people.js'
import {cheesePlan} from '../src/indoors/sernur-profile.js'
import archive from '../public/data/world.json' with {type:'json'}
import people from '../public/actors-v6.json' with {type:'json'}

const w=new World(archive)
const all=w.doors.flatMap(d=>d.tenants.filter(t=>cheesePlan(d,t)).map(t=>({t,d})))
const museum=()=>makeRoom(w.doors[1844],w.doors[1844].tenants.find(t=>t.type==='museum'))

test('Сырный комплекс и фирменные прилавки. Холодильники и проходы для всех входов',t=>{
  let shops=0,stalls=0,max=0
  for(const {d,t:tenant} of all){
    const r=makeRoom(d,tenant)
    try{
      const p=r.profile
      if(tenant.name==='Сернурский сырзавод'){
        shops++
        assert.equal(p.evidence,'chain')
        if(p.stall)stalls++
        assert.equal(p.code,'sernur')
      }else{
        assert.equal(p.evidence,'part')
        assert.equal(cheesePlan(d,{...tenant,addr:'улица Кирова, 6'}),undefined)
      }
      assert.equal(r.scene.getObjectByName('Стекло витрин').material.depthWrite,false)
      for(let z=r.counter.z;z<r.exit.z;z+=.089)assert.ok(!r.blocked(0,z,.482))
      for(const actor of [r.clerk,...r.visitors])assert.ok(!r.blocked(actor.x,actor.z,.357))
      let triangles=0
      for(const o of r.scene.children)if(o.isMesh){
        triangles+=(o.count||1)*(o.geometry.index?.count||o.geometry.attributes.position.count)/3
        if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
      }
      max=Math.max(max,triangles)
      assert.ok(triangles>=14500&&triangles<50000,d.id+' '+triangles)
    }finally{r.dispose()}
  }
  assert.ok(shops>=22&&stalls>=3)
  t.diagnostic(shops+' фирменных точек, '+all.length+' входов с музеем и лавкой, максимум '+max+' треугольников')
})

test('В мастерской доступны проходы к экспонатам, меню и записке за пределами прохода',()=>{
  const r=museum()
  try{
    assert.equal(r.shop.item,'Сырная тарелка')
    assert.equal(r.objects.length,3)
    const actors=[...r.visitors,...r.waiting]
    for(const o of r.objects){
      assert.ok(o.prompt&&o.caption)
      assert.ok(Math.abs(o.x)>1.21)
      for(let i=0;i<=100;i++){
        const p={x:o.x*i/100,z:o.z}
        assert.ok(!r.blocked(p.x,p.z,.426),o.prompt)
        for(const n of actors)assert.ok(dist(n,p)>.72,o.prompt)
      }
    }
  }finally{r.dispose()}
})

test('На занятии ложка внутри кастрюли. Ведущая объясняет, посетитель отвечает, при тревоге цикл прекращается',()=>{
  const r=museum(),cast=new Cast(people,true)
  const n=r.visitors.find(q=>q.job==='cheesemaker')
  const guest=r.visitors.find(q=>q.job==='student')
  const g=cast.create(n),p=new Vector3()
  let turns=0,hostTalk=0,studentTalk=0
  try{
    for(let i=0;i<420;i++){
      r.update(1/30,r.start,746)
      cast.pose(g,n,i/30,1/30)
      if(n.task.talking)hostTalk++
      if(guest.task.talking)studentTalk++
      assert.ok(!(n.task.talking&&guest.task.talking))
      const tool=g.userData.workItem
      if(!tool?.visible||tool.scale.y<.995)continue
      assert.equal(n.task.kind,'tool')
      assert.equal(tool.geometry.name,'ladle')
      g.updateMatrixWorld(true)
      p.set(0,-.331,0).applyMatrix4(tool.matrixWorld)
      assert.ok(Math.hypot(p.x+3.056,p.z-.404)<.153&&p.y>1.029&&p.y<1.234)
      turns++
    }
    assert.ok(turns>155&&hostTalk>26&&studentTalk>26)
    r.react('rob')
    r.update(.12,r.start)
    cast.pose(g,n,14.12,.12)
    assert.ok(!g.userData.workItem.visible)
  }finally{r.dispose();cast.dispose(g)}
})
