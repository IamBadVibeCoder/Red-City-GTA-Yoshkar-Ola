import {phrase} from './indoors/lines.js'

// Local offsets are measured from the front edge of the serving hatch.
// The truck has a deep glass display and a small raised floor inside it.
const rosters=new WeakMap()
const hatch=d=>d.streetCounter||d
const sq=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const clamp=(a,b)=>Math.max(-b,Math.min(a,b))
export function attendants(g){
  if(rosters.has(g))return rosters.get(g)
  const list=[]
  for(const d of g.world.doors){
    if(!d.foodTruck&&!d.streetCounter)continue
    const a=hatch(d),truck=d.foodTruck,u=truck?.38:-.26,v=truck?1.24:.70
    const x=a.x+a.nz*u-a.nx*v,z=a.z-a.nx*u-a.nz*v
    const yaw=Math.atan2(a.nx,-a.nz)
    list.push({x,z,ground:truck?.10:0,yaw,homeYaw:yaw,speed:0,hp:100,window:d,
      variant:d.shawarma65?6:truck?17:({1422:25,2082:24,2473:8,2476:16,2480:1,2488:9,2490:0})[d.id]??d.id%24,
      apron:true,clerkName:'Продавец',bought:0,gave:-8,glance:0,
      task:{inside:true,kind:'inspect',side:1,phase:0,weight:0}})
  }
  rosters.set(g,list)
  return list
}
export function underFire(g,d){
  const shot=g.life?.shots
  return !!shot&&shot.until>g.life.time&&sq(shot,hatch(d))<29**2
}
export function receipt(g,d){
  if(!g.line)return
  const n=attendants(g).find(n=>n.window===d)
  if(!n)return
  n.gave=g.t
  if(g.dialogue||g.subtitle?.end>g.t&&n.speaksUntil!==g.subtitle.end)return
  const line=phrase('lunch',n,++n.bought)
  g.line(n,{...line,speaker:n.clerkName})
}
export function behindGlass(g,dt,add){
  for(const n of attendants(g)){
    const d=n.window,a=hatch(d),p=g.player,t=g.t
    if(sq(p,a)>64**2)continue
    const danger=underFire(g,d)
    n.crouch=Math.min(1,Math.max(0,(n.crouch||0)+dt*(danger?5:-2.3)))
    const serving=t-n.gave<2.1&&!danger
    const dx=p.x-n.x,dz=p.z-n.z
    const watching=!danger&&dx*a.nx+dz*a.nz>0&&sq(p,n)<24
    const aim=watching?Math.atan2(dx,-dz)-n.homeYaw:0
    const turn=clamp(Math.atan2(Math.sin(aim),Math.cos(aim)),.78)
    const adjust=1-Math.exp(-dt*7)
    n.yaw+=(n.homeYaw+turn*.14-n.yaw)*adjust
    n.glance+=(turn*.86-n.glance)*adjust
    n.headPitch=watching?-.053:0
    n.speaking=n.speaksUntil>t&&!danger
    const task=n.task
    const kind=serving?'offer':watching?'listen':'inspect'
    if(task.kind!==kind){task.start=t;task.kind=kind}
    task.phase=serving?(t-n.gave)/2.1:((t-(task.start??-n.variant*.412))%4.9)/4.9
    task.weight=Math.max(0,Math.min(1,task.phase*7,(1-task.phase)*7))
    add(n)
  }
}
