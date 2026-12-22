import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
import garden from '../src/geo/medical-yard67.json' with {type:'json'}
const {forestTile}=await import('../src/geo/wood.js')
const {playPad}=await import('../src/geo/courts42.js')
const {approachPath}=await import('../src/geo/walk.js')
const {insideCar}=await import('../src/life/math.js')

test('Оба перекрёстка вокруг детской площадки. Все повороты с ведомыми машинами',async()=>{
  await walkers()
  let count=0
  for(const p of [w.segments[32359].a,w.segments[32359].b]){
    assert.ok(p.z< -788)
    for(const a of p.links)for(const b of p.links)if(a!==b){
      for(const type of ['car','van','bread']){
        const q=replay([a.id,a.b===p?1:-1,b.id,p.x,p.z,'drive',type],type,true)
        assert.ok(q.ok&&q.initialFit&&q.vehicles>=2&&q.stall<4,[a.id,b.id,type,q.stall].join(' '))
        count++
      }
    }
  }
  assert.equal(count,36)
})

test('У пекарни и на заправке нет частных заборов, вокруг площадки остались низкие секции',()=>{
  for(const id of [20320,19219])assert.equal(w.buildings[id].plot,undefined)
  const near=w.near(4604,-747,17,'plotFence')
  assert.ok(!near.some(p=>p.x>4598&&p.x<4613&&p.z> -750&&p.z< -747))
  for(const [a,b,c,d] of garden.rails){
    const x=(a+c)*.5,z=(b+d)*.5
    assert.ok(w.layers.courtRails.at(x,z).some(p=>p.x===x&&p.z===z))
  }
  for(const [x,z] of garden.benches)assert.ok(w.layers.benches.at(x,z).some(p=>p.x===x&&p.z===z))
  for(const [x,z] of garden.beds)assert.ok(w.layers.planters.at(x,z).some(p=>p.x===x&&p.z===z))
  for(const [kind,x,z] of garden.rows){
    assert.ok(w.sites.recreation.some(p=>p.kind===kind&&p.x===x&&p.z===z))
    assert.ok(playPad(w,x,z))
    const road=w.nearest(x,z,48,s=>s.r.drive)
    assert.ok(!road||road.d>road.s.r.width*.5+2)
  }
  for(const [,x,z,h] of garden.tall){
    const tile=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?tile.plants:tile.gardens).some(p=>p.site==='planted'&&p.x===x&&p.z===z),[x,z].join(' '))
  }
})

test('С четырёх сторон площадки и от стоянки можно дойти до дверей без прыжка',async()=>{
  await walkers()
  const {first,count}=w.sites.medicalLane
  const cars=w.parking.slice(first,first+count).map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0,hp:100}))
  assert.equal(cars.length,29)
  for(const [x,z,id] of [[4594.415,-779.166,'lamp_45935_-7792'],[4593.654,-748.174,'lamp_45924_-7482']]){
    stream({x,z})
    assert.equal(fixtures.at(x,z,.05)?.id,id)
  }
  function walk(a,b){
    const n=Math.ceil(dist(a,b)/.072)
    for(let i=0;i<=n;i++){
      const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
      stream(p)
      const h=w.floor(p.x,p.z)
      assert.ok(open(p,h)&&headroom(p,h,.33)>=1.82&&!cars.some(c=>insideCar(p,c,.435)),[p.x,p.z,fixtures.at(p.x,p.z,.33)?.kind].join(' '))
    }
  }
  for(const [x,z,u,v] of [[4598.4,-753,4598.4,-757],[4604.1,-788,4604.1,-780],
    [4608.6,-771,4614,-771],[4590,-766.4,4596,-766.4],[4592.44,-745.36,4593.48,-785]]){
    walk({x,z},{x:u,z:v})
    walk({x:u,z:v},{x,z})
  }
  for(const id of [1281,20320,1275,19241,2366,2538]){
    for(const d of w.buildings[id].doors){
      const q=approachPath(w,d)
      assert.ok(q?.road,d.id)
      for(let i=1;i<q.path.length;i++){
        walk(q.path[i-1],q.path[i])
        walk(q.path[i],q.path[i-1])
      }
    }
  }
})
