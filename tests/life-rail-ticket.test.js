import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {railGame} from '../tools/rail-trial.mjs'
import {boardRail,railExit,railSkipTarget,waitRail} from '../src/life/rail-boarding.js'
import {ticketLines,ticketTalk} from '../src/story/train-ticket.js'
import {ticketPrize,ticketRecord,totalInk} from '../src/ticket-record.js'
import {restoreStation} from '../src/station-frame.js'

function begin(from,dir,custom){
  const scenario=railGame(1,from,dir)
  const {g,isolatedTick:tick}=scenario
  custom?.(g)
  function until(predicate,limit=1700){
    for(let i=0;i<limit&&!predicate();i++)tick()
    assert.ok(predicate(),'Превышено время ожидания поезда')
  }
  assert.ok(waitRail(g,dir))
  until(()=>g.life.trains[1].doors>.99)
  tick(6)
  assert.ok(boardRail(g))
  tick(52)
  assert.equal(g.player.rail.mode,'passenger')
  function travel(stop,skip=true){
    until(()=>railSkipTarget(g))
    const train=g.player.passenger
    assert.equal(train.station.index,stop)
    if(skip)assert.ok(g.action())
    until(()=>train.doors>.99,skip?1550:17400)
    assert.equal(train.station.index,stop)
    tick(92)
  }
  return {g,tick,until,travel,voices:scenario.voices}
}
function restore(g){
  g.save()
  const file=JSON.parse(JSON.stringify(g.runs))
  g.load(true,file)
}
const album='Акварель «Палыч»'

test('Две печати на одном билете за 75 рублей, оба направления и повторные визиты',()=>{
  for(const [from,dir,route] of [[0,1,[1,2,3,4,5,6,5,4]],[6,-1,[5,4,3,2,1,0,1]]]){
    const {g,tick,travel,voices}=begin(from,dir)
    let stamped=0
    const seen=new Set()
    for(const stop of route){
      travel(stop)
      const story=g.stationStories.ticket
      if([1,4].includes(stop)&&!seen.has(stop))stamped++
      seen.add(stop)
      assert.equal(totalInk(story),stamped)
      assert.equal(g.inventory[ticketPrize],stamped===2?1:undefined)
      assert.equal(g.money,1225)
      assert.equal(g.life.wanted,0)
      assert.equal(g.interaction?.[1],'rail')
      restore(g)
    }
    const {ticket}=g.stationStories
    assert.ok(ticket.kuyar!==ticket.aksamatovo&&ticket.heard)
    assert.equal(g.posts.filter(p=>p.text?.includes('Печать на билете')).length,1)
    assert.equal(g.posts.filter(p=>p.text?.includes('Две печати на билете')).length,1)
    assert.ok(railExit(g))
    tick(50)
    assert.ok(!g.player.rail)
    const snapshot=structuredClone(ticket)
    restore(g)
    assert.deepEqual(g.stationStories.ticket,snapshot)
    assert.equal(g.inventory[ticketPrize],1)
    for(const key of ['kuyar','aksamatovo','thanks'])for(const line of ticketTalk[key])
      assert.equal(voices.filter(n=>n===line.id).length,1,line.id)
  }
})

test('Катин альбом и снимок открывают разные реплики. Загрузка продолжает беседу, объявление идёт первым',()=>{
  for(const variant of ['album','photo']){
    const {g,tick,until,voices,travel}=begin(2,-1,g=>{
      g.inventory[album]=1
      if(variant==='photo')g.stationStories.printShot={pic:'data:image/jpeg;base64,ABCD',at:10}
    })
    until(()=>g.subtitle?.id==='ticket-'+variant+'-0')
    assert.ok(g.player.rail.speaking&&g.player.rail.visit>.88)
    restore(g)
    until(()=>g.subtitle?.id==='ticket-'+variant+'-1')
    assert.ok(g.player.rail.listening&&!g.player.rail.speaking)
    until(()=>g.subtitle?.id==='ticket-'+variant+'-2')
    assert.equal(g.interaction[1],'rail')
    tick(125)
    travel(1)
    assert.equal(g.inventory[album],1)
    assert.equal(totalInk(g.stationStories.ticket),1)
    assert.ok(voices.indexOf('rail-next-1')>=0&&voices.indexOf('rail-next-1')<voices.indexOf('ticket-kuyar-0'))
    assert.ok(voices.indexOf('rail-stop-1')>voices.indexOf('ticket-kuyar-2'))
    for(const line of ticketTalk[variant])assert.equal(voices.filter(id=>id===line.id).length,1)
  }
})

