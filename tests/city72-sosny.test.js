import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open} from '../tools/city41/access-core.mjs'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {approachPath} from '../src/geo/walk.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {edge} from '../src/geo/blocks.js'
import {forestTile} from '../src/geo/wood.js'
import garden from '../src/geo/sosny-gardens72.json' with {type:'json'}
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'

await walkers()
await warmRooms()
const game=mobile=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:{}})
  g.day=4
  g.minutes=754
  return g
}


const bays=w.sites.sosny72
const residences=[21043,23205,23206]
const entries=residences.flatMap(id=>w.buildings[id].doors)
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=w.parking.filter(c=>c.x<-8310&&c.x>-8630&&c.z>370&&c.z<774)
  .map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))

test('Лесная, 17. Ось у торца обходит дом, диагональная дорожка сохраняет примыкание',t=>{
  const a=w.nodes[44715],b=w.nodes[44716],lane=w.segments[47111]
  assert.equal(lane.a,a)
  assert.equal(lane.b,b)
  assert.deepEqual(a.links.map(o=>o.id),[47110,47111])
  assert.deepEqual(b.links.map(o=>o.id),[47111,84184,85606])
  assert.equal(w.segments[84184].b,b)
  assert.equal(w.segments[85606].a,b)
  const wall=edge(w.buildings[23206].p,1)
  for(let u=0;u<=wall.length;u+=.05){
    const p=wall.point(u)
    const d=Math.abs((p.x-a.x)*lane.dz-(p.z-a.z)*lane.dx)
    assert.ok(d>5.37&&d<5.92,d)
  }
  let checked=0
  for(const id of [1055,1056,40005,40006,40017,40018,40019,47101,47102,47103,47104,
    47105,47106,47107,47108,47109,47110,47111,68919,68920,76011,76012,76013,76031,
    84191,84192,85606,85607]){
    const s=w.segments[id],near=full.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
      const p=laneAt(s,Math.min(s.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,n,dir])
      checked++
    }
  }
  assert.equal(checked,17910)
  t.diagnostic('Обе полосы при полной стоянке, проверок '+checked)
})

test('У всех 95 мест есть покрытие и выезд на свою полосу при занятом соседнем ряду',t=>{
  assert.equal(slots.length,34)
  assert.equal(slots.filter(c=>c.parallel).length,10)
  const all=full.filter(c=>c.x>=-8533&&c.x<=-8428&&c.z>=440&&c.z<=717)
  assert.equal(all.length,95)
  const {first,count}=bays.turn
  assert.equal(count,5)
  assert.ok(first>=bays.first+bays.count)
  for(const spot of w.parking.slice(first,first+count)){
    const near=aisleAt(w,spot)
    assert.equal(near.s,bays.turn.road)
    assert.equal(near.s.id,76031)
  }
  let k=0,poses=0,routes=0
  for(const row of bays.groups)for(let j=0;j<row.n;j++){
    const c=slots[k++],hit=aisleAt(w,c)
    assert.equal(hit?.s.id,row.id)
    assert.equal(!!c.parallel,!!row.parallel)
  }
  for(const c of all){
    const hit=aisleAt(w,c)
    assert.ok(hit)
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    assert.equal(shoeSurface({world:w},{ground:0},c.x,c.z),'tar')
    assert.equal(w.courtSurface(c.x,c.z),'tar')
    const near=full.filter(q=>q!==c&&dist(c,q)<19)
    stream(c)
    let ways=0
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const point=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,point,near),[hit.s.id,dir,j])
        poses++
      }
      routes++
      ways++
    }
    // The eastern end space at number 17 retains a single exit before
    // the junction. Parallel spaces also leave along their own lane.
    const short=hit.s.id===84191&&hit.t>19
    assert.equal(ways,c.parallel||short?1:2,hit.s.id)
  }
  assert.equal(routes,179)
  assert.ok(poses>17500)
  t.diagnostic(JSON.stringify({routes,poses}))
})

test('Перед торговыми и жилыми входами свободны все линии подхода',()=>{
  assert.equal(entries.length,19)
  for(const d of entries){
    const a=approachPath(w,d)
    assert.ok(a?.path?.length>=2,d.id)
    for(let i=1;i<a.path.length;i++){
      const p=a.path[i-1],q=a.path[i],n=Math.ceil(dist(p,q)/.1)
      for(let j=0;j<=n;j++){
        const t=j/Math.max(1,n),point={x:p.x+t*(q.x-p.x),z:p.z+t*(q.z-p.z)}
        for(const c of full)assert.ok(!insideCar(point,c,.394),[d.id,j])
      }
    }
  }
})

