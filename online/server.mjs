import http from 'node:http'
import {WebSocketServer, WebSocket} from 'ws'
import {Arena,limit} from './arena.mjs'
import {Admission,waitingLimit} from './queue.mjs'
import {store} from './store.mjs'
import {chatHistory} from './chat.mjs'
import {World} from '../src/geo/index.js'
import {weapons} from '../src/activities.js'
import data from '../public/data/world.json' with {type:'json'}
import {zones,spawns} from '../src/net/world.js'

const directory=process.env.DATA_DIR||'state'
const storage=store(directory)
const chat=chatHistory(directory)
const world=new World(data,{consume:true})
// The fixture is only available to explicitly isolated loopback tests.
// It changes spawn geometry, never trusts a socket to request a position.
if(process.env.DEV_ARENA==='1'){
  if(!process.env.DATA_DIR?.startsWith('/dev/shm/')||!process.env.PORT||process.env.PORT==='8787'||
      process.env.HOST&&process.env.HOST!=='127.0.0.1')throw Error('Use an isolated test server')
  const point=zones.find(z=>z.id==='mall')
  for(const team of ['r','s']){
    spawns[team]=Array.from({length:16},(_,i)=>{
      const a=i*Math.PI/8+(team==='s'?Math.PI/16:0),d=team==='r'?10:17
      const spot=world.safe(point.x+Math.sin(a)*d,point.z-Math.cos(a)*d,.55)
      return {...spot,yaw:a+Math.PI}
    })
  }
}
const game=new Arena({world,weapons,spawns,zones,data:storage.data,mark:storage.mark,chat})
const admission=new Admission(game)
const origins=new Set((process.env.ORIGINS||
  'https://redcity12.pw,https://www.redcity12.pw,https://red-city-yoshkar-ola.noobclassic.chatgpt.site'
).split(',').map(s=>s.trim()))
function allowed(req){
  const origin=req.headers.origin
  return origins.has(origin)||/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:[0-9]{1,5})?$/.test(origin)
}
const httpd=http.createServer({headersTimeout:8000,requestTimeout:10000},(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  if(req.url!=='/health'||!['GET','HEAD'].includes(req.method)){
    res.writeHead(404);res.end();return
  }
  res.setHeader('Vary','Origin')
  if(allowed(req))res.setHeader('Access-Control-Allow-Origin',req.headers.origin)
  res.writeHead(200,{'Content-Type':'application/json'})
  res.end(JSON.stringify({ok:true,players:game.players.size,waiting:admission.size,limit,version:84}))
})
const wss=new WebSocketServer({noServer:true,maxPayload:1024,perMessageDeflate:{
  clientNoContextTakeover:true,serverNoContextTakeover:true,threshold:1024,zlibDeflateOptions:{level:1}
}})
const buckets=new Map()
function admit(ip){
  const now=Date.now()
  let b=buckets.get(ip)
  if(!b){if(buckets.size>=4096)return false;b={credit:64,last:now};buckets.set(ip,b)}
  b.credit=Math.min(64,b.credit+Math.max(0,now-b.last)/1000)
  b.last=now
  if(b.credit<1)return false
  b.credit--
  return true
}
httpd.on('upgrade',(req,socket,head)=>{
  const reject=code=>socket.end('HTTP/1.1 '+code+'\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')
  if(!allowed(req)||req.url!=='/online')return reject('403 Forbidden')
  // Only a local reverse proxy may supply the client address.
  const ip=(req.socket.remoteAddress==='127.0.0.1'&&req.headers['x-real-ip'])||req.socket.remoteAddress
  if(wss.clients.size>=limit+waitingLimit+16||!admit(ip))return reject('429 Too Many Requests')
  wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws))
})
wss.on('connection',ws=>{
  const send=message=>{
    if(ws.readyState===WebSocket.OPEN&&ws.bufferedAmount<128*1024)ws.send(JSON.stringify(message))
  }
  const timer=setTimeout(()=>{if(!ws.player)ws.terminate()},7000)
  ws.alive=true
  ws.on('pong',()=>{ws.alive=true})
  ws.on('error',()=>ws.terminate())
  ws.on('close',()=>{clearTimeout(timer);admission.leave(ws)})
  let credit=90,then=Date.now()
  ws.on('message',(msg,binary)=>{
    if(ws.readyState!==WebSocket.OPEN)return
    const now=Date.now()
    credit=Math.min(90,credit+Math.max(0,now-then)*.055)-1
    then=now
    if(binary||credit<0)return ws.close(1008)
    let m
    try{m=JSON.parse(msg)}catch{return ws.close(1007)}
    if(!m||typeof m!=='object'||Array.isArray(m))return ws.close(1008)
    if(!ws.player){
      if(admission.has(ws)){
        if(m.t==='ping'&&Number.isFinite(m.n))send({t:'pong',n:m.n})
        return
      }
      if(m.t!=='join')return ws.close(1008)
      clearTimeout(timer)
      return admission.join(ws,m,send,now)
    }
    game.receive(ws.player,m,now)
  })
})
const step=setInterval(()=>{
  const now=Date.now()
  game.tick(now)
  if(!game.players.size)return
  // One serialized snapshot per tick. Don't grow a replay queue for a
  // background tab that stopped consuming frames.
  const snap=JSON.stringify(game.state())
  for(const ws of wss.clients){
    if(ws.readyState!==WebSocket.OPEN||!ws.player)continue
    if(ws.bufferedAmount>512*1024)ws.terminate()
    else if(ws.bufferedAmount<64000)ws.send(snap)
  }
},100)
const probe=setInterval(()=>{
  for(const ws of wss.clients){
    if(!ws.alive){ws.terminate();continue}
    ws.alive=false;ws.ping()
  }
  for(const [ip,b] of buckets)if(Date.now()-b.last>90000)buckets.delete(ip)
},15000)
function flush(){
  try{storage.flush()}catch(error){console.error('Could not save scoreboard',error.code)}
  try{chat.flush()}catch(error){console.error('Could not save chat',error.code)}
}
const autosave=setInterval(flush,3000)
function shutdown(){
  clearInterval(step);clearInterval(autosave);clearInterval(probe)
  for(const player of game.players.values())game.remember(player)
  for(const ws of wss.clients)ws.terminate()
  flush()
  httpd.close(()=>{flush();process.exit(0)})
}
process.once('SIGINT',shutdown)
process.once('SIGTERM',shutdown)
httpd.listen(Number(process.env.PORT||8787),process.env.HOST||'127.0.0.1',()=>{
  console.log('Red City Online is ready on port',httpd.address().port)
})
