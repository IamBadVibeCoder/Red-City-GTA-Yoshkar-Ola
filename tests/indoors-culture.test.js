import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {makeRoom} from '../src/indoors/index.js'
import {identify} from '../src/indoors/profiles.js'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {Graphics} from '../src/render/graphics.js'
import {bearing} from '../src/render/mesh.js'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
const locations=[
  {id:1134,code:'len24',prompt:'Рассмотреть триптих',floor:'Паркет с инкрустацией'},
  {id:1462,code:'med50',prompt:'Прочесть книгу пожеланий',floor:'Каменные розетки'},
]

for(const {id,code,prompt,floor} of locations){
  const door=world.doors[id]
  const [tenant]=door.tenants
  test(tenant.name+' · оба этажа, проём, размер зала и расход геометрии',t=>{
    const room=makeRoom(door)
    const b=room.balcony
    assert.equal(room.profile.code,code)
    assert.equal(room.profile.evidence,'part')
    assert.notEqual(identify(door,{...tenant,addr:'другой дом'})?.code,code)
    assert.ok(room.width*room.depth<=room.footprint)
    assert.ok(room.height<door.b.h+.28)
    assert.equal(room.scene.getObjectByName(floor)?.geometry?.index?.count,48)
    assert.equal(b.object.prompt,prompt)
    assert.equal(b.object.ground,b.rise)
    assert.ok(b.labels[0]&&b.labels[1]&&!b.piano&&!b.doors)
    assert.equal(room.blocked(b.x,b.end-.16,.32,0),true)
    assert.equal(room.blocked(b.x,b.end-.16,.32,b.rise),false)
    assert.equal(room.blocked(b.object.x,b.object.z,.39,b.rise),false)
    const x=code==='len24'?0:-2.61
    assert.ok(!room.blocked(x,0,.39,0))
    assert.ok(room.blocked(x,0,.39,b.rise))
    for(const dir of [1,-1]){
      let h=dir>0?0:b.rise
      for(let j=0;j<=81;j++){
        const f=(dir===1?j:81-j)/81
        const z=b.start+.311-(b.start-b.end+.622)*f
        assert.ok(!room.blocked(b.x,z,.369,h))
        const next=room.floor(b.x,z,h)
        assert.ok(Math.abs(next-h)<.063)
        assert.ok(room.headroom(b.x,z,h)-next>2.145)
        h=next
      }
      assert.equal(h,dir>0?b.rise:0)
    }
    let draws=0,tri=0
    for(const m of room.scene.children){
      if(!m.isMesh)continue
      const g=m.geometry
      draws++
      tri+=(m.isInstancedMesh?m.count:1)*(g.index?.count??g.attributes.position.count)/3
      for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
      if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    }
    assert.ok(draws<=11&&tri<69500)
    t.diagnostic(draws+' мешей, '+tri+' треугольников без печати и персонажей')
    room.dispose()
    assert.equal(room.scene.children.length,0)
  })
  test(tenant.name+' · от входа к предмету и вниз без переноса игрока',()=>{
    const messages=[]
    const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
      hint(text,duration){messages.push({text,duration})},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true)
    g.graphics=Object.assign(Object.create(Graphics.prototype),{
      world,camera:new PerspectiveCamera(55,innerWidth/innerHeight,.08,1200)})
    const p=g.player
    Object.assign(p,{x:door.x,z:door.z,speed:0,car:null,ground:0})
    g.life.reset()
    g.enter(door,tenant)
    const r=g.room,b=r.balcony
    function walk(x,z){
      const target={x,z}
      for(let i=0;i<313&&dist(p,target)>.091;i++){
        g.cameraYaw=bearing(p,target)
        g.step(1/36,{forward:1})
        if(i%11===0){
          g.graphics.lens(g)
          assert.ok(g.graphics.camera.position.toArray().every(Number.isFinite))
        }
      }
      assert.ok(dist(p,target)<.12,'Остановка у '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
    }
    const land=b.end-.862
    walk(b.x,p.z)
    walk(b.x,land)
    assert.equal(p.ground,b.rise)
    walk(b.object.x,land)
    walk(b.object.x,b.object.z)
    assert.equal(g.interaction?.[0],prompt)
    assert.equal(g.interaction?.[1],'look')
    const before=g.money
    for(let i=0;i<4;i++)g.action()
    const lines=messages.filter(m=>m.duration===5500).map(m=>m.text)
    assert.equal(new Set(lines).size,3)
    assert.equal(lines.at(-1),lines[0])
    assert.equal(g.money,before)
    assert.ok(!g.show&&!g.dialogue)
    walk(b.object.x,land)
    walk(b.x,land)
    walk(b.x,b.start+.881)
    assert.equal(p.ground,0)
    walk(0,b.start+.881)
    walk(0,r.counter.z)
    assert.equal(g.interaction?.[1],'counter')
    walk(r.exit.x,r.exit.z)
    assert.equal(g.interaction?.[1],'exit')
    g.action()
    assert.ok(!g.room)
  })
}
