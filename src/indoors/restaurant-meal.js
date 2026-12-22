import {pivot} from './collection-kit.js'
import {display} from './retail-fixtures.js'
import {sign} from './finish.js'

const ivory=0xffecd4,ink=0x251d1a,gold=0xd19751,herb=0x568b3d
const drinks=new Set(['coffee','latte','lemon','herbs','berry','milk'])
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const pi=Math.PI

// This is one rigid mesh, baked on demand. The same dish goes all the way
// from the waiter's hands to the place setting. Remove it when the guest
// stands up, including on early exits, before the next order can arrive.
function plate(r,art){
  const f=display(r,0,0)
  return pivot(r,f,'Заказ на двенадцатый стол',0,0,0,a=>{
    a.rod(0x9a6f52,0,.007,0,.351,.014,.351)
    a.rod(0xfaf5e6,0,.018,0,.308,.011,.308)
    a.rod(gold,0,.025,0,.29,.004,.29)
    a.rod(ivory,0,.028,0,.281,.005,.281)
    if(drinks.has(art)){
      // The cup itself is the movable one in atTable, anchored to this tray.
      for(const s of [-1,1])a.ball(gold,s*.041,.052,-.079,.062,.047,.061)
      return
    }
    if(art==='burger'){
      const bun=0xd38c46
      a.rod(bun,0,.052,0,.183,.043,.183)
      a.rod(0x603322,0,.091,0,.181,.036,.181)
      a.box(0xf5b329,0,.113,0,.159,.009,.165,.266)
      a.rod(0xb72d18,0,.128,0,.182,.021,.182)
      for(let j=0;j<8;j++){
        const t=j*pi/4
        a.ball(herb,.071*Math.sin(t),.141,.071*Math.cos(t),.081,.018,.062,t)
      }
      a.ball(bun,0,.166,0,.217,.092,.218)
      for(let i=0;i<13;i++){
        const v=Math.sqrt(i)*.019
        a.ball(ivory,v*Math.cos(i*2.39),.212-v*.238,v*Math.sin(i*2.39),.006,.004,.013,i)
      }
      return
    }
    if(art==='sushi'){
      for(let j=0;j<6;j++){
        const x=.083*Math.cos(j*pi/3),z=.083*Math.sin(j*pi/3)
        a.rod(0x263936,x,.061,z,.063,.058,.063)
        a.rod(ivory,x,.093,z,.057,.006,.057)
        a.rod(j%2?herb:0xf19763,x,.097,z,.029,.006,.031)
      }
      return
    }
    if(art==='shell'||art==='soup'||art==='pho'||art==='pilaf'||art==='beet'){
      a.rod(art==='shell'?0xac1f0f:art==='beet'?ivory:0x507477,0,.069,0,.226,.083,.226)
      a.rod(art==='shell'?0xf2cc87:art==='beet'?0xa02921:0xd78130,0,.111,0,.212,.006,.212)
      if(art==='beet'){
        a.ball(0xffefe3,.019,.118,0,.071,.016,.063)
        for(let i=0;i<12;i++){
          const x=.078*Math.cos(1.34*i),z=.078*Math.sin(1.34*i)
          a.box(herb,x,.117,z,.02,.004,.012,i)
        }
        return
      }
      for(let i=0;i<9;i++){
        const x=.079*Math.cos(i*2.71),z=.011*i-.048
        if(art==='shell'){
          a.ball(0x222d3b,x,.133,z,.025,.089,.059,i*.74,i%2?.394:-.717)
          a.ball(0xd37518,x+.01,.122,z,.038,.023,.052)
        }else a.ball(i%4?ivory:0x8c4f30,x,.117,z,.049,.014,.02,i)
      }
    }else if(art==='knots'||art==='dumplings'){
      for(let i=0;i<5;i++){
        const x=.079*Math.cos(i*pi*.4),z=.077*Math.sin(i*pi*.4)
        a.ball(ivory,x,.064,z,.084,.063,.071,i)
        a.rod(0xffdeac,x,.094,z,.026,.046,.026)
        for(let l=0;l<4;l++){
          const b=l*pi/2
          a.ball(0xf9d9a6,x+.014*Math.sin(b),.081,z+.014*Math.cos(b),.03,.024,.021,b)
        }
      }
    }else if(art==='boat'||art==='cake'){
      a.ball(0xb06539,0,.057,0,.24,.065,.143)
      a.ball(art==='cake'?0xffba39:0xffe6aa,0,.071,0,.195,.062,.105)
      a.ball(art==='cake'?0xb82339:0xf68809,0,.106,0,.052,.044,.051)
    }else{
      for(let j=0;j<7;j++){
        const x=.077*Math.cos(j*.88),z=.072*Math.sin(j*.88)
        a.ball(art==='grill'?(j%2?0x8c3f21:0xb65c34):j%2?0xe2a843:herb,x,.059,z,.064,.055,.058,j)
        if(j%2)a.ball(0xbc2a1e,x,.091,z,.028,.027,.028)
      }
    }
    for(let i=0;i<6;i++)a.ball(herb,.02*Math.sin(i),art==='pilaf'||art==='pho'||art==='soup'?.125:.062,.02*Math.cos(i),.027,.023,.066,i)
  })
}

export function menuPoint(r,x,z,seller=null,menu=null){
  const station={x,z,ground:0,station:'screen',seller,menu,prompt:seller?'Меню · '+seller.name:'Терминал · Меню',
    read(g){g.ui.counter(station);return ''}}
  ;(r.objects??=[]).push(station)
}

