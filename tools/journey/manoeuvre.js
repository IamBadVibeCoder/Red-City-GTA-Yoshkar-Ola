import {angle,clamp,gap,insideCar,vehicleLength,vehicleWidth} from '../../src/life/math.js'
import {canFit,collision} from '../../src/life/road-space.js'
import {specFor} from '../../src/vehicles/handling.js'
import {aheadOn} from '../../src/life/road-driver.js'

const {abs,sin,cos,tan,max,min,round}=Math
const gears=[1,-1],locks=[0,1,-1,.54,-.54]
const advance=(q,d)=>({x:q.x+d*sin(q.yaw),z:q.z-d*cos(q.yaw)})
const hash=q=>(round(q.x*1.6)*50000+round(q.z*1.6))*81+round(angle(q.yaw)*7.2)

// At walking speed try a short sequence of forward and reverse arcs instead
// of repeatedly nudging the same corner. The steering estimate is deliberately
// kinematic. The actual controls go to the game, including grip and impacts.
export function planTurn(g,c,bot){
  const w=g.world,life=g.life,spec=specFor(c)
  const half=vehicleLength(c)*.5-.62,halfWidth=vehicleWidth(c)*.49
  const cars=life.cars.filter(v=>v!==c&&gap(c,v)<28)
  const people=life.people.filter(n=>!n.embarked&&n.hp>0&&gap(c,n)<24)
  const place=(q,dir)=>{
    if(!canFit(w,c,q,q.yaw))return false
    const front=advance(q,dir*half)
    const post=g.fixtures.at(front.x,front.z,halfWidth)
    if(post&&post.hp>0&&post.kind!=='glass')return false
    for(const n of cars)if(collision(c,q,q.yaw,n))return false
    for(const n of people)if(insideCar(n,q,.331))return false
    return true
  }
  const aim=aheadOn(bot.course,bot.at+13,bot.edge)
  const farther=aheadOn(bot.course,bot.at+15.2,bot.edge)
  const score=q=>gap(q,aim)+gap(advance(q,3),farther)*.57+abs(angle(aim.yaw-q.yaw))*1.23
  const start={x:c.x,z:c.z,yaw:c.yaw,variant:c.variant,depth:0,loss:0,h:score(c)}
  const list=[start],seen=new Set()
  let best=start
  for(let n=0;n<113&&list.length;n++){
    list.sort((a,b)=>a.h-b.h)
    const p=list.shift(),key=hash(p)
    if(seen.has(key))continue
    seen.add(key)
    if(p.h<best.h)best=p
    if(p.depth>=8)continue
    if(gap(p,aim)<4.4&&abs(angle(aim.yaw-p.yaw))<.87)break
    for(const dir of gears){
      for(const steer of locks){
        let cost=p.loss+(dir<0?.65:0)+(p.dir&&dir!==p.dir?.92:0)+.07*abs(steer)
        const curve=tan(spec.lock*steer)/spec.span
        const q={x:p.x,z:p.z,yaw:p.yaw,variant:c.variant,dir,steer,parent:p,depth:p.depth+1,length:0}
        for(let i=1;i<=9;i++){
          const d=dir*.338,u=curve*d*(i===1?.54:i===2?.82:1)
          q.x+=sin(q.yaw+u*.44)*d
          q.z-=cos(q.yaw+u*.44)*d
          q.yaw+=u
          if(!place(q,dir))break
          q.length+=abs(d)
          if(i===4||i===9||i===2&&!p.depth){
            const loss=cost+q.length*.374
            const h=score(q)+loss
            list.push({...q,loss,h})
          }
        }
      }
    }
  }
  const path=[]
  for(let q=best;q!==start;q=q.parent)path.unshift(q)
  return path.length?{path,at:g.t,stop:0}:null
}

export function followTurn(g,c,plan,dt){
  const target=plan.path[0]
  if(!target||g.t-plan.at>9)return null
  const {parent,dir,steer}=target
  const projection=((target.x-c.x)*sin(parent.yaw)-(target.z-c.z)*cos(parent.yaw))*dir
  const same=plan.path[1]?.dir===dir
  const length=gap(c,target)
  if(length<(same?.54:.187)||projection<.012){
    plan.path.shift()
    plan.stop=0
    if(plan.path.length)return followTurn(g,c,plan,dt)
    return null
  }
  if(abs(c.speed)<.27)plan.stop+=dt
  else plan.stop=0
  if(plan.stop>.54)return null
  const speed=min(dir===1?3.89:3.13,same?4:Math.sqrt(max(.75,length*10)))
  const gas=clamp((speed*dir-c.speed)*.879+.15*dir,-1,1)
  return {gas,steer,handbrake:c.speed*dir<-.75}
}
