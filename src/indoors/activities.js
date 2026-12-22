import {queue} from './queue.js'

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)

// Work cycles are deliberately different in length. Phases have a short
// neutral interval so actions can hand over without snapping the wrists.
const service={
  cafe:['wipe','brew','listen','pour','inspect'],
  bar:['pour','inspect','wipe','listen','brew'],
  bank:['type','read','listen','write','type'],
  pharmacy:['type','inspect','scan','listen'],
  medical:['write','listen','type','read'],
  government:['read','write','type','stamp'],
  parcel:['inspect','scan','type','parcel'],
  grocery:['scan','type','inspect','scan'],
  bakery:['wipe','inspect','brew','pack'],
  electronics:['inspect','type','explain','inspect'],
  bridal:['read','explain','write','measure'],
  clothes:['measure','type','inspect','pack'],
  books:['read','inspect','type','read'],
  florist:['wrap','measure','wrap','inspect'],
  gallery:['read','explain','write','type'],
  temple:['read','listen','read'],
  photo:['type','photo','inspect','write'],
  hotel:['type','inspect','write','explain'],
  salon:['type','read','explain','inspect','write'],
  theatre:['type','listen','scan','explain'],
  garage:['tool','inspect','wipe','type'],
  hardware:['measure','explain','type','inspect','write'],
  furniture:['write','measure','type','explain','read'],
}
for(const c of ['dairy','deli','produce','cosmetics','fuel','drinks','retail'])service[c]=service.grocery
for(const c of ['station','education','police','office'])service[c]=service.government

const desk=['type','inspect','listen','write']
const counterGuest=['listen','read','listen','check']
// Guests share a table clock. A remark from one receives a nod or answer
// from the other, and no-one talks while raising a cup to their own lips.
const dining=[
  [3.77,'chat','listen'],[3.18,'listen','chat'],[4.15,'sip','eat'],[3.67,'listen','chat'],
  [4.52,'eat','sip'],[3.12,'chat','listen'],[4.35,'eat','chat'],[4.02,'chat','eat']
]
const visitLength=dining.reduce((sum,row)=>sum+row[0],0)
const media={portrait:['type','read','inspect','write'],radio:['read','type','explain','write'],
  television:['read','type','explain','write'],cooking:['inspect','pour','wipe','explain'],
  print:['read','inspect','pack','type'],library:['read','write','stamp','read','explain']}
const readers=['read','read','listen','write','read']
const lessons={type:['listen','type','type','listen','chat','type'],write:['listen','write','listen','chat','write','listen'],seminar:['listen','chat','listen','read','listen']}
const programs=['read','listen','read','check']
const waiter=['check','read','listen','check','listen']
const durations={type:3.71,write:3.83,inspect:3.34,scan:2.79,read:4.89,pour:3.22,brew:2.98,listen:2.26,chat:3.05,
  eat:3.78,sip:3.62,wipe:3.31,explain:2.71,stamp:1.75,check:3.04,photo:4.14}
function begin(n,index,seed){
  const shift=((seed+37*index+13*n.variant)>>>0)%131
  n.task={inside:true,kind:'idle',phase:0,weight:0,talking:false,
    clock:(shift*.181)%9.163,turn:index+shift%5,tempo:.912+(shift%11)*.016,side:shift%2?1:-1}
}
function act(task,kind,t){
  if(kind!==task.kind&&task.weight>0){
    task.weight=Math.max(0,task.weight-task.step*5.4)
    task.talking=false
    return
  }
  task.kind=kind
  task.phase=clamp(t)
  task.weight=Math.min(task.weight+task.step*4.76,smooth(t/.157)*smooth((1-t)/.179))
  task.talking=(kind==='chat'||kind==='explain')&&task.weight>.55
}
function loop(n,kinds,dt){
  const a=n.task
  a.clock+=dt*a.tempo
  const i=a.turn%kinds.length
  const kind=kinds[i],d=durations[kind]||3.369
  if(a.clock>d+.38){
    a.turn++
    a.clock=0
    a.side=a.turn%2?1:-1
  }
  act(a,kind,a.clock/d)
}
function fade(n,dt){
  const a=n.task
  if(!a)return
  a.weight=Math.max(0,a.weight-dt*4.137)
  a.talking=false
  if(!a.weight){
    a.kind='idle'
    a.clock=0
  }
}
function stop(n){
  if(n.task){
    n.task.weight=0
    n.task.talking=false
    n.task.kind='idle'
  }
}