export function tableService(r,x,z,height=.809,selfService=false){
  const {kit:k}=r
  // The brass table number is attached to the lip, clear of the dish.
  k.box(0xb59561,x-.51,height-.086,z,.026,.162,.209)
  sign(r,x-.525,height-.086,z,.192,.145,-pi/2,ink,'12')
  const X=x-.931,Z=z+.152,from=Math.max(r.zCounter+1.26,Z-2.782)
  const host={variant:r.seed%2===0?17:8,x:X,z:from,job:'server',clerkName:'Официант',apron:true,
    speed:0,yaw:pi,phase:.514,headPitch:0}
  const waiting=r.waiting??=[]
  const length=Z-from,duration=.29+length/1.49
  const served=duration+1.254,end=served+3.717
  let seconds=0,state=null
  const station={x:x-1.159,z:z+.933,ground:0,station:'dining',
    get prompt(){return state?'Встать из-за стола':selfService?'Обед за столиком № 12':'Заказать за столиком № 12'},
    get busy(){return !!state},
    read(g){
      if(state){stop();return 'Спасибо, что заглянули!'}
      g.ui.counter(station)
      return ''
    },
    serve(g,item){
      const guest={x,z:z+.698,yaw:0,variant:0,phase:0,appearance:'Даня',seatLOD:0,
        barber:g.player.barber,outfit:g.player.outfit,seated:.477,hp:100,speed:0,diningDani:true,
        table:{snack:false,side:1,height,distance:.698,lemon:item.art==='lemon'},
        task:{kind:'listen',phase:0,weight:0,talking:false,inside:true,side:1}}
      const food=plate(r,item.art)
      state={g,guest,food,drink:drinks.has(item.art),x:g.player.x,z:g.player.z}
      if(state.drink)guest.table.tray=food.position
      // At a self-service canteen the player arrives with a filled tray.
      seconds=selfService?served+.129:0
      waiting.unshift(guest)
      present(0)
    },
  }
  ;(r.objects??=[]).push(station)
  if(selfService)host.task={}
  else (r.hosts??=[]).push(host)

  function present(dt){
    const {food,guest,drink,g}=state
    const t=seconds,prev=host.z,pass=duration+.489
    const lay=smooth((t-pass)/.746)
    const release=smooth((t-served-.073)/.432)
    const back=clamp((t-served-.82)/(duration+.27))
    const turn=smooth((t-duration+.031)/.52)
    const arrive=clamp(t/duration)
    const forward=arrive-.095*Math.sin(2*pi*arrive)
    host.z=from+length*(forward-back)
    host.yaw=pi-pi*.5*turn-pi*.5*smooth((t-served-.357)/.522)+pi*smooth((back-.79)/.21)
    host.speed=dt?Math.abs(host.z-prev)/dt:0
    host.headPitch=-.11-.27*lay*(1-release)
    host.glance=.068*Math.sin(t*2.14)
    // Model-space palm centre and the platter share an analytic path.
    // The last 16 cm form a short slide over the tablecloth.
    const level=1.114+.012*Math.sin(11.62*t)*(1-turn)-.304*lay
    const reach=.374+.293*lay
    const move=.185*smooth((lay-.62)/.38)
    const sin=Math.sin(host.yaw),cos=Math.cos(host.yaw)
    if(t<=served){
      food.position.set(X+sin*reach+move,level,host.z-cos*reach)
      food.rotation.y=-host.yaw+pi/2
    }else{
      food.position.set(x-.079,height+.001,Z)
      food.rotation.y=0
    }
    const a=host.task
    a.kind='serve';a.reach=reach;a.level=level;a.weight=1-release
    a.phase=lay;a.talking=false
    if(!selfService&&release>=1&&!state.greeted){
      state.greeted=true
      g.roomLine?.(g.room.react('served'))
    }
    const u=clamp((t-served-.128)/3.35)
    Object.assign(guest.task,{kind:drink?'sip':'eat',phase:u,weight:smooth(u/.144)*smooth((1-u)/.159)})
    guest.headPitch=-.057
    guest.glance=-.394*(1-lay)+.031*Math.cos(t*2.347)
  }
  function stop(){
    if(!state)return
    const {guest,food}=state
    const i=waiting.indexOf(guest)
    if(i>=0)waiting.splice(i,1)
    const j=r.extra.indexOf(food)
    if(j>=0)r.extra.splice(j,1)
    food.removeFromParent()
    food.geometry.dispose()
    food.material.dispose()
    Object.assign(host,{x:X,z:from,yaw:pi,speed:0,headPitch:0,glance:0})
    Object.assign(host.task,{kind:'idle',weight:0,phase:0})
    state=null
  }
  function advance(dt,p){
    if(!state)return
    const {g}=state
    seconds+=dt
    if(seconds>end||g.room?.alarm||!p||g.raid||g.photo||g.dialogue||g.cinema||p.ragdoll||
      p.hp<=0||p.y>.11||p.punch>0||p.hitReaction>0||Math.hypot(p.x-state.x,p.z-state.z)>.19)return stop()
    present(dt)
  }
  const ambient=r.demonstration
  r.demonstration={advance(dt,p){ambient?.advance(dt,p);advance(dt,p)},stop(){ambient?.stop();stop()}}
  const normal=r.drill
  r.drill=(camera,p)=>{
    if(!state)return normal?.(camera,p)
    const u=selfService?smooth((seconds-served)/3.45):smooth((seconds-duration+.081)/2.17)
    camera.position.set(x+1.169-.761*u,1.62-.19*u,z-1.471+.836*u)
    camera.lookAt(x-.414+.387*u,1.36-.229*u,z+.041+.337*u)
    return true
  }
}
