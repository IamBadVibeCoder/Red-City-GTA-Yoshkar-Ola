import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Raycaster,Vector3} from 'three'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {hurt} from '../src/indoor-fight.js'
import {warmRooms} from '../src/venue-loader.js'
import {Graphics} from '../src/render/graphics.js'
import {localMenu,order,unpack,pocket} from '../src/indoors/refreshment.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const pubs=['stoika','smena','sangrita'].map(key=>{
  const d=world.doors.find(d=>d.tenants.some(t=>t.bar66===key))
  assert.ok(d,key)
  return d
})
await warmRooms()
function load(mobile=false,saved={}){
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=17*60+32
  return g
}
function visit(d,mobile=false){
  const g=load(mobile)
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.visit(d,d.tenants[0])
  return g
}

test('Барные стойки на бульваре Чавайна доступны. Свои блюда, покупки и безалкогольные напитки',()=>{
  const keys=['stoika','smena','sangrita'],dish=['stoika-ribs','smena-borsch','sangrita-taco']
  for(const [i,d] of pubs.entries()){
    const g=visit(d,i===1),r=g.room,can=access(r)
    try{
      assert.equal(r.profile.code,keys[i]+'66')
      assert.equal(r.shop.category,'bar')
      for(const p of [r.start,r.exit,r.counter,r.clerk,...r.objects||[]])
        assert.ok(can(p)&&!r.blocked(p.x,p.z,.379,p.ground||0),[i,p.x,p.z])
      for(const person of [r.clerk,...r.visitors,...r.waiting]){
        assert.equal(person.ground||0,0)
        assert.equal(r.floor?.(person.x,person.z,0)??0,0)
        assert.equal(r.blocked(person.x,person.z,.339),!!person.seated)
      }
      r.scene.traverse(mesh=>{if(mesh.geometry)checkBounds(mesh,r,r.scene.name)})
      const list=localMenu(g)
      assert.ok(list.some(q=>q.id===dish[i]))
      assert.ok(!list.some(q=>q.id.startsWith('bd-')||keys.some((k,j)=>i!==j&&q.id.startsWith(k+'-'))))
      assert.ok(list.find(q=>q.id==='still'&&!q.alcohol))
      Object.assign(g.player,r.counter,{ground:0,hp:100})
      const adult=list.find(q=>q.alcohol)
      assert.ok(adult&&adult.heal===0)
      const before=g.money
      assert.equal(order(g,r,adult.id).gained,0)
      assert.equal(g.money,before-adult.price)
      const meal=order(g,r,dish[i],true)
      assert.equal(pocket(g).find(q=>q.id===dish[i]).n,1)
      g.player.hp=15
      assert.equal(unpack(g,dish[i]).gained,meal.item.heal)
    }finally{r.dispose()}
  }
})

test('У «Бульдога» и «На, стой-ка!» отдельные адресные залы. Прежняя еда в инвентаре доступна',()=>{
  const club=visit(pubs[0])
  try{
    assert.equal(club.door.id,9336)
    assert.equal(club.room.track.kind,'dance')
    assert.equal(club.room.track.bpm,100)
    assert.ok(!localMenu(club).some(i=>i.id==='bd-hunt'))
  }finally{club.room.dispose()}
  const g=visit(world.doors[481])
  const pizza='Охотничья пицца'
  g.inventory[pizza]=2
  g.save()
  const saved=structuredClone(g.runs),s=saved[g.phase]
  Object.assign(s.interior,{name:'Бульдог',x:563.8,z:-6.633,position:{x:-4.19,z:-5.754,yaw:0,ground:0}})
  Object.assign(s.location,{x:563.8,z:-6.633})
  g.room.dispose()
  const restored=load(true,saved),r=restored.room
  try{
    assert.equal(r.profile.code,'bulldog')
    assert.ok(localMenu(restored).some(i=>i.id==='bd-hunt'))
    assert.equal(restored.door.id,481)
    assert.ok(!r.blocked(restored.player.x,restored.player.z,.318))
    assert.ok(access(r,0,restored.player)(r.exit))
    assert.equal(pocket(restored).find(q=>q.id==='bd-hunt').n,2)
    restored.player.hp=12
    assert.equal(unpack(restored,'bd-hunt').gained,59)
    assert.equal(restored.inventory[pizza],1)
  }finally{r?.dispose()}
})

test('Сангрита. Реальные ступени без видимых перекрытий над проходом и выходом',()=>{
  const g=visit(pubs[2]),r=g.room
  try{
    const {base,top,rise,steps}=r.streetLanding
    assert.equal(rise,2.8)
    assert.equal(steps,16)
    assert.equal(r.floor(0,base-.68),0)
    assert.equal(r.floor(0,top+.68),rise)
    assert.ok(r.blocked(1.46,top,.06))
    r.scene.updateMatrixWorld(true)
    const ray=new Raycaster()
    for(let i=-3;i<steps+8;i++){
      const z=base+(i+.5)*(top-base)/steps
      for(const x of [-.658,0,.658]){
        const ground=r.floor(x,z)
        assert.ok(!r.blocked(x,z,.391,ground))
        assert.ok(r.headroom(x,z,ground)>ground+2.318)
        for(const dy of [-1,1]){
          ray.set(new Vector3(x,ground+(dy>0?.19:2.331),z),new Vector3(0,dy,0))
          ray.far=2.141
          assert.equal(ray.intersectObject(r.scene,true).length,0,[i,x,dy])
        }
        ray.set(new Vector3(x,ground+.22,z),new Vector3(0,-1,0))
        const foot=ray.intersectObject(r.scene,true)[0]
        assert.ok(foot&&Math.abs(foot.point.y-ground)<.103,[i,x,ground,foot?.point.y])
      }
    }
  }finally{r.dispose()}
})

