import {Patrols} from './patrols.mjs'
import {accountId} from './store.mjs'
import {chatHistory} from './chat.mjs'
import {returnPoint} from './return-point.mjs'
import {follow,leaveRide,releaseRiders,requestRide,vehicleFlags} from './car-share.mjs'

const running=new Set(['idle','walk','run','swim','jump','drive'])
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const clean=(value,n)=>typeof value==='string'?Array.from(value.normalize('NFC').replace(/[\p{C}<>]/gu,' ').replace(/\s+/gu,' ').trim()).slice(0,n).join(''):''
const nonCars=new Set('bus trolley minibus police patrol bread lorry tipper scooter classic enduro road bicycle trail tram train boat transit'.split(' '))
const reset={car:'',vehicle:0,drop:false,ridingCab:false,speed:0,room:'',aim:false,paint:0,weapon:'0',anim:'idle',y:0,hp:100,
  transitRider:false,share:false,shortBus:undefined,routeNumber:undefined,ridingWith:0,seat:0,riders:null,
  ackVehicle:0,ackUntil:0,seizedUntil:0,requestAt:0,
  fireAt:-Infinity,wantedUntil:0,respawn:0,next:0,outside:null}
const weaponId=w=>w==='fist'?'0':(typeof w==='string'||typeof w==='number')&&/^[0-9]$/.test(String(w))?String(w):null
const round=n=>Math.round(n*100)/100
const max=32
export const limit=max
export const initial={scores:{r:0,s:0},owners:{},profiles:{}}
function clock(now,start){
  const total=840+Math.max(0,now-start)*.00047
  return {minutes:total%1440,day:Math.floor(total/1440)}
}

