import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {World,dist} from '../src/geo/index.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {sportPlan} from '../src/indoors/sport-plan.js'
import archive from '../public/data/world.json' with {type:'json'}

import frontier from '../public/data/frontier42.json' with {type:'json'}

const world=new World(archive,{frontier})
const all=world.doors.flatMap(d=>d.tenants.filter(t=>venue(t).category==='gym').map(t=>({t,d})))
function visit(id){
  const host=all.find(h=>h.d.id===id)
  const r=makeRoom(host.d,host.t),o=r.objects.at(-1),notes=[],hints=[]
  const p={x:o.x,z:o.z,ground:0,hp:100}
  const g={room:r,player:p,settings:{audio:true},sound:{piano(n){notes.push(n)}},hint(a){hints.push(a)}}
  const frame=(dt=1/30)=>r.update(dt,p,726)
  const action=()=>o.read(g)
  const until=(fn,t=8,dt=1/30)=>{
    for(let i=0;i<Math.round(t/dt);i++){
      if(fn())return
      frame(dt)
    }
    assert.ok(fn(),id+' '+o.prompt)
  }
  return {r,o,g,p,notes,hints,frame,action,until}
}
function sweep(r,a,b,radius=.43){
  const n=Math.ceil(dist(a,b)/.058)
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,radius),r.door.id+' '+r.scene.name+' in '+x+', '+z)
  }
}

test('Адреса. Семь индивидуальных клубов и проверенные залы не приписываются соседним улицам',()=>{
  for(const [id,code,evidence='hall'] of [[1877,'lob'],[1075,'inter'],[1333,'lime'],[1247,'mural'],
    [1915,'halo'],[2086,'beam'],[434,'chrome'],[1287,'arena'],[2145,'jubilee'],[957,'delfin'],
    [1110,'water'],[1116,'aqua'],[966,'alpika','part'],[899,'ice','part'],[623,'spartak'],[35,'olymp45','part']]){
    const {d,t}=all.find(a=>a.d.id===id)
    const p=sportPlan(d,t)
    assert.equal(p.code,code,t.name)
    assert.equal(p.evidence,evidence)
    assert.notEqual(sportPlan(d,{...t,addr:'Несовпадение'})?.code,code)
    assert.equal(sportPlan(d,{name:t.name,type:'retail'}),undefined)
  }
  const main=all.find(o=>o.d.id===899),second=all.find(o=>o.d.id===7469)
  assert.deepEqual(sportPlan(main.d,main.t),sportPlan(second.d,second.t))
})

test('Карла Маркса, 103 и 107А. Гардероб и два дивана доступны из тамбура, под подвесным потолком опускается камера',()=>{
  for(const id of [1110,1116]){
    const {r}=visit(id)
    try{
      const [a,b]=r.waiting.filter(n=>n.z>18)
      const corner={x:0,z:23.7},lounge={x:-6.47,z:corner.z}
      const rack={x:lounge.x,z:21.57}
      sweep(r,r.start,corner,.52)
      sweep(r,corner,lounge,.48)
      sweep(r,lounge,rack,.48)
      sweep(r,lounge,{x:a.x,z:a.z+1.24})
      sweep(r,lounge,{x:b.x+1.31,z:b.z})
      assert.equal(r.floor(lounge.x,lounge.z),0)
      assert.ok(r.headroom(lounge.x,lounge.z)<3.15&&r.headroom(0,0)>7)
      assert.ok(r.blocked(rack.x,rack.z-.62,.16))
    }finally{r.dispose()}
  }
})

