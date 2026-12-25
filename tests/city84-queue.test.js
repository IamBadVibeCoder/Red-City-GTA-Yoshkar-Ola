import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import {fileURLToPath} from 'node:url'
import {Admission,waitingLimit} from '../online/queue.mjs'
import {limit} from '../online/arena.mjs'

const request=i=>({t:'join',queue:true,name:'Гость '+i,token:i.toString(16).padStart(64,'0'),team:i%2?'s':'r'})
const server=new URL('../online/server.mjs',import.meta.url)
let WebSocket
try{WebSocket=createRequire(server)('ws')}catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}

test('A bounded wait list does not create profiles and skips a socket that is already closing',()=>{
  const players=new Map(Array.from({length:limit},(_,i)=>[i,{id:i,name:'Участник '+i}]))
  const game={players,data:{profiles:{}},join(m){players.set(m.name,m);return m},leave(p){players.delete(p.id)}}
  const queue=new Admission(game)
  function joinQueue(i){
    const socket={readyState:1,OPEN:1,close(){this.readyState=2}}
    queue.join(socket,request(i),m=>{socket.last=m},Date.now())
    return socket
  }
  const list=Array.from({length:waitingLimit},(_,i)=>joinQueue(i))
  assert.equal(queue.size,64)
  assert.deepEqual(list[0].last,{t:'queue',position:1,total:64})
  assert.deepEqual(list.at(-1).last,{t:'queue',position:64,total:64})
  assert.equal(joinQueue(64).last.code,'full')
  assert.deepEqual(game.data.profiles,{})
  list[0].close()
  queue.leave({player:players.get(0)})
  assert.equal(list[0].player,undefined)
  assert.equal(list[1].player.name,'Гость 1')
  assert.deepEqual(list[2].last,{t:'queue',position:1,total:62})
  assert.equal(players.size,32)
})

async function until(fn,seconds=5){
  const end=Date.now()+seconds*1000
  while(!fn()){
    if(Date.now()>end)throw new Error('Timed out waiting for '+fn.toString())
    await wait(20)
  }
}

test('32 players plus 3 waiting sockets, private queue, cancellation and FIFO promotion',{
  timeout:60000,skip:!WebSocket&&'Install online dependencies with npm ci --prefix online'
},async t=>{
  const dir=mkdtempSync(join(tmpdir(),'red-city-queue-'))
  const proc=spawn(process.execPath,[fileURLToPath(server)],{
    env:{...process.env,PORT:'0',HOST:'127.0.0.1',DATA_DIR:dir,DEV_ARENA:'',ORIGINS:'https://redcity12.pw'},
    stdio:['ignore','pipe','inherit']
  })
  const sockets=[]
  t.after(async()=>{
    for(const ws of sockets)ws.terminate()
    if(proc.exitCode===null&&proc.signalCode===null){
      const done=once(proc,'exit')
      proc.kill()
      await done
    }
    rmSync(dir,{recursive:true,force:true})
  })
  let log=''
  proc.stdout.on('data',s=>{log+=s})
  await until(()=>/ready on port \d+/.test(log)||proc.exitCode!==null,35)
  const port=log.match(/ready on port (\d+)/)?.[1]
  assert.ok(port,'server started')
  const health=async()=>await (await fetch('http://127.0.0.1:'+port+'/health')).json()
  const promotions=[]
  function connection(i,custom={}){
    const ws=new WebSocket('ws://127.0.0.1:'+port+'/online',{origin:'https://redcity12.pw'})
    sockets.push(ws)
    const p={ws,frames:0,types:new Set(),send:m=>ws.send(JSON.stringify(m))}
    ws.on('open',()=>p.send({...request(i),...custom}))
    ws.on('message',raw=>{
      const m=JSON.parse(raw)
      p.types.add(m.t)
      if(m.t==='queue')assert.deepEqual(Object.keys(m).sort(),['position','t','total'])
      if(m.t==='state')p.frames++
      if(m.t==='welcome'&&i>32)promotions.push(i)
      p[m.t]=m
    })
    ws.on('close',()=>{p.closed=true})
    return p
  }
  const active=Array.from({length:32},(_,i)=>connection(i+1))
  await until(()=>active.every(p=>p.welcome&&p.state?.players.length===32))
  const old=connection(70,{queue:false})
  await until(()=>old.closed)
  assert.equal(old.error.code,'full')
  assert.match(old.error.text,/32/)
  const a=connection(33)
  await until(()=>a.queue)
  const b=connection(34)
  await until(()=>b.queue)
  const c=connection(35)
  await until(()=>a.queue.total===3&&c.queue?.position===3)
  assert.equal((await health()).waiting,3)
  const duplicates=[connection(41,{token:request(33).token}),connection(42,{name:' ГОСТЬ  34 '}),
    connection(43,{token:request(1).token}),connection(44,{name:'Гость 2'})]
  await until(()=>duplicates.every(p=>p.closed&&p.error))
  a.send({t:'ping',n:123})
  b.send(request(39))
  active[0].send({t:'chat',scope:'all',text:'Только в игре'})
  await until(()=>a.pong?.n===123&&active[1].chat)
  await wait(7300)
  for(const p of [a,b,c]){
    assert.ok(!p.closed)
    assert.ok([...p.types].every(type=>type==='queue'||type==='pong'))
  }
  assert.ok(active.every(p=>p.frames>30))
  b.ws.close()
  await until(()=>c.queue.position===2&&a.queue.total===2)
  active[0].ws.close()
  await until(()=>a.state&&c.queue.position===1&&c.queue.total===1)
  assert.equal(c.welcome,undefined)
  assert.equal(a.welcome.name,'Гость 33')
  assert.equal(a.state.players.length,32)
  const bypass=connection(45,{queue:false})
  await until(()=>bypass.closed)
  assert.equal(bypass.error.code,'full')
  active[1].ws.close()
  await until(()=>c.state&&a.state.players.some(q=>q.id===c.welcome.id))
  assert.deepEqual(promotions,[33,35])
  assert.equal(c.state.players.length,32)
  const status=await health()
  assert.equal(status.players,32)
  assert.equal(status.waiting,0)
})
