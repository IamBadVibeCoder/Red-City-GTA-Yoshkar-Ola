import {junctionAt,roadPoint} from './geo/route.js'
import {directions} from './story/directions.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const onPath=(leg,a,b,k)=>leg[a]+k*(leg[b]-leg[a])
const clamp=n=>Math.max(0,Math.min(1,n))
const radians=Math.PI/180
const voices=new WeakMap()

// Index only the next few blocks. The route is replaced after 34 metres.
// The short connector from a parked car or into a front door is never a
// driving instruction. Simple curves are excluded even on winding roads.
export function watchRoute(points,nodeAt=junctionAt,onRoad=roadPoint){
  const marks=[],arc=[0]
  for(let i=1;i<points.length&&arc[i-1]<315;i++){
    arc.push(arc[i-1]+distance(points[i-1],points[i]))
  }
  for(let i=1;i<arc.length-1;i++){
    const p=points[i],node=nodeAt(p)
    if(!node||!onRoad(points[i-1])||!onRoad(points[i+1]))continue
    let streets=0
    for(const s of node.links)if(s.r.drive)streets++
    if(streets<3)continue
    let a=i-1,b=i+1
    while(a>0&&arc[i]-arc[a]<10&&nodeAt(points[a])&&nodeAt(points[a-1]))a--
    while(b<arc.length-1&&arc[b]-arc[i]<10&&nodeAt(points[b])&&nodeAt(points[b+1]))b++
    const start=points[a],end=points[b]
    if(arc[i]-arc[a]<2.1||arc[b]-arc[i]<2.1)continue
    const x=p.x-start.x,z=p.z-start.z,u=end.x-p.x,v=end.z-p.z
    const angle=Math.atan2(x*v-z*u,x*u+z*v)
    const degrees=Math.abs(angle)/radians
    if(degrees<35)continue
    const side=angle>0?'right':'left'
    const key=degrees>149?'around':side+(degrees<56?'Slight':'')
    const mark={key,p,id:node.id,at:arc[i],degrees}
    const last=marks.at(-1)
    if(last&&mark.at-last.at<13&&last.key.startsWith(side)){
      if(mark.degrees>last.degrees)marks[marks.length-1]=mark
    }else marks.push(mark)
  }
  return {points,marks,arc}
}

export function ahead(plan,p,yaw){
  const {points,marks,arc}=plan
  if(!marks.length)return null
  let nearest=Infinity,position=0
  const forward=Math.sin(yaw),north=-Math.cos(yaw)
  for(let i=1;i<arc.length&&arc[i-1]<65;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z
    const len=arc[i]-arc[i-1]
    if(len<.01||(dx*forward+dz*north)<.175*len)continue
    const u=p.x-a.x,v=p.z-a.z
    const k=clamp((u*dx+v*dz)/(len*len))
    const d=(u-dx*k)**2+(v-dz*k)**2
    if(d<nearest){
      nearest=d
      position=onPath(arc,i-1,i,k)
    }
  }
  if(nearest>100)return null
  const mark=marks.find(m=>m.at>position+2.35)
  if(!mark||mark.at-position>160)return null
  return {...mark,meters:mark.at-position}
}

function active(g){
  return !g.room&&!g.chase&&!g.raid&&!g.player.ride&&!g.dialogue&&!g.cinema&&!g.photo&&!g.paused&&
    !g.life.inspection&&g.player.car?.hp>0&&g.player.car.speed>=-.32&&!!g.target
}

export function guidance(g){
  if(!active(g))return null
  const p=g.player,c=p.car
  let v=voices.get(g)
  if(!v){v={until:0};voices.set(g,v)}
  if(g.route!==v.plan?.points)v.plan=watchRoute(g.route||[])
  const speed=Math.max(0,c.speed)
  v.current=null
  let mark=ahead(v.plan,p,c.yaw)
  if(!mark){
    const meters=distance(p,g.target)
    if(meters>37)return null
    mark={key:'arrival',id:'end',p:g.target,meters}
  }
  v.current=mark
  if(!g.settings.navigator||!g.settings.voice||!g.settings.audio||g.sound.speaking||
     speed<2||g.t<v.until||g.subtitle||g.life.wanted)return mark
  const {key,meters}=mark
  const urgent=meters<Math.max(17,2.52*speed)
  const longer=key==='right'||key==='left'
  let line=urgent||key==='arrival'?key:null
  if(longer&&!line){
    if(speed>=9&&meters>=93&&meters<=112)line=key+'100'
    else if(speed<13&&meters>=45&&meters<=55)line=key+'50'
  }
  if(!line||meters<Math.max(5,speed*.86))return mark
  const same=v.spoken&&g.t-v.when<34&&distance(v.spoken,mark.p)<17
  if(same&&(v.final||line!==key))return mark
  v.when=g.t;v.until=g.t+5.33;v.spoken={x:mark.p.x,z:mark.p.z};v.final=line===key
  const destination=g.target
  g.sound.speak(directions[line],()=>active(g)&&g.settings.navigator&&g.target===destination&&
    g.t-v.when<1.6&&v.current?.id===mark.id&&!g.subtitle&&!g.life.wanted)
  return mark
}
