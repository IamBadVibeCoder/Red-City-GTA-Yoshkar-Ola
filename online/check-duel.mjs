import {randomBytes} from 'node:crypto'
import {WebSocket} from 'ws'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'

const url=new URL(process.argv[2]||'ws://127.0.0.1:28874/online')
assert.ok(url.protocol==='ws:'&&url.hostname==='127.0.0.1')
const peers=[]
const full=32
async function until(fn,seconds=4){
  const stop=Date.now()+seconds*1000
  while(!fn()){if(Date.now()>stop)throw Error('Timed out waiting for '+fn.toString());await wait(30)}
}
function open(i){
  const team=i%2?'r':'s'
  const socket=new WebSocket(url,{origin:i%2?'https://redcity12.pw':'https://red-city-yoshkar-ola.noobclassic.chatgpt.site'})
  const p={socket,team,hits:[],spawned:false}
  p.send=msg=>socket.send(JSON.stringify(msg))
  socket.on('open',()=>p.send({t:'join',team,name:'Сосед '+i,token:randomBytes(32).toString('hex')}))
  socket.on('message',raw=>{
    const m=JSON.parse(raw)
    if(m.t==='welcome')Object.assign(p,{id:m.id,x:m.x,z:m.z})
    if(m.t==='spawn')p.spawned=true
    if(m.t==='state')p.state=m
    if(m.t==='impact')p.hits.push(m)
  })
  return p
}
try{
  for(let i=0;i<full;i++)peers.push(open(i))
  await until(()=>peers.every(p=>p.state?.players?.length===full))
  const a=peers[0]
  const d=p=>Math.hypot(a.x-p.x,a.z-p.z)
  const b=peers.filter(p=>p.team!==a.team).sort((u,v)=>d(u)-d(v))[0]
  const move=(p,q,weapon)=>p.send({t:'move',x:p.x,z:p.z,yaw:Math.atan2(q.x-p.x,p.z-q.z),weapon,aim:true})
  const find=(p,q)=>p.state.players.find(v=>v.id===q.id)
  await until(()=>!find(a,b).shield,8)
  move(a,b,'8');move(b,a,'1')
  b.send({t:'hit',id:a.id,weapon:'1'})
  await until(()=>find(a,a).hp===61)
  a.send({t:'hit',id:b.id,weapon:'8'})
  await until(()=>peers.every(p=>find(p,b).dead&&find(p,a).rep===5&&find(p,a).kills===1&&find(p,b).deaths===1))
  assert.equal(a.hits.length,1)
  await until(()=>peers.every(p=>p.state.cops.length>=3))
  console.log('Synchronized kill, police, deaths, and respect across',full,'peers')
  await until(()=>b.spawned&&peers.every(p=>find(p,b).shield&&find(p,b).hp===100),7)
  console.log('Shared respawn and protection across both origins')
}finally{
  for(const p of peers)p.socket.close()
}
