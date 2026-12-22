import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,PerspectiveCamera,Vector3} from 'three'
import {uphill,elevation,gradient,terrainNode} from '../src/geo/elevation.js'
import {profileHTML,routeProfile} from '../src/geo/relief-map.js'
import {inclineLens,Relief} from '../src/render/relief.js'
import {World} from '../src/geo/index.js'
import {driveCar} from '../src/vehicles/handling.js'
import downtown from '../src/geo/grades53.json' with {type:'json'}
import {vehicleEntry} from '../src/garage.js'

test('GEDTM30 и две пары тайлов Copernicus и Skadi. Соседние клетки, стык по 48° и внешние развороты',()=>{
  const edge=(48-47.89)*61370
  for(const x of [-16018,-16000,0,edge,17616])for(let z=-11652;z<=12076;z+=47){
    const y=elevation(x,z)
    assert.ok(y>70&&y<175)
    assert.ok(Math.abs(y-elevation(x+.01,z))<.001)
    assert.ok(Math.abs(y-elevation(x,z+.01))<.001)
    const v=gradient(x,z),g=uphill(x,z,1.56)
    assert.ok(Math.abs(v.x)<=.095&&Math.abs(v.z)<=.095)
    assert.ok(Math.abs(g+uphill(x,z,1.56+Math.PI))<1e-10)
  }
  assert.equal(Math.round(elevation(-8153,312.8)),116)
  // Keep the 99 m satellite baseline check under the Leninsky survey.
  const basis=t=>(Math.max(0,2-Math.abs(t))**3-4*Math.max(0,1-Math.abs(t))**3)/6
  const correction=downtown.reduce((s,[x,z,cm])=>
    s+cm*.01*basis((x+191.5)/32)*basis((z-272.2)/32),0)
  assert.equal(Math.round(elevation(-191.5,272.2)-correction),99)
  assert.equal(Math.round(elevation(-191.5,272.2)),98)
  assert.ok(Math.abs(elevation(-239.25,297.64)-97.57)<.2)
  assert.equal(Math.round(elevation(5926.3,8980)),83)
})

test('Профиль строится по расстоянию и не зависит от числа узлов маршрута',()=>{
  const a={x:-8153,z:300},b={x:2560,z:300}
  assert.equal(profileHTML([]),'')
  assert.equal(profileHTML([a,a]),'')
  assert.equal(profileHTML([a,{x:a.x+198,z:a.z}]),'')
  const r=routeProfile([a,b])
  assert.equal(r.line,routeProfile([a,a,{x:-372,z:300},b,b]).line)
  assert.ok(r.min<r.max&&r.min<90&&r.max>109)
  assert.equal(Math.round(r.start),Math.round(elevation(a.x,a.z)))
  assert.equal(Math.round(r.end),Math.round(elevation(b.x,b.z)))
  assert.doesNotMatch(profileHTML([a,b]),/NaN|Infinity/)
})

test('Камера проецирует один склон для земли, объектов и маркеров без изменения координат',()=>{
  const camera=new PerspectiveCamera(50,1.65,.08,900)
  camera.position.set(427,2.4,-531);camera.lookAt(438,1.2,-536);camera.updateMatrixWorld()
  const point=new Vector3(459,1,-524),shift=point.clone()
  shift.y+=.023*(459-427)-.017*(-524+531)
  shift.project(camera)
  const before=camera.matrixWorld.clone()
  inclineLens(camera,.023,-.017)
  assert.ok(point.clone().project(camera).distanceTo(shift)<1e-9)
  assert.ok(shift.unproject(camera).distanceTo(point)<1e-8)
  assert.deepEqual(camera.matrixWorld,before)
  camera.updateProjectionMatrix()
  assert.ok(camera.projectionMatrixInverse instanceof Matrix4)
})

test('Уклон действует в обе стороны, на стоянке и на настиле нет самопроизвольного разгона',()=>{
  const scene={origin:[56.634,47.89],roadGrade:World.prototype.roadGrade,
    blocked:()=>false,nearest:()=>({d:0,s:{r:{width:8,surface:'asphalt'}}})}
  const run=(yaw,speed,gas,ground=0)=>{
    const c={...vehicleEntry('retro').shape,hp:100,x:5772,z:3580,yaw,speed,ground}
    const life={cars:[c],rain:0}
    for(let n=0;n<40;n++)driveCar(c,{gas},1/40,scene,life)
    return c.speed
  }
  const up=1.2,down=up+Math.PI
  assert.ok(run(up,10,1)<run(down,10,1)-.4)
  assert.ok(run(up,10,0)<run(down,10,0)-.4)
  assert.ok(run(up,-6,-1)<run(down,-6,-1)-.4)
  assert.equal(run(down,0,0),0)
  assert.equal(run(up,10,1,1),run(down,10,1,1))
})

