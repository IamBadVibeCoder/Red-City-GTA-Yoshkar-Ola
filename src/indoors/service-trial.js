import {CanvasTexture,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three'
import {carName} from '../vehicles/chassis.js'
import {mudLevel} from '../vehicles/wash.js'
import {treads,tank,level} from '../vehicles/fuel.js'
import {display} from './retail-fixtures.js'
import {nearby} from './refreshment.js'
import {sign} from './finish.js'
import {css,text} from './press.js'
import {pivot} from './collection-kit.js'
import {prop} from './sport-trial.js'

const pi=Math.PI
const blue=0x1d4e6d,dark=0x182634,white=0xeaf0f3,silver=0x9ca3a9,yellow=0xffbd30,mint=0x6edcb9,coral=0xff926a
const damaged=mask=>((mask||0)>>>0).toString(2).split('1').length-1
const fix=value=>Number(value.toFixed(1)).toLocaleString('ru')

// Read the vehicle already managed by Run. No test stand changes ownership,
// health, wheel states, mileage or fuel. Punctures follow damage.js bit order.
export function report(c){
  const tread=treads.find(([key])=>key===c.tyres)||treads[0]
  return {
    name:carName(c),metres:c.metres||0,capacity:tank(c),litres:level(c),hp:Math.max(0,Math.ceil(c.hp??100)),
    lights:damaged(c.lightsOut),glass:damaged(c.glassOut),dents:c.dents?.length||0,
    punctures:c.punctures||0,flat:damaged(c.punctures),tread:tread[1],mud:Math.round(mudLevel(c)*100),leak:!!c.tankDamage
  }
}

function readout(r,X,Y,Z,yaw){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=640;c.height=380
  const g=c.getContext('2d',{alpha:false})
  const map=new CanvasTexture(c)
  map.colorSpace=SRGBColorSpace
  const panel=prop(r,'Диагностика машины',new PlaneGeometry(.73,.363),new MeshBasicMaterial({map}))
  panel.rotation.y=yaw
  panel.position.set(X,Y,Z)
  function draw(data){
    const row=(n,cap,value,bad=false)=>{
      const y=95+n*53
      g.fillStyle=n%2?'#203346':'#172532';g.fillRect(221,y-21,407,46)
      text(g,cap,238,y,204,'bold 26px Arial',0xd1dbe0,'left')
      text(g,value,613,y,188,'bold 30px Arial',bad?coral:mint,'right')
    }
    const box=(x,y,w,h,c)=>{g.fillStyle=css(c);g.fillRect(x,y,w,h)}
    box(0,0,640,380,dark);box(0,0,640,58,blue)
    text(g,data.name,21,30,358,'bold 34px Arial',white,'left')
    text(g,fix(data.metres/1000)+' км',616,30,208,'bold 31px Arial',white,'right')
    row(0,'Кузов',data.hp+' %',data.hp<75)
    row(1,'Стёкла',data.glass?'Разбито '+data.glass:'Целы',data.glass)
    row(2,'Свет',data.lights?'Не горит '+data.lights:'Исправен',data.lights)
    row(3,'Проколы',data.flat||'Нет',data.flat)
    row(4,data.leak?'Течь бака':'Топливо',fix(data.litres)+' / '+data.capacity+' л',data.leak||data.litres<data.capacity*.12)
    box(0,330,640,50,blue)
    text(g,'Шины · '+data.tread,22,357,316,'bold 26px Arial',white,'left')
    text(g,'Грязь '+data.mud+' %',616,357,217,'bold 26px Arial',white,'right')
    // Top-down service sketch. Highlight each affected wheel, independently
    // of whether the other tyre on the same axle is still intact.
    box(65,84,89,222,white)
    box(58,103,103,184,silver)
    box(76,127,66,34,dark)
    box(76,235,66,31,dark)
    for(let i=0;i<4;i++){
      const x=i%2?164:27,y=i<2?104:237,bad=data.punctures&(1<<i)
      box(x,y,30,51,bad?coral:mint)
      for(let j=0;j<4;j++)box(x+6,y+9+j*10,19,4,dark)
      if(bad)text(g,'!',i%2?179:42,i<2?87:305,29,'bold 31px Arial',coral)
    }
    text(g,String(data.hp),110,197,72,'bold 35px Arial',dark)
    map.needsUpdate=true
  }
  return {panel,draw}
}

const limits=[.511,.491,.469],speeds=[1.67,1.98,2.184]
// The casing is a surface of revolution. Animate only the hub and the
// coloured witness mark; all stationary rims still share one vertex buffer.
function rotor(r,x,z){
  const f=display(r,x,z)
  const axle=pivot(r,f,'Стенд · обод',0,.609,0,b=>{
    b.rod(0x171b1f,-.121,0,0,.384,.047,.384,0,pi/2)
    b.rod(0x79868c,-.157,0,0,.131,.056,.131,0,pi/2)
    for(let j=0;j<5;j++){
      const a=j*2*pi/5,y=Math.cos(a),v=Math.sin(a)
      b.box(silver,-.16,.121*y,.121*v,.024,.157,.028,0,0,a)
      b.rod(0x363638,-.191,.046*y,.046*v,.024,.024,.024,0,pi/2)
    }
    b.rod(0x8c9197,-.215,0,0,.066,.094,.066,0,pi/2)
    for(let j=0;j<26;j++){
      const a=pi*j/13
      b.box(silver,-.166,.184*Math.cos(a),.184*Math.sin(a),.043,.021,.047,0,0,a)
    }
    b.box(yellow,-.207,.263,0,.057,.168,.042)
    b.box(white,-.212,.323,0,.069,.018,.058)
    b.rod(yellow,-.214,.172,0,.067,.062,.067,0,pi/2)
  })
  for(let j=-15;j<=16;j++){
    const a=pi*j/16+pi/2,c=Math.cos(a),s=Math.sin(a)
    f.box(0x1e272d,-.189,.609+.413*c,.413*s,.089,.092,.087,0,0,a)
    const col=Math.abs(j)<=2?0x2ceb98:j%4?0x708287:0xe9f1f3
    f.box(col,-.246,.609+.406*c,.406*s,.038,Math.abs(j)<=2?.059:.034,.056,0,0,a,false)
  }
  // Place the goal at three o'clock to clear the mobile hint and subtitles.
  for(const s of [-1,1])f.box(white,-.247,.609-.031*s,.501,.026,.092,.026,0,0,pi/2+s*.724)
  return axle
}

export function inspection(r,x,z,compact=false){
  const yaw=compact?pi/2:0
  const f=display(r,x,z,yaw)
  const y=compact?1.763:1.381
  const pos=f.point(.163,y,-.055)
  f.box(0x1a2129,.163,y,-.119,.812,.423,.076)
  f.box(0x56727b,.163,y,-.073,.752,.372,.012)
  sign(r,...f.point(.163,y,-.064),.732,.354,yaw,blue,'Проверка',compact?'Состояние машины':'Диагностика · Стенд')
  f.lamp(0xa6ffba,.423,y-.19,-.077,.047,.014,.025)
  const wheel=compact?null:rotor(r,x-.58,z)
  const [X,,Z]=f.point(compact?.163:-.126,0,compact?1.104:1.198)
  let mode='off',card,g,clock=0,score=0,angle=-1.87,gap=0,misses=0,armed=true
  const limit=()=>limits[score]??limits[0]
  const onMark=()=>Math.sin(angle)>Math.cos(limit())
  const stop=()=>{
    if(card)card.panel.visible=false
    mode='off'
    g=null
    if(wheel){wheel.visible=true;wheel.rotation.x=-1.87}
  }
  const station={
    x:X,z:Z,ground:0,station:'inspection',wheel:!!wheel,
    get prompt(){
      if(mode==='off')return 'Диагностика машины'
      if(mode==='card')return wheel?'Попробовать балансировку':'Закрыть отчёт'
      if(mode==='score')return 'Результат · Закрыть'
      return !armed?'Метка '+score+' из 3':(onMark()?'Совместить':'Ждите метку')+' · '+(score+1)+'/3'
    },
    read(game){
      if(!nearby(game,game.room,station)||!game.room?.objects?.includes(station)||!game.car)return ''
      if(mode==='off'){
        g=game
        const data=report(g.car)
        station.report=data
        mode='card'
        card??=readout(r,pos[0],y,pos[2],yaw)
        if(card){card.panel.visible=true;card.draw(data)}
        if(wheel)wheel.visible=false
        clock=0
        g.sound?.fx?.('click')
        return data.leak?'Повреждён бак · Нужен ремонт в сервисе или на АЗС':
          data.flat?'Проколы · '+data.flat+'. Нужен шиномонтаж или запаска.':
          data.hp<100||data.glass||data.lights||data.dents?'Есть повреждения. Нужен ремонт в сервисе.':'Машина в порядке'
      }
      if(mode==='score'||!wheel){stop();return ''}
      if(mode==='card'){
        mode='spin'
        if(card)card.panel.visible=false
        wheel.visible=true
        wheel.rotation.x=angle=-1.87
        armed=true
        clock=gap=misses=score=0
        return 'Три раза совместите жёлтую метку с зелёной. Чтобы закончить, отойдите.'
      }
      if(gap||clock<.27||!armed)return ''
      if(!onMark()){
        misses++
        gap=.193
        return 'Мимо. Попробуйте на следующем обороте.'
      }
      score++
      armed=false
      gap=.612
      g.sound?.fx?.('click')
      if(score>=3){
        mode='score';clock=0
        return misses?'Стенд отрегулирован. Совпадений 3, промахов '+misses+'.':'Все три метки с первого раза!'
      }
      return score===1?'Совпало. Теперь чуть быстрее.':'Осталась одна метка!'
    }
  }
  ;(r.objects??=[]).push(station)
  r.demonstration={stop,advance(dt,p){
    if(mode==='off')return
    if(!g||!nearby(g,g.room,station)||g.interaction?.[2]!==station||p.hitReaction||p.punch>0||p.y>.11)return stop()
    clock+=dt
    if(mode==='score'&&clock>3.74)return stop()
    if(mode!=='spin')return
    if(gap>0)gap=Math.max(0,gap-dt)
    else{
      angle+=(score===1?-1:1)*dt*speeds[score]
      if(!onMark())armed=true
    }
    wheel.rotation.x=angle
  }}
  r.drill=c=>{
    if(mode==='off')return false
    if(mode==='card'){
      c.position.set(...f.point(.163,y+.008,.767))
      c.lookAt(...f.point(.163,y,-.072))
      c.fov=52*Math.max(1,1.55/c.aspect)
    }else{
      c.position.set(x-2.126,.666,z+.061)
      c.lookAt(x-.58,.614,z)
      c.fov=52*Math.max(1,1.46/c.aspect)
    }
    return true
  }
  stop()
}
