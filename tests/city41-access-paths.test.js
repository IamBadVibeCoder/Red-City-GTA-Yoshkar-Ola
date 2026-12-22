import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {w,walkers,open,stream,site,headroom,along} from '../tools/city41/access-core.mjs'
const {dockAt,dock}=await import('../src/geo/bruges-dock.js')
const {pierInWater}=await import('../src/geo/water.js')
const {shoeSurface}=await import('../src/geo/shoe-surface.js')
const {brugesDock}=await import('../src/render/bruges-dock.js')
const {Batch}=await import('../src/render/mesh.js')
await walkers()
const boardwalk=[48023,48024,48025,80112,80113,80114,80108,80103,80104,80105,80106,80107]
function checkRoute(ids,inspect=()=>{}){
  for(const sign of [1,-1]){
    let end,y
    for(const id of sign===1?ids:[...ids].reverse()){
      const s=w.segments[id]
      if(end)assert.equal((sign>0?s.a:s.b).id,end.id,'junction '+id)
      const n=Math.max(1,Math.ceil(s.len/.112))
      for(let i=0;i<=n;i++){
        const p=along(s,s.len*(sign>0?i/n:1-i/n))
        const g=w.floor(p.x,p.z,y)
        stream(p)
        assert.ok(open(p,y??g)&&headroom(p,g)>1.85,id+' '+JSON.stringify(site(p)))
        inspect(p,g,id)
        y=g
      }
      end=sign>0?s.b:s.a
    }
  }
}

test('Брюгге 5 · от тротуара через парапет, лестницу и понтон по всем четырём сторонам и обратно',()=>{
  assert.equal(w.sites.brugesDock,true)
  checkRoute(boardwalk,({x,z},g,id)=>{
    assert.equal(w.wet(x,z,.33),false)
    if(id===48023)return
    assert.equal(shoeSurface({world:w},{ground:g},x,z),g===dock.level?'wood':'stone')
  })
  for(const [u,d] of [[-1.6,0],[1.8,0],[2,2.52],[19.45,3.8],[21.83,6.1],[12,28.23]]){
    const {x,z}=dockAt(u,d)
    assert.ok(w.blocked(x,z,.33,w.floor(x,z)))
  }
  for(const [u,d] of [[12,8],[6,10.7],[15,27],[24,18],[3,15]]){
    const {x,z}=dockAt(u,d)
    assert.equal(pierInWater(w,x,z,.13),true)
    assert.equal(w.blocked(x,z,.86,0,true),true)
  }
  const {x,z}=dockAt(13,19)
  assert.equal(w.wet(x,z,.33),true)
  assert.equal(pierInWater(w,x,z,.33),false)
})

test('Брюгге 5 · настил под ногами совпадает с видимой моделью обоих уровней детализации',()=>{
  for(const detail of [true,false]){
    const batch=new Batch(),group=new T.Group()
    brugesDock({use:()=>batch},detail)
    const mesh=batch.build(new T.MeshBasicMaterial({side:T.DoubleSide}),group)
    const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
    checkRoute(boardwalk,({x,z},g,id)=>{
      if(id<48025)return
      ray.ray.origin.set(x,1.9,z)
      const y=ray.intersectObject(mesh)[0]?.point.y
      assert.ok(Math.abs(g-y)<(detail?.17:.24),[id,x,z,g,y].join(' '))
    })
    mesh.material.dispose()
    mesh.geometry.dispose()
  }
})

test('Нижний уровень набережных и лестницы · ходьба, бег, камера, звук шагов и потолок',async()=>{
  const {travel}=await import('../tools/city41/access-under.mjs')
  const result=travel({offsets:[0,-.52,.52],deltas:[1/30]})
  assert.equal(result.summary.routes,72)
  assert.ok(result.summary.worst<.83,JSON.stringify(result.summary.abrupt))
  assert.deepEqual(result.failures.slice(0,2),[])
})

