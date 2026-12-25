const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
const round=n=>Math.round(n*100)/100
const empty={room:'',car:'',weapon:'1',aim:false,anim:'idle',speed:0,fireAt:-1}
const maxUnits=24

// Shared patrols arrive along the nearest drivable segments and advance in
// pairs on foot. Their targets are active shooters, never a faction as a whole.
export class Patrols {
  constructor(game){
    this.game=game
    this.units=new Map()
    this.id=0
    this.nextDispatch=0
  }
  dispatch(p,now,count=3){
    if(now<this.nextDispatch||p.room||this.units.size>maxUnits-9)return
    let nearby=0
    for(const unit of this.units.values())if(dist(unit,p)<98&&unit.hp>0)nearby++
    if(nearby>=6)return
    this.nextDispatch=now+3000
    const {world}=this.game
    for(let i=0;i<count;i++){
      const a=i*2.094+this.game.random()*1.75
      const x=p.x+Math.sin(a)*58,z=p.z-Math.cos(a)*58
      const at=world.nearest(x,z,66)
      const s=at?.s
      if(!s||dist(at,p)<18||dist(at,p)>100||world.blocked(at.x,at.z,1.05,0,true)||
        Array.from(this.units.values()).some(u=>u.car&&dist(u,at)<10)){
        this.pair({x,z,yaw:a},now+2500+i*800)
        continue
      }
      const sign=(p.x-at.x)*s.dx+(p.z-at.z)*s.dz>=0?1:-1
      const yaw=Math.atan2(s.dx*sign,-s.dz*sign)
      const run=Math.min(sign>0?s.len-at.t:at.t,28)
      this.add({x:at.x,z:at.z,yaw,car:'patrol',anim:'drive',speed:13,
        hp:190,remaining:Math.max(0,run-2.5),deployAt:now+4200},now)
    }
    if(count===1)p.send({t:'event',text:'Очевидцы сообщили о выстрелах. Патруль в пути.'})
    else this.game.event('Перестрелка! К месту едут три патруля.')
  }
  add(values,now){
    const id=--this.id
    this.units.set(id,{...empty,id,hp:105,ready:now,expires:now+42000,
      target:null,nextShot:now+1000+this.game.random()*1100,...values})
  }
  pair(car,now){
    const {world}=this.game
    for(const sign of [-1,1]){
      const x=car.x+Math.cos(car.yaw)*1.8*sign,z=car.z+Math.sin(car.yaw)*1.8*sign
      const at=world.safe(x,z,.36)
      if(!world.wet(at.x,at.z))this.add({...at,yaw:car.yaw,weapon:sign===1?'3':'1'},now)
    }
  }
  kill(unit,now){
    if(!unit.car)return
    if(!unit.parked)this.pair(unit,now)
    unit.parked=true
  }
  advance(car,now,dt){
    if(car.parked)return
    const step=Math.min(car.speed*dt,car.remaining)
    const x=car.x+Math.sin(car.yaw)*step,z=car.z-Math.cos(car.yaw)*step
    if(car.remaining>.05&&now<car.deployAt&&!this.game.world.blocked(x,z,1.05,0,true)&&!this.game.world.wet(x,z)){
      car.x=x;car.z=z;car.remaining-=step
    }else{
      car.speed=0;car.parked=true
      this.pair(car,now)
    }
  }
  tick(now,dt){
    for(const u of this.units.values()){
      if(!u.hp||u.expires<=now){this.units.delete(u.id);continue}
      if(u.ready>now)continue
      if(u.car){this.advance(u,now,dt);continue}
      let p=null,best=130
      for(const player of this.game.players.values()){
        if(player.room||!player.hp||player.wantedUntil<=now||player.shieldUntil>now)continue
        const score=dist(u,player)*(u.target===player.id?.85:1)
        if(score<best){best=score;p=player}
      }
      u.speed=0;u.aim=false;u.anim='idle'
      if(!p)continue
      u.target=p.id
      const d=dist(u,p)
      u.yaw=bearing(u,p)
      // Cache expensive sight checks until the next shot.
      if(d<48&&now>=u.nextShot){
        u.nextShot=now+380
        u.clear=this.game.clear(u,p)
        if(u.clear){
          u.fireAt=now
          u.nextShot=now+1150+this.game.random()*1100
          if(this.game.random()<Math.max(.22,.74-d*.011))this.game.damage(p,u.weapon==='3'?13:9,u,now)
        }
      }
      if(u.clear&&d<48)u.aim=true
      if(d<4||u.aim&&d<19)continue
      const sign=u.id%2===0?1:-1
      for(const off of [0,sign*.76,sign*1.52,-sign*1.15]){
        const a=u.yaw+off,step=Math.min(1,dt*4.2)
        const x=u.x+Math.sin(a)*step,z=u.z-Math.cos(a)*step
        if(this.game.world.blocked(x,z,.36)||this.game.world.wet(x,z))continue
        u.x=x;u.z=z;u.speed=4.2;u.anim='run'
        break
      }
    }
  }
  view(now){
    const out=[]
    for(const u of this.units.values())if(u.hp&&u.ready<=now)out.push({
      id:u.id,x:round(u.x),z:round(u.z),yaw:round(u.yaw),y:round(this.game.world.floor(u.x,u.z)),
      hp:u.hp,fire:now-u.fireAt<195,car:u.car,weapon:u.weapon,speed:u.speed,aim:u.aim,anim:u.anim,
      room:'',team:'cop',name:'Полиция',paint:0xe9ebed,shield:false,dead:false
    })
    return out
  }
}
