import {bearing,wrap} from './render/mesh.js'

// Half-spaces of vertical furniture. Small merchandise and low display
// tables should not have the same silhouette as an entire shelving unit.
export function screened(room,p,h,n,y){
  for(const a of room.screens||[]){
    if(Math.max(h,y)<a.bottom||Math.min(h,y)>a.top)continue
    const px=p.x-a.x,pz=p.z-a.z
    const dx=n.x-p.x,dz=n.z-p.z
    const u=px*a.c-pz*a.s,v=px*a.s+pz*a.c
    const du=dx*a.c-dz*a.s||1e-10,dv=dx*a.s+dz*a.c||1e-10
    const u1=(-a.w-u)/du,u2=(a.w-u)/du,v1=(-a.d-v)/dv,v2=(a.d-v)/dv
    const lo=Math.max(.035,Math.min(u1,u2),Math.min(v1,v2))
    const hi=Math.min(.945,Math.max(u1,u2),Math.max(v1,v2))
    if(lo>hi)continue
    const ha=h+(y-h)*lo,hb=h+(y-h)*hi
    if(Math.min(ha,hb)<=a.top&&Math.max(ha,hb)>=a.bottom)return true
  }
  return false
}


// This is also the hit test for an aimed shot. Respect foreground bystanders
// and walls in both assisted targeting and the actual shot.
export function personInSight(g,assist=false){
  const p=g.player,r=g.room,h=1.5+(p.ground||0),pitch=g.pitch||0
  let best,score=Infinity
  const actors=[...(!assist&&g.net?g.net.targets:[]),r.clerk,...(r.guards||[]),...(r.responders||[]),...(r.visitors||[]),
    ...(r.waiting||[]).slice(0,g.graphics?.q===0?2:4)]
  for(const n of actors){
    if(!n||n.offstage||n.hidden||n.hp<=0||n.yielded||n.ragdoll||Math.abs((n.ground||0)-(p.ground||0))>.55)continue
    const d=Math.hypot(n.x-p.x,n.z-p.z)
    if(d>13.5||d<.22)continue
    const yaw=bearing(p,n),error=Math.abs(wrap(yaw-g.cameraYaw))
    const y=(n.ground||0)+(n.seated||n.sitting?.97:1.324)-(n.crouch||0)*.35
    const targetPitch=Math.atan2(h-y,d)
    if(assist){
      if(error>1.16||Math.abs(pitch-targetPitch)>.81)continue
    }else{
      const tolerance=g.mobile&&g.settings.aim?.086:.025
      if(error>Math.atan2(.31,d)+tolerance||Math.abs(pitch-targetPitch)>Math.atan2(.476,d)+tolerance)continue
    }
    const police=n.police||r.responders?.includes(n)
    const guard=r.guards?.includes(n)
    const priority=r.alarm?(n.hostile||police?0:.32):n===r.clerk?0:.14
    const rank=assist?error+d*.039+priority:d+error*.12
    if(rank>=score||screened(r,p,h,n,y))continue
    score=rank
    best={n,yaw,d,y,pitch:targetPitch,label:police?'Полицейский':guard?'Охранник':n===r.clerk?n.clerkName||'Касса':'Посетитель'}
  }
  return best
}
