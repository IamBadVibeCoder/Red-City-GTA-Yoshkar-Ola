import {District,building} from '../src/render/buildings.js'
import {Fixtures} from '../src/destruction.js'
import {trackWood} from '../src/geo/wood.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Raycaster,Vector3} from 'three'
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {moviePrice} from '../src/matinee.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive),door=world.doors[2096]
await warmRooms()

test('ДК имени Ленина · рассадка в 25 рядах, габариты сцены и линии видимости',()=>{
  const r=makeRoom(door)
  try{
    const seats=r.scene.getObjectByName('ДК имени Ленина · кресла')
    assert.ok(seats?.isInstancedMesh)
    assert.ok(r.scene.children.filter(c=>c.isInstancedMesh).length<=6)
    assert.equal(r.profile.stageDepth,8.5)
    assert.equal(r.profile.stageHeight,6.4)
    assert.equal(seats.count,671)
    const m=new Matrix4(),rows=new Map()
    for(let i=0;i<seats.count;i++){
      seats.getMatrixAt(i,m)
      const position=new Vector3().setFromMatrixPosition(m)
      assert.ok(r.blocked(position.x,position.z,.05),i)
      const list=rows.get(position.x)??[]
      list.push(position.z)
      rows.set(position.x,list)
    }
    const plan=[...rows].sort(([x],[y])=>y-x)
    assert.equal(plan.length,25)
    assert.deepEqual(plan.map(([,row])=>row.length),
      [23,25,26,...Array(9).fill(27),25,25,23,23,23,...Array(7).fill(29),32])
    for(const [index,[x,z]] of plan.entries()){
      for(let j=1;j<z.length;j++)assert.ok(z[j]-z[j-1]>.55)
      if(index>=14&&index<24)assert.equal(r.blocked(x,0,.389),false)
    }
    for(let z=r.counter.z;z<r.exit.z;z+=.086)assert.ok(!r.blocked(0,z,.448))
    for(const z of [-9.701,9.731])for(let x=-11.683;x<12.842;x+=.133)
      if(z>0||Math.abs(x)>1.978){
        const aisle=z>0&&x>0?8.774:z
        assert.ok(!r.blocked(x,aisle,.396),x+' '+aisle)
      }
    const s=r.screen,eye=new Vector3().copy(s.camera)
    r.scene.updateMatrixWorld(true)
    const ray=new Raycaster()
    for(const y of [s.target.y-1.534,s.target.y,s.target.y+1.714])for(const z of [-4.3,0,4.3]){
      const aim=new Vector3(s.target.x,y,z)
      ray.set(eye,aim.clone().sub(eye).normalize())
      ray.far=aim.distanceTo(eye)-1.671
      const hits=ray.intersectObjects(r.scene.children)
      assert.equal(hits.length,0,[y,z,hits[0]?.object.name,hits[0]?.distance])
    }
  }finally{r.dispose()}
})

test('У кассы можно купить билет и после выхода досмотреть без повторной оплаты на ПК и телефоне',()=>{
  for(const mobile of [false,true]){
    const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},
      sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{explore:{hp:30}})
    g.enter(door,door.tenants[0])
    Object.assign(g.player,g.room.counter)
    const amount=g.money,ticket=g.room.screen.pass
    assert.equal(ticket,'Дворец Культуры им. В. И. Ленина · Забытый зонт')
    assert.equal(moviePrice(g),340)
    g.transaction()
    assert.equal(g.money,amount-340)
    g.step(.1,{})
    g.action()
    assert.equal(moviePrice(g),0)
    g.transaction()
    const hz=mobile?30:60
    for(let i=0;i<hz*36+1;i++)g.step(1/hz,{})
    assert.equal(g.cinema,null)
    assert.equal(g.player.seated,0)
    assert.equal(g.inventory[ticket],undefined)
    assert.equal(moviePrice(g),340)
    assert.equal(g.money,amount-340)
    assert.equal(g.interaction?.[1],'counter')
    g.leave()
  }
})

test('Площадка ДК и боковой пандус проходимы между ограждениями от сквера к главному входу',()=>{
  const p=door.stairs,q=p.ramp,x=(q.edge-p.half)/2
  const fixtures=new Fixtures(world)
  trackWood(world,door)
  fixtures.refresh(door)
  function check(u,v,h){
    const t=p.at(u,v),floor=world.floor(t.x,t.z)
    assert.ok(Math.abs(h-floor)<.02,[u,v,h,floor])
    assert.ok(!world.blocked(t.x,t.z,.397,floor)&&!fixtures.at(t.x,t.z,.397),[u,v])
  }
  for(const delta of [-.277,0,.277]){
    for(let i=0;i<91;i++){
      const v=q.start+(q.depth-q.start)*i/90
      check(x+delta,v,q.height*(1-i/90))
    }
    for(let v=q.start;v>1.995;v-=.04)check(x+delta,v,q.height)
    for(let u=x;u<=0;u+=.05)check(u,2.095+delta,q.height)
    for(let v=2.095;v>.722;v-=.04)check(delta,v,q.height)
  }
  for(const detail of [true,false]){
    const g=new District(world)
    building(g,door.b,detail)
    let tris=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      tris+=batch.idx.length/3
    }
    assert.ok(tris>500&&tris<17900,tris)
    assert.ok(g.signs.some(([title])=>title==='ВЫЗОВ'))
  }
})
