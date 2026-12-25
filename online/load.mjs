import {randomBytes} from 'node:crypto'
import {WebSocket} from 'ws'
import assert from 'node:assert/strict'

// This is intentionally local. Point at an isolated server with disposable
// DATA_DIR. No real players or live faction scores should be affected.
const url=new URL(process.argv[2]||'ws://127.0.0.1:8787/online')
assert.ok(url.protocol==='ws:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname))
const duration=Number(process.argv[3]||20)*1000
const peers=[]
const open=process.env.OPEN==='1'
const max=Number(process.env.BOTS||32)
assert.ok(max>0&&max<=32&&duration>0)
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const gaps=[],pings=[],shared=new Map()
let bytes=0,states=0,moves=0,corrections=0,full=false,unexpected=0,playing=true
function bot(index,team=index%2?'s':'r'){
  const socket=new WebSocket(url,{origin:'https://redcity12.pw'})
  const peer={socket,team,snap:null,count:0,teamChat:false,allChat:false,id:0,closed:false}
  peer.send=msg=>{if(socket.readyState===1)socket.send(JSON.stringify(msg))}
  socket.on('open',()=>peer.send({t:'join',name:'Бот '+index,team,token:randomBytes(32).toString('hex')}))
  socket.on('error',()=>{unexpected++})
  socket.on('close',()=>{peer.closed=true;if(playing&&index<max)unexpected++})
  socket.on('message',raw=>{
    const m=JSON.parse(raw)
    if(m.t==='error'){
      if(index===32&&/32/.test(m.text))full=true
      else unexpected++
      return
    }
    if(m.t==='welcome'||m.t==='spawn')Object.assign(peer,{x:m.x,z:m.z,yaw:m.yaw,id:m.id})
    if(m.t==='state'){
      if(m.players.length===max&&!open){
        const hit=shared.get(m.seq)
        if(hit){assert.ok(raw.equals(hit.raw));hit.count++}
        else shared.set(m.seq,{raw,count:1})
        if(shared.size>1000)shared.delete(shared.keys().next().value)
      }
      const now=performance.now()
      if(peer.last&&peer.count>1)gaps.push(now-peer.last)
      peer.last=now;peer.snap=m;peer.count++
      bytes+=raw.length;states++
    }
    if(m.t==='correct')corrections++
    if(m.t==='pong')pings.push(performance.now()-m.n)
    if(m.t==='chat'){
      if(m.scope==='team'){assert.equal(team,m.team);peer.teamChat=true}
      else peer.allChat=true
    }
  })
  return peer
}
async function until(fn){
  for(let i=0;i<120;i++){if(fn())return;await sleep(50)}
  throw Error('Timed out while waiting for server')
}
try{
  for(let i=0;i<max;i++)peers.push(bot(i))
  await until(()=>peers.every(p=>p.id&&(open?p.snap?.players.length>=max:p.snap?.players.length===max)))
  assert.equal(new Set(peers.map(p=>p.id)).size,max)
  if(max===32&&!open){
    const refused=bot(32)
    await until(()=>full&&refused.closed)
  }
  if(!open)peers[0].send({t:'chat',scope:'team',text:'Ремзавод'})
  if(!open)peers.at(-1).send({t:'chat',scope:'all',text:'Час пик'})
  const start=performance.now()
  let nextPing=0
  while(performance.now()-start<duration){
    const t=(performance.now()-start)/1000,ping=t>=nextPing
    if(ping)nextPing=t+1
    for(const [i,p] of peers.entries()){
      if(p.snap?.players.find(q=>q.id===p.id)?.dead)continue
      const phase=t+i
      const car=i%4===0
      p.send({t:'move',x:p.x+.85*Math.sin(phase),z:p.z+.85*Math.cos(phase),y:0,
        yaw:phase,room:'',car:car?'retro':'',vehicle:i+500,paint:0x9b1818,weapon:'1',
        speed:1,aim:i%3===0,anim:car?'drive':'walk'})
      moves++
      if(ping){
        p.send({t:'ping',n:performance.now()})
        if(!car&&!open)p.send({t:'fire',weapon:'1'})
      }
    }
    await sleep(65)
  }
  const elapsed=(performance.now()-start)/1000
  const p95=list=>list.sort((a,b)=>a-b)[Math.floor(list.length*.95)]
  const ids=peers[0].snap.players.map(p=>p.id)
  for(const p of peers){
    if(!open)assert.deepEqual(p.snap.players.map(q=>q.id),ids)
    if(max>1&&!open)assert.ok(p.allChat&&p.teamChat===(p.team==='r'))
    assert.ok(p.count>elapsed*7)
  }
  const identical=[...shared.values()].filter(r=>r.count===max).length
  if(!open)assert.ok(identical>=shared.size*.95)
  console.log(JSON.stringify({max,identical,elapsed,full,states,moves,corrections,unexpected,bytes,
    bytesPerSecPerClient:Math.round(bytes/elapsed/max),pingP95:p95(pings),gapP95:p95(gaps),
    gapMax:gaps.at(-1),minFrames:Math.min(...peers.map(p=>p.count))}))
  assert.equal(unexpected,0)
  assert.equal(corrections,0)
}finally{
  playing=false
  for(const p of peers)p.socket.close()
}
