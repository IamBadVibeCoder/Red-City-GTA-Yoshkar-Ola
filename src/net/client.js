import {zones} from './world.js'
import {catalogue} from '../garage.js'
import {weapons} from '../activities.js'
import {panicVisitors} from '../indoor-fight.js'
import {syncPassenger,resetPassenger,followPassenger} from './passenger.js'
import {syncRideSeats} from './ride-crew.js'
import {changeDriver,rideTarget,requestSeat} from './car-actions.js'

// Local builds can use a separate development server. The published bundle
// never accepts a socket address from a URL parameter or a saved game.
const endpoint=import.meta.env?.VITE_WORLD_URL||'wss://155.212.130.179/online'
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const fixed=n=>Math.round((n||0)*100)/100
const stockPaint=catalogue.flatMap(v=>v.palette)
const carType=c=>c.transit?(c.bus?'bus':'trolley'):String(c.model||(c.trolley?'trolley':c.bus?'bus':c.police?'police':c.cab?'taxi':c.variant??0))
function vehicle(p){
  if(p.car||p.passenger)return carType(p.car||p.passenger)
  if(p.rail)return p.rail.driver?'trainDriver':'train'
  if(p.boat)return 'boat'
  const s=p.scooter
  if(!s)return ''
  if(s.kind==='bicycle')return s.model==='trail'?'trail':'bicycle'
  return s.model||s.kind||'scooter'
}
export function roomKey(g){
  if(!g.room)return ''
  const door=g.room.door||g.door
  if(!door)return '0'
  const t=g.tenant
  // Several physical entrances can lead to one shared scene. A shop
  // behind its own portal has a separate local coordinate system.
  if(t?.type==='mall'&&(door.b?.retailCentre==='essen'||door.arcadeEntry===t&&t.name==='Эссен'||door.id===2040&&t.name==='Эссен'))return '2040:-1'
  if(g.room.home){
    const paired=g.room.home.opposite?.door
    return Math.min(door.id,paired?.id??door.id)+':-1:'+(t?.floor||1)
  }
  const main=g.room.shopDoors?.map(v=>v.door).find(d=>d.tenants?.includes(t))||door
  const tenant=main.tenants?.indexOf(t)??-1
  return main.id+':'+tenant+(g.room.suite?':s':g.show?':t':'')
}
export function identity(){
  const key='red-city-online-id-1'
  let token
  try{token=localStorage.getItem(key)}catch{}
  if(!/^[a-f0-9]{64}$/.test(token)){
    token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
    try{localStorage.setItem(key,token)}catch{}
  }
  return token
}
export async function onlineCount(){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),4000)
  try{
    const reply=await fetch(endpoint.replace(/^ws/,'http').replace(/\/online$/,'/health'),{
      signal:controller.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})
    if(reply.ok)return (await reply.json()).players
  }catch{}finally{clearTimeout(timer)}
  return -1
}
export function onlineSlot(m){
  const owned=weapons.map((w,i)=>[0,1,2,3,5,6].includes(i))
  return {explore:{location:{x:m.x,z:m.z,yaw:m.yaw,ground:0},view:m.yaw,minutes:m.minutes,day:m.day??0,
    owned,weapon:1,clip:weapons.map((w,i)=>owned[i]?w.clip:0),
    rounds:weapons.map((w,i)=>owned[i]?w.clip*7:0),money:12000,bank:0}}
}

