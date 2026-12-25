import {test} from 'node:test'
import assert from 'node:assert/strict'
import {passengerLimit,firstSeat} from '../src/net/seats.js'
import {busLayout} from '../src/vehicles/bus-people.js'
import {catalogue} from '../src/garage.js'

test('Every bus model reserves the driver and matches its actual rendered seat plan',()=>{
  const models=new Set()
  for(const [car,routeNumber,shortBus] of [
    ['bus','22К',false],['bus','1К',true],['bus','22К',true],['bus','3-П',true],
    ['bus','24-П',true],['bus','10',false],['trolley','М2',false]
  ]){
    const p={car,routeNumber,shortBus}
    const layout=busLayout({transit:true,bus:car==='bus',trolley:car==='trolley',routeNumber,shortBus})
    models.add(layout.key)
    assert.equal(passengerLimit(p),layout.seats.length,layout.key)
    assert.equal(firstSeat(p),1)
    assert.equal(firstSeat({...p,transitRider:true}),2)
  }
  assert.equal(models.size,7)
})
test('All garage vehicles have a passenger capacity and hired cabs reserve the front seat',()=>{
  for(const {key} of catalogue)assert.ok(passengerLimit({car:key})>0,key)
  assert.equal(passengerLimit({car:'sport'}),1)
  assert.equal(passengerLimit({car:'taxi'})-firstSeat({ridingCab:true})+1,2)
  assert.equal(passengerLimit({car:'scooter'}),0)
})
