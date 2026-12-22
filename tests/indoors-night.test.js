import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {World,dist} from '../src/geo/index.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {nightPlan} from '../src/indoors/night-plan.js'
import {bowlingLane} from '../src/indoors/night-lane.js'
import {Cast} from '../src/render/people.js'
import data from '../public/data/world.json' with {type:'json'}
import library from '../public/actors-v6.json' with {type:'json'}

const world=new World(data)
const all=world.doors.flatMap(d=>d.tenants.filter(t=>venue(t).category==='bar').map(t=>({t,d})))

function visit(id){
  const {d,t}=all.find(a=>a.d.id===id)
  const r=makeRoom(d,t),o=r.objects[0]
  const p={role:'Даня',x:o.x,z:o.z,ground:0,y:0,yaw:1.571,hp:100,speed:0}
  const camera=new PerspectiveCamera(65,844/390,.07,92)
  const sounds=[],hints=[]
  const g={room:r,player:p,settings:{audio:true},sound:{fx(...args){sounds.push(args)}},hint(a){hints.push(a)}}
  const frame=(n=1,dt=1/30)=>{for(let i=0;i<n;i++)r.update(dt,p,726)}
  const press=()=>o.read(g)
  const wait=(prompt,max=135)=>{
    for(let i=0;i<max;i++){
      if(o.prompt===prompt)return
      frame()
    }
    assert.fail(id+' '+o.prompt+' missing '+prompt)
  }
  return {r,o,g,p,sounds,hints,frame,press,wait,camera}
}

function sweep(r,a,b,radius=.43){
  const n=Math.ceil(dist(a,b)/.058)
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,radius),r.door.id+' '+r.scene.name+' in '+x+', '+z)
  }
}

test('Адреса залов и отдельный уровень доверия к общей галерее сети',()=>{
  for(const [id,code,evidence='hall'] of [[0,'stone'],[481,'bulldog'],[9336,'stoika66'],[846,'soda'],[882,'tokio','part'],
    [1161,'zebra'],[1207,'georg'],[1244,'loft'],[1358,'ded'],[1481,'patrick'],[1545,'fox'],
    [1813,'freedom','part'],[1839,'moon'],[2027,'muller'],[2075,'barrel'],[2188,'light','hall'],
    [2205,'clouds','part'],[2372,'dublin']]){
    const {d,t}=all.find(a=>a.d.id===id)
    assert.equal(nightPlan(d,t).code,code,t.name)
    assert.equal(nightPlan(d,t).evidence,evidence,t.name)
    assert.notEqual(nightPlan(d,{...t,addr:'Несовпадение'})?.code,code)
    assert.equal(nightPlan(d,{...t,type:'retail'}),undefined)
  }
})

test('Все бары. Стойка, выход, кресла, свободный путь к игре и бюджет отрисовки',t=>{
  const counts={},dance=[]
  let total=0,max=0
  for(const {d,t} of all){
    const r=makeRoom(d,t)
    try{
      if(r.profile?.lounge){
        assert.ok(d.id===7472||d.id===7473)
        continue
      }
      total++
      const k=r.profile.mode
      counts[k]=(counts[k]||0)+1
      assert.equal(r.profile.family,'night')
      assert.equal(r.shop.loot,3100)
      sweep(r,r.exit,r.counter,.48)
      assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.42))
      assert.ok(r.waiting.length>=2)
      for(const n of r.waiting){
        assert.ok(n.seated>.4&&n.seated<.53)
        assert.ok(r.blocked(n.x,n.z,.01,n.ground||0))
      }
      for(const n of r.visitors)assert.ok(!r.blocked(n.x,n.z,.357,n.ground||0))
      if(r.objects){
        const o=r.objects[0]
        assert.ok(dist(r.counter,o)>1.82&&dist(r.start,o)>1.55&&dist(r.exit,o)>1.55,t.name)
        assert.equal(o.ground,0)
        sweep(r,{x:0,z:o.z},o,.327)
        if(r.track){
          dance.push(d.id)
          assert.deepEqual(r.visitors.map(n=>n.job),['dancer','dancer'])
        }
      }
      let tris=0
      r.scene.traverse(child=>{
        if(!child.isMesh)return
        tris+=(child.count||1)*(child.geometry.index?.count||child.geometry.attributes.position.count)/3
      })
      assert.ok(tris<70000,t.name+' '+tris)
      max=Math.max(max,tris)
    }finally{
      r.dispose()
      assert.equal(r.scene.children.length,0)
    }
  }
  for(const id of [0,1839,721,1244,1337,1817,2242])assert.ok(dance.includes(id))
  assert.ok(total>=44)
  t.diagnostic(JSON.stringify({total,counts,max}))
})

