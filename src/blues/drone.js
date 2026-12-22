export function launchDrone(g){
  if(g.drone||!g.goal?.task||g.room||g.player.car||g.life.wanted||g.enemies.length)return g.hint('Сначала выйдите из боя и уйдите от погони')
  const p=g.player,num=g.goal.difficulty||3
  const path=Array.from({length:num},(_,i)=>({x:p.x+Math.sin(i*1.7)*12,z:p.z-(i+1)*19}))
  const limit=g.blues.player.perks_unlocked.includes('pk_tec_2')?124:95
  g.drone={limit,x:p.x,z:p.z,altitude:p.ground>0?p.ground+45:84,vx:0,vz:0,path,index:0,time:0}
  g.input?.clear();g.input?.release()
  p.speed=0
}
export function land(g,win=false){
  if(!g.drone)return
  g.drone=null
  g.input?.clear()
  g.safeUntil=g.t+1.5
  if(win){
    if(g.blues.network)g.blues.network.fly=true
    g.advance()
  }
}
export function flyDrone(g,dt,k){
  const f=g.drone,target=f.path[f.index]
  f.time+=dt
  const v=1-Math.exp(-dt*5.7)
  const speed=15/Math.max(1,Math.hypot(k.side,k.forward))
  f.vx+=((k.side||0)*speed-f.vx)*v
  f.vz+=(-(k.forward||0)*speed-f.vz)*v
  f.x+=f.vx*dt;f.z+=f.vz*dt
  if(Math.abs(f.x-g.player.x)>67||f.z>g.player.z+20||f.z<g.player.z-197||f.time>f.limit){
    g.hint('Связь потеряна · запустите дрон повторно')
    return land(g)
  }
  if(Math.hypot(f.x-target.x,f.z-target.z)<4.4){
    g.sound.fx('beep')
    if(++f.index===f.path.length)return land(g,true)
  }
}
