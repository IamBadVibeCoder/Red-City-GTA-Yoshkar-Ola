import test from 'node:test'
import assert from 'node:assert/strict'
import {World,along,contains} from '../src/geo/index.js'
import {courtApron} from '../src/geo/court-aprons.js'
import {courtAprons} from '../src/render/court-aprons.js'
import {tyreLoad,tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {approachPath} from '../src/geo/walk.js'
import {District,building} from '../src/render/buildings.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance,resumeRoom} from '../src/room-snapshot.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const s=w.sites.sredina43,aisle=w.sites.sredinaAisle
const at=(t,v)=>along(s,t,v)
const shoe=p=>shoeSurface({world:w},{ground:w.floor(p.x,p.z)},p.x,p.z)

test('Средина, 1. Старое сохранение в Ozon возвращает к новой двери с прежним ключом кассы',async()=>{
  await warmRooms()
  const g=new Run({world:w,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.minutes=640
  const id=2433,d=w.doors[id],x=-5860.632,z=-653.245
  const before={location:{x,z},money:7450,interior:{id,x,z,name:'Ozon',type:'outpost'}}
  const next=updatedEntrance(w,before)
  assert.equal(next.money,7450)
  assert.ok(Math.hypot(d.x-x,d.z-z)>20)
  assert.ok(Math.hypot(d.x-next.location.x,d.z-next.location.z)<1.13)
  assert.ok(g.travel(next.location)&&resumeRoom(g,next.interior))
  assert.equal(g.tenant,d.tenants[0])
  assert.equal(g.till,'-5860.5|-651|Ozon')
  g.leave()
  assert.ok(!w.blocked(g.player.x,g.player.z,.362))
  for(const skip of [next,{...before,driving:true},{...before,interior:null},
    {...before,interior:{...before.interior,name:'Пункт'}}])
    assert.equal(updatedEntrance(w,skip),skip)
})

test('Средина, 1 и 3. Оба западных тупика доступны через старые узлы с обеих сторон',()=>{
  assert.equal(s.a,w.segments[78805].b)
  assert.equal(aisle.a,w.segments[83609].b)
  assert.equal(s.a.links.length,4)
  assert.ok(s.len>142&&s.len<143&&aisle.len>99&&aisle.len<100)
  for(const p of [s,aisle]){
    assert.equal(p.b.links.length,1)
    assert.equal(w.network.component[p.b.id],w.network.main)
  }
  for(const [a0,b0] of [[78805,s.id],[78806,s.id],[78807,s.id],[83609,aisle.id],
    [78803,s.id],[s.id,aisle.id],[54768,aisle.id]])for(const [i,j] of [[a0,b0],[b0,a0]]){
    const from=w.segments[i],to=w.segments[j]
    const a=along(from,from.len*.49),b={...along(to,to.len*.61),radius:5},path=w.path(a,b)
    assert.ok(path.length>2)
    const result=testDrive(w,{a,b,path},{variant:i===a0?0:2,rain:i===a0?0:1,fixtures:true})
    assert.ok(result.ok&&result.peak===0,[i,j,result.peak,result.reason].join(' '))
  }
})

test('Окна и подъезды Средина. Вход Ozon и старый подъезд обращены на тротуар, окна есть на обеих детализациях',()=>{
  const d=w.doors[2433],tenant=d.tenants[0]
  assert.equal(tenant.name,'Ozon')
  assert.ok(d.nz>.99&&d.x> -5866&&d.x< -5863)
  assert.ok(contains(tenant.x,tenant.z,d.b)&&w.layers.pois.at(tenant.x,tenant.z).includes(tenant))
  const home=w.doors[7377]
  assert.equal(home.porch.i,24)
  assert.equal(home.x,-5874.9898312370715)
  for(const door of [d,home]){
    const approach=approachPath(w,door)
    assert.equal(approach.road,s)
    assert.ok(w.layers.doors.at(door.x,door.z).includes(door))
    const [a,b]=approach.path
    for(let i=0;i<30;i++){
      const x=a.x+(b.x-a.x)*i/30,z=a.z+(b.z-a.z)*i/30
      assert.equal(w.blocked(x,z,.37),false)
    }
  }
  for(const id of [30228,30345])for(const detail of [true,false]){
    const g=new District(w)
    building(g,w.buildings[id],detail)
    const facade=g.batches.get('district')
    assert.ok(facade.pos.every(Number.isFinite))
    // Atlas row 3 contains wide glass. Count lit and unlit apartment
    // windows by their texture coordinates after stripping light indices.
    let glass=0
    for(let i=1;i<facade.tex.length;i+=8)if(Math.floor((1-facade.tex[i])*10)===3)glass++
    assert.ok(glass>=88,[id,detail,glass].join(' '))
  }
})

test('В кармане асфальт до дороги, за карманом тротуар, у пустыря щебень',()=>{
  for(const [t,d,material] of [[25,3.8,'tar'],[25,7.3,'tar'],[57,8,'stone'],
    [82,10.22,'stone'],[45,-8.4,'tar']]){
    const p=at(t,d)
    assert.equal(w.courtSurface(p.x,p.z),material)
    assert.equal(shoe(p),material)
    assert.equal(tyreSurface(w,p.x,p.z),'paved')
  }
  const verge=at(36,-11),car={...verge}
  assert.equal(w.courtSurface(car.x,car.z),null)
  assert.equal(shoe(verge),'grass')
  assert.ok(tyreLoad(w,car,.1)>.65)
  Object.assign(car,at(25,6.52))
  assert.equal(tyreLoad(w,car,.1),0)
  for(const id of [78803,78804]){
    const r=w.segments[id],p=along(r,r.len/2)
    assert.equal(tyreSurface(w,p.x,p.z),'gravel')
    assert.equal(shoe(p),'grit')
  }
  for(const [t,side,open] of [[25,1,true],[25,-1,true],[56,-1,true],[56,1,false],[95,-1,false]]){
    assert.equal(s.kerbAccess.some(([k,a,b])=>k===side&&t>a&&t<b),open)
  }
})

test('Вогнутая площадка с островком сохраняет три отдельных въезда и разрыв бордюра',()=>{
  const segment={a:{x:0,z:0},dx:1,dz:0,len:40,r:{drive:true,width:6.5}}
  const pads=[],world={layers:{segments:{around:()=>[segment]},courtAprons:{
    insert:p=>pads.push(p),at:()=>pads}},near:()=>pads,courtSurface:World.prototype.courtSurface}
  const pad=courtApron(world,{
    p:[2,2,34,2,34,10,26,10,26,2.4,21,2.4,21,10,2,10],
    holes:[[8,2.6,12,2.6,12,7,8,7]],kerbs:[[6,2,5],[6,9,13]]})
  assert.deepEqual(segment.kerbAccess.map(a=>a.map(Math.round)),[[1,2,8],[1,12,21],[1,26,34]])
  assert.equal(world.courtSurface(10,4),null)
  assert.equal(world.courtSurface(8.06,5,.1),'tar')
  assert.equal(world.courtSurface(24,7),null)
  const g=new District(world)
  courtAprons(g,pad.x,pad.z,()=>true,true)
  const kerbs=g.batches.get('details')
  for(let i=0;i<kerbs.pos.length;i+=3){
    const x=kerbs.pos[i]
    assert.ok((x>16&&x<19)||(x>8&&x<12))
  }
  const {pos,idx}=g.batches.get('tar')
  let area=0
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
    area+=Math.abs((pos[a]-pos[c])*(pos[b+2]-pos[c+2])-(pos[b]-pos[c])*(pos[a+2]-pos[c+2]))*.5
  }
  assert.ok(Math.abs(area-(32*8-5*7.6-4*4.4))<1e-4)
})
