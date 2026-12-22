import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {campusPlan} from '../src/indoors/campus-plan.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive)
const all=world.doors.flatMap(d=>d.tenants.filter(t=>campusPlan(d,t)).map(t=>({t,d})))

function sweep(r,a,b,radius=.438){
  const n=Math.max(1,Math.ceil(dist(a,b)/.071))
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,radius),r.door.id+' '+r.scene.name+' at '+x+', '+z)
  }
}
test('Два корпуса института, лицей при общей двери и деловой зал выбираются по организации и адресу',()=>{
  for(const [id,index,code,proof] of [[7530,0,'spring-a','equipment'],[7530,1,'infotech','part'],
    [7531,0,'spring-b','equipment'],[7533,0,'business','building'],[459,0,'chudo','part'],[7489,0,'art2','building']]){
    const d=world.doors[id],t=d.tenants[index]
    const p=campusPlan(d,t)
    assert.equal(p.code,code)
    assert.equal(p.evidence,proof)
    assert.notEqual(campusPlan(d,{...t,addr:'Неподтверждённый адрес'})?.code,p.code)
    if(code==='business'){
      assert.ok(Math.abs(p.d*p.w-102.6)<.0001)
      assert.ok(p.windowRise>6)
    }
  }
})

test('Открытая лекция. Экран, четыре переключения и подходы к пульту в каждом зале',t=>{
  let maximum=0
  const types=new Set()
  for(const {t,d} of all){
    const r=makeRoom(d,t)
    try{
      assert.equal(r.profile.family,'campus')
      types.add(r.profile.mode)
      assert.equal(r.queue,undefined)
      const n=r.visitors.find(n=>n.job==='presenter')
      assert.ok(n&&!r.blocked(n.x,n.z,.374),t.name)
      assert.equal(r.waiting.length,2)
      assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.344))
      sweep(r,r.exit,r.counter,.48)
      const [o]=r.objects
      assert.ok(dist(r.start,o)>1.55&&dist(r.exit,o)>1.55&&dist(r.counter,o)>1.82,d.id+' '+t.name)
      sweep(r,{x:0,z:o.z},o)
      assert.ok(dist(n,o)>1)
      const screen=r.scene.getObjectByName('Экран открытой лекции')
      const captions=new Set()
      assert.equal(screen.userData.current,0)
      for(let j=1;j<=4;j++){
        captions.add(o.read())
        assert.equal(screen.userData.current,j%4)
        assert.ok(captions.has(o.caption))
      }
      assert.equal(captions.size,4)
      let total=0,batches=0
      for(const child of r.scene.children)if(child.isMesh){
        total+=(child.count||1)*(child.geometry.index?.count||child.geometry.attributes.position.count)/3
        assert.ok(child.geometry.attributes.position.array.every(Number.isFinite))
        if(child.isInstancedMesh){
          batches++
          assert.ok(child.instanceMatrix.array.every(Number.isFinite),d.id+' '+t.name)
        }
      }
      assert.ok(total<=48000&&batches<=6,d.id+' '+total+' '+batches)
      maximum=Math.max(maximum,total)
    }finally{r.dispose()}
    assert.equal(r.scene.children.length,0)
  }
  assert.ok(all.length>=88&&types.size>=7)
  t.diagnostic(all.length+' залов, '+types.size+' сценариев, до '+maximum+' треугольников')
})

test('Лектор объясняет, слушатели делают записи, печатают и задают вопросы сидя',()=>{
  const actions=new Set()
  for(const id of [7530,7531,459,7533]){
    const r=makeRoom(world.doors[id])
    try{
      const talker=r.visitors[0],hosts=new Set()
      for(let i=0;i<960;i++){
        r.update(.04,r.start)
        hosts.add(talker.task.kind)
        for(const n of r.waiting){
          assert.equal(n.speed,0)
          assert.ok(n.seated>.4&&n.seated<.53)
          assert.ok(r.blocked(n.x,n.z,.015))
          if(n.task.weight>.9)actions.add(n.task.kind)
        }
      }
      assert.ok(['explain','listen','read'].every(k=>hosts.has(k)))
    }finally{r.dispose()}
  }
  assert.ok(['type','write','listen','chat','read'].every(k=>actions.has(k)))
})
test('Пианино. 88 клавиш, нажатие, защита от наложения этюдов и остановка при отключении звука',()=>{
  let count=0
  for(const {t,d} of all){
    const r=makeRoom(d,t)
    if(r.profile.mode!=='music'){r.dispose();continue}
    try{
      count++
      const o=r.objects.find(o=>o.prompt==='Сыграть этюд')
      assert.ok(o)
      sweep(r,{x:0,z:o.z},o)
      assert.ok(dist(r.counter,o)>1.82&&dist(r.exit,o)>1.32)
      const board=r.scene.getObjectByName('Клавиатура фортепиано')
      assert.equal(board.geometry.index.count,88*36)
      const keys=board.geometry.attributes.position
      const start=keys.array.slice()
      const played=[]
      const g={settings:{audio:true},sound:{piano(key){played.push(key)}}}
      const titles=new Set()
      for(let j=0;j<4;j++){
        played.length=0
        titles.add(o.read(g))
        assert.equal(o.read(g),o.caption)
        assert.equal(played.length,1)
        assert.ok(keys.array.some((k,i)=>start[i]-k>.011))
        for(let i=0;i<60;i++)r.update(1/30,r.start)
        assert.equal(played.length,7)
        assert.deepEqual(start,keys.array)
      }
      assert.equal(titles.size,4)
      played.length=0
      o.read(g)
      g.settings.audio=false
      for(let i=0;i<60;i++)r.update(1/30,r.start)
      assert.deepEqual(start,keys.array)
      assert.equal(played.length,1)
      assert.equal(o.read(g),'Звук выключен')
    }finally{r.dispose()}
  }
  assert.ok(count>=7)
})
test('Архив. Читаются два разных экспоната, раскладка не перекрывает каталог и компьютерные столы',()=>{
  const r=makeRoom(world.doors[7532])
  try{
    assert.equal(r.profile.code,'records')
    assert.equal(r.profile.evidence,'part')
    assert.equal(r.waiting.length,2)
    assert.equal(r.objects.length,2)
    assert.ok(r.scene.getObjectByName('Свитки и письма'))
    sweep(r,r.exit,r.counter,.48)
    const texts=new Set()
    for(const o of r.objects){
      sweep(r,{x:0,z:o.z},o)
      assert.ok(dist(r.counter,o)>1.82&&dist(r.start,o)>1.55)
      for(let i=0;i<3;i++)texts.add(o.read())
    }
    assert.equal(texts.size,6)
    assert.ok([...texts].some(s=>s.includes('ноября 1970')))
    for(const mesh of r.scene.children)if(mesh.isMesh)assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
  }finally{r.dispose()}
})
