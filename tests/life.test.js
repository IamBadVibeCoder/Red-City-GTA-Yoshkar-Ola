import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Life, signalAt } from '../src/life/index.js'
import { makeCar, followAcceleration, crossingGap, collision } from '../src/life/traffic.js'
import { makePerson } from '../src/life/people.js'
import { sees } from '../src/life/police.js'
import { gap } from '../src/life/math.js'
import { World } from '../src/geo/index.js'
import { npcLine } from '../src/story/index.js'

function avenue({ lights = [], buildings = [], roads = [] } = {}) {
  const world = new World({
    bounds: [-250, -250, 250, -250, 250, 250, -250, 250], buildings, areas: [], lights,
    roads: [
      { type: 'primary', width: 10, p: [0, 240, 0, 0, 0, -240] },
      { type: 'footway', width: 2, p: [-6, 240, -6, 0, -6, -240] },
      ...roads,
    ],
  })
  const speech = []
  const life = new Life(world, { say: (_p, line) => speech.push(line) })
  life.refreshAt = Infinity
  const player = { x: -8, z: 0, yaw: Math.PI / 2, speed: 0, car: null, hidden: false }
  const car = (z, v = 0) => {
    const s = world.segments[z > 0 ? 0 : 1]
    const c = makeCar(life, s, s.a.z - z, 1, v)
    life.cars.push(c)
    return c
  }
  const ped = (z, variant, police) => {
    const s = world.segments[z > 0 ? 2 : 3]
    const n = makePerson(life, s, s.a.z - z, 1, variant, police)
    life.people.push(n)
    return n
  }
  const run = seconds => {
    for (let i = 0; i < Math.round(30 * seconds); ++i) life.update(1 / 30, player)
  }
  life.update(1 / 30, player)
  return { world, life, speech, player, car, ped, run }
}

test('Opposing signal groups clear the junction before perpendicular traffic proceeds', () => {
  const { world } = avenue({ lights: [{ x: 0, z: 0 }, { x: 0, z: 8 }] })
  const [a, b] = world.lights
  assert.equal(signalAt(0, a), 'green')
  assert.equal(signalAt(12, b), 'amber')
  assert.equal(signalAt(15, b), 'red')
  assert.equal(signalAt(15, a, Math.PI / 2), 'red')
  for (let t = 0; t < 64; t += 0.1) {
    assert.equal(signalAt(t, a, Math.PI), signalAt(t, b, 0))
    assert.ok(signalAt(t, a) === 'red' || signalAt(t, b, Math.PI / 2) === 'red')
  }
})

test('Drivers queue before red and accelerate again on green without overlap', () => {
  const { life, car, player, run } = avenue({ lights: [{ x: 0, z: 0 }] })
  life.time = 16
  player.z = -95
  const a = car(36), b = car(56)
  a.speed = b.speed = 10
  for (let tick = 0; tick < 15 * 30; tick++) {
    run(1 / 30)
    assert.equal(collision(a, a, a.yaw, b), false)
  }
  assert.ok(a.speed < 0.12 && a.z >= 5 && b.z - a.z > 5)
  assert.ok(a.brake && b.brake)
  run(6.6)
  assert.ok(a.speed > 5 && b.speed > 2)
  assert.ok(a.z < -15 && b.z < 0)
})

test('Drivers respond to speed difference, give priority to the right and stop for a walker', () => {
  assert.ok(followAcceleration(8, 12, 14, 8) > followAcceleration(8, 12, 14, 0))
  assert.ok(Number.isFinite(crossingGap(12, 12, 6, 0, -6)))
  assert.equal(crossingGap(12, -12, 6, 0, 6), Infinity)
  const { player, car, run } = avenue()
  const c = car(30)
  c.speed = 8
  player.x = c.x
  run(8)
  assert.ok(c.z > 2.5 && c.speed < 0.25)
  player.x = -7
  run(5)
  assert.ok(c.z < -9 && c.speed > 5)
})

test('No forbidden turns into oncoming traffic or footpaths at a junction', () => {
  const { car, run } = avenue({ roads: [
    { type: 'footway', width: 1.8, p: [0, 0, -80, 0] },
    { type: 'secondary', width: 8, p: [85, 0, 0, 0], oneway: true },
  ] })
  const c = car(30)
  run(9)
  assert.ok(c.z < -12)
  assert.ok(Math.abs(c.x - 2.1) < 0.2)
})

test('Nearby strangers have a paired, voiced exchange, can greet the player and react to danger', () => {
  const { life, speech, ped, player, run } = avenue()
  const m = ped(2, 0), f = ped(0.6, 1)
  run(3.3)
  assert.deepEqual(speech.map(x => x.gender), ['m', 'f'])
  assert.equal(speech[0].index, speech[1].index)
  assert.ok(speech.every(x => npcLine(x.event, x.gender, x.index)?.voice?.endsWith('.mp3')))
  assert.equal(life.talk(f), true)
  assert.equal(f.gesture, 'wave')
  assert.equal(m.chat, null)
  run(4.5)
  life.report('shot', player)
  run(0.18)
  assert.ok([m, f].some(p => p.gesture === 'call'))
  assert.ok([m, f].some(p => p.gesture === 'flee'))
  assert.equal(life.wanted, 0)
  run(1.9)
  assert.equal(life.wanted, 1)
  assert.ok(speech.some(x => x.event === 'witness'))
})