test('У спортивных занятий свободны маршруты, сиденья совпадают с коллизией и сбрасываются все таймеры',t=>{
  const counts={}
  let maximum=0
  for(const {d,t} of all){
    const r=makeRoom(d,t)
    try{
      const k=r.profile.mode
      counts[k]=(counts[k]||0)+1
      assert.equal(r.shop.category,'gym')
      assert.equal(r.shop.loot,1200)
      assert.equal(r.profile.family,'sport')
      sweep(r,r.exit,r.counter,.48)
      assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.42))
      assert.equal(r.objects.length,1)
      const o=r.objects[0]
      assert.ok(dist(r.counter,o)>1.82&&dist(r.start,o)>1.55&&dist(r.exit,o)>1.55,t.name)
      assert.equal(o.ground,0)
      sweep(r,{x:0,z:o.z},o)
      if(r.width>8.5){
        assert.equal(r.visitors.find(n=>n.job==='coach')?.speed,0)
        assert.ok(r.waiting.length>=2)
      }
      for(const n of r.waiting){
        assert.ok(n.runner||n.seated>.4&&n.seated<.53)
        assert.ok(r.blocked(n.x,n.z,.01))
      }
      if(r.mirror){
        assert.ok(['strength','dance'].includes(k))
        assert.ok(!r.blocked(r.mirror.pose.x,r.mirror.pose.z,.39),t.name)
      }
      const p={x:o.x,z:o.z,ground:0,hp:100}
      const g={room:r,player:p,settings:{audio:false},sound:{piano(){assert.fail('audio disabled')}}}
      const camera=new PerspectiveCamera(65,844/390,.07,92)
      assert.equal(r.drill(camera,p),false)
      const title=o.prompt
      assert.ok(o.read(g).length)
      r.update(.041,p)
      assert.notEqual(o.prompt,title,t.name)
      assert.equal(r.drill(camera,p),true)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const eye=camera.position
      assert.ok(Math.abs(eye.x)<r.width/2&&Math.abs(eye.z)<r.depth/2&&eye.y>1&&eye.y<r.height)
      const tab=r.scene.children.find(n=>n.name.startsWith('Табло · '))
      const center=tab.position.clone().project(camera)
      if(k!=='swim')assert.ok(Math.abs(center.x)<.83&&Math.abs(center.y)<.64,t.name)
      if(k==='swim')assert.ok(center.z<1)
      p.speed=2.2
      assert.equal(r.drill(camera,p),false)
      p.speed=0
      p.z+=2
      r.update(.022,p)
      assert.equal(r.drill(camera,p),false)
      assert.equal(o.prompt,title)
      p.z=o.z
      o.read(g);r.update(.037,p)
      assert.ok(r.react('rob'))
      r.update(.073,p)
      assert.equal(r.drill(camera,p),false)
      assert.equal(o.prompt,title)
      assert.equal(o.read(g),'Тренировка остановлена')
      let tris=0,batches=0
      for(const child of r.scene.children)if(child.isMesh){
        tris+=(child.count||1)*(child.geometry.index?.count||child.geometry.attributes.position.count)/3
        assert.ok(child.geometry.attributes.position.array.every(Number.isFinite))
        if(child.isInstancedMesh){
          batches++
          assert.ok(child.instanceMatrix.array.every(Number.isFinite))
        }
      }
      assert.ok(tris<70000&&batches<=6,d.id+' '+tris+' '+batches)
      maximum=Math.max(maximum,tris)
    }finally{r.dispose()}
    assert.equal(r.scene.children.length,0)
  }
  assert.ok(all.length>=43)
  t.diagnostic(JSON.stringify({total:all.length,counts,maximum}))
})

test('Бросок, пенальти и буллит. Тайминг управляет траекторией, счётом и реакцией зрителей',()=>{
  for(const id of [2145,1287,899]){
    const {r,o,notes,hints,action,frame,until}=visit(id)
    const ball=r.scene.getObjectByName(id===899?'Шайба тренажёра':'Мяч тренажёра')
    const state=ball.userData,base=ball.position.clone()
    const value=o.prompt
    try{
      const ready=()=>o.prompt==='Бросай!'||o.prompt==='Бей!'
      action()
      until(()=>!ready())
      action()
      let top=ball.position.y
      for(let j=0;j<93;j++){
        frame()
        top=Math.max(top,ball.position.y)
        assert.ok(ball.position.y>.004&&ball.position.toArray().every(Number.isFinite))
        assert.ok(ball.position.x<=r.width/2+.001)
      }
      if(id===2145)assert.ok(top>3.32)
      assert.equal(state.streak,0)
      assert.match(hints[0],/Мимо|Сейв/)
      assert.equal(o.prompt,value)
      for(let j=0;j<4;j++){
        action();until(ready)
        action();assert.equal(state.phase,'flight')
        until(()=>state.streak===j+1)
        assert.match(hints.at(-1),/В кольцо|Гол!/)
        until(()=>r.visitors[0].task.kind==='clap')
        assert.ok(r.waiting.every(n=>n.outcome===1))
        until(()=>o.prompt===value)
        assert.ok(ball.position.distanceTo(base)<.001)
      }
      assert.equal(state.best,4)
      assert.ok(notes.length>=15)
      action()
      until(()=>!ready())
      action()
      until(()=>state.phase==='idle')
      assert.equal(state.streak,0)
      assert.equal(state.best,4)
      action()
    }finally{r.dispose()}
    assert.equal(state.phase,'idle')
  }
})

