import { phrase } from './lines.js'
import {activities} from './activities.js'

const wrap = a=>Math.atan2(Math.sin(a),Math.cos(a))
const clamp = (x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi))
const ease = t=>clamp(t)**2*(3-2*clamp(t))
const dist = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const bearing = (a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
const counterRole = {
  theatre:'Билетёр',gallery:'Сотрудник зала',bank:'Операционист',medical:'Регистратура',pharmacy:'Фармацевт',mall:'Справочная',bar:'Бармен',parcel:'Оператор',
  garage:'Мастер',government:'Администратор',station:'Касса',police:'Дежурный',office:'Администратор',
  salon:'Мастер',hotel:'Администратор',education:'Вахта',books:'Сотрудник зала',cafe:'Касса',
  hardware:'Консультант',furniture:'Консультант',
  gym:'Администратор',sauna:'Кассир',
}
const theatreVisitors=[0,1,4,3,8,9,12,11,16,17,20,19,24,25,26,27,30,29]
const exchanges = {
  mall:'trail', grocery:'receipt', pharmacy:'queue', bakery:'receipt', produce:'receipt',
  bank:'queue',parcel:'queue',station:'waiting',hotel:'trail',medical:'waiting',office:'waiting',cafe:'table',bar:'table',
}
const meals = new Set(['cafe','bar'])
const groceries = new Set(['grocery','produce','bakery','deli','dairy','pharmacy','drinks','cosmetics'])

// Find short, independent lanes between the actual rows of shelves. The main
// corridor and a wide space around the exit always stay clear, even on alarm.
function populate(room,seed){
  if(room.profile?.code==='old19')return []
  const {width:w,depth:d,blocked,counter,start,shop}=room
  if(room.profile?.coffeeHouse||room.profile?.route==='table'||['sport','stage','collections','night','motor','wash'].includes(room.profile?.family))return []
  const toy=room.profile?.family==='gifts'&&room.profile.mode==='toy'
  if(room.profile?.family==='sernur'||room.profile?.vendor==='sernur'||room.profile?.family==='campus')return []
  if(room.profile?.code==='425200')return [
    {x:2.08,z:counter.z+.18,lo:2,hi:2.2,side:1,yaw:0,variant:3,speed:0,go:1,wait:2},
    {x:-1.64,z:counter.z+1.29,lo:1.04,hi:2.43,side:-1,yaw:-.32,variant:0,speed:0,go:1,wait:1},
  ]
  const area=w*d
  const count=room.profile?.family==='parcel'&&d>8.5?1:area<78?0:area<155?1:area<330?2:area<605?3:4
  // Keep the cross-aisles between flights free. A customer who stops to
  // face the player on the landing can otherwise block the entire return.
  const walkBy=room.profile?.clearLandings?room.balcony?.flights.filter(a=>!a.from||!a.to):null
  const visitors=[]
  const front=start.z-.28, rear=counter.z+(room.mirror?2.54:.88)
  if(!count||front<=rear||shop.category==='temple')return visitors
  const step=.19
  const long=d>9.7
  const salon=room.profile?.family==='salon'
  const garage=room.profile?.kind==='workshop'||room.profile?.family==='fuel'
  const avoidObjects=room.profile?.sharedHall||garage||room.profile?.family==='care'||room.profile?.family==='value'||room.profile?.house||room.profile?.hyper
  const fuel=room.profile?.family==='fuel'
  const clearance=fuel?1.39:1.07
  for(let i=0;i<count;i++){
    const side=toy?-1:salon&&room.profile.mode!=='optician'?1:((i+seed)&1)?1:-1
    // Let the idle customer turn towards the actual cosmetics rack or
    // eyewear displays, keeping their route off the occupied work area.
    const preferred=salon?clamp(room.mirror?.163:-1.273,rear,front):fuel?rear:rear+(front-rear)*([.67,.27,.15,.78][i])
    let best=null,score=-Infinity
    // Try nearby cross-aisles before accepting a shorter lane.
    for(let dz=0;dz<Math.min(4,front-rear);dz+=step){
      for(const z of [preferred-dz,preferred+dz]){
        if(z<rear||z>front||visitors.some(n=>Math.abs(n.z-z)<1.36&&n.side===side))continue
        if(walkBy?.some(a=>z>a.end-3.11&&z<a.start+3.11))continue
        let lo=null
        const edge=Math.min(w/2-.59,long?6.7:4.7)
        for(let x=1.09;x<=edge+step;x+=step){
          if(x<edge&&!blocked(side*x,z,garage?.441:.397)&&!(avoidObjects&&room.objects?.some(o=>Math.hypot(side*x-o.x,z-o.z)<clearance))){
            lo??=x
            continue
          }
          if(lo===null)continue
          const hi=x-step
          const merit=Math.min(hi-lo,2.64)-.75*dz-.35*lo
          if(merit>score){best={lo,hi,z};score=merit}
          lo=null
        }
      }
      if(score>1.3||score>0&&dz>1.3)break
    }
    if(!best)continue
    const {lo,hi,z}=best
    const formal=room.balcony||room.profile?.family==='inn'||room.profile?.lounge||room.profile?.family==='salon'||room.profile?.family==='archive'||room.profile?.family==='care'
    const variant=formal?theatreVisitors[(seed+7*i+11)%theatreVisitors.length]:(seed+7*i+11)%24
    const along=.19+((seed*7+13*i)%6)*.11
    const x=side*(lo+along*(hi-lo))
    visitors.push({variant,x,z,yaw:side*.69,speed:0,side,lo,hi,go:1,wait:variant%3*.55,salon})
  }
  return visitors
}

function wander(n,p,dt,time){
  const gap=Math.abs((p.ground||0)-(n.ground||0))>.83?Infinity:dist(n,p)
  const sidestep=n.side*n.go
  const speed=.71+.048*(n.variant%7)
  let yaw=.073*Math.sin(time+n.variant)
  n.speed=0
  if(gap<1.09){
    yaw=bearing(n,p)
  }else if(n.wait>0||n.hi-n.lo<.6){
    n.wait-=dt
    yaw+=n.side*(n.salon&&n.go<0?1.52:.36)
  }else{
    yaw=Math.PI*.5*sidestep
    if(Math.abs(wrap(yaw-n.yaw))<.24){
      const x=clamp(n.x+speed*dt*sidestep,Math.min(n.side*n.lo,n.side*n.hi),Math.max(n.side*n.lo,n.side*n.hi))
      n.speed=Math.abs(x-n.x)/Math.max(.0001,dt)
      n.x=x
      if(Math.abs(x*n.side-(n.go>0?n.hi:n.lo))<.001){
        n.go=-n.go
        n.wait=1.7+(time*7+n.variant)%3.2
      }
    }
  }
  n.yaw+=wrap(yaw-n.yaw)*Math.min(1,dt*4.76)
  n.glance=gap<2.8?clamp(wrap(bearing(n,p)-n.yaw),-.64,.64):Math.sin(time*1.6+n.variant)*.166
}

export function invite(room,seed,waiting=[],hosts=[]){
  room.alarm=false
  const {clerk,shop}=room
  if(!clerk){
    room.visitors=[]
    room.react=()=>null
    room.update=(dt,player,minutes=720)=>{
      room.stepLight(minutes)
      return null
    }
    return
  }
  const cat=shop.category
  const uniform=['medical','pharmacy'].includes(cat)?2:
    ['bank','government','police','station','hotel','mall','office','education'].includes(cat)||room.profile?.family==='post'?1:0
  clerk.variant=uniform*8+(seed&1)
  if(['bakery','cafe','bar','deli','grocery','produce','dairy','fuel'].includes(cat)){
    clerk.apron=true
    clerk.variant+=8*((seed>>>5)%3)
  }
  clerk.clerkName=room.profile?.code==='dorm'?'Вахтёр':room.profile?.code==='parish'?'Служитель':counterRole[cat]||'Продавец'
  if(room.profile?.family==='media')clerk.clerkName=room.profile.mode==='print'?'Оператор':'Администратор'
  if(room.profile?.mode==='library')clerk.clerkName='Библиотекарь'
  if(room.profile?.family==='motor'){
    clerk.clerkName='Консультант'
    clerk.variant=8+(seed&1)
  }
  if(room.profile?.kind==='workshop'||room.profile?.family==='wash')clerk.variant=8+(seed&1)
  if(room.profile?.family==='campus')clerk.clerkName='Организатор'
  if(room.profile?.mode==='optician')clerk.clerkName='Консультант'
  else if(room.profile?.family==='salon')clerk.clerkName='Администратор'
  if(room.profile?.code==='old19'){
    clerk.variant=8
    clerk.clerkName='Смотритель'
  }
  const people=room.visitors=populate(room,seed)
  for(const n of hosts){
    const level=n.ground||0
    // A counter upstairs can extend behind the cashier on the lower floor.
    if(room.blocked(n.x,n.z,.365,level)||!level&&(n.z>=room.start.z||n.z<=room.counter.z))continue
    for(let i=people.length-1;i>=0;i--){
      if(Math.abs(level-(people[i].ground||0))>.83)continue
      if(Math.sign(n.x)===people[i].side&&Math.abs(n.z-people[i].z)<1.342)people.splice(i,1)
    }
    if(people.length===4)people.pop()
    people.unshift(n)
  }
  // Sit on the physical benches. The seat itself already blocks walking.
  // Seated travellers do not take part in the aisle navigation.
  const seated=room.waiting=waiting

  const life=activities(room,seed)
  const reaction=cat==='bank'?2:seed%3
  const delay=[2.15,2.67,3.10][reaction]
  let time=0,expires=-1,ready=false,greet=true,next=5.5+seed%5,index=0,bought=0
  function line(topic,n,i){
    return {...phrase(topic,n,i),actor:n}
  }
  room.react=(action,seller)=>{
    if(room.alarm)return null
    if(action==='served'){
      const waiter=people.find(n=>n.job==='server')
      return waiter?line('lunch',waiter,bought++):null
    }
    if(action==='buy'||action==='wait'){
      greet=false
      next=time+9
      if(action==='wait')return null
      if(seller){
        const attendant=people.find(n=>n.seller===seller)
        if(attendant)return line('lunch',attendant,bought++)
        return null
      }
      life.purchase()
      return line(meals.has(cat)?'lunch':groceries.has(cat)?'food':'bye',clerk,seed+bought++)
    }
    if(action==='fight'){
      room.alarm=true
      life.alarm()
      return line('alarm',clerk,room.guards?.length?0:2)
    }
    if(action!=='rob'||!shop.loot)return null
    room.alarm=true
    life.alarm()
    expires=time+delay
    for(const n of seated)if(n.runner)n.speed=0
    for(const n of people){n.speed=0;n.speaking=false}
    return line(reaction===2?'alarm':'all',clerk,Math.floor(seed/3))
  }

  room.update=(dt,player,minutes=720)=>{
    room.stepLight(minutes)
    time+=dt
    room.balcony?.focus?.(player)
    if(room.brawl||room.panic&&!room.alarm)return null
    for(const n of seated){
      if(n.diningDani)continue
      n.glance=Math.abs((player.ground||0)-(n.ground||0))<.84&&dist(n,player)<2.13?clamp(wrap(bearing(n,player)-n.yaw),-.71,.71):Math.sin(time*.72+n.phase)*.18
      if(room.alarm){n.phone=false;n.handsUp=ease((time+delay-expires)*2.34)}
    }
    const upstairs=room.balcony&&Math.abs(player.ground)>.83
    if(room.alarm){
      if(expires<0)life.alarm()
      const a=upstairs?0:wrap(bearing(clerk,player)-Math.PI)
      if(!(clerk.hp<=0))clerk.yaw=Math.PI+clamp(a*.57,-.78,.78)
      clerk.glance=clamp(a*.44,-.52,.52)
      const t=time+delay-expires
      clerk.handsUp=Math.max(room.intimidated||0,ease(t*3.1))
      if(reaction===1)clerk.crouch=ease((t-.72)*2.1)*.84
      if(reaction===2)clerk.handsUp*=1-.56*ease(t-.88)
      for(let i=0;i<people.length;i++){
        const n=people[i]
        if(n.hp<=0)continue
        n.yaw+=wrap(bearing(n,player)-n.yaw)*Math.min(1,dt*6.2)
        n.glance=0
        n.handsUp=ease((t-.062*i)*2.83)
        n.crouch=ease((t-.28-.067*i)*2.1)*((i+seed)%2?.45:1)
      }
      if(time>=expires&&!ready){
        ready=true
        return {leave:true}
      }
      return null
    }
    for(const n of people)if(n.queueIndex===undefined&&!n.job)wander(n,player,dt,time)
    else if(n.job==='customer'&&room.profile?.hyper){
      n.beltZ??=n.z
      const gap=player.z-n.beltZ
      const close=Math.abs(player.x-n.x)<.895&&Math.abs(gap)<1.36
      const target=n.beltZ+(close?(gap>0?-.423:.21):0)
      const z=n.z+clamp(target-n.z,-dt*.68,dt*.68)
      if(z<room.start.z&&!room.blocked(n.x,z,.369))n.z=z
    }
    life.update(dt,time,player,upstairs)
    if(upstairs)return null
    if(room.intimidated||room.guardPressure){greet=false;next=time+5;return null}
    if(!room.returnVisit&&greet&&time>.32&&dist(clerk,player)<6.65){
      greet=false
      next=Math.max(next,time+5.6)
      const themed=['mall','medical','grocery','cafe','bank'].includes(cat)
      const topic=themed&&seed%3?cat:minutes>1040||minutes<295?'evening':'hi'
      return line(topic,clerk,Math.floor(seed/5))
    }
    if(time<next)return null
    let guest=null,nearest=3.12
    for(const n of people){
      if(n.job==='dancer'||n.job==='server'||n.job==='outlet')continue
      const gap=dist(n,player)
      if(gap<nearest){nearest=gap;guest=n}
    }
    if(guest){
      next=time+22+seed%6
      const topic=nearest<1.04?'guest':exchanges[cat]
      if(topic){
        guest.wait=2.2
        return line(topic,guest,seed+index++)
      }
    }
    return null
  }
}