test('Unobserved theft, forced reports, and horn have distinct consequences', () => {
  const { life, player, ped, run } = avenue()
  assert.equal(life.report('theft', player), false)
  run(4)
  assert.equal(life.wanted, 0)
  const n = ped(0.7, 0)
  life.report('horn', player)
  run(0.2)
  assert.equal(n.gesture, 'flee')
  assert.equal(life.wanted, 0)
  life.report('robbery', player, 9, true)
  assert.equal(life.wanted, 5)
  life.dismiss()
  assert.equal(life.wanted, 0)
  assert.equal(life.pending, null)
})

test('The patrol cannot see through a wall or follow the hidden player by coordinates', () => {
  const { life, player, ped, run } = avenue({
    buildings: [{ p: [-7.3, -20, -6.9, -20, -6.9, 20, -7.3, 20] }],
  })
  const officer = ped(0, 2, true)
  officer.yaw = -Math.PI / 2
  assert.equal(sees(life, officer, player), false)
  life.report('mission', player, 1)
  life.dispatchAt = Infinity
  run(2.4)
  assert.ok(life.search > 0)
  const contact = { ...life.lastSeen }
  player.hidden = true
  player.z = -65
  run(6)
  assert.ok(life.search > 0 && life.search < 11)
  assert.deepEqual(life.lastSeen, contact)
  assert.equal(life.arrest, 0)
  run(9)
  assert.equal(life.wanted, 0)
  assert.equal(life.lastSeen, null)
})

test('A patrol can reacquire a target and interrupt arrest if they leave', () => {
  const { life, player, ped, run } = avenue()
  life.report('mission', player, 3)
  life.dispatchAt = Infinity
  run(2.6)
  assert.ok(life.search > 0)
  const p = ped(1, 0, true)
  run(2.1)
  assert.equal(life.search, 0)
  assert.ok(life.arrest > 0.25)
  player.hidden = true
  run(1.9)
  assert.equal(life.arrest, 0)
  player.hidden = false
  player.x = p.x + 0.9
  player.z = p.z
  run(4)
  assert.equal(life.arrest, 1)
  life.dismiss()
  assert.equal(life.arrest, 0)
})

test('A horn prompts an escape step and a moving player vehicle can injure people', () => {
  const { life, player, ped, car, run } = avenue()
  const n = ped(1, 2)
  const c = car(1)
  Object.assign(c, { driven: true, speed: 9, x: n.x, z: n.z })
  Object.assign(player, { x: n.x, z: n.z, car: c, speed: 9 })
  run(0.5)
  assert.equal(n.gesture, 'down')
  assert.ok(n.hp > 0 && n.hp < 85)
  c.z = -20
  player.z = c.z
  run(3.1)
  assert.notEqual(n.gesture, 'down')
  assert.equal(life.wanted, 1)
  const secondary = car(65)
  secondary.owned = true
  life.reset()
  assert.deepEqual(life.cars, [c, secondary])
  assert.equal(life.people.length, 0)
  assert.equal(life.arrest, 0)
})

test('Real roads stream at mobile density, retain the personal car and yield working patrols', () => {
  const data = JSON.parse(readFileSync(new URL('../public/data/world.json', import.meta.url)))
  const w = new World(data)
  const life = new Life(w, { quality: 0 })
  const p = { x: 1064, z: -302, yaw: -0.93, car: null, speed: 0, hidden: false }
  const personal = { x: 1086, z: -340, yaw: 0.4, speed: 0, owned: true, hp: 100, variant: 0 }
  life.cars.push(personal)
  life.update(1 / 30, p)
  assert.ok(life.people.length >= 8 && life.people.length <= 17)
  assert.ok(life.cars.length >= 3 && life.cars.length <= 14)
  life.report('mission', p, 2)
  for (let i = 0; i < 30 * 24 && life.arrest !== 1; i++) life.update(1 / 30, p)
  assert.ok(life.cars.some(c => c.police))
  assert.ok(life.people.some(n => n.police && gap(n, p) < 15))
  assert.equal(life.arrest, 1)
  life.dismiss()
  for (const [x, z] of [[-90, 311], [-1205, -823], [-5255, -124]]) {
    Object.assign(p, { x, z })
    life.reset()
    life.update(1 / 30, p)
    const moving = life.cars.filter(c => !c.parked && !c.owned).map(c => [c, {x: c.x, z: c.z}])
    for (let i = 0; i < 150; i++) life.update(1 / 30, p)
    assert.ok(moving.some(([car, from]) => gap(car, from) > 4))
    assert.ok(life.cars.includes(personal))
    for (const a of [...life.people, ...life.cars]) {
      assert.ok(Number.isFinite(a.x + a.z + a.speed + a.yaw))
      if (!a.owned) assert.ok(!w.blocked(a.x, a.z, 0.27))
    }
  }
})