function seatedLife(room,n,player,t,dt){
  if(n.diningDani)return
  const r=n.task,near=distance(n,player)<1.894
  if(n.trip){fade(n,dt);return}
  if(n.stationGuest){
    if(n.speaking||near){
      n.headPitch=.112+.035*Math.sin(t*2.7+n.phase)
      if(n.speaking)n.glance=.32+.044*Math.sin(t*2.128+n.phase)
      act(r,n.speaking?'chat':'listen',(t%3.03)/3.03)
      return
    }
    n.headPitch=0
  }
  if(n.runner){
    n.speed=2.416+.183*Math.sin(t*.737)
    n.headPitch=-.067-.046*Math.cos(t*1.268)
    n.glance=.061*Math.sin(t*.92)
    return
  }
  if(n.cheer){
    n.respond=Math.max(0,(n.respond||0)-dt)
    const playing=n.respond>0
    const phase=1-n.respond/1.81
    n.headPitch=playing?.046+(n.outcome>0?.083:-.126)*Math.sin(phase*Math.PI):.09*Math.sin(t*.88+n.phase)
    if(!near)n.glance=.184*Math.cos(t*.667)-n.z*.053
    act(r,playing&&n.outcome>0?'clap':'listen',playing?phase:(t%4.608)/4.608)
    return
  }
  if(n.till){
    r.top=.931
    loop(n,service.grocery,dt)
    n.headPitch=-.133+.078*Math.sin(t*.92+n.phase)
    return
  }
  if(n.classmate){
    r.top=n.classmate==='type'?.789:.799
    loop(n,lessons[n.classmate],dt)
    const down=(r.kind==='type'||r.kind==='write'||r.kind==='read')?r.weight:0
    n.headPitch=.073+.025*Math.sin(t*.92+n.phase)-down*.281
    n.glance=(1-down)*(-Math.sign(n.x)*.264+.053*Math.sin(t*.811+n.phase))
    return
  }
  if(n.styleVisitor){
    n.headPitch=-.086+.024*Math.sin(t*.991)
    n.glance=.064*Math.sin(t*.752+n.phase)
    return
  }
  if(n.manicure){
    const phase=t%11.447
    const holding=n.manicure==='stylist'
    if(phase<6.103){
      act(r,holding?'write':'listen',phase/6.103)
      n.headPitch=holding?-.048:-.378
    }else{
      const ask=phase<8.811
      act(r,ask===holding?'chat':'listen',ask?(phase-6.103)/2.708:(phase-8.811)/2.636)
      n.headPitch=-.068
    }
    n.glance=.045*Math.sin(t*.843+n.phase)
    return
  }
  if(room.screen){
    n.headPitch=.162+.058*Math.sin(t*.647+n.phase)
    n.glance=-Math.sign(n.x)*.235+.044*Math.sin(t*.718+n.phase)
    return
  }
  if(n.sitter){
    // The subject faces the working photographer through the fixed seat.
    n.headPitch=.139+.028*Math.sin(t*.937)
    n.glance=.067*Math.sin(t*.92)
    return
  }
  if(n.broadcast){
    const turn=(t+2.01)%8.2
    const active=(turn<4.1)===(n.broadcast===1)
    n.glance=-n.broadcast*(active?.079:.266)
    act(r,active?'chat':'listen',(turn%4.1)/4.1)
    return
  }
  if(n.table){
    let moment=(t+Math.abs(n.x)*.711+Math.abs(room.door.id||0)%19)%visitLength
    for(const row of dining){
      if(moment<row[0]){
        let next=row[n.table.side>0?1:2]
        if(next==='eat'&&n.table.snack)next=n.table.side>0?'check':'listen'
        act(r,next,moment/row[0])
        break
      }
      moment-=row[0]
    }
    if(near)n.glance*=r.kind==='sip'||r.kind==='eat'?.12:.71
    else n.glance=(r.kind==='chat'?.032:.091)*Math.sin(t*.824+n.phase)
    return
  }
  if(n.phone){fade(n,dt);return}
  loop(n,n.program?programs:n.reader?readers:waiter,dt)
}

