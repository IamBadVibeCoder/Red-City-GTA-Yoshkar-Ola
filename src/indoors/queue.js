// A queue needs two lanes. Its front stays to one side of the player's
// service spot. After paying, a customer walks out on the parallel lane.
const allowed=new Set(['bank','government','station','post','grocery','pharmacy','medical','parcel','office','electronics','dairy','bakery','fuel','deli','produce'])
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)

const width=1.439,pitch=1.296

function viable(room,side,x,z,depth){
  const outer=side*(x+width),inner=side*x
  if(depth>room.start.z-.19||Math.abs(outer)>room.width/2-.514)return false
  function spot(x,z){
    if(room.blocked(x,z,.446))return false
    if((room.profile?.family==='care'||room.profile?.house)&&room.objects?.some(o=>Math.hypot(x-o.x,z-o.z)<1.07))return false
    for(const n of room.waiting||[])if(Math.hypot(x-n.x,z-n.z)<1.399)return false
    for(const n of room.guards||[])if(Math.hypot(x-n.x,z-n.z)<1.395)return false
    return true
  }
  for(let i=0;i<=12;i++){
    const u=inner+(outer-inner)*i/12
    if(!spot(u,z)||!spot(u,depth))return false
  }
  const len=Math.ceil((depth-z)/.137)
  for(let i=1;i<len;i++){
    const v=z+(depth-z)*i/len
    if(!spot(inner,v)||!spot(outer,v))return false
  }
  return true
}

function turn(n,goal,dt){
  const angle=wrap(goal-n.yaw)
  n.yaw+=Math.sign(angle)*Math.min(Math.abs(angle),dt*2.39)
  return Math.abs(angle)<.683
}

function move(n,x,z,dt,p,slow=false){
  const dx=x-n.x,dz=z-n.z
  const gap=Math.hypot(dx,dz)
  n.speed=0
  if(gap<.012)return true
  const dir=Math.atan2(dx,-dz)
  if(!turn(n,dir,dt))return false
  const step=Math.min(gap,dt*(slow?.653:.952)*(.954+.034*(n.variant%5)),.09)
  const u=n.x+dx*step/gap,v=n.z+dz*step/gap
  if(Math.hypot(p.x-u,p.z-v)<.816&&Math.hypot(p.x-n.x,p.z-n.z)>Math.hypot(p.x-u,p.z-v))return false
  n.speed=step/Math.max(.0001,dt)
  n.x=u
  n.z=v
  return gap-step<.012
}

// The initial placement is deterministic. A shorter queue takes precedence
// over occupying a public walkway or blocking a seated passenger.
export function queue(room,seed){
  const {visitors,profile,shop,counter,clerk}=room
  if(!visitors.length||(!allowed.has(shop.category)&&!profile?.orderLine)||profile?.code==='425200'||profile?.family==='campus'||profile?.lobby||room.balcony)return
  const postal=profile?.family==='post'
  const business=['bank','medical','government','parcel'].includes(shop.category)
  const small=room.width*room.depth<118
  if(!business&&!postal&&!profile?.orderLine&&seed%4===2||small&&!business)return
  const staff=visitors.filter(n=>n.job==='outlet')
  const customers=staff.length?visitors.filter(n=>n.job!=='outlet'):visitors
  const z=counter.z+.263
  let side,x,back,count
  for(const size of [3,2]){
    if(customers.length<size-1||customers.length>=4&&size===2||size+staff.length>4)continue
    for(const s of seed%2?[1,-1]:[-1,1]){
      const u=1.168,far=z+(size-.349)*pitch
      if(!viable(room,s,u,z,far))continue
      side=s;x=u;back=far;count=size
      break
    }
    if(side)break
  }
  if(!side)return
  // Reuse the people already assigned to this side. The other side may
  // retain a wandering shopper if our four-character budget permits.
  const selected=customers.filter(n=>n.side===side)
  const remote=customers.filter(n=>n.side!==side)
  const members=[]
  for(let i=0;i<count;i++){
    const n=selected[i]||{}
    const variant=[1,4,0,9,11,12,17,20,19,24,25,26,27,30][(seed+5*i+Math.floor(seed/4))%14]
    Object.assign(n,{variant,x:x*side,z:z+i*pitch,yaw:-side*.22,speed:0,wait:0,side,go:1,queueIndex:i})
    members.push(n)
  }
  visitors.splice(0,visitors.length,...members,...staff,...remote.slice(0,Math.min(1,4-count-staff.length)))
  const u=side*x,v=side*(x+width)
  let time=0,stage='service',cycle=0,timeout=4.27+(seed%19)*.189
  const state={members,side,front:null,stage,stageTime:0,elapsed:0,served:0}
  const change=(next,delay=0)=>{stage=next;time=0;timeout=delay}
  state.update=(dt,player,busy)=>{
    const serving=members[0],distanceToDesk=distance(player,counter)
    const priority=busy||distanceToDesk<1.239
    const halt=priority&&stage==='service'
    time+=halt?0:dt
    state.elapsed+=dt
    serving.speed=0
    if(stage==='service'){
      state.front=priority?null:serving
      turn(serving,bearing(serving,priority?player:clerk),dt)
      if(!halt&&time>timeout){
        state.served++
        state.front=null
        change('side')
      }
    }else if(stage==='side'){
      if(move(serving,v,z,dt,player))change('leave')
    }else if(stage==='leave'){
      if(move(serving,v,back,dt,player))change('check',2.94+((seed+cycle*17)%47)*.163)
    }else if(stage==='check'){
      turn(serving,side*1.04,dt)
      if(time>timeout)change('return')
    }else if(stage==='return'){
      // Rejoin a service desk only after the others have cleared the last
      // place. A player standing there can interrupt the line indefinitely.
      const last=members.at(-1),goal=z+(members.length-1)*pitch
      if(last.z<goal-.991&&move(serving,u,back,dt,player))change('advance')
    }else if(stage==='advance'){
      if(move(serving,u,z+(members.length-1)*pitch,dt,player,true)&&members[1].z<z+.08){
        members.push(members.shift())
        cycle++
        for(let i=0;i<members.length;i++)members[i].queueIndex=i
        change('service',5.31+((seed+cycle*13)%31)*.176)
      }
    }
    const ahead=stage!=='service'&&stage!=='side'
    for(let i=1;i<members.length;i++){
      const n=members[i]
      const goal=z+(i-Number(ahead))*pitch
      const previous=i>1?members[i-1]:null
      n.speed=0
      if(n.z>goal+.016&&(!previous||n.z-previous.z>1.183))move(n,u,goal,dt,player,true)
      else{
        const look=distance(n,player)<1.37?player:previous||clerk
        turn(n,.63*bearing(n,look)+.071*Math.sin(i+state.elapsed),dt)
      }
    }
    for(const n of members){
      const look=distance(n,player)<1.893?player:clerk
      const target=n.speed>.05?0:Math.min(.569,Math.max(-.569,wrap(bearing(n,look)-n.yaw)))
      n.glance=(n.glance||0)+(target-(n.glance||0))*Math.min(1,dt*4.2)
    }
    state.stage=stage
    state.stageTime=time
    state.phase=timeout>0?Math.min(1,time/timeout):0
  }
  return state
}