test('Два темпа, переход через 64-й удар, отсутствие повторных очков, остановка при выходе',()=>{
  for(const id of [0,1839]){
    const {r,o,p,g,frame,press,wait,hints,camera}=visit(id)
    assert.equal(r.track.kind,'dance')
    assert.equal(r.track.bpm,id?100:120)
    assert.equal(r.track.duration,id?38.4:32)
    assert.equal(r.track.seconds,0)
    frame(Math.round(30*(r.track.duration-3)))
    const prior=p.task={kind:'idle'}
    const first=r.track.seconds
    assert.equal(r.drill(camera,p),false)
    press()
    assert.equal(r.track.performing,true)
    for(let j=0;j<16;j++){
      wait('В такт!')
      assert.ok(r.drill(camera,p))
      assert.ok(camera.position.toArray().every(Number.isFinite))
      press()
      press()
      assert.notEqual(o.prompt,'В такт!')
      assert.equal(r.track.score,j+1)
      frame(5)
    }
    frame(16)
    assert.deepEqual(hints,['Бис!  ·  16 из 16'])
    assert.equal(r.track.record,16)
    assert.equal(r.track.performing,false)
    assert.equal(p.task,prior)
    assert.ok(r.track.seconds<first)
    assert.ok(r.visitors.every(n=>n.respond>0))
    press();frame(18)
    p.z+=2
    frame()
    assert.equal(p.task,prior)
    assert.ok(!r.drill(camera,p))
    p.z=o.z
    press();frame(2)
    assert.equal(p.task.kind,'dance')
    r.react('rob')
    frame()
    assert.equal(r.track.performing,false)
    assert.ok(r.visitors.every(n=>!n.task.weight))
    assert.equal(p.task,prior)
    assert.match(o.read(g),/прерваны/)
    r.dispose()
  }
})

test('Промах до удара нельзя исправить серией мгновенных нажатий',()=>{
  const {r,o,p,frame,press}=visit(0)
  press()
  frame(54)
  for(let i=0;i<13;i++)press()
  assert.equal(r.track.score,0)
  frame(6)
  assert.notEqual(o.prompt,'В такт!')
  press()
  assert.equal(r.track.score,0)
  frame(15)
  press()
  assert.equal(r.track.score,1)
  r.dispose()
  assert.ok(!p.task?.inside)
})

test('Танцоры и Даня переносят вес, сохраняют опору, не рвут скелет на двух уровнях детализации',()=>{
  const cast=new Cast(library,true)
  const {r,p,frame,press}=visit(0)
  press()
  const actor=[p,...r.visitors]
  const rigs=actor.map(a=>cast.create(a))
  const v=new Vector3()
  let low=4,high=-4
  for(let n=0;n<218;n++){
    frame()
    for(let i=0;i<actor.length;i++){
      const rig=rigs[i],who=actor[i]
      who.seatLOD=n<120?0:1
      cast.pose(rig,who,n/30,1/30)
      rig.updateMatrixWorld(true)
      const b=rig.userData.bones
      for(const joint of Object.values(b))assert.ok(joint.matrixWorld.elements.every(Number.isFinite))
      if(n<17)continue
      const left=b.footL.getWorldPosition(v).y
      const right=b.footR.getWorldPosition(v).y
      assert.ok(Math.min(left,right)<.145&&Math.min(left,right)>.077,[n,i,left,right].join(' '))
      low=Math.min(b.torso.position.x,low)
      high=Math.max(b.torso.position.x,high)
    }
  }
  assert.ok(high-low>.119)
  rigs.forEach(rig=>cast.dispose(rig))
  r.dispose()
})

test('Отскоки, промахи в жёлоб, страйки и добивание кеглей не зависят от частоты кадров',()=>{
  for(const angle of [0,.061,-.133,.481,-.688]){
    const scores=new Set()
    for(const hz of [24,30,60,90,120]){
      const l=bowlingLane()
      l.launch(angle)
      let n=0
      while(!l.roll(1/hz))assert.ok(++n<hz*4.05)
      scores.add(l.down)
      if(angle===-.688)assert.ok(l.ball.gutter&&l.down===0)
      if(angle===.061)assert.equal(l.down,10)
      if(angle===0)assert.ok(l.down>0&&l.down<10)
      const first=l.down
      l.ready(true)
      assert.equal(l.down,first)
      assert.equal(l.pins.filter(a=>a.out).length,first)
      l.launch(-.244);l.roll(4.2)
      assert.ok(l.down>=first&&l.down<=10)
      l.ready()
      assert.equal(l.down,0)
      assert.ok(l.pins.every(p=>!p.out))
    }
    assert.equal(scores.size,1)
  }
})

test('Боулинг. Два броска, автоматический повтор после страйка, безопасное прерывание, звук',()=>{
  const {r,p,g,sounds,press,frame,hints,o,camera}=visit(2027)
  const pins=r.scene.getObjectByName('Боулинг · 6 дорожек')
  const ball=r.scene.getObjectByName('Боулинг · шар')
  assert.equal(pins.count,60)
  assert.equal(r.drill(camera,p),false)
  press()
  frame(32)
  assert.equal(o.prompt,'Бросай!')
  press()
  for(let i=0;i<91;i++){
    frame()
    assert.ok(r.drill(camera,p))
    assert.ok(ball.position.toArray().every(Number.isFinite))
    assert.ok(pins.instanceMatrix.array.every(Number.isFinite))
  }
  frame(20)
  assert.match(hints[0],/Страйк!/)
  assert.equal(sounds.length,2)
  assert.equal(sounds[0][0],'bowl')
  assert.equal(sounds[1][0],'pins')
  assert.ok(sounds[1][1]>0&&sounds[1][1]<=10)
  assert.match(o.prompt,/Снова/)
  press()
  press()
  frame(120)
  assert.equal(sounds.length,3)
  assert.equal(o.prompt,'Второй бросок')
  g.settings.audio=false
  press()
  frame(32)
  press()
  frame(120)
  assert.match(hints.at(-1),/Спэр!/)
  assert.equal(sounds.length,3)
  assert.match(o.prompt,/Снова/)
  press()
  r.react('rob')
  frame()
  assert.ok(!r.drill(camera,p))
  assert.equal(ball.visible,false)
  assert.match(press(),/прервана/)
  r.dispose()
})
