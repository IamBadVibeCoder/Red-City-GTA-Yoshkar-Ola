import {test} from 'node:test'
import assert from 'node:assert/strict'
import {platformView} from '../src/render/platform-camera.js'
import {crownAtStop} from '../src/render/planting.js'
import {throughCar} from '../src/ballistics.js'
import {transitDoors} from '../src/life/transit-doors.js'

const car=(number='',shortBus=true)=>({
  x:0,z:0,yaw:0,hp:100,doorsOpen:true,bus:!!number,shortBus,variant:4,transit:true,routeNumber:number,
})
const eye=1.686,offset=-.91,range=4.71

test('После выхода из каждой двери камера не проходит сквозь окна при полном обороте',()=>{
  for(const bus of [car(),car('7-П'),car('24-П'),car('24-П',false),car('1К'),car('22К'),car('22К',false),car('1К',false)]){
    for(const door of new Set(transitDoors(bus)))for(const x of [1.94,2.4,3.4,-2.36]){
      const p={x,z:-door}
      for(let i=0;i<180;i++){
        const sx=Math.sin(i*Math.PI/90),cz=Math.cos(i*Math.PI/90)
        const distance=platformView([bus],p,sx,cz,eye,.113,range,offset)
        const shift=distance===null?offset:0
        const base={x:p.x+cz*shift,z:p.z+sx*shift,y:eye}
        const d=throughCar(base,{x:-sx,z:cz,y:Math.tan(.113)},bus,range+.05)
        assert.ok(d>(distance??range))
      }
      const footway=platformView([bus],p,x>0?-1:1,0,eye,.113,range,offset)
      assert.equal(footway,null)
    }
  }
})

test('Высота моста учитывается. При проходе пешком под путепроводом плечо свободно',()=>{
  const bus=car()
  bus.ground=5.5
  const p={x:2.4,z:0}
  assert.equal(platformView([bus],p,1,0,eye,.113,range,offset),null)
  bus.ground=0
  bus.crossfall=.017
  bus.grade=.04
  assert.ok(platformView([bus],p,1,0,eye,.113,range,offset)<1)
  bus.transit=false
  assert.equal(platformView([bus],p,1,0,eye,.113,range,offset),null)
})

test('Остановка на Кирова подрезает крону ближайшего дерева без переноса ствола',()=>{
  const p={x:2232.36,z:1009.43,h:8.36,kind:2}
  const trim=crownAtStop(p,[{x:2231.8,z:1011.6}])
  assert.ok(trim>=.49&&trim<.56)
  assert.equal(crownAtStop(p,[{x:2239,z:1011}]),1)
  assert.equal(crownAtStop(p,[]),1)
  assert.equal(p.x,2232.36)
})