test('Световой метроном засчитывает не более одной попытки за такт при разной частоте кадров',()=>{
  for(const [id,fps] of [[1877,60],[966,35],[1013,21],[2492,15],[1681,30]]){
    const {r,o,frame,action,until}=visit(id)
    const state=r.scene.getObjectByName('Метка ритма').userData
    const dt=1/fps
    try{
      action()
      for(let i=0;i<12;i++){
        until(()=>state.ready,3,dt)
        assert.equal(o.prompt,'В такт!')
        action()
        assert.match(action(),/следующий такт/)
        frame(dt)
      }
      until(()=>state.phase==='result',1,dt)
      assert.equal(state.best,12)
      action()
      until(()=>state.phase==='result',18,dt)
      assert.equal(state.best,12)
      if(r.profile.mode==='strength'){
        const jogger=r.waiting.find(n=>n.runner)
        assert.equal(jogger.ground,.213)
        assert.ok(jogger.speed>2)
        r.react('rob')
        frame(dt)
        assert.equal(jogger.speed,0)
      }
      if(id===1681){
        const head=r.scene.getObjectByName('Чудо-Кони · поворот головы')
        const before=head.rotation.z
        for(let i=0;i<43;i++)frame(dt)
        assert.ok(Math.abs(head.rotation.z-before)>.001)
      }
    }finally{r.dispose()}
  }
})

test('Три бассейна. Бездействие, победа, повтор с разной частотой кадров, отключение звука',()=>{
  for(const id of [1110,1116,957]){
    const {r,g,o,notes,hints,frame,action,until}=visit(id)
    try{
      const ducks=r.scene.getObjectByName('Три гонщика')
      const state=ducks.userData
      assert.equal(ducks.count,3)
      action()
      until(()=>state.phase==='finish',11)
      assert.equal(state.place,3)
      assert.equal(state.record,0)
      for(let j=0;j<20;j++)frame(.1)
      assert.equal(r.drill(new PerspectiveCamera(),g.player),false)
      notes.length=0;g.settings.audio=false
      for(const dt of [1/20,1/60]){
        action()
        for(let j=0;j<720&&state.phase!=='finish';j++){
          if(o.prompt==='Греби!')action()
          frame(dt)
        }
        assert.equal(state.phase,'finish')
        assert.equal(state.place,1)
        assert.match(hints.at(-1),/Победа/)
        assert.ok(state.record>4.65&&state.record<7)
        assert.ok(state.strokes>=8&&state.strokes<=12)
      }
      assert.equal(notes.length,0)
      assert.ok(ducks.instanceMatrix.array.every(Number.isFinite))
      assert.ok(ducks.instanceMatrix.array[14]<-4.61)
    }finally{r.dispose()}
  }
})

test('Теннис. Мяч перелетает сетку и допускает серию приёмов только после отскока',()=>{
  const {r,action,until,frame,o}=visit(8260)
  const ball=r.scene.getObjectByName('Мяч на корте')
  const s=ball.userData
  try{
    action()
    assert.match(action(),/Мимо/)
    action()
    for(let i=0;i<5;i++){
      while(s.phase==='in'){
        frame()
        if(Math.abs(ball.position.x-1.529)<.181)assert.ok(ball.position.y>1.16)
      }
      assert.equal(o.prompt,'Вернуть мяч!')
      const then=new Vector3().copy(ball.position)
      action()
      frame()
      assert.ok(ball.position.distanceTo(then)<.885)
      until(()=>s.phase==='in')
    }
    assert.equal(s.best,5)
    until(()=>s.phase==='idle')
  }finally{r.dispose()}
})