export class Online {
  peers=[]
  cops=[]
  targets=[]
  players=[]
  zones=zones.map(z=>({...z,progress:0,owner:''}))
  scores={r:0,s:0}
  connected=false
  parked=new Map()
  actors=new Map()
  constructor(game,ui,{team,name}){
    this.g=game
    this.ui=ui
    this.team=team
    this.name=name
    this.token=identity()
    this.failures=0
  }
  get room(){return roomKey(this.g)}
  get rideTarget(){return rideTarget(this)}
  boardPassenger(){return requestSeat(this,'ride')}
  seizeCar(){return requestSeat(this,'seize')}
  leavePassenger(){
    if(this.connected&&this.send({t:'exitRide'}))this.nextRide=performance.now()+500
  }
  send(data){
    const s=this.socket
    if(s?.readyState!==1||s.bufferedAmount>128*1024)return false
    s.send(JSON.stringify(data))
    return true
  }
  async connect({queue=false,onQueue,signal}={}){
    const socket=new WebSocket(endpoint)
    this.socket=socket
    this.last=performance.now()
    const hello=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>fail('Сервер не ответил. Проверьте соединение.'),12000)
      let ready=false
      const cancel=()=>fail('Вход отменён','cancel')
      const clean=()=>{
        clearTimeout(timer)
        signal?.removeEventListener('abort',cancel)
      }
      const fail=(reason,code)=>{
        clean()
        reject(Object.assign(new Error(reason),{code}))
        socket.close()
      }
      if(signal?.aborted)return cancel()
      signal?.addEventListener('abort',cancel,{once:true})
      socket.onopen=()=>this.send({t:'join',name:this.name,team:this.team,token:this.token,queue})
      socket.onmessage=({data})=>{
        if(this.socket!==socket||this.closed)return
        let m
        try{m=JSON.parse(data)}catch{return}
        this.last=performance.now()
        if(!ready){
          if(signal?.aborted)return
          if(m.t==='error')return fail(m.text,m.code)
          if(m.t==='queue'){
            clearTimeout(timer)
            onQueue?.(m)
            return
          }
          if(m.t!=='welcome')return
          clean()
          ready=true
          this.connected=true
          this.failures=0
          this.id=m.id
          this.team=m.team
          this.name=m.name
          // Install the snapshot before handling any live packets on this socket.
          if(m.history)this.ui.restoreChat(m.history,m.team)
          resolve(m)
        }else this.receive(m)
      }
      socket.onerror=()=>{if(!ready)fail('Не удалось подключиться к серверу города')}
      socket.onclose=()=>{
        clean()
        if(!ready)return reject(new Error('Нет соединения с сервером'))
        if(!this.closed&&this.socket===socket)this.offline()
      }
    })
    return hello
  }
  start(m,first){
    const g=this.g
    syncRideSeats(this,null)
    resetPassenger(g)
    this.actors.clear();this.parked.clear()
    this.peers=[];this.cops=[];this.targets=[]
    this.dead=false;this.lastCar=null;this.lastHp=100;this.lastSent=0
    this.lastImpact=0;this.nextCrash=0
    this.resetPing()
    if(first){
      g.net=this
      g.start(true,false,onlineSlot(m))
      this.clock=setInterval(()=>this.tick(),100)
      document.addEventListener('visibilitychange',()=>this.resetPing())
      addEventListener('pagehide',()=>this.socket?.close(),{once:true})
    }else{
      if(g.menu)g.ui.close()
      g.input.release()
      g.load(true,onlineSlot(m),false,true)
      g.last=performance.now()
      g.suspend('net-offline',false)
      g.input.layout()
    }
    this.ui.update(this)
    this.tick()
  }
  offline(){
    this.connected=false
    this.resetPing()
    this.g.suspend('net-offline',true)
    this.ui.update(this)
    clearTimeout(this.timer)
    this.timer=setTimeout(()=>this.retry(),Math.min(16000,1700*2**this.failures))
  }
  async retry(){
    if(this.closed||this.connected||this.retrying)return
    clearTimeout(this.timer);this.retrying=true
    try{
      const data=await this.connect()
      this.start(data,false)
    }catch(error){
      if(this.closed)return
      this.failures++
      this.ui.message({t:'error',text:error.message})
      this.offline()
    }finally{this.retrying=false}
  }
  leave(){
    this.closed=true
    syncRideSeats(this,null)
    clearTimeout(this.timer);clearInterval(this.clock)
    this.socket?.close()
    this.ui.dispose()
    location.reload()
  }
  route(z){
    const g=this.g
    if(!z||g.room)return g.hint('Сначала выйдите на улицу')
    g.pin={x:z.x,z:z.z,label:z.name}
    g.plan()
    g.hint('Маршрут · '+z.name)
  }
  chat(scope,text){return this.connected&&this.send({t:'chat',scope,text})}
  attack(target,weapon,witness=false){
    if(!this.connected||this.dead||this.g.player.passenger?.netRide)return
    this.move()
    this.send({t:target?'hit':'fire',id:target?.id,weapon:String(weapon),witness})
  }
  move(){
    const g=this.g,p=g.player,c=p.car||p.passenger,car=vehicle(p),speed=c?.speed??p.scooter?.speed??p.speed??0
    if(p.passenger?.netRide)return
    const drop=!!(p.car&&!c.owned&&!c.transit&&!c.fire&&c.hp>10&&!c.bus&&!c.police)
    if(this.lastCar&&this.lastCar!==c&&!this.lastCar.netDrop)this.lastCar.netId=0
    if(this.lastCar&&this.lastCar!==c&&this.lastCar.netDrop){
      this.lastCar.netDrop=false
      this.lastCar.netExit=performance.now()
    }
    this.lastCar=c
    if(c){c.netDrop=drop;c.netExit=0}
    const moving=Math.abs(speed)
    this.send({t:'move',x:fixed(p.x),z:fixed(p.z),yaw:Math.round((c?.yaw??p.yaw)*1000)/1000,
      ridingCab:p.passenger?.hired&&car==='taxi'||undefined,
      share:!!c||undefined,transitRider:p.passenger?.transit||undefined,
      routeNumber:c?.transit?String(c.routeNumber||''):undefined,shortBus:c?.transit?c.shortBus:undefined,
      y:fixed((p.ground||0)+(p.y||0)),room:this.room,aim:!!g.aiming,weapon:String(g.weapon||0),
      car,vehicle:drop&&c.netId||0,drop,paint:(c?.color||0)&0xffffff,speed:fixed(speed),
      anim:car?'drive':p.swimming?'swim':p.y>.1?'jump':moving>3.1?'run':moving>.1?'walk':'idle'})
    this.lastSent=performance.now()
  }
  resetPing(){
    // The first frames compile shaders. A probe sent before them would
    // measure the loading screen as well as the round trip.
    this.probeFrames=2
    this.nextPing=0
    this.probe=null
    this.ping=null
  }
  tick(){
    if(!this.connected||!this.g.player)return
    const now=performance.now()
    if(now-this.last>16000){this.socket.close();return}
    if(!this.probeFrames&&!globalThis.document?.hidden&&now>=this.nextPing){
      if(this.probe!=null&&now-this.probe>8000)this.probe=this.ping=null
      if(this.probe==null&&this.send({t:'ping',n:now})){
        this.probe=now
        this.nextPing=now+2000
      }
    }
    if(!this.dead&&now-this.lastSent>58)this.move()
    this.ui.update(this)
  }
  // Online health is owned by the server. Forward the change from local
  // collisions, drowning, guards, etc. only once, before applying a snapshot.
  damage(){
    const p=this.g.player
    if(!p||this.dead||!this.connected)return
    const lost=this.lastHp-p.hp
    if(lost<0)this.send({t:'heal',amount:Math.min(100,-lost)})
    if(lost>0)this.send({t:'hurt',amount:Math.min(100,lost)})
    this.lastHp=p.hp
  }
  receive(m){
    const g=this.g,p=g.player
    if(!p||g.net!==this)return
    if(m.t==='pong'){
      if(this.probe!=null&&m.n===this.probe){
        this.ping=performance.now()-this.probe
        this.probe=null
      }
      return
    }
    if(m.t==='event'||m.t==='chat'||m.t==='error')return this.ui.message(m)
    if(m.t==='ejected'||m.t==='seized')return changeDriver(this,m)
    if(m.t==='spawn')return this.start(m,false)
    if(m.t==='correct'){
      if(!g.room){
        Object.assign(p,{x:m.x,z:m.z,yaw:m.yaw,speed:0})
        if(p.car)Object.assign(p.car,{x:m.x,z:m.z,yaw:m.yaw,speed:0})
      }
      return
    }
    if(m.t==='taken'){
      if(p.car){const c=p.car;g.ride();c.netExit=1}
      g.hint('Машину уже заняли')
      return
    }
    if(m.t==='damage'){
      p.hitReaction=.2;g.lastDamage=g.t
      const attacker=this.actors.get(m.id)
      if(attacker)g.hitDirection(attacker)
      return
    }
    if(m.t==='impact'){g.hitUntil=g.t+.19;return}
    if(m.t!=='state')return
    const me=m.players.find(q=>q.id===this.id)
    if(!me)return
    this.damage()
    this.players=m.players;this.scores=m.scores
    this.wanted=me.wanted
    if(me.vehicle&&this.lastCar?.netDrop&&p.car===this.lastCar&&me.car===vehicle(p))p.car.netId=me.vehicle
    p.hp=this.lastHp=me.hp
    if(me.dead&&!this.dead){
      g.input.release()
      this.ui.message({t:'event',text:'Выбыли из боя · Возвращение в свой район через 5 с'})
    }
    this.dead=me.dead
    g.minutes=m.minutes
    if(m.day!=null)g.day=m.day
    for(const z of m.zones){
      const entry=this.zones.find(q=>q.id===z.id)
      if(entry)Object.assign(entry,z)
    }
    this.syncEntities(m)
    syncPassenger(g,me,m.players)
    syncRideSeats(this,p)
    this.syncCars(m.cars||[])
  }
  syncEntities(m){
    const now=performance.now(),g=this.g,p=g.player
    const current=new Set(),peers=[],cops=[]
    for(const rows of [m.players,m.cops])for(const q of rows){
      if(q.id===this.id)continue
      current.add(q.id)
      let a=this.actors.get(q.id)
      if(!a||a.room!==q.room||distance(a,q)>28){
        a={x:q.x,z:q.z,y:q.y,yaw:q.yaw}
        this.actors.set(q.id,a)
      }
      const {x,z,y,yaw,fire,shot}=a
      Object.assign(a,q,{x,z,y,yaw,tx:q.x,tz:q.z,ty:q.y,turn:q.yaw,at:now,ground:y,
        remote:true,hostile:q.team!==this.team,police:q.id<0,ridingCab:q.ridingCab===true,
        ridingWith:q.ridingWith||0,seat:q.seat||0,transitRider:q.transitRider===true,
        share:q.share===true,routeNumber:q.routeNumber||'',shortBus:q.shortBus})
      if(a.room===this.room&&q.fire&&(!fire||shot!==q.shot)&&distance(p,a)<80){
        const weapon=Number(q.weapon)||0
        if(weapons[weapon]?.kind==='gun'){
          if(g.room)panicVisitors(g)
          else g.life.gunfire(a,!a.police)
          const near=distance(p,a)<33
          if(near&&now>this.lastImpact){
            g.sound.fx('shot'+weapon);this.lastImpact=now+120
          }
          if(g.effects.length<28)g.effects.push({at:{x:a.x+Math.sin(yaw)*19,z:a.z-Math.cos(yaw)*19,y:y+1.23},shooter:a,when:g.t,weapon})
        }
      }
      if(q.id<0)cops.push(a)
      else peers.push(a)
    }
    for(const id of this.actors.keys())if(!current.has(id))this.actors.delete(id)
    this.peers=peers;this.cops=cops
  }
  syncCars(list){
    const g=this.g,cars=g.life.cars,p=g.player
    const keep=new Set()
    for(const q of list){
      if(distance(p,q)>180||g.room||p.car?.netId===q.id)continue
      keep.add(q.id)
      let c=this.parked.get(q.id)
      if(!c||!cars.includes(c)){
        c=cars.find(v=>v!==p.car&&v.netExit&&v.netId===q.id)
        if(!c){
          const key=q.car==='taxi'?'cab':q.car
          const model=catalogue.find(x=>x.key===key)
          if(!model&&!/^[0-2]$/.test(key))continue
          const shape=model?.shape
          const colors=model?.palette||stockPaint
          const color=colors.includes(q.paint)?q.paint:colors[0]
          c={...shape,x:q.x,z:q.z,ground:q.y,yaw:q.yaw,color,hp:100,variant:shape?.variant??(+q.car||0),
            model:shape?.model,parked:true,uncrewed:true,speed:0,driven:false,netId:q.id}
          cars.push(c)
        }
        this.parked.set(q.id,c)
      }
    }
    for(const [id,c] of this.parked)if(!keep.has(id)){
      if(p.car!==c&&g.car!==c&&cars.includes(c))cars.splice(cars.indexOf(c),1)
      this.parked.delete(id)
    }
    for(let i=cars.length-1;i>=0;i--){
      const c=cars[i]
      if(c.netExit&&p.car!==c&&g.car!==c&&performance.now()-c.netExit>1200&&!keep.has(c.netId))cars.splice(i,1)
    }
  }
  frame(elapsed){
    const g=this.g,p=g.player,room=this.room,now=performance.now()
    if(this.probeFrames>0&&this.connected&&!globalThis.document?.hidden)this.probeFrames--
    this.damage()
    this.targets.length=0
    if(this.dead||!this.connected)return
    const alpha=1-Math.exp(-Math.min(.2,elapsed)*19)
    for(const a of this.actors.values()){
      if(a.room!==room||a.dead)continue
      const ahead=Math.max(0,Math.min(130,now-a.at))*.001*(a.car||a.anim==='run'?a.speed:0)
      a.x+=(a.tx+Math.sin(a.turn)*ahead-a.x)*alpha
      a.z+=(a.tz-Math.cos(a.turn)*ahead-a.z)*alpha
      a.y+=(a.ty-a.y)*alpha
      a.ground=a.y
      a.yaw+=Math.atan2(Math.sin(a.turn-a.yaw),Math.cos(a.turn-a.yaw))*alpha
      if(Math.abs(a.x-p.x)>210||Math.abs(a.z-p.z)>210)continue
      this.targets.push(a)
      if(!g.paused&&p.car&&!a.car&&!a.ridingWith&&Math.abs(p.car.speed)>5&&now>this.nextCrash&&distance(p,a)<3.05&&Math.abs(a.y-(p.ground||0))<1.6){
        this.attack(a,'car')
        this.nextCrash=now+1550
      }
    }
    followPassenger(g,elapsed)
  }
}
