import test from 'node:test'
import assert from 'node:assert/strict'
import {w,along,open,stream,walkers} from '../tools/city41/access-core.mjs'
const {insideCar}=await import('../src/life/math.js')
const {shoeSurface}=await import('../src/geo/shoe-surface.js')
const {tyreSurface}=await import('../src/geo/tyre-surface.js')
const {testDrive}=await import('../tools/vehicles-drive.mjs')
await walkers()

test('Ясная Поляна · асфальт в карманах, мощение вдоль фасадов, площадки без асфальта',()=>{
  const spaces=w.parking.slice(8789,9003)
  assert.equal(spaces.length,214)
  for(const p of spaces){
    assert.equal(w.courtSurface(p.x,p.z),'tar')
    assert.equal(tyreSurface(w,p.x,p.z),'paved')
  }
  for(const [road,t,d,material] of [[49996,13.75,-6,'tar'],[49996,49.8,-19,'tar'],
    [49997,47.5,-25,'tar'],[49997,63.5,-25,'tar'],[86203,52,16,'tar'],
    [86205,19,-11,'stone'],[83574,57,-6.67,'stone'],[86202,45,-10,'stone'],[86200,23,-5,'stone']]){
    const p=along(w.segments[road],t,d)
    assert.equal(w.courtSurface(p.x,p.z),material)
    assert.equal(shoeSurface({world:w},{},p.x,p.z),material)
    assert.equal(tyreSurface(w,p.x,p.z),'paved')
  }
  for(const [road,t,d] of [[49996,35,-14],[49997,55,-16],[86203,42,18]]){
    const p=along(w.segments[road],t,d)
    assert.equal(w.courtSurface(p.x,p.z),null)
  }
})

test('У спортивных площадок Средина и Героев СВО есть проходы даже при занятых стоянках',()=>{
  const vans=w.parking.filter(p=>p.x>-5340&&p.x< -5030&&p.z>-976&&p.z< -677)
    .map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
  for(const [id,t,to] of [[49996,49.84,-23.2],[49997,47.5,-26.4],[49997,63.5,-26.4],
    [86203,26.45,27.8],[86203,51.57,33.2],[83574,53,16.9]]){
    for(let i=0;i<320;i++){
      const p=along(w.segments[id],t,to*i/320)
      stream(p)
      assert.ok(open(p,0)&&vans.every(c=>!insideCar(p,c,.39)),[id,t,p.x,p.z].join(' '))
    }
  }
})

test('По обеим сторонам седьмого и девятого домов можно объехать квартал и выйти к бульвару',()=>{
  for(const [u,v] of [[49996,83575],[49997,83574],[83575,86203],[86200,54769],
    [86205,49988],[86202,49995],[49985,86199]])for(const [i,j] of [[u,v],[v,u]]){
    const from=w.segments[i],to=w.segments[j]
    const a=along(from,from.len*.49),b={...along(to,to.len*.61),radius:5},path=w.path(a,b)
    const result=testDrive(w,{a,b,path},{variant:i===u?0:2,rain:i===u?0:1,fixtures:true})
    assert.ok(result.ok&&result.peak===0,[i,j,result.peak,result.reason].join(' '))
  }
})