import {terraceBatch,terraceChunks} from '../src/render/ground-grid.js'
import {Batch} from '../src/render/mesh.js'
import {earth} from '../src/render/coast.js'
import {Scene,Mesh,MeshBasicMaterial} from 'three'
import grid from '../src/geo/relief-grid.json' with {type:'json'}
import marks from '../tools/geo/levels42.json' with {type:'json'}

test('Контроль по отметкам на планах без использования этих точек в поправке рельефа',()=>{
  const rows=marks.filter(q=>q[3]==='test')
  assert.ok(rows.length>=78)
  const errors=rows.map(([x,z,level])=>Math.abs(elevation(x,z)-level))
  for(const [i,row] of rows.entries()){
    const wooded=row[4].startsWith('len22-')
    assert.ok(errors[i]<(wooded?2:1.25),row[4])
  }
  assert.ok(errors.reduce((a,b)=>a+b)/rows.length<.4)
  const mira=marks.filter(q=>q[5]==='ул. Мира'&&q[3]!=='B')
  assert.equal(mira.length,28)
  for(const [x,z,level] of mira)assert.ok(Math.abs(elevation(x,z)-level)<.65)
})

test('Нагорный. Подъём после Кирова, крутой участок у Лебедева и уплощение у Дубков',()=>{
  const ramp=marks.filter(([x,,,use,,name])=>name==='ул. Лебедева'&&x>=3074&&x<=3695&&use!=='B')
    .sort((a,b)=>a[0]-b[0])
  assert.ok(ramp.length>=12)
  const path=ramp.map(([x,z,y])=>{
    assert.ok(Math.abs(elevation(x,z)-y)<.85,[x,z])
    return {x,z}
  })
  const rise=routeProfile(path)
  assert.ok(rise.end-rise.start>19&&rise.end-rise.start<23)
  assert.ok(Math.abs(uphill(2378,456,.9))<.015)
  for(const [x,z] of [[3172,1329],[3190,1329],[3200,1332]]){
    const slope=uphill(x,z,1.79)
    assert.ok(slope>.067&&slope<.084)
    assert.ok(Math.abs(slope+uphill(x,z,1.79+Math.PI))<1e-8)
  }
  assert.ok(Math.abs(uphill(3695,1402,1.68))<.012)
})

test('Узлы высот у физики, текстуры и атласа совпадают, включая поля сетки',()=>{
  assert.equal(grid.step,32)
  for(let i=0;i<grid.w;i+=7)for(let j=0;j<grid.h;j+=13){
    const exact=elevation(grid.x+i*grid.step,grid.z+j*grid.step)
    assert.ok(Math.abs(terrainNode(i,j)-exact)<1e-5)
  }
})

test('При разбиении длинной дороги сохраняются ориентация, площадь, уклон и координаты текстуры',()=>{
  const b={pos:[-25,0,-8,103,4,-8,-25,0,24],rgb:[1,0,0,0,1,0,0,0,1],tex:[0,0,1,0,0,1],idx:[0,1,2]}
  terraceBatch(b,'tar')
  let area=0
  assert.ok(b.idx.length>15)
  for(let i=0;i<b.idx.length;i+=3){
    const points=b.idx.slice(i,i+3)
    const [a,c,d]=points.map(k=>{
      const [x,y,z]=b.pos.slice(k*3,k*3+3),[u,v]=b.tex.slice(k*2,k*2+2)
      assert.ok(Math.abs(y-u*4)+Math.abs((x+25)/128-u)+Math.abs((z+8)/32-v)<1e-6)
      assert.ok(Math.abs(b.rgb[3*k]+u+v-1)<1e-6)
      return [x,z]
    })
    for(let n=0;n<2;n++)assert.ok(Math.max(a[n],c[n],d[n])-Math.min(a[n],c[n],d[n])<16.01)
    const wedge=(c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0])
    assert.ok(wedge>=-1e-8)
    area+=wedge*.5
  }
  assert.ok(Math.abs(area-2048)<1e-6)
})

