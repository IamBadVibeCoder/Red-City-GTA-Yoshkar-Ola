import { sin, cos, atan2, clamp, distance2, gap, point } from './math.js'
import { makePerson } from './people.js'

// Reserve a share of the ordinary crowd for walkers along the river.
// The OSM mesh has many short building-side links but only one long
// edge along this stretch of the quay. Uniform edge sampling underfills it.
export function promenade(life, player, paths, count, initial, safe) {
  const edges = paths.filter(p=>p.s.r.type==='footway' && /набереж/i.test(p.s.r.name || ''))
  if (!edges.length || edges[0].d>32) return
  const rng=()=>life.random()
  const quota=Math.ceil(count*(.38+.123*(life.crowd?.park||0)))
  let present=life.people.filter(p=>p.strolling && distance2(p,player)<100**2).length
  if (present>=quota) return
  const sx=sin(player.yaw), sz=-cos(player.yaw)
  const far=initial?108:life.view.footEdge
  const cameraSide=q=>(q.x-player.x)*sx+(q.z-player.z)*sz
  const nearby=(x,z,r)=>life.people.some(n=>(x-n.x)**2+(z-n.z)**2<r*r)

  // A pair shares a pace but changes speed independently around obstacles.
  // Both walk to the right of the centre line in their direction of travel.
  function place(s,t,dir,two,look,edge=0) {
    if(t<1.6 || t>s.len-1.6) return false
    const centre=point(s,t)
    if (nearby(centre.x,centre.z,6)) return false
    const width=s.r.name==='набережная Брюгге'?2.54:1.55
    const speed=.96+rng()*.49
    const base=two?.26+rng()*.4:.26+rng()*1.25
    const variant=Math.floor(rng()*24)
    const people=[]
    for(let i=0;i<=(two?1:0);i++) {
      const along=t+i*dir*(rng()*.64-.32)
      let offset=clamp(base+i*(1.17+rng()*.32),.18,width)*dir
      if (edge) offset = dir*edge*(width-1.11*i)
      if(look) {
        const left=point(s,along,-15)
        offset=(life.world.wet(left.x,left.z)?-1:1)*width
      }
      const n=makePerson(life,s,along,dir,i?variant^1:variant)
      Object.assign(n,point(s,along,offset))
      const d=gap(n,player)
      if(!safe(n) || d>far || d<(initial?8:43) || (i&&gap(n,people[0])<1.04))return false
      n.strolling=true
      n.walk.offset=offset
      n.pace=speed+(two?i*.025-.0125:0)
      n.drift=rng()*6.28
      if(look){
        n.rest=life.time+5+rng()*11
        n.yaw=atan2(s.dx,-s.dz)+Math.sign(offset)*Math.PI/2
        n.gesture=rng()<.21?'call':'idle'
        if(n.gesture==='idle'&&life.rain<.16)n.viewUntil=n.rest-.62
      }
      people.push(n)
    }
    if(two) {
      people[0].friend=people[1]
      people[1].friend=people[0]
      people[0].glanceAt=life.time+2.1+rng()*4
      people[1].glanceAt=people[0].glanceAt+1.94
    }
    life.people.push(...people)
    present+=people.length
    return true
  }

  if(initial && edges[0].d<12 && count-life.people.length>=2) {
    const {s}=edges[0]
    const facing=sx*s.dx+sz*s.dz>=0?1:-1
    const t=(player.x-s.a.x)*s.dx+(player.z-s.a.z)*s.dz
    const side=((player.z-s.a.z)*s.dx-(player.x-s.a.x)*s.dz)*facing
    const edge=side>.27?-1:1
    place(s,t+facing*(16+rng()*4),facing,true,false,edge)
    if(life.people.length<count)place(s,t+facing*(28+rng()*6),-facing,false,false,edge)
  }
  for(let i=0;i<quota*4 && present<quota && life.people.length<count;i++) {
    const {s,low,high}=edges[Math.floor(rng()*edges.length)]
    const t=low+rng()*(high-low)
    const at=point(s,t)
    const d=gap(at,player)
    if(d<(initial?10:43)||d>far-1||(cameraSide(at)>0&&d<(initial?43:54)))continue
    const pair=life.people.length+1<count && present+1<quota && rng()<.38
    place(s,t,rng()>.5?1:-1,pair,!pair&&rng()<.28)
  }
}
