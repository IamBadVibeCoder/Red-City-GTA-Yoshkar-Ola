import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {arena,inBowl,fieldPoint,sectionPoint,terraceAt} from '../src/geo/druzhba.js'
import {forestTile,trackWood} from '../src/geo/wood.js'
import {elevation} from '../src/geo/elevation.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {Run} from '../src/run.js'
import {Fixtures} from '../src/destruction.js'
import {District,building} from '../src/render/buildings.js'
import {arenaSectors,seatColor} from '../src/render/druzhba.js'
import {recreation} from '../src/render/recreation.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),f=new Fixtures(w),q=w.sites.druzhba.parts
const game={world:w,fixtures:f,life:{cars:[]},player:{ground:0}}
let last
function pass({x,z}){
  const key=Math.floor(x/128)*10000+Math.floor(z/128)
  if(key!==last){
    const p={x:Math.floor(x/128)*128+64,z:Math.floor(z/128)*128+64}
    f.refresh(p)
    trackWood(w,p)
    last=key
  }
  assert.ok(Run.prototype.open.call(game,x,z),'препятствие '+[x,z])
  const h=game.player.ground=w.floor(x,z,game.player.ground)
  assert.ok(w.clearance(x,z,.33,h)-h>1.92)
  return h
}
function traverse(points){
  for(const path of [points,points.toReversed()]){
    game.player.ground=0
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z)*7)
      for(let j=0;j<=n;j++)pass(fieldPoint(x+(u-x)*j/n,z+(v-z)*j/n))
    }
  }
}

test('Дружба · арка, площадь, полевая дверь и оба боковых обхода доступны туда и обратно',()=>{
  traverse([[3,198],[3,189],[2.67,92],[2.67,91]])
  traverse([[2.9,65.6],[2.9,-46]])
  traverse([[3,110],[-39,99],[-61,85],[-83,73],[-92,63],[-93,54],[-90,38],[-64,25],[0,0]])
  traverse([[3,110],[44,102],[65,86],[82,76],[94,65],[97,60],[97,55],[91,37],[59,24],[0,0]])
  assert.equal(w.location(arena.x,arena.z).street,'Стадион «Дружба»')
})
test('Каждый ряд доступен со ступеней и под навесом можно встать в полный рост',()=>{
  const counts=new Set()
  for(const a of q){
    const mid=sectionPoint(a,.5,.5)
    assert.equal(terraceAt(w,mid.x,mid.z)?.q,a)
    if(!a.aisle||a.passage||a.u1-a.u0<.6)continue
    game.player.ground=0
    const stairs=Array.from({length:136},(_,i)=>sectionPoint(a,.5,(a.wall-.045)*i/135))
    for(const p of stairs)pass(p)
    assert.ok(Math.abs(game.player.ground-a.rows*a.rise)<.01)
    assert.ok(w.blocked(mid.x,mid.z,.6,w.floor(mid.x,mid.z),true))
    assert.ok(w.solid(mid.x,w.floor(mid.x,mid.z)-.02,mid.z))
    assert.ok(!w.solid(mid.x,w.floor(mid.x,mid.z)+1.62,mid.z))
    if(!a.west)assert.ok(w.solid(mid.x,9,mid.z))
    for(const p of stairs.reverse())pass(p)
    assert.ok(game.player.ground<.01)
    counts.add(a.name)
  }
  assert.equal(counts.size,6)
})
test('Поле 103 на 69 и все восемь дорожек без перепадов, коллизий и самосева',()=>{
  const p=w.sites.recreation.find(o=>o.area===1340)
  assert.equal(p.width,103)
  assert.equal(p.depth,69)
  assert.equal(shoeSurface(game,{},p.x,p.z),'grass')
  const k=fieldPoint(0,-37)
  assert.equal(shoeSurface(game,{},k.x,k.z),'tar')
  for(let i=-9;i<=-7;i++)for(let j=-8;j<=-6;j++)
    for(const t of forestTile(w,i,j).plants)assert.ok(!inBowl(t.x,t.z))
  const {run:X,radius:r,lane:L}=arena
  assert.ok(Math.abs(4*X+2*Math.PI*(r+.3)-400)<.02)
  for(let j=0;j<8;j++){
    const R=r+L*(j+.5)
    for(const s of [-1,1])for(let i=0;i<=600;i++){
      const a=(i/600-.5)*Math.PI
      const p=fieldPoint(s*(X+R*Math.cos(a)),s*R*Math.sin(a))
      pass(p)
      pass(fieldPoint(s*X*(1-i/300),s*R))
      assert.ok(Math.abs(elevation(p.x,p.z)-98.25)<.08)
    }
  }
})
test('Силуэт обеих трибун, 12 500 мест и рисунок «МАРИЙ ЭЛ» сохраняются при смене детализации',()=>{
  assert.equal(q.reduce((n,a)=>n+a.seats*a.rows,0),12500)
  const east=q.find(a=>a.name==='mariel'&&a.u0<0&&a.u1>0)
  for(const j of [2,3,4,5,6,7,8]){
    const colors=new Set(Array.from({length:96},(_,i)=>seatColor(east,i/2-24,j)))
    assert.equal(colors.size,2)
  }
  for(const detail of [true,false]){
    const g=new District(w)
    for(const id of [11824,11828])building(g,w.buildings[id],detail)
    arenaSectors(g,()=>true,detail)
    recreation(g,arena.x,arena.z,(x,z)=>x===arena.x&&z===arena.z,detail)
    const b=g.use('plain')
    assert.ok(b.idx.length>11000&&b.idx.length/3<117000,b.idx.length/3)
    assert.ok(g.use('arenaFloor').idx.length>250)
    assert.ok(b.pos.every(Number.isFinite)&&b.rgb.every(Number.isFinite))
  }
})
test('Возобновление игры на верхней площадке и в середине марша сохраняет ряд и высоту',()=>{
  const g=new Run({world:w,mobile:true,hint(){},settings:{quality:0,auto:false},sound:{fx(){},speak(){},stopVoice(){}}})
  for(const name of ['press','mariel'])for(const t of [.38,.762]){
    const a=q.find(o=>o.name===name&&o.aisle&&!o.passage)
    const p=sectionPoint(a,.5,t)
    g.load(true,{explore:{}})
    Object.assign(g.player,p,{ground:w.floor(p.x,p.z)})
    g.money=57734
    g.save()
    const saved=structuredClone(g.runs)
    g.load(true,saved)
    assert.equal(g.money,57734)
    assert.ok(Math.hypot(g.player.x-p.x,g.player.z-p.z)<.05)
    assert.ok(Math.abs(g.player.ground-w.floor(p.x,p.z))<.03)
  }
})