test('Три моста · лучи сквозь пешеходные проходы не упираются в грунт, настил и ограждения остаются над ними',async()=>{
  const {cutUnderpasses,underpassMesh}=await import('../src/render/quay-underpasses.js')
  const {spanPaving,bridgeModel}=await import('../src/render/river-bridges.js')
  const {roadPaving}=await import('../src/render/road-deck.js')
  const {earth,promenade}=await import('../src/render/coast.js')
  const {passage}=await import('../src/geo/quay-underpasses.js')
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0)
  assert.equal(w.sites.underpasses.length,6)
  for(const q of w.sites.underpasses){
    const b=q.b,g={world:w,batches:new Map(),use(name){
      if(!this.batches.has(name))this.batches.set(name,new Batch())
      return this.batches.get(name)
    }}
    earth(g,q,51)
    if(q.id===4557)promenade(g)
    const group=new T.Group()
    for(const s of w.segments.filter(s=>s.r.river===q.id)){
      if(b.walk)spanPaving(g,s)
      else roadPaving(g,s)
    }
    const slab=g.use('paving')
    slab.strip(0xffffff,q.x+q.min*-b.s,q.z+q.min*b.c,q.x+q.max*-b.s,q.z+q.max*b.c,1.8,-.012)
    cutUnderpasses(g,[q])
    underpassMesh(g,q,true)
    bridgeModel(g.use('plain'),b,true,new Batch())
    for(const batch of g.batches.values()){
      assert.equal(batch.pos.length,batch.rgb.length)
      assert.equal(batch.pos.length*2,batch.tex.length*3)
      assert.ok(batch.pos.every(Number.isFinite))
      batch.build(new T.MeshBasicMaterial({side:T.DoubleSide}),group)
    }
    const cast=(p,y,dir)=>{
      ray.set(new T.Vector3(p.x,y,p.z),dir)
      return ray.intersectObjects(group.children)[0]?.point.y
    }
    for(let v=q.min+.063;v<=q.max-.026;v+=.291){
      const p=b.at(q.t,v),floor=w.floor(p.x,p.z,passage.bottom)
      const foot=cast(p,floor+1.57,down),ceiling=cast(p,floor+1.57,up)
      const label=[q.id,q.t,v,floor,foot,ceiling].join(' ')
      assert.ok(Math.abs(foot-floor)<.145,label)
      assert.ok(ceiling==null||ceiling-floor>1.91,label)
      if(v<=q.left||v>=q.right)continue
      assert.ok(Math.abs(ceiling-passage.roof)<.12,label)
      if(v<b.left+.5||v>b.right-.5)continue
      const upper=w.floor(p.x,p.z,0)
      assert.ok(Math.abs(b.deck(q.t,v)-upper)<1e-5,label)
      assert.ok(w.solid(p.x,passage.roof+.014,p.z))
      assert.ok(!w.solid(p.x,floor+1.76,p.z))
    }
    const curb=b.at(q.t,b.left)
    assert.ok(w.blocked(curb.x,curb.z,.33,b.deck(q.t,b.left)))
    assert.ok(!w.blocked(curb.x,curb.z,.33,passage.bottom))
    for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose()}
  }
})

test('Сохранение на нижнем уровне не переносит на мост и не запускает плавание',async()=>{
  const {Run}=await import('../src/run.js')
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  for(const q of w.sites.underpasses){
    const p=q.b.at(q.t,(q.left+q.right)*.5),ground=w.floor(p.x,p.z,-2.97)
    Object.assign(g.player,p,{ground,speed:0,y:0,yaw:1.04})
    g.save()
    g.load(true,structuredClone(g.runs))
    assert.equal(g.player.ground,ground)
    assert.equal(g.player.x,p.x)
    assert.equal(g.player.z,p.z)
    assert.ok(!g.player.swimming)
    assert.ok(ground< -2.6&&!w.roadDeck(p.x,p.z,ground))
  }
})

test('По обеим лестницам вокзала и настилу над путями можно пройти в обоих направлениях, опоры остаются снизу',async()=>{
  const {overpass}=await import('../src/geo/railway.js')
  for(const sign of [-1,1]){
    let ground=0
    for(const s of sign>0?overpass.flights:[...overpass.flights].reverse()){
      const n=Math.ceil(s.len/.13)
      for(let i=0;i<=n;i++){
        const p=along(s,s.len*(sign>0?i/n:1-i/n))
        stream(p)
        assert.ok(open(p,ground))
        ground=w.floor(p.x,p.z,ground)
        if(s.elevated)assert.equal(ground,overpass.high)
      }
    }
    assert.equal(ground,0)
  }
  for(const p of overpass.columns){
    assert.ok(w.blocked(p.x,p.z,.33))
    assert.ok(!w.blocked(p.x,p.z,.33,overpass.high))
  }
})

test('Пешеходные оси у остановок, входов, пляжной башни и рынков проходят мимо реальных препятствий',async()=>{
  const {footOffset}=await import('../src/life/pavement.js')
  const ids=[28105,73584,63758,63767,77867,77878,77883,69736,70769,66022,66023,46366,46367,50727,
    45404,45405,45708,69303,69304,28461,81183,46192,73340,73341,62238,19130,29596,65863,65864,80737,
    86776,20110,87143,87147,87148,87151,87152,87156,87157,87160,89713,78683,50325,50326,84840,
    73775,73776,77541,92853,88521,88522,88523,88524,88525,88526,88527,88528,88529,88530]
  for(const s of w.segments.filter(s=>ids.includes(s.id)||s.walkOrigin)){
    const elevated=s.r.beachStair||s.r.railFlight||s.r.viaduct
    const base=elevated?8:s.underway?-2.97:0
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    for(const dir of [-1,1]){
      const n=Math.ceil(s.len/.147)
      const from=dir>0?s.a:s.b
      let g=w.floor(from.x,from.z,base)
      for(let i=0;i<=n;i++){
        const d=s.len*(dir>0?i/n:1-i/n)
        const offset=s.a.footIsland||s.b.footIsland?footOffset(s,d,dir*.21):0
        const p=along(s,d,offset)
        stream(p)
        assert.ok(open(p,g),s.id+' '+JSON.stringify(site(p)))
        g=w.floor(p.x,p.z,g)
      }
    }
  }
})
