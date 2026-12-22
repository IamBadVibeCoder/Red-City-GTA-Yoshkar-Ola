import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {openDayPlan} from '../src/indoors/open-day-plan.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive)
const babyDoor=world.buildings[29737].doors.find(d=>d.retail47?.key==='baby').id
const all=world.doors.flatMap(d=>d.tenants.filter(t=>openDayPlan(d,t)).map(t=>({t,d})))
function visit(id){
  const host=all.find(h=>h.d.id===id)
  const r=makeRoom(host.d,host.t),o=r.objects.at(-1),notes=[]
  const p={x:o.x,z:o.z,ground:0,hp:100}
  const g={room:r,player:p,settings:{audio:true},sound:{fx(n){notes.push(n)},piano(n){notes.push(n)}}}
  function steps(n,until=()=>false){
    for(let i=0;i<n&&!until();i++)r.update(1/30,p,809)
  }
  return {r,o,g,p,notes,steps}
}
function sweep(r,a,b,radius=.443){
  const n=Math.ceil(dist(a,b)/.058)
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,radius),r.door.id+' '+r.scene.name+' at '+x+', '+z)
  }
}

test('Адресные серии занятий и открытые залы не приписываются соседним зданиям',()=>{
  for(const [id,code,evidence] of [[378,'jack125','hall'],[1535,'jack78','hall'],[1972,'jack3','hall'],
    [2424,'jack28','hall'],[1006,'max','hall'],[430,'live','chain'],[2218,'english','part'],
    [2019,'sports','part'],[1985,'palms','part'],[babyDoor,'baby','part']]){
    const {d,t}=all.find(a=>a.d.id===id)
    const p=openDayPlan(d,t)
    assert.equal(p.code,code,t.name)
    assert.equal(p.evidence,evidence)
    assert.notEqual(openDayPlan(d,{...t,addr:'Несовпадение'})?.code,code)
    assert.equal(openDayPlan(d,{name:t.name,type:'retail'}),undefined)
  }
  const plan=openDayPlan(world.doors[2253],world.doors[2253].tenants.find(t=>t.name==='Джек12'))
  assert.equal(plan.evidence,'chain')
})

test('У всех учебных стендов свободны путь к выходу, касса и подход к объектам',t=>{
  const counts={}
  let maximum=0
  for(const {d,t} of all){
    const r=makeRoom(d,t)
    try{
      const k=r.profile.code
      counts[k]=(counts[k]||0)+1
      assert.equal(r.shop.category,'education')
      assert.equal(r.shop.loot,0)
      sweep(r,r.exit,r.counter,.48)
      assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.42))
      assert.ok(r.objects.length)
      for(const o of r.objects){
        assert.ok(dist(r.counter,o)>1.82&&dist(r.start,o)>1.55&&dist(r.exit,o)>1.55,t.name)
        assert.equal(o.ground,0)
        sweep(r,{x:0,z:o.z},o)
      }
      if(r.width>8.5){
        assert.equal(r.visitors.find(n=>n.job==='presenter')?.speed,0)
        assert.equal(r.waiting.length,2)
      }
      for(const n of r.waiting){
        assert.ok(n.seated>.4&&n.seated<.53)
        assert.ok(r.blocked(n.x,n.z,.01))
      }
      let tris=0,batches=0
      for(const child of r.scene.children)if(child.isMesh){
        tris+=(child.count||1)*(child.geometry.index?.count||child.geometry.attributes.position.count)/3
        assert.ok(child.geometry.attributes.position.array.every(Number.isFinite))
        if(child.isInstancedMesh){
          batches++
          assert.ok(child.instanceMatrix.array.every(Number.isFinite))
        }
      }
      assert.ok(tris<30000&&batches<=6,d.id+' '+tris+' '+batches)
      maximum=Math.max(maximum,tris)
    }finally{r.dispose()}
    assert.equal(r.scene.children.length,0)
  }
  assert.ok(all.length>=120)
  t.diagnostic(JSON.stringify({total:all.length,counts,maximum}))
})

test('Тренажёр. Ранний старт, точное время реакции, таймаут, отмена при уходе и сброс при выходе',()=>{
  for(const {d,t} of all){
    if(openDayPlan(d,t).mode!=='drive')continue
    const {r,o,g,p,steps,notes}=visit(d.id)
    const phase=r.scene.getObjectByName('Тренажёр реакции').userData
    try{
      assert.equal(o.prompt,'Проверить реакцию')
      o.read(g);steps(9)
      assert.match(o.read(g),/Фальстарт/)
      o.read(g);steps(133,()=>phase.phase==='go')
      assert.equal(o.prompt,'Старт!')
      steps(8)
      assert.match(o.read(g),/267 мс/)
      assert.equal(phase.best,267)
      o.read(g);steps(233)
      assert.equal(phase.phase,'late')
      assert.equal(phase.best,267)
      assert.deepEqual(notes,['click','click'])
      g.settings.audio=false
      o.read(g);steps(133,()=>phase.phase==='go')
      assert.equal(notes.length,2)
      p.z+=2
      steps(1)
      assert.equal(phase.phase,'ready')
      p.z-=2
      o.read(g)
    }finally{r.dispose()}
    assert.equal(phase.phase,'ready')
  }
})

test('Карточки возвращаются к началу. Музыкальный цикл запускается один раз и соблюдает выключение звука',()=>{
  for(const id of [2218,babyDoor,2019,1985]){
    const {r,o,g,steps,notes}=visit(id)
    try{
      if(id===1985){
        const labels=new Set()
        for(let i=0;i<4;i++){
          const a=o.read(g)
          assert.equal(o.read(g),a)
          labels.add(a)
          steps(60)
        }
        assert.equal(labels.size,4)
        assert.equal(notes.length,32)
        assert.ok(notes.every(n=>n>=12&&n<=24))
        g.settings.audio=false
        assert.match(o.read(g),/выключен/)
        steps(60)
        assert.equal(notes.length,32)
      }else{
        const labels=new Set()
        const slide=r.scene.getObjectByName('Сменные карточки')
        for(let j=1;j<=4;j++){
          labels.add(o.read(g))
          assert.equal(slide.userData.page,j%4)
        }
        assert.equal(labels.size,4)
      }
    }finally{r.dispose()}
  }
})

test('Настольный теннис. Смена направления, серия и ускорение, промах и выход из игры',()=>{
  const {r,o,g,p,steps}=visit(1664)
  const ball=r.scene.getObjectByName('Мяч в клубе')
  try{
    o.read(g)
    assert.match(o.read(g),/Рано/)
    o.read(g)
    for(let i=0;i<8;i++){
      steps(100,()=>ball.userData.phase==='hit')
      assert.equal(o.prompt,'Отбить мяч!')
      const start=ball.position.clone()
      assert.match(o.read(g),new RegExp('Удар · '+(i+1)))
      assert.equal(ball.userData.phase,'out')
      steps(1)
      assert.ok(start.distanceTo(ball.position)<.181)
      assert.ok(ball.position.toArray().every(Number.isFinite))
    }
    const result=[]
    g.hint=s=>result.push(s)
    steps(123)
    assert.match(result[0],/Мимо! Серия · 8/)
    assert.equal(ball.userData.phase,'idle')
    o.read(g)
    p.x-=2
    steps(2)
    assert.equal(ball.userData.phase,'idle')
  }finally{r.dispose()}
})