test('A hidden alarm sends a patrol to the reported position, not to the hidden player', () => {
  const {life,player,run}=avenue()
  player.hidden=true
  life.report('robbery',{x:0,z:13},2,true)
  player.z=182
  run(2.4)
  assert.ok(life.cars.some(c=>c.police&&c.siren))
  assert.deepEqual(life.lastSeen,{x:0,z:13})
  assert.ok(life.search>0)
  assert.equal(life.arrest,0)
})

test('A driver starts from rest on a high-refresh display', () => {
  const {life,player,car}=avenue()
  const a=car(38)
  a.style=.84
  a.speed=0
  for(let i=0;i<300;i++)life.update(1/120,player)
  assert.ok(a.speed>3.5 && a.z<34)
})

test('A pedestrian can board at a door and leave later with the same outfit', async () => {
  const {platformExchange}=await import('../src/life/people.js')
  const {life,player,ped,run}=avenue()
  const bus={x:0,z:30,yaw:0,speed:0,variant:4,transit:true,doorsOpen:true,hold:20,hp:100,riders:[]}
  life.cars.push(bus)
  const n=ped(25.35,23)
  Object.assign(n,{x:4,hp:83})
  platformExchange(life,bus,player)
  assert.equal(n.board?.bus,bus)
  run(2)
  assert.ok(!life.people.includes(n))
  assert.deepEqual(bus.riders,[{variant:23,hp:83}])
  bus.z=-42
  platformExchange(life,bus,player)
  assert.ok(life.people.some(p=>p.variant===23&&p.hp===83&&gap(p,bus)<6))
  assert.equal(bus.riders.length,0)
})

test('Taxi doors open as passengers approach, then the group gets off and rejoins the pavement', () => {
  const { life, player, car, run } = avenue()
  const taxi = Object.assign(car(20), {driven: true, cab: true, speed: 0})
  Object.assign(player,{x:taxi.x,z:taxi.z,car:taxi})
  assert.ok(life.taxiStop(taxi,3))
  assert.equal(taxi.passengers,3)
  assert.equal(taxi.waitingPassengers,3)
  assert.equal(life.people.filter(p=>p.ride?.car===taxi).length,3)
  run(1.7)
  assert.ok(taxi.pickupDoors.some(Boolean))
  run(2.4)
  assert.equal(taxi.waitingPassengers,0)
  assert.equal(life.people.length,0)
  assert.ok(!taxi.pickupDoors.some(Boolean))
  assert.ok(life.taxiStop(taxi,0))
  assert.equal(taxi.passengers,0)
  assert.equal(life.people.filter(p=>p.ride).length,3)
  run(1)
  assert.ok(life.people.every(p=>!p.ride && p.walk))
  assert.ok(!taxi.pickupDoors.some(Boolean))
  life.taxiStop(taxi,2)
  life.reset()
  assert.equal(taxi.waitingPassengers,0)
  assert.equal(taxi.passengers,2)
  assert.ok(!taxi.pickupDoors.some(Boolean))
})

test('A patrol enters a visible avenue behind the camera during a pursuit', () => {
  const { life, player, run } = avenue()
  life.cameraYaw=0
  life.report('mission',player,3,true)
  run(3)
  assert.ok(life.cars.some(c=>c.police))
  assert.ok(life.cars.every(c=>c.z>player.z))
})

test('Passengers use both front and middle doors and keep their chosen stop count',async()=>{
  const {platformExchange}=await import('../src/life/people.js')
  const {life,player,ped,run}=avenue()
  const bus={x:0,z:30,yaw:0,speed:0,variant:4,transit:true,doorsOpen:true,hold:30,hp:100,
    riders:[{variant:11,hp:67,stops:2}],line:{ref:'М12'}}
  life.cars.push(bus)
  const a=Object.assign(ped(25.35,22),{x:3.74,hp:93,rest:24,waiting:{}})
  const b=Object.assign(ped(30,14),{x:4.15,hp:82,rest:32,waiting:{}})
  platformExchange(life,bus,player)
  assert.notEqual(a.board.enter.z,b.board.enter.z)
  run(2.15)
  assert.ok(!life.people.includes(a)&&!life.people.includes(b))
  assert.equal(bus.riders.length,3)
  assert.equal(bus.riders[0].stops,1)
  assert.ok(bus.riders.every(r=>r.stops>=1&&r.stops<=4))
  bus.z=-42
  platformExchange(life,bus,player)
  assert.ok(life.people.some(p=>p.variant===11&&p.hp===67&&gap(p,bus)<6))
  assert.deepEqual(bus.riders.map(q=>q.hp).sort(),[82,93])
})