test('Сангрита. Путь от двери к бару и назад, обе камеры и сохранения в тамбуре, на лестнице и за столиками',()=>{
  for(const first of [true,false]){
    const g=visit(pubs[2],first),p=g.player,r=g.room
    const {rise,base,top}=r.streetLanding
    assert.equal(p.ground,rise)
    const camera=new PerspectiveCamera(55,first?844/390:16/9,.03,1000)
    const gfx=Object.assign(Object.create(Graphics.prototype),{world,camera})
    g.firstPerson=first
    const save=()=>{
      g.save()
      const other=load(!first,structuredClone(g.runs))
      try{
        assert.equal(other.room.profile.code,'sangrita66')
        assert.ok(dist(p,other.player)<.001)
        assert.ok(Math.abs(other.player.ground-p.ground)<.001)
      }finally{other.room?.dispose()}
    }
    const ray=new Raycaster()
    r.scene.updateMatrixWorld(true)
    function walk(dest,yaw){
      let halfway=false
      p.yaw=g.cameraYaw=yaw
      g.pitch=yaw?-.209:.24
      for(let i=0;i<640&&Math.abs(p.z-dest)>.089;i++){
        const old=p.z,ground=p.ground
        g.t+=1/40
        g.go(1/40,{forward:1})
        assert.ok(Math.abs(old-p.z)>.004,[first,i,p.z,dest])
        assert.ok(Math.abs(p.ground-ground)<.112)
        if(!halfway&&Math.abs(p.z-(base+top)/2)<.09){
          halfway=true
          save()
        }
        gfx.lens(g)
        const eye=camera.position
        const local=r.floor(eye.x,eye.z)
        assert.equal(gfx.eyes,first)
        assert.ok(eye.y>local+.12&&eye.y<r.headroom(eye.x,eye.z)+.058,[first,i,eye.y,local])
        if(!first&&i%7===0){
          const line=new Vector3(p.x,p.ground+1.489,p.z).sub(eye)
          ray.far=line.length()-.05
          ray.set(eye,line.normalize())
          assert.equal(ray.intersectObject(r.scene,true).length,0,[i,old,eye.y])
        }
      }
      assert.ok(halfway)
      assert.ok(Math.abs(p.z-dest)<.1,p.z)
    }
    save()
    walk(r.counter.z,0)
    assert.equal(p.ground,0)
    save()
    walk(r.exit.z,Math.PI)
    assert.equal(p.ground,rise)
    assert.equal(g.interaction[1],'exit')
    g.action()
    assert.ok(!g.room)
    assert.ok(dist(p,pubs[2])<4)
  }
})

test('Руэм. Особый профиль вывески и холодильников закреплён за «Пинта Хаус» на Кооперативной',()=>{
  const d=world.doors.find(d=>d.b.id===20427&&d.tenants.some(t=>t.ruem66==='pint'))
  assert.ok(d)
  const g=visit(d)
  try{
    assert.equal(g.room.profile.ruemPinta,true)
    assert.equal(g.room.profile.kind,'tap')
    assert.ok(localMenu(g).some(item=>item.alcohol))
    assert.ok(access(g.room)(g.room.counter))
    for(const mesh of g.room.scene.children)if(mesh.geometry)checkBounds(mesh,g.room,'Пинта Хаус')
  }finally{g.room.dispose()}
})

test('Сангрита. Патруль входит на верхнюю площадку и спускается в зал',()=>{
  const g=visit(pubs[2]),r=g.room,p=g.player
  try{
    Object.assign(p,r.counter,{ground:0})
    g.life.reset()
    hurt(g,r.clerk,20,0)
    assert.equal(g.life.wanted,1)
    for(let i=0;i<600&&!r.responders?.length;i++)g.step(1/30,{})
    const n=r.responders?.[0]
    assert.ok(n?.police&&dist(n,r.exit)<1.76)
    assert.equal(n.ground,r.streetLanding.rise)
    let descending=0
    for(let i=0;i<270&&dist(p,n)>1.65;i++){
      const prior=n.ground
      g.step(1/30,{})
      assert.equal(n.ground,r.floor(n.x,n.z))
      assert.ok(Math.abs(n.ground-prior)<.11)
      if(n.ground>0&&n.ground<r.streetLanding.rise)descending++
    }
    assert.ok(descending>34)
    assert.equal(n.ground,0)
    assert.ok(dist(p,n)<=1.65)
  }finally{r.dispose()}
})