test('Из двора в пятнадцать подъездов и обратно без застреваний',t=>{
  let frames=0,n=0
  for(const d of entries.filter(d=>d.porch))for(const mobile of [false,true]){
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    const stair=w.steps(d.x,d.z)
    const at=v=>stair.at(0,v)
    const start=at(3.98),goal=at(1.07)
    Object.assign(p,start,{speed:0,ground:w.floor(start.x,start.z)})
    const go=target=>{
      for(let i=0;i<220&&dist(p,target)>.146;i++){
        const before=p.ground
        g.cameraYaw=Math.atan2(target.x-p.x,p.z-target.z)
        g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
        frames++
        assert.ok(!p.climb&&!p.y&&Math.abs(before-p.ground)<.146,d.id+' шаг '+i)
      }
      assert.ok(dist(p,target)<.16,d.id+' '+[p.x,p.z,p.ground])
    }
    go(goal)
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.equal(g.door?.id,d.id)
    assert.equal(g.room.home.level,1)
    g.leave()
    go(start)
    n++
  }
  assert.equal(n,30)
  t.diagnostic(JSON.stringify({n,frames}))
})


test('Оба режима детализации оставляют все номера подъездов при приближении',()=>{
  for(const id of [...residences,23207,bays.transformer.id])for(const detail of [true,false]){
    const b=w.buildings[id],g=new District(w)
    gradedBuilding(g,b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
      triangles+=batch.idx.length/3
    }
    assert.ok(triangles>90&&triangles<30000,[id,detail,triangles])
    if(detail&&b.sosny72)for(const d of b.doors.filter(d=>d.porch))
      assert.ok(g.signs.some(a=>a[0]==='ПОДЪЕЗД '+d.porch.stairNo),[id,d.id])
  }
})


test('От перехода у дома 16 до средних ворот Родничка можно пройти по тротуару',t=>{
  const c=bays.crossing
  assert.ok(w.crossings.includes(c))
  const s=w.segments[1055],station=(t,d)=>({x:s.a.x+t*s.dx-d*s.dz,z:s.a.z+t*s.dz+d*s.dx})
  stream(c)
  let probes=0
  for(const {x,z}of c.sosnyPosts){
    const post=fixtures.at(x,z,.11)
    assert.equal(post?.kind,'sign')
    assert.equal(post?.signal,c)
  }
  const probe=(p,surface='tar')=>{
    stream(p)
    assert.ok(open(p),[p.x,p.z])
    assert.equal(shoeSurface({world:w},{ground:0},p.x,p.z),surface,[p.x,p.z])
    for(const v of full)assert.ok(!insideCar(p,v,.394),[p.x,p.z])
    probes++
  }
  for(const delta of [-.974,0,.974])for(let n=0;n<=191;n++)
    probe(station(36.21+delta,-12.91+n*.1))
  const gate=edge(w.buildings[29919].p,16).point(5.73,19.73)
  const along=(gate.x-s.a.x)*s.dx+(gate.z-s.a.z)*s.dz
  for(let n=0;n<321;n++)probe(station(along+(36.21-along)*n/320,5.94))
  const start=station(along,5.94)
  for(let n=0;n<=101;n++)probe({x:start.x+(gate.x-start.x)*n/101,z:start.z+(gate.z-start.z)*n/101},n===101?'stone':'tar')
  t.diagnostic('Ширина перехода, поворот и калитка, проверок '+probes)
})

test('Обе технические постройки и бетонные стойки имеют коллизию только у своих стен и оснований',()=>{
  const b=bays.transformer,other=w.buildings[23207]
  assert.equal(w.buildings[b.id],b)
  assert.equal(b.transformer72,true)
  assert.equal(other.utility72,true)
  for(const o of [b,other]){
    assert.equal(o.doors.length,0)
    assert.equal(o.levels,1)
    assert.equal(o.material,'brick')
    assert.ok(w.blocked(o.x,o.z,.33))
    for(let i=0;i<4;i++){
      const e=edge(o.p,i)
      for(let j=0;j<20;j++){
        const p=e.point(e.length*j/20,.539)
        stream(p)
        assert.ok(!w.blocked(p.x,p.z,.356),[o.id,i,j])
      }
    }
  }
  assert.equal(bays.poles.length,3)
  for(const {pole,foot} of bays.poles){
    for(const v of [pole,foot])assert.ok(w.blocked(v.x,v.z,.151))
  }
})

test('Все 68 растений остались за бордюрами проходов и асфальтовой стоянки',()=>{
  assert.equal(garden.tall.length,68)
  const patches=new Map()
  for(const [id,x,z,h,kind] of garden.tall){
    const tx=Math.floor(x/128),tz=Math.floor(z/128),k=tx+','+tz
    if(!patches.has(k))patches.set(k,forestTile(w,tx,tz))
    const tile=patches.get(k)
    const p=(h>0?tile.plants:tile.gardens).find(q=>q.x===x&&q.z===z&&q.site==='planted')
    assert.equal(p?.kind,kind,[id,x,z])
    assert.equal(w.courtSurface(x,z,.64),null,[id,x,z])
  }
})