test('С места водителя виден перегиб дороги, а герои и реквизит в помещении не получают смещения',()=>{
  const scene=new Scene(),material=new MeshBasicMaterial()
  scene.add(new Mesh(undefined,material))
  const relief=new Relief(scene,{material:{}})
  const c=new PerspectiveCamera(60,1.6,.1,1200)
  c.position.set(3172,1.6,1329);c.updateMatrixWorld()
  relief.update(c,{player:{},firstPerson:true},550,1/30)
  assert.equal(relief.gain,1)
  relief.prepare()
  const key=material.customProgramCacheKey()
  relief.prepare()
  assert.equal(material.customProgramCacheKey(),key)
  assert.equal(Math.abs(relief.offset(3173,1329)),0)
  assert.ok(Math.abs(relief.offset(3695,1402))>10)
  c.updateProjectionMatrix()
  relief.update(c,{player:{car:{}},vehicleView:'inside'},550,1/30)
  assert.ok(relief.gain>0&&relief.gain<1)
  assert.ok(Math.abs(relief.offset(3695,1402))>10)
  relief.suspend()
  assert.equal(Math.abs(relief.offset(12,-5)),0)
})

function coveredArea(batch){
  let area=0
  for(let i=0;i<batch.idx.length;i+=3){
    const [a,b,c]=batch.idx.slice(i,i+3).map(k=>k*3),p=batch.pos
    const normal=(p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2])
    assert.ok(Number.isFinite(normal)&&normal>0)
    area+=normal*.5
  }
  return area
}

test('Загрузка большого поля уступает кадры и не теряет части треугольника',()=>{
  const b={pos:[-512,0,-512,-512,0,512,512,0,-512],rgb:Array(9).fill(1),tex:[0,0,0,1,1,0],idx:[0,1,2]}
  let frames=0
  for(const _ of terraceChunks(b,'lawn')){
    assert.deepEqual(b.idx,[0,1,2])
    frames++
  }
  assert.ok(frames>=5)
  assert.equal(coveredArea(b),1024**2/2)
})

test('Сетка земли на стыке двух участков покрывает окрестность без повторного деления',()=>{
  const p={x:3250,z:1000},extent={...p,r:155},b=new Batch()
  earth({use:()=>b,groundGrid:{extent},world:{sites:{}}},p,500)
  assert.ok(b.levelIndices>0)
  const prefix=b.idx.slice(0,b.levelIndices)
  terraceBatch(b,'lawn',extent)
  assert.deepEqual(b.idx,prefix)
  const span=k=>16*(1+Math.floor((k+extent.r)/16)-Math.floor((k-extent.r)/16))
  assert.equal(coveredArea(b),span(p.x)*span(p.z))
  assert.ok(new Set(b.idx).size<b.idx.length/4)
  for(const i of b.idx){
    const x=b.pos[i*3],z=b.pos[i*3+2]
    assert.ok(Math.max(Math.abs(x-p.x),Math.abs(z-p.z))<=extent.r+16)
    assert.ok(x%16===0&&z%16===0)
    assert.equal(b.tex[i*2],x/4.9)
    assert.equal(b.tex[i*2+1],-z/4.9)
  }
})

import {reliefCaption} from '../src/geo/relief-map.js'
import map from '../public/data/world.json' with {type:'json'}
test('Малая Кокшага. Ровный уровень водохранилища и отдельные высоты на мостах',()=>{
  const w=new World(map)
  for(const id of [2392,3050,2889,3590]){
    const {p}=w.areas[id]
    for(let i=0;i<p.length;i+=2){
      assert.ok(Math.abs(elevation(p[i],p[i+1])-3.2-82.5)<.065)
    }
  }
  assert.ok(w.wet(1140,0))
  assert.ok(Math.abs(w.altitude(1140,0)-82.5)<.065)
  assert.match(reliefCaption({x:1140,z:0},null,w),/^Вода/)
  for(const b of Object.values(w.sites.roadBridges)){
    const x=b.x0+.5*b.length*b.c,z=b.z0+.5*b.length*b.s
    assert.ok(!w.wet(x,z))
    assert.ok(b.height(x,z)>0)
    assert.ok(Math.abs(w.altitude(x,z)-elevation(x,z)-b.height(x,z))<.001)
  }
})