function attendee(room,n,dt,time){
  const task=n.task
  if(n.job==='customer'){
    task.top=.981
    loop(n,['explain','check','pay','accept','read','inspect'],dt)
    n.headPitch=task.kind==='read'?-.163:-.069+.06*Math.cos(time+n.phase)
    n.glance=.184*Math.sin(.527*time+n.phase)
    return
  }
  if(n.job==='mechanic'){
    task.top=.963
    loop(n,['type','check','wipe','type','listen'],dt)
    n.glance=.09*Math.sin(time*.886)
    n.headPitch=task.kind==='listen'?.019:-.154
    return
  }
  if(n.job==='server'){
    if(task.kind!=='serve')loop(n,['listen','check','listen'],dt)
    return
  }
  if(n.job==='outlet'){
    task.top=1.09
    loop(n,['wipe','listen','type','inspect'],dt)
    n.glance=.064*Math.sin(time+n.variant)
    return
  }
  if(n.job==='dancer'){
    const track=room.track
    n.respond=Math.max(0,(n.respond||0)-dt)
    if(n.respond>0)act(task,'clap',1-n.respond/1.81)
    else{
      task.kind='dance'
      task.beat=track.seconds*track.bpm/60+n.danceDelay+n.danceShift
      task.weight=Math.min(1,task.weight+dt*2.9)
      task.energy=n.danceShift?.72:.895
      task.talking=false
    }
    n.glance=.119*Math.sin(time*.873)
    return
  }
  if(n.job==='coach'){
    n.respond=Math.max(0,(n.respond||0)-dt)
    n.headPitch=.062*Math.cos(time*.918)
    n.glance=.177*Math.sin(time*.712)
    if(n.respond>0)act(task,n.outcome>0?'clap':'explain',1-n.respond/1.81)
    else loop(n,['listen','check','explain','listen'],dt)
    return
  }
  if(n.job==='presenter'){
    const phase=time%13.622
    n.glance=.265*Math.sin(phase*.92)
    n.headPitch=-.134+.054*Math.sin(time*.919)
    if(phase<5.49)act(task,'explain',phase/5.49)
    else if(phase<9.21)act(task,'listen',(phase-5.49)/3.72)
    else act(task,'read',(phase-9.21)/4.412)
    return
  }
  if(n.job==='sampler'){
    const timer=(time+n.offset)%12.433
    n.glance=.037*Math.sin(time)
    if(timer<4.579)act(task,'scent',timer/4.579)
    else if(timer<9.017)act(task,'inspect',(timer-4.579)/4.438)
    else act(task,'browse',(timer-9.017)/3.416)
    return
  }
  if(n.job==='cheesemaker'||n.job==='student'){
    const timer=time%13.22
    const host=n.job==='cheesemaker'
    task.stir=host
    n.glance=timer<7.683?.119*Math.sin(timer*.86):host?.103:-.133
    n.headPitch=host?-.051:timer<7.683?-.234:-.068
    if(timer<7.683)act(task,host?'tool':'listen',timer/7.683)
    else if(timer<10.409)act(task,host?'explain':'listen',(timer-7.683)/2.726)
    else act(task,host?'listen':'chat',(timer-10.409)/2.811)
    return
  }
  if(n.job==='barber'){
    const timer=time%9.129
    task.clipper=true
    n.glance=-.063*Math.cos(time*.945)
    if(timer<6.616)act(task,'tool',timer/6.616)
    else act(task,'listen',(timer-6.616)/2.513)
    return
  }
  if(n.job==='skyline'){
    const timer=time%12.24
    n.glance=timer<4.96?0:.191*Math.sin((timer-4.96)*.85)
    n.headPitch=-.047-.025*Math.sin(timer*.529)
    if(timer<4.96)act(task,'photo',timer/4.96)
    else if(timer<9.78)act(task,'check',(timer-4.96)/4.82)
    else act(task,'listen',(timer-9.78)/2.46)
    return
  }
  if(n.job==='portrait'){
    const timer=time%10.67
    n.glance=0
    n.headPitch=-.117
    if(timer<5.96)act(task,'photo',timer/5.96)
    else if(timer<8.95)act(task,'explain',(timer-5.96)/2.99)
    else act(task,'listen',(timer-8.95)/1.72)
    return
  }
  if(n.job==='cook'){
    task.top=.945
    const p=time%8.79
    if(p<3.86)act(task,'wipe',p/3.86)
    else act(task,'pour',(p-3.86)/4.93)
    return
  }
  if(n.speed>.086){
    fade(n,dt)
    task.stepDelay=.48
    return
  }
  task.stepDelay=Math.max(0,(task.stepDelay||0)-dt)
  if(task.stepDelay){fade(n,dt);return}
  if(n.queueIndex!==undefined){
    const q=room.queue
    if(q.front===n){
      const t=q.phase
      if(t<.352)act(task,'explain',t/.352)
      else if(t<.73)act(task,'pay',(t-.352)/.378)
      else act(task,'accept',(t-.73)/.27)
    }else if(!n.queueIndex&&q.stage==='check')act(task,'read',q.phase)
    else loop(n,counterGuest,dt)
    return
  }
  // An idle shopper at the shelf end pauses to look and consider an item.
  if(n.hi-n.lo>.41&&n.wait<.525){fade(n,dt);return}
  if(!task.shelf){
    task.shelf=n.side*n.x>=(n.hi+n.lo)*.5
      ? room.shop.category==='books'?['read','inspect','browse']:['browse','inspect','check']
      : room.shop.category==='gallery'?['explain','listen']:['listen','check','inspect']
  }
  loop(n,task.shelf,dt)
  if(task.kind==='browse'||task.kind==='inspect')n.glance+=.096*Math.cos(time+n.variant)
}

