import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {cabLines} from '../src/story/cab-stories.js'
import {rideLines} from '../src/story/rides.js'
import {rideLengths} from '../src/story/ride-lengths.js'
import {driverBeats} from '../src/story/driver.js'
import {fareAt,seatedFares} from '../src/fares.js'
import {rideChat,talkOnRoad} from '../src/ride-talk.js'
import {World} from '../src/geo/index.js'
import {drives,testDrive} from '../tools/vehicles-drive.mjs'

const cast=new Map([
  ['Свидетельница',1],['Кондуктор',1],['Механик',0],['Свидетель',0],
  ['Ревизор',0],['Пассажир',0],['Водитель',0],['Распорядитель',0],
])
const pickups=Object.entries(rideLines)

// FFmpeg emits CBR MPEG-2 Layer III mono at 24 kHz. Info stores the frame
// count. The encoder tag records the actual priming and padding lengths.
function duration(buffer){
  assert.equal(buffer.toString('utf8',0,3),'ID3')
  const info=buffer.indexOf('Info')
  assert.ok(info>=13)
  assert.equal(buffer.readUInt16BE(info-13),0xfff3)
  assert.equal(buffer[info-11]&12,4)
  assert.equal(buffer[info-10]>>6,3)
  assert.equal(buffer.readUInt32BE(info+4)&15,15)
  const frames=buffer.readUInt32BE(info+8)
  const offset=info+120
  const gap=buffer.readUIntBE(offset+21,3)
  return (576*frames-(gap>>12)-(gap&4095))/24000
}

test('Optional rides use the actual passenger roster, including both d14 routes and the conditional d54 ride',()=>{
  assert.equal(pickups.length,17)
  assert.ok(rideLines['d14-g1']&&rideLines['d14-g4']&&rideLines['d54-g2'])
  assert.ok(!rideLines['d03-g1']&&!rideLines['d35-g3'])
  const words=new Set(driverBeats.map(b=>b.text))
  for(const [id,lines] of pickups){
    const step=driverBeats.find(b=>b.id===id)
    assert.equal(step?.kind,'stop',id)
    assert.ok(step.passengers>0)
    const roster=seatedFares(null,step)
    assert.ok([2,3].includes(lines.length))
    assert.ok(lines.some(l=>l.seat===-1)&&lines.some(l=>l.seat>=0))
    for(const line of lines){
      assert.ok(!words.has(line.text)&&line.text.length<=80,line.text)
      words.add(line.text)
      if(line.seat===-1){assert.equal(line.speaker,'Даня');continue}
      assert.ok(Number.isInteger(line.seat)&&line.seat>=0&&line.seat<roster.length)
      const customer=fareAt(roster,line.seat)
      if(customer.appearance)assert.equal(line.speaker,customer.appearance)
      else assert.equal(cast.get(line.speaker),customer.variant%2,line.speaker)
    }
  }
})

test('All 110 campaign and local cab lines are local and their measured durations match the MP3 streams',t=>{
  const paths=new Set()
  let bytes=0,seconds=0
  for(const [id,lines] of [...pickups,...Object.entries(cabLines)])for(const [i,line] of lines.entries()){
    assert.equal(line.id,'ride-'+id+'-'+i)
    assert.match(line.voice,/^voices\/rides\/ride-(?:d\d\d-g\d|local-[a-z]+)-\d-[a-z0-9]+\.mp3$/)
    assert.ok(!paths.has(line.voice))
    paths.add(line.voice)
    const audio=readFileSync(new URL('../public/'+line.voice,import.meta.url))
    assert.ok(audio.length>2000,line.voice)
    assert.ok(line.duration>.32&&line.duration<(id.startsWith('local-')?7:5.4),line.id)
    assert.ok(Math.abs(duration(audio)-line.duration)<.001,line.id)
    seconds+=line.duration
    bytes+=audio.length
  }
  assert.equal(paths.size,110)
  assert.deepEqual([...paths].sort(),Object.keys(rideLengths).sort())
  assert.deepEqual([...paths].sort(),readdirSync(new URL('../public/voices/rides/',import.meta.url))
    .filter(f=>f.endsWith('.mp3')).map(f=>'voices/rides/'+f).sort())
  t.diagnostic(paths.size+' записей, '+seconds.toFixed(1)+' с, '+bytes+' байт')
})

test('Taxi conversation ends before the first waypoint in the simulated sedan and van',t=>{
  const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  const legs=drives(world,{main:true})
  let shortest=Infinity,margin=Infinity,critical
  for(const [id,lines] of pickups){
    const ride=legs.find(trip=>trip.a.id===id)
    assert.ok(ride&&['drive','stop'].includes(ride.b.kind),id)
    for(const opt of [{variant:0,rain:0},{variant:2,rain:1}]){
      const played=[]
      const game={life:{},sound:{},player:{},t:0,rideChat:rideChat(id),passengers:ride.a.passengers,
        line(_,line){this.subtitle={...line};played.push(this.subtitle)}}
      const onRoad=(env,car)=>{
        game.t+=1/30
        game.player.car=game.fareCar=car
        if(game.subtitle?.end<game.t)game.subtitle=null
        talkOnRoad(game,1/30)
      }
      const motion=testDrive(world,ride,{...opt,fixtures:true,hz:30,onRoad})
      assert.equal(motion.ok,true,id)
      assert.deepEqual(played.map(l=>l.id),lines.map(l=>l.id),id)
      const time=played.at(-1).end
      assert.ok(motion.t>time+3,id+' '+time+' / '+motion.t)
      shortest=Math.min(shortest,motion.t)
      if(motion.t-time<margin){margin=motion.t-time;critical=id}
    }
  }
  t.diagnostic('34 первых отрезка, самый короткий '+shortest.toFixed(1)+' с. Запас '+margin.toFixed(1)+' с на '+critical)
})
