import {quote,vehicleEntry} from '../garage.js'
import {displayCar} from './motor-model.js'
import {display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {css,text} from './press.js'
import {atDealer} from '../dealer-order.js'

const pi=Math.PI,ink=0x20262d,trim=0xc9d2d6,steel=0x555d64

function screen(r,f,cars){
  f.block(0,0,.931,.57)
  f.box(ink,0,.047,0,.898,.09,.612)
  f.box(steel,0,.676,0,.625,1.27,.271)
  f.box(trim,0,.706,.134,.527,1.21,.021)
  f.box(ink,0,1.414,0,.934,.895,.239,0,0,-.153)
  f.box(steel,0,1.017,.167,.671,.037,.107)
  f.lamp(0x61dabd,0,1.058,.18,.426,.012,.023)
  f.label('motor-tablet',368,319,(g,w,h)=>{
    g.fillStyle='#192532';g.fillRect(0,0,w,h)
    g.fillStyle=css(r.accent);g.fillRect(0,0,w,64)
    text(g,'Выбор машины',w/2,36,w-40,'bold 34px Arial')
    for(const [i,v] of cars.slice(0,4).entries()){
      g.fillStyle=css(v.shape.color);g.fillRect(23,88+i*43,40,25)
      text(g,v.name,79,102+i*43,w-114,'bold 25px Arial',0xdce9f0,'left')
      text(g,'›',w-23,102+i*43,18,'bold 27px Arial')
    }
    text(g,'ПОДАЧА К ДОРОГЕ',w/2,h-27,w-74,'bold 20px Arial',0xa0f6de)
  },0,1.432,.122,.863,.724,false,-.153)
  sign(r,...f.point(0,.761,.148),.473,.169,f.yaw,ink,'ЗАКАЗ')
  // An overhead sign also identifies the display from the front door.
  for(const s of [-1,1])f.box(steel,s*.379,2.218,-.044,.028,1.15,.027)
  f.box(ink,0,2.774,0,1.61,.417,.093)
  sign(r,...f.point(0,2.774,.049),1.536,.393,f.yaw,ink,'Заказ авто')
}

function swatches(r,f,v){
  f.block(0,0,.981,.378)
  f.box(steel,0,.045,0,.984,.067,.4)
  f.box(ink,0,.811,0,.827,1.542,.137)
  const n=Math.ceil(v.palette.length/2)
  v.palette.forEach((value,i)=>{
    const x=(i%n-(n-1)/2)*.195,y=.941-.277*Math.floor(i/n)
    f.box(trim,x,y,.07,.175,.235,.011)
    f.box(value,x,y,.096,.165,.225,.043,0,0,-.11)
    f.box(value,x,y+.066,.102,.164,.063,.042,0,0,.37)
    f.lamp(0xdcebf7,x,y+.043,.128,.139,.014,.006)
  })
  sign(r,...f.point(0,1.321,.074),.792,.271,f.yaw,ink,'Цвет кузова')
  sign(r,...f.point(0,.336,.074),.702,.185,f.yaw,r.accent,v.name)
}

function viewing(r,f,v){
  f.block(0,0,.729,.381)
  f.box(steel,0,.026,0,.665,.052,.408)
  f.box(trim,0,.552,0,.371,1.057,.069)
  f.box(ink,0,1.219,0,.739,.522,.105,0,0,-.243)
  f.label('motor-turn',350,229,(g,w,h)=>{
    g.fillStyle='#f9f8f2';g.fillRect(0,0,w,h)
    text(g,v.name,w/2,38,w-30,'bold 39px Arial',ink)
    text(g,v.type+'   ·   '+v.spec.mass+' кг',w/2,91,w-24,'22px Arial',steel)
    g.fillStyle=css(r.accent);g.fillRect(13,126,w-26,h-141)
    text(g,'Осмотр   360°',w/2,159,w-42,'bold 34px Arial')
    text(g,'и посадка за руль',w/2,193,w-48,'20px Arial')
  },0,1.232,.057,.69,.455,false,-.243)
}

export function orderStation(r,x,z,orientation,readPaint){
  const models=r.profile.models
  const cars=models.map(vehicleEntry)
  const f=display(r,x,z,orientation)
  screen(r,f,cars)
  const [px,,pz]=f.point(0,0,1.389)
  const kiosk={x:px,z:pz,ground:0,station:'dealer',prompt:'Заказ машины',
    models,feature:models[0],get paint(){return readPaint?.()??cars[0].shape.color},read(g){
      if(g.passengers||g.cabJob||g.fareCar)return 'Сначала завершите поездку с пассажиром'
      if(!atDealer(g,kiosk))return 'Заказ машины сейчас недоступен'
      g.ui.garage(kiosk)
      return ''
    }}
  ;(r.objects??=[]).push(kiosk)
}

// Only the featured model has near-detail paint, a real cabin and animation.
// Two mutually exclusive displays use one camera and the normal room clock.
export function feature(r,x,z){
  const v=vehicleEntry(r.profile.models[0]),palette=v.palette
  let tint=r.profile.tint??palette.indexOf(v.shape.color)
  if(!(tint>=0&&tint<palette.length))tint=0
  const facing=pi+.19,car=displayCar(r,v,x,z,.137,facing,palette[tint])
  // A stepped collision footprint fits the round disc more closely than a box.
  for(const [w,d] of [[5.536,2.426],[4.54,4.52],[2.464,5.485]])r.block(x,z,w,d)
  const face=display(r,x-1.383,z+2.764,.431)
  viewing(r,face,v)
  const color=display(r,x+2.96,z-.724,1.321)
  let mode='',t=0,game,target
  const spot={x:x-.718,z:z+3.687,station:'spin',ground:0,get prompt(){
    return mode==='circle'?'Сесть за руль':mode==='cab'?'Выйти из машины':'Осмотреть '+v.name
  },read(g){
    if(g.room?.alarm||g.raid)return 'Осмотр прерван'
    if(mode==='cab'){leave();return 'Осмотр завершён'}
    if(mode==='circle'){
      set('cab',g,spot)
      car.turn(pi+.47)
      car.drive(true)
      car.steer(0,.016,g.minutes)
      return 'На месте водителя · '+v.name
    }
    set('circle',g,spot)
    return 'Обзор 360° · '+v.type+' · '+v.spec.mass+' кг'
  }}
  r.objects=[spot]
  if(palette.length>1){
    swatches(r,color,v)
    const paint={x:x+3.669,z:z+.265,station:'paint',ground:0,get prompt(){
      return 'Сменить цвет · '+(tint+1)+'/'+palette.length
    },read(g){
      if(g.room?.alarm||g.raid)return 'Осмотр прерван'
      set('paint',g,paint)
      tint=(tint+1)%palette.length
      car.colour(palette[tint])
      car.turn(pi-.338)
      if(g.garage&&quote(g,v).owned)return 'Примерка цвета №'+(tint+1)+' · Ваша машина уже в гараже'
      return 'Цвет №'+(tint+1)+' выбран для заказа · '+v.name
    }}
    r.objects.push(paint)
  }
  orderStation(r,2.86,Math.min(3.21,r.depth*.211),-.693,()=>palette[tint])
  function set(m,g,p){
    if(mode==='cab')car.drive(false)
    mode=m
    target=p
    t=0
    game=g
    car.turn(facing)
  }
  function leave(){
    set('',null,null)
  }
  r.demonstration={advance(dt,player){
    if(!mode||!(dt>0))return
    const p=game?.player||player
    t+=dt
    if(!p||p.ragdoll||p.hitReaction||p.punch>0||p.y>.13||
      Math.hypot(p.x-target.x,p.z-target.z)>=1.55||game?.raid||game?.room?.alarm||game?.cinema||
      globalThis.document?.hidden||t>(mode==='circle'?14:mode==='cab'?16:6))return leave()
    if(mode==='circle')car.turn(facing+pi*2*(t/14-Math.sin(pi*t/7)/(2*pi)))
    if(mode==='cab')car.steer(t,dt,game.minutes)
  },stop(){leave();car.stop()}}
  r.drill=(c,p)=>{
    if(!mode||p.ragdoll||p.speed>1.21||game?.raid||game?.room?.alarm)return false
    if(mode==='cab')car.fromSeat(c,t)
    else{
      const k=mode==='circle'?Math.sin(t*.713):0
      c.position.set(x+3.523+k*.284,1.535+.342*k,z+4.49-k*.15)
      c.lookAt(x,.957,z)
      c.fov=2*Math.atan(Math.max(.322,.543/c.aspect))*180/pi
    }
    return true
  }
  return v
}
