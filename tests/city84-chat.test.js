import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Arena,limit} from '../online/arena.mjs'
import {Admission} from '../online/queue.mjs'

const world={extent:{left:-500,right:500,top:-500,bottom:500},blocked:()=>false,wet:()=>false,
  floor:()=>0,safe:(x,z)=>({x,z})}
const game=()=>new Arena({world,now:0,random:()=>0,zones:[],
  spawns:{r:[{x:0,z:0}],s:[{x:90,z:0}]}})
const profile=(i,team)=>({token:i.toString(16).padStart(64,'0'),name:'Игрок '+i,team})
function join(g,i,team,now=0){
  const messages=[]
  const p=g.join(profile(i,team),m=>messages.push(structuredClone(m)),now)
  assert.ok(p,messages[0]?.text)
  assert.deepEqual(messages.map(m=>m.t),['welcome'])
  return {p,messages,history:messages[0].history}
}
const chat=(scope,text)=>({t:'chat',scope,text})
const packet=(p,scope,text)=>({...chat(scope,text),name:p.name,team:p.team})

test('New and returning players see the last 60 posts in each permitted channel, oldest first',()=>{
  const g=game(),a=join(g,1,'r'),b=join(g,2,'s')
  assert.deepEqual(a.history,{all:[],team:[]})
  const all=[],r=[],s=[]
  for(let i=0;i<65;i++){
    const author=i%2?a.p:b.p
    const now=i*2000
    g.receive(author,chat('all','Город '+i),now)
    all.push(packet(author,'all','Город '+i))
    for(const [p,log] of [[a.p,r],[b.p,s]]){
      g.receive(p,chat('team','План '+p.team+i),now+1000)
      log.push(packet(p,'team','План '+p.team+i))
    }
  }
  g.leave(a.p,130000)
  g.receive(b.p,chat('all','Ещё одно'),131000)
  all.push(packet(b.p,'all','Ещё одно'))
  g.leave(b.p,132000)
  const returned=join(g,1,'r',133000),fresh=join(g,3,'s',133000)
  assert.deepEqual(returned.history,{all:all.slice(-60),team:r.slice(-60)})
  assert.deepEqual(fresh.history,{all:all.slice(-60),team:s.slice(-60)})
  g.receive(fresh.p,chat('all','На связи'),134000)
  assert.deepEqual(returned.messages.slice(1),[packet(fresh.p,'all','На связи')])
  assert.doesNotMatch(JSON.stringify(g.state()),/Город |План |На связи|history/)
  g.spawn(returned.p,135000)
  assert.equal(returned.messages.at(-1).t,'spawn')
  assert.ok(!('history' in returned.messages.at(-1)))
})

test('Only accepted messages enter history, using the same normalized fields as live chat',()=>{
  const g=game(),{p}=join(g,1,'r')
  g.receive(p,{...chat('team','  Сбор\nу <парка> '),name:'Чужой',team:'s',token:'secret'},1000)
  g.receive(p,chat('all','Спам'),1100)
  g.receive(p,chat('s','Другая команда'),2000)
  g.receive(p,chat('team',{}),2100)
  g.receive(p,chat('all',' <> '),2200)
  g.receive(p,chat('all','🚗'.repeat(145)),3000)
  const {history}=join(g,2,'r',4000)
  assert.deepEqual(history,{team:[packet(p,'team','Сбор у парка')],all:[packet(p,'all','🚗'.repeat(140))]})
})

test('A rejected faction switch reveals nothing and a later successful switch loads only the new team',()=>{
  const g=game(),a=join(g,1,'r'),b=join(g,2,'s')
  g.receive(a.p,chat('team','План Ремзавода'),1000)
  g.receive(b.p,chat('team','План Сомбатхея'),1000)
  g.leave(a.p,2000)
  const refused=[]
  assert.equal(g.join(profile(1,'s'),m=>refused.push(m),3000),null)
  assert.deepEqual(refused.map(m=>m.t),['error'])
  assert.doesNotMatch(JSON.stringify(refused),/history|План /)
  const next=join(g,1,'s',63000)
  assert.deepEqual(next.history,{all:[],team:[packet(b.p,'team','План Сомбатхея')]})
})

test('A queued player sees no chat until admitted and receives messages sent while waiting',()=>{
  const g=game(),queue=new Admission(g)
  const active=Array.from({length:limit},(_,i)=>join(g,i,i%2?'s':'r').p)
  const socket={readyState:1,OPEN:1,close(){this.readyState=2}}
  const messages=[]
  queue.join(socket,{...profile(limit,'r'),queue:true},m=>messages.push(structuredClone(m)),1000)
  g.receive(active[0],chat('all','Привет'),2000)
  g.receive(active[0],chat('team','Свои'),3000)
  g.receive(active[1],chat('team','Только для соперников'),3000)
  assert.deepEqual(messages,[{t:'queue',position:1,total:1}])
  queue.leave({player:active.at(-1)})
  assert.deepEqual(messages.map(m=>m.t),['queue','welcome'])
  assert.deepEqual(messages[1].history,{
    all:[packet(active[0],'all','Привет')],team:[packet(active[0],'team','Свои')]
  })
})