test('Нельзя получить печать на платформе отправления, за пультом или при повторной загрузке',()=>{
  const {g,tick,travel,voices}=begin(1,1,g=>{g.settings.streetChat=false})
  assert.equal(totalInk(g.stationStories.ticket),0)
  travel(2,false)
  travel(3)
  assert.equal(totalInk(g.stationStories.ticket),0)
  assert.ok(!voices.some(id=>id.startsWith('ticket-')))
  assert.ok(voices.includes('rail-stop-2')&&voices.includes('rail-next-3'))
  assert.ok(g.driveTransit())
  tick(159)
  assert.equal(totalInk(g.stationStories.ticket),0)
  assert.equal(g.player.rail.visit,0)
  restore(g)
  assert.ok(g.player.rail.driver)
  assert.equal(totalInk(g.stationStories.ticket),0)
})

test('Перерыв или оборванный разговор не перехватывает реплики и не мешает выходу',()=>{
  const {g,tick,until,voices}=begin(1,1)
  until(()=>g.subtitle?.id==='ticket-stamp-0')
  tick(16)
  assert.equal(g.player.rail.card,1)
  g.show={line:{speaker:'Палыч'}}
  tick(1)
  assert.equal(g.subtitle,null)
  g.subtitle={id:'other',end:g.t+7}
  tick(19)
  assert.equal(g.subtitle.id,'other')
  assert.equal(g.player.rail.card,0)
  g.show=null
  assert.ok(g.ride())
  tick(44)
  assert.equal(g.subtitle.id,'other')
  assert.ok(!g.player.rail)
  assert.equal(voices.filter(v=>v==='ticket-stamp-0').length,1)
})

test('Билет заметен во время рассказа о двух печатях, проводница убирает его до следующего перегона',()=>{
  const {g,until,tick,travel}=begin(0,1)
  until(()=>g.subtitle?.id==='ticket-stamp-0')
  tick(16)
  assert.equal(g.player.rail.card,1)
  until(()=>railSkipTarget(g))
  assert.equal(g.player.rail.card,0)
  for(const stop of [1,2,3,4])travel(stop)
  until(()=>g.subtitle?.id==='ticket-thanks-0')
  tick(16)
  assert.equal(g.player.rail.card,1)
  assert.ok(g.inventory[ticketPrize])
  until(()=>g.player.rail.visit===0)
  assert.equal(g.player.rail.card,0)
  assert.ok(g.ride())
  tick(45)
  assert.ok(!g.player.rail)
})

test('Записи в блокноте ограничены минутами и известными битами. Старые сохранения открываются без них',()=>{
  assert.equal(ticketRecord({kuyar:'9',aksamatovo:-1,heard:1024}),undefined)
  assert.deepEqual(restoreStation({ticket:{kuyar:0,aksamatovo:NaN,heard:7,bogus:true}}),{ticket:{kuyar:0,heard:7}})
  assert.deepEqual(restoreStation({rail:1,bus:2,forKate:true}),{rail:1,bus:2,forKate:true})
})

test('Голоса проводницы и Дани записаны полностью и длительность совпадает с файлами MP3',t=>{
  const paths=new Set()
  let bytes=0,seconds=0
  for(const line of ticketLines){
    assert.ok(!paths.has(line.voice))
    assert.ok(line.chat&&ticketTalk[line.chat].includes(line))
    assert.ok(line.speaker==='Проводница'||line.speaker==='Даня')
    const audio=readFileSync(new URL('../public/'+line.voice,import.meta.url))
    const index=audio.indexOf('Info')
    assert.ok(index>=13)
    assert.equal(audio.readUInt32BE(index+8)*24/1000,line.duration,line.voice)
    paths.add(line.voice)
    bytes+=audio.length;seconds+=line.duration
  }
  assert.equal(paths.size,14)
  assert.deepEqual([...paths].sort(),readdirSync(new URL('../public/voices/ticket/',import.meta.url))
    .filter(x=>x.endsWith('.mp3')).map(x=>'voices/ticket/'+x).sort())
  t.diagnostic(paths.size+' записей, '+seconds.toFixed(1)+' с, '+bytes+' байт')
})