export function activities(room,seed){
  const {clerk,waiting,visitors,profile,shop}=room
  const line=room.queue=profile?.hyper?undefined:queue(room,seed)
  const civil=profile?.code==='med50'||profile?.code==='dorm'
  const tasks=civil?service.government:media[profile?.mode]||service[shop.category]||desk
  begin(clerk,0,seed)
  clerk.task.key=shop.category==='hotel'
  clerk.task.top=profile?.code==='med50'?1.023:profile?.family==='inn'||profile?.lounge?1.011:1.023
  for(let i=0;i<visitors.length;i++)begin(visitors[i],i+1,seed)
  for(let i=0;i<waiting.length;i++)begin(waiting[i],i+6,seed)
  let response=0
  const qTurn=line?.side||1
  function purchase(){
    response=2.544
    clerk.task.side=qTurn
  }
  function alarm(){
    response=0
    stop(clerk)
    for(const n of visitors)stop(n)
    for(const n of waiting)stop(n)
  }
  function update(dt,time,p,upstairs){
    response=Math.max(0,response-dt)
    const close=!upstairs&&distance(p,room.counter)<1.274
    if(line)line.update(dt,p,!!response)
    const customer=line?.front
    const a=clerk.task
    a.step=dt
    const guest=(response>0||close)?p:customer
    const shifted=guest===p||guest===customer&&!!customer
    const to=guest||p
    const span=distance(to,clerk)
    const relative=upstairs||!shifted&&span>5.268?.091*Math.sin(time*.874+a.turn):wrap(bearing(clerk,to)-Math.PI)
    const deskFacing=a.kind==='stamp'||a.kind==='write'||a.kind==='type'||a.kind==='wipe'
    const direction=Math.PI+(deskFacing&&!close?.06:1)*Math.max(-.748,Math.min(.748,.587*relative))
    const turn=Math.min(1,dt*4.03)
    clerk.yaw+=wrap(direction-clerk.yaw)*turn
    const view=Math.max(-.531,Math.min(.531,.445*relative))
    clerk.glance=(clerk.glance||0)+(view-(clerk.glance||0))*turn
    if(response>0)act(a,'offer',1-response/2.544)
    else if(clerk.speaking)fade(clerk,dt)
    else if(customer){
      const step=line.phase
      a.side=line.side
      if(step<.414)act(a,'listen',step/.414)
      else if(step<.764)act(a,tasks.includes('scan')?'scan':'type',(step-.414)/.35)
      else act(a,'offer',(step-.764)/.236)
    }else if(close&&!clerk.speaking)loop(clerk,['listen','explain','type'],dt)
    else loop(clerk,tasks,dt)
    for(const n of visitors){
      n.task.step=dt
      if(n.speaking)fade(n,dt)
      else attendee(room,n,dt,time)
    }
    for(const n of waiting){
      n.task.step=dt
      seatedLife(room,n,p,time,dt)
    }
  }
  return {purchase,alarm,update}
}
