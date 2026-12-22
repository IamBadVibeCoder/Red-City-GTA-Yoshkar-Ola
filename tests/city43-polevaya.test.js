import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,stream,along,open,walkers} from '../tools/city41/access-core.mjs'
const {insideCar}=await import('../src/life/math.js')
const {forestTile}=await import('../src/geo/wood.js')
const {Fixtures}=await import('../src/destruction.js')
const {testDrive}=await import('../tools/vehicles-drive.mjs')
const {approachPath}=await import('../src/geo/walk.js')
const {shoeSurface}=await import('../src/geo/shoe-surface.js')
const {tyreSurface}=await import('../src/geo/tyre-surface.js')
await walkers()
const road=w.segments[7892],center=along(road,21)
const spaces=[...w.parking.slice(8555,8582),...w.parking.slice(8785,8789)]
  .map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
const room=p=>{
  stream(p)
  assert.ok(open(p,0)&&!spaces.some(c=>insideCar(p,c,.53)),p.x+', '+p.z)
}

test('Полевая, 4. Из кармана можно пройти к подъездам, не пересекая ограждение и занятые места',()=>{
  const inner=w.segments[31076]
  assert.equal(road.r.name,'Полевая улица')
  for(const t of [4.6,20.44,20.98]){
    for(let d=-3;d>=-12.65;d-=.08)room(along(road,t,d))
  }
  for(const d of w.buildings[1327].doors){
    if(d.nz>-.92||!d.porch)continue
    const a=approachPath(w,d)
    assert.ok(a)
    const at=a.path.at(-1),to=(at.x-inner.a.x)*inner.dx+(at.z-inner.a.z)*inner.dz
    for(let t=65;t<to;t+=.11)room(along(inner,t))
    for(let t=65;t>to;t-=.11)room(along(inner,t))
    const b=along(inner,to)
    for(let i=0;i<32;i++)room({x:b.x+(d.x-b.x)*i/32,z:b.z+(d.z-b.z)*i/32})
  }
  for(const id of [86903,86901,86951,86950,86948,86086,86087,86088,86095]){
    const s=w.segments[id]
    for(let t=0;t<s.len;t+=.12)room(along(s,t))
  }
})

test('У Полевой сохранены деревья и старый ключ фонаря, бордюр открыт только до конца кармана',()=>{
  stream(center)
  const lamp=fixtures.objects.get('lamp_-52480_-4227')
  assert.ok(lamp&&lamp.z< -432&&lamp.z> -435)
  const saved=new Fixtures(w)
  saved.restore([[lamp.id,0]])
  saved.refresh(center)
  const fallen=saved.objects.get(lamp.id)
  assert.equal(fallen.hp,0)
  assert.equal(fallen.x,lamp.x)
  assert.equal(fallen.z,lamp.z)
  assert.ok(road.kerbAccess.some(([side,a,b])=>side===-1&&a>5&&a<6&&b>20&&b<21))
  const p=along(road,13,-3.84)
  assert.equal(tyreSurface(w,p.x,p.z),'paved')
  assert.equal(shoeSurface({world:w},{},p.x,p.z),'tar')
  const grass=along(road,25,-7.2)
  assert.equal(shoeSurface({world:w},{},grass.x,grass.z),'grass')
  for(const [x,z] of [[-5288.68,-431.45],[-5282.29,-431.87],[-5273.53,-432.44],
    [-5267.62,-432.83],[-5270.7,-417.41],[-5277.52,-416.92],[-5285.45,-416.35],
    [-5291.4,-415.93],[-5241.81,-420.56]]){
    const sample=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok(sample.plants.some(p=>Math.hypot(p.x-x,p.z-z)<.1),x+', '+z)
    assert.equal(w.courtSurface(x,z,.24),null)
  }
})

test('Проезд Полевой и дворов домов 3, 4 и 5 в обе стороны без контакта с оградами и корпусами',()=>{
  for(const [u,v] of [[7891,7893],[7892,31076],[31077,31076],[7892,43337],
    [43337,42470],[7892,42470],[43337,43338]])for(const [i,j] of [[u,v],[v,u]]){
    const from=w.segments[i],to=w.segments[j]
    const a=along(from,from.len*.49),b={...along(to,to.len*.61),radius:5},path=w.path(a,b)
    const result=testDrive(w,{a,b,path},{variant:i===u?0:2,rain:i===u?0:1,fixtures:true})
    assert.ok(result.ok&&result.peak===0,[i,j,result.peak,result.reason].join(' '))
  }
})