export class Arena {
  players=new Map()
  parked=new Map()
  nextCar=1000000
  next=0
  sequence=0
  last=0
  now=0
  constructor({world,weapons,spawns,zones,data=structuredClone(initial),mark=()=>{},random=Math.random,now=Date.now(),chat=chatHistory()}){
    this.chat=chat
    Object.assign(this,{world,weapons,spawns,data,mark,random,start:now,now,last:now})
    this.count=Object.keys(data.profiles).length
    this.zones=zones.map(z=>({...z,owner:data.owners[z.id]||'',value:0,hot:false,pay:now+15000}))
    this.patrols=new Patrols(this)
    this.hot=-1
  }
  broadcast(message,team){
    for(const p of this.players.values())if(!team||team===p.team)p.send(message)
  }
  event(text){this.broadcast({t:'event',text})}
  join(msg,send,now=Date.now()){
    const fail=text=>{send({t:'error',text});return null}
    if(this.players.size>=max)return fail('Сервер заполнен · 32 из 32')
    if(typeof msg.token!=='string'||!/^[a-f0-9]{64}$/i.test(msg.token)||!['r','s'].includes(msg.team))
      return fail('Проверьте фракцию и идентификатор игрока')
    const uuid=accountId(msg.token.toLowerCase()),team=msg.team
    const name=clean(msg.name,18).replace(/[^а-яёa-z0-9 ._-]/gi,'').trim()
    if(!name||!/[а-яёa-z0-9]/i.test(name))return fail('Введите ник буквами или цифрами')
    for(const peer of this.players.values()){
      if(peer.uuid===uuid)return fail('Вы уже на сервере. Закройте другую вкладку.')
      if(peer.name.toLowerCase()===name.toLowerCase())return fail('Этот ник занят. Выберите другой.')
    }
    const profiles=this.data.profiles
    if(!profiles[uuid]&&this.count>=50000)return fail('Нет свободных профилей')
    if(!profiles[uuid])this.count++
    const profile=profiles[uuid]??={kills:0,deaths:0,rep:0}
    const wait=Math.ceil((profile.switchAt-now)/1000)
    if(profile.team!==team&&wait>0)return fail('Смена фракции через '+wait+' с')
    if(profile.team!==team){
      profile.switchAt=now+60000
      delete profile.location
    }
    profile.team=team
    // A rapid reconnect cannot be used to switch sides during a fight.
    profile.last=now
    const p={id:++this.next,name,team,send,uuid,profile,chatLimit:0,lastMsg:0}
    this.spawn(p,now,true)
    this.players.set(p.id,p)
    this.mark()
    return p
  }
  spawn(p,now,first=false){
    const choices=this.spawns[p.team]
    const open=choices.filter(a=>{
      for(const q of this.players.values())if(q!==p&&!q.room&&q.hp&&dist(a,q)<(p.team===q.team?2:24))return false
      return true
    })
    const saved=first&&p.profile.location
    const nearby=saved&&returnPoint(this.world,saved,(x,z)=>{
      for(const q of this.players.values()){
        if(q!==p&&!q.room&&q.hp&&Math.hypot(x-q.x,z-q.z)<(q.team!==p.team?24:q.car?4:2))return true
      }
      for(const car of this.parked.values())if(Math.hypot(x-car.view.x,z-car.view.z)<4)return true
      return false
    })
    const spots=open.length?open:choices
    let {x,z,yaw=0}=nearby||spots[Math.floor(this.random()*spots.length)]
    if(!nearby&&!open.length){
      const base={x,z}
      for(let j=0;j<20;j++){
        const d=2.3+j*.24,a=(j+p.id)*2.399
        const point=this.world.safe(base.x+d*Math.cos(a),base.z+d*Math.sin(a),.48)
        if(this.world.wet(point.x,point.z)||Array.from(this.players.values()).some(q=>q!==p&&!q.room&&dist(point,q)<2))continue
        x=point.x;z=point.z;break
      }
    }
    Object.assign(p,reset,{x,z,yaw,shieldUntil:now+6000,moved:now,allowance:5,correctAt:0,saveAt:now+15000,
      born:now,initial:first,medicine:60,treated:now,callAt:0,shot:0})
    const packet={t:first?'welcome':'spawn',id:p.id,name:p.name,team:p.team,x,z,yaw,...clock(now,this.start)}
    if(first)packet.history=this.chat.snapshot(p.team)
    p.send(packet)
  }
  remember(p){
    // Keep just the last accepted position in game metres. Room coordinates
    // are local, so resume at the outdoor entry instead.
    const at=p.room?p.outside:p
    if(!p.hp||!at)return
    const x=Math.round(at.x),z=Math.round(at.z),yaw=round(at.yaw??p.yaw)
    if(![x,z,yaw].every(Number.isFinite))return
    const prev=p.profile.location
    if(prev&&prev.x===x&&prev.z===z&&prev.yaw===yaw)return
    p.profile.location={x,z,yaw}
    this.mark()
  }
  leave(p,now=Date.now()){
    if(!p||!this.players.delete(p.id))return
    leaveRide(this,p,now,true)
    releaseRiders(this,p,now)
    this.remember(p)
    p.profile.switchAt=now+60000
    this.park(p,now)
    this.mark()
  }
  receive(p,m,now=Date.now()){
    if(!p||!m||typeof m!=='object'||!this.players.has(p.id))return
    if(m.t==='ping'&&Number.isFinite(m.n))return p.send({t:'pong',n:m.n})
    if(m.t==='chat'){
      const text=clean(m.text,140)
      if(!['team','all'].includes(m.scope)||!text)return
      if(now<p.chatLimit){
        if(now-p.lastMsg>1800){p.send({t:'event',text:'Подождите немного перед отправкой'});p.lastMsg=now}
        return
      }
      p.chatLimit=now+850
      return this.broadcast(this.chat.post(p,m.scope,text),m.scope==='team'?p.team:null)
    }
    if(!p.hp)return
    if(m.t==='rideAck'){
      if(p.ackVehicle&&m.vehicle===p.ackVehicle){p.ackVehicle=0;p.ackUntil=0}
      return
    }
    if(m.t==='ride'||m.t==='seize')return requestRide(this,p,m,now)
    if(m.t==='exitRide')return leaveRide(this,p,now)
    if(m.t==='heal'&&Number.isFinite(m.amount)&&m.amount>0){
      // Food and treatment run on the client. Never accept absolute HP,
      // revival, or an unlimited stream of heals during a firefight.
      const budget=Math.min(60,(p.medicine??60)+Math.max(0,now-(p.treated??now))*.002)
      const heal=Math.min(budget,m.amount,100-p.hp)
      p.medicine=budget-heal;p.treated=now;p.hp+=heal
      if(heal+.01<m.amount)p.send({t:'event',text:'Лечение ограничено · дайте организму восстановиться'})
      return
    }
    if(m.t==='move')this.move(p,m,now)
    else if(m.t==='hurt'&&Number.isFinite(m.amount)&&m.amount>0&&now>=p.shieldUntil)
      this.damage(p,Math.min(100,m.amount),null,now)
    else if(m.t==='hit'||m.t==='fire')this.attack(p,m,now)
  }
  park(p,now){
    if(!p.car||!p.vehicle||!p.drop||p.room||nonCars.has(p.car))return
    if(this.parked.size>=48)this.parked.delete(this.parked.keys().next().value)
    const {x,z,y,yaw,car,paint}=p
    this.parked.set(p.vehicle,{until:now+90000,view:{id:p.vehicle,x,z,y,yaw,car,paint}})
  }
  move(p,m,now){
    if(p.ridingWith||now<p.ackUntil)return
    const {x,z,y=0,yaw,room='',car='',speed=0,paint=0,anim='idle'}=m
    const weapon=weaponId(m.weapon??0)
    if(![x,z,y,yaw,speed].every(Number.isFinite)||!weapon||Math.abs(yaw)>1e8||Math.abs(y)>140||
        Math.abs(speed)>130||!running.has(anim)||typeof room!=='string'||!/^([0-9]{1,6}(:-?[0-9]{1,5}(?::[st]|:[0-9]{1,3})?)?)?$/.test(room)||
        typeof car!=='string'||!/^[a-zA-Z0-9._-]{0,40}$/.test(car)||!Number.isInteger(paint)||paint<0||paint>0xffffff)return
    const correct=()=>{
      if(now>=p.correctAt){p.correctAt=now+400;p.send({t:'correct',x:p.x,z:p.z,yaw:p.yaw})}
    }
    // A movement still in transit while the spawn snapshot was emitted
    // belongs to the old life, and must not teleport the respawned player.
    if(!p.initial&&now-p.born<750&&(room!==p.room||dist(p,m)>12))return
    const {left,right,top,bottom}=this.world.extent
    if(x<left-10||x>right+10||z<top-10||z>bottom+10)return correct()
    // Token bucket allows legitimate network jitter, but not a series
    // of small teleports made by increasing the input packet rate.
    const maxSpeed=car||p.car?104:16
    let allowance=Math.min(maxSpeed*2+5,p.allowance+Math.max(0,now-p.moved)*maxSpeed/1000)
    const d=dist(m,p)
    if(room!==p.room){
      if(!room&&p.outside&&dist(p.outside,m)>12){
        // Multi-entrance halls can exit at a different door. Only another
        // portal on the same building is a valid long-distance exit.
        const b=p.outside.building
        if(!b?.doors?.some(d=>dist(d,m)<=10))return correct()
      }
      if(!p.room){
        const door=this.world.doors?.[Number(room.split(':')[0])]
        p.outside={x:p.x,z:p.z,yaw:p.yaw,building:door&&door.b?.doors.some(d=>dist(d,p)<14)?door.b:null}
      }
      allowance=4
    }else{
      const transition=!!p.car!==!!car
      if(d>allowance+(transition?6:0))return correct()
      allowance=Math.max(0,allowance-d)
    }
    const id=Number.isSafeInteger(m.vehicle)&&m.vehicle>0&&m.vehicle<=0x7fffffff?m.vehicle:0
    const flags=vehicleFlags(m)
    if(p.riders&&(!flags.share||p.car!==car||(id&&id!==p.vehicle)||p.ridingCab!==flags.ridingCab||
      p.transitRider!==flags.transitRider||p.routeNumber!==flags.routeNumber||p.shortBus!==flags.shortBus))
      releaseRiders(this,p,now)
    if(car&&!p.car){
      const parked=this.parked.get(id)?.view
      if((!parked&&id>=1000000)||Array.from(this.players.values()).some(q=>id&&q.vehicle===id)||
        (parked&&(dist(parked,p)>9||parked.car!==car))){
        if(!p.takenAt||now>=p.takenAt){
          p.send({t:'taken',vehicle:id})
          p.takenAt=now+750
        }
        return
      }
      p.vehicle=id||this.nextCar++
      this.parked.delete(id)
    }else if(!car&&p.car){
      this.park(p,now)
      p.vehicle=0
    }
    Object.assign(p,flags,{x,z,y,yaw,room,car,speed,paint,anim,weapon,aim:!!m.aim,drop:!!m.drop,moved:now,allowance})
    if(p.riders)follow(p,now)
  }
  clear(a,b){
    if(a.room||b.room)return a.room===b.room
    const y0=(a.y??this.world.floor(a.x,a.z))+1.35,y1=(b.y??this.world.floor(b.x,b.z))+1.05
    const steps=Math.ceil(dist(a,b)/.45)
    for(let i=1;i<steps;i++){
      const t=i/steps
      if(this.world.solid(a.x+(b.x-a.x)*t,y0+(y1-y0)*t,a.z+(b.z-a.z)*t))return false
    }
    return true
  }
  attack(p,m,now){
    if(p.ridingWith||now<p.ackUntil||p.next>now||(!p.initial&&now-p.born<350))return
    const car=m.weapon==='car'
    const id=weaponId(m.weapon)
    if(car?(!p.car||Math.abs(p.speed)<5):(!id||p.weapon!==id||p.car))return
    const w=car?{reach:4.85,delay:1.5,damage:Math.min(95,Math.abs(p.speed)*3.2)}:this.weapons[id]
    if(!w||w.kind==='throw')return
    p.next=now+w.delay*930
    p.fireAt=now
    p.shot=(p.shot+1)%256
    p.shieldUntil=0
    if(w.kind==='gun'&&!p.room&&p.wantedUntil<=now){
      // Only a shooter's own accepted shot may incriminate them. A
      // bystander on another browser cannot put a player on the wanted list.
      if(m.witness===true&&!p.callAt)p.callAt=now+1950
      for(const q of this.players.values()){
        if(q.team===p.team||!q.hp||q.room||this.weapons[q.weapon]?.kind!=='gun'||now-q.fireAt>2500||dist(p,q)>90)continue
        p.wantedUntil=q.wantedUntil=now+38000
        this.patrols.dispatch(p,now)
        break
      }
    }
    const target=m.t==='hit'&&Number.isSafeInteger(m.id)&&(m.id<0?this.patrols.units.get(m.id):this.players.get(m.id))
    if(!target||target===p||!target.hp||target.ready>now||p.room!==target.room||now<target.shieldUntil)return
    if(car&&target.ridingWith===p.id)return
    const d=dist(p,target)
    const direction=(Math.sin(p.yaw)*(target.x-p.x)-Math.cos(p.yaw)*(target.z-p.z))/Math.max(.001,d)
    const melee=w.kind==='melee'
    const dy=(target.y??this.world.floor(target.x,target.z))-p.y
    if(d>w.reach+.45||Math.abs(dy)>(melee||car?2.45:3+d*1.6))return
    if(d>.5&&(car?Math.abs(direction)<.56:direction<Math.cos(melee?1.18:.09+Math.atan2(target.car?1.7:1,d))))return
    if(!this.clear(p,target))return
    const amount=id==='2'?w.damage*Math.max(.25,1-d*.022):w.damage
    if(!melee&&!car&&!p.room){
      p.wantedUntil=now+38000
      this.patrols.dispatch(p,now)
    }
    this.damage(target,Math.round(amount),p,now)
  }
  damage(p,amount,source,now){
    if(!p.hp||now<p.shieldUntil)return
    const loss=Math.min(p.hp,amount)
    p.hp-=loss
    if(source?.id>0)source.send({t:'impact',id:p.id,amount:loss})
    if(p.id<0){
      if(!p.hp)this.patrols.kill(p,now)
      return
    }
    p.send({t:'damage',amount:loss,id:source?.id||0})
    if(p.hp>0)return
    leaveRide(this,p,now)
    releaseRiders(this,p,now)
    this.park(p,now)
    Object.assign(p,vehicleFlags({}),{car:'',vehicle:0})
    delete p.profile.location
    p.respawn=now+5000
    p.wantedUntil=0
    p.profile.deaths++
    if(source?.id>0){
      const teamKill=p.team===source.team
      if(!teamKill)source.profile.kills++
      const delta=teamKill?-10:5
      source.profile.rep+=delta
      this.event(source.name+' → '+p.name+' · '+(delta>0?'+':'')+delta+' респекта')
    }else if(source)this.event('Патруль остановил игрока '+p.name)
    this.mark()
  }
  tick(now=Date.now()){
    const dt=Math.max(0,Math.min(.5,(now-this.last)/1000))
    this.now=this.last=now
    this.sequence++
    for(const p of this.players.values()){
      if(!p.hp&&now>=p.respawn)this.spawn(p,now)
      if(p.hp&&now>=p.saveAt){
        this.remember(p)
        p.saveAt=now+15000
      }
    }
    for(const p of this.players.values())if(p.callAt&&now>=p.callAt){
      p.callAt=0
      if(!p.hp||p.room||p.wantedUntil>now)continue
      p.wantedUntil=now+24000
      this.patrols.dispatch(p,now,1)
    }
    this.patrols.tick(now,dt)
    for(const [id,car] of this.parked)if(now>=car.until)this.parked.delete(id)
    this.hot=Math.floor(now/300000)%this.zones.length
    for(let i=0;i<this.zones.length;i++){
      const zone=this.zones[i]
      zone.hot=i===this.hot
      const present={r:[],s:[]}
      for(const p of this.players.values()){
        if(!p.hp||p.room||now-p.moved>5000||Math.abs(p.y-this.world.floor(zone.x,zone.z))>7||
           now<p.shieldUntil||dist(p,zone)>zone.radius)continue
        present[p.team].push(p)
      }
      const n=present.r.length-present.s.length
      const leader=n>0?'r':n<0?'s':''
      // The leading side needs 15 seconds solo. Defenders erase enemy
      // progress; equally matched gangs contest the point without progress.
      if(leader&&leader!==zone.owner){
        zone.value+=Math.sign(n)*dt*Math.min(2,1+(Math.abs(n)-1)*.35)/15
        if(Math.abs(zone.value)>=1-1e-8){
          zone.owner=this.data.owners[zone.id]=leader
          zone.value=0;zone.pay=now+15000
          const reward=zone.hot?20:10
          for(const p of present[leader])p.profile.rep+=reward
          this.event((leader==='r'?'Ремзавод':'Сомбатхей')+' захватывает «'+zone.name+'» · +'+reward+' респекта')
          this.mark()
        }
      }else if(leader||(!present.r.length&&!present.s.length)){
        zone.value=Math.sign(zone.value)*Math.max(0,Math.abs(zone.value)-dt*(leader?.15:.04))
      }
      if(now>=zone.pay){
        zone.pay=now+15000
        if(zone.owner&&this.players.size){
          this.data.scores[zone.owner]+=zone.hot?2:1
          this.mark()
        }
      }
    }
  }
  state(now=this.now){
    return {t:'state',seq:this.sequence,...clock(now,this.start),scores:{...this.data.scores},
      cars:Array.from(this.parked.values(),c=>c.view),
      zones:this.zones.map(z=>({id:z.id,owner:z.owner,hot:z.hot,capture:z.value>0?'r':z.value<0?'s':'',
        progress:Math.floor(Math.abs(z.value)*100)})),
      players:Array.from(this.players.values(),p=>({
        id:p.id,name:p.name,team:p.team,x:round(p.x),z:round(p.z),y:round(p.y),yaw:Math.round(p.yaw*1000)/1000,
        room:p.room,car:p.car,vehicle:p.vehicle,ridingCab:p.ridingCab||undefined,paint:p.paint,weapon:p.weapon,aim:p.aim,speed:round(p.speed),anim:p.anim,
        ridingWith:p.ridingWith||undefined,seat:p.seat||undefined,share:p.share||undefined,
        transitRider:p.transitRider||undefined,routeNumber:p.routeNumber,shortBus:p.shortBus,
        hp:Math.ceil(p.hp),rep:p.profile.rep,kills:p.profile.kills,deaths:p.profile.deaths,
        fire:now-p.fireAt<180,shot:p.shot,shield:now<p.shieldUntil,dead:p.hp<=0,wanted:now<p.wantedUntil?3:0
      })),cops:this.patrols.view(now)}
  }
}
