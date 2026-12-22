import {CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three'
import {display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {text,css} from './press.js'
import {pivot} from './collection-kit.js'
import {nearby} from './refreshment.js'
import {aluminium,graphite,ink,white} from './motor-fit.js'

const pi=Math.PI,sides=[-1,1]
const seals=[
  {name:'Север',ink:0x235281,to:'ул. Некрасова, 80'},
  {name:'Восток',ink:0xb53628,to:'ул. Кирова, 2А'},
  {name:'Юг',ink:0x7c3884,to:'ул. Карла Маркса, 150'},
  {name:'Запад',ink:0x227156,to:'ул. Суворова, 19'}
]
const envelope=i=>'Конверт «'+seals[i].name+'»'
export const routeKey='Брелок «Четыре дороги»'
const complete=bag=>!!bag[routeKey]
const checked=(bag,i)=>complete(bag)||bag[envelope(i)]===1
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))

// Save one postmark per compass point, even when a station has two doors.
// The finished key ring replaces the four covers in the normal inventory.
function collect(g,which){
  const bag=g.inventory
  if(checked(bag,which))return false
  bag[envelope(which)]=1
  if(seals.every((_,j)=>checked(bag,j))){
    for(let i=0;i<4;i++)delete bag[envelope(i)]
    bag[routeKey]=1
  }
  g.save()
  return true
}
function hint(bag,i,fresh){
  if(complete(bag))return fresh?'Все четыре штампа! В рюкзаке брелок «Четыре дороги».':'Брелок собран. Ветер в спину, Даня!'
  const total=seals.filter((s,j)=>checked(bag,j)).length
  let next=(i+1)%4
  while(checked(bag,next))next=(next+1)%4
  return (fresh?seals[i].name+' · '+total+' из 4':'Этот штамп уже есть')+
    '. Дальше — '+seals[next].name+', АЗС на '+seals[next].to+'.'
}

// A cast brass compass with enamel inlays and a separate split ring. The
// two rigid props never draw at the same time as the operator's plunger.
function charm(r,f){
  const brass=0xe6b04e,dark=0x5d3924
  const body=pivot(r,f,routeKey,-.309,1.076,.753,k=>{
    for(let i=0;i<20;i++){
      const a=i*pi/10,x=Math.sin(a),z=Math.cos(a)
      k.box(i%3?aluminium:white,x*.045,0,z*.045-.113,.018,.009,.009,a)
      k.box(i%2?brass:0xbd832d,x*.076,0,z*.076+.024,.026,.018,.016,a)
    }
    k.rod(dark,0,0,.024,.149,.019,.149)
    k.rod(ink,0,.012,.024,.144,.012,.144)
    for(let i=0;i<4;i++){
      const a=pi*.5*i,x=Math.sin(a),z=-Math.cos(a)
      k.box(seals[i].ink,x*.044,.021,.024+z*.044,.026,.011,.029,a)
      k.box(brass,x*.045,.028,.024+z*.045,.008,.004,.024,a)
    }
    k.rod(brass,0,.031,.024,.031,.016,.031)
    k.box(brass,0,.006,-.066,.022,.021,.038)
  })
  body.rotation.y-=.318
  body.rotation.x=.242
  return body
}

// Draw on first use only. The envelope is physically below the press;
// redraw the little circle of ink just once, at contact with the rubber.
function paper(r,f,u,v){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=320
  const c=canvas.getContext('2d',{alpha:false})
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace;map.anisotropy=4
  const mesh=new Mesh(new PlaneGeometry(.43,.269),new MeshBasicMaterial({map}))
  mesh.rotation.set(-pi/2,f.yaw,0,'YXZ')
  mesh.position.set(...f.point(u,.973,v))
  mesh.name='Конверт · Йошкар-Ола'
  r.scene.add(mesh);r.extra.push(mesh)
  function draw(seen,which){
    c.fillStyle='#ffefd6';c.fillRect(0,0,512,320)
    const navy=0x203849,scarlet=0xa53825
    for(let i=0;i<20;i++)for(const y of [6,299]){
      c.fillStyle=css(i%2?navy:scarlet)
      c.beginPath();c.moveTo(i*26-14,y+13);c.lineTo(i*26-3,y)
      c.lineTo(i*26+14,y);c.lineTo(i*26+3,y+13);c.fill()
    }
    text(c,'ЧЕТЫРЕ ДОРОГИ',256,53,447,'bold 42px Arial',navy)
    text(c,'Й О Ш К А Р - О Л А    /    2 0 2 6',256,90,431,'bold 21px Arial',navy)
    for(let i=0;i<4;i++){
      const s=seals[i],x=82+i*116
      c.save();c.translate(x,183);c.rotate(-.16+.084*i)
      c.strokeStyle=css(seen[i]?s.ink:0xc2b599)
      for(const size of [51,45]){
        c.lineWidth=seen[i]?3:2
        c.beginPath();c.arc(0,0,size,0,pi*2);c.stroke()
      }
      if(seen[i]){
        for(const y of [-12,11])c.strokeRect(-42,y,84,1)
        text(c,'12',0,-27,62,'bold 20px Arial',s.ink)
        text(c,s.name.toUpperCase(),0,1,69,'bold 19px Arial',s.ink)
        text(c,'★',0,27,42,'bold 21px Arial',s.ink)
      }else text(c,s.name,0,1,75,'bold 20px Arial',0x907860)
      c.restore()
    }
    const last=seen.every(Boolean)
    text(c,last?'ВЕСЬ ГОРОД НА СВЯЗКЕ КЛЮЧЕЙ':seals[which].name.toUpperCase()+'   •   '+(r.tenant.addr||r.door.b.addr||r.tenant.name),256,268,453,
      'bold 22px Arial',last?scarlet:navy)
    map.needsUpdate=true
  }
  return {mesh,draw}
}

export function roadPress(r,z){
  const d=r.door
  const which=Math.abs(d.z)>Math.abs(d.x)?d.z<0?0:2:d.x>0?1:3
  const dir=seals[which]
  const f=display(r,-r.width/2,z,pi*.5)
  f.block(0,.381,1.399,.75)
  f.box(0x98633e,0,.446,.338,1.361,.889,.662)
  f.box(ink,0,.101,.462,1.373,.093,.438)
  f.box(0xe4bd85,0,.918,.374,1.4,.066,.74)
  f.box(0x544035,0,.956,.469,.487,.012,.341)
  f.box(white,0,.965,.455,.432,.007,.27)
  for(const s of sides){
    const u=s*.442
    for(let j=0;j<4;j++){
      f.box(white,u,.976+j*.041,.536,.265,.04,.173,j*.017)
      f.box(j%2?0xa64634:0x2d566b,u,.993+j*.041,.543,.039,.011,.179,-.109)
    }
    f.box(graphite,u,1.257,.169,.278,.519,.111,0,0,-.106)
    for(let j=0;j<4;j++){
      f.box(j%2?0xe0b178:0xabc6bc,u,1.231+j*.099,.286-j*.017,.218,.193,.018,0,0,-.117)
      f.box(j%2?0xa74124:dir.ink,u,1.286+j*.099,.308-j*.017,.236,.064,.021)
    }
  }
  f.box(graphite,0,1.198,.138,.389,.476,.142)
  f.box(ink,0,1.414,.342,.413,.094,.544)
  f.lamp(0xffefd7,0,1.361,.38,.291,.013,.126)
  f.box(0x78472c,0,1.856,.066,1.354,.548,.123)
  sign(r,...f.point(0,1.856,.134),1.326,.514,f.yaw,dir.ink,'Четыре дороги','Соберите штампы на АЗС')
  f.box(ink,0,1.343,.63,.528,.264,.049)
  sign(r,...f.point(0,1.343,.659),.515,.245,f.yaw,dir.ink,dir.name)
  const u=(82+116*which-256)*.43/512,v=.455+23*.269/320
  const press=pivot(r,f,'Штамп · '+dir.name,u,1.216,v,k=>{
    k.rod(0x999c9d,0,.186,0,.036,.397,.036)
    k.rod(dir.ink,0,.044,0,.084,.093,.084)
    k.rod(ink,0,-.012,0,.102,.027,.102)
  })
  let card,token,elapsed=0,active=false,marked=false,seen,room
  const [x,,pz]=f.point(0,0,1.332)
  function stop(){
    active=false
    room=null
    press.position.y=1.216
    press.visible=true
    if(token)token.visible=false
    if(card)card.mesh.visible=false
  }
  const station={x,z:pz,ground:0,station:'postmark',name:dir.name,
    get prompt(){return !active?'Поставить штамп · '+dir.name:marked?'Убрать конверт':'Штемпель · '+dir.name},
    read(g){
      if(!nearby(g,g.room,station)||!g.room?.objects?.includes(station)||!g.inventory)return ''
      if(active){if(marked)stop();return ''}
      seen=seals.map((_,i)=>checked(g.inventory,i))
      const fresh=collect(g,which)
      active=true;elapsed=0;marked=false;room=g.room
      card??=paper(r,f,0,.455)
      if(card){
        card.mesh.visible=true;card.draw(seen,which)
        card.mesh.position.set(...f.point(0,.973,.455))
        card.mesh.rotation.x=-pi/2
      }
      g.sound?.fx?.('click')
      return hint(g.inventory,which,fresh)
    }}
  ;(r.objects??=[]).push(station)
  r.demonstration={stop,advance(dt,p){
    if(!active)return
    if(!p||p.hp<=0||Math.hypot(p.x-x,p.z-pz)>1.59||p.hitReaction||p.ragdoll||p.punch>0||p.y>.11||room?.alarm)return stop()
    elapsed+=dt
    if(elapsed>4.32)return stop()
    press.position.y=1.216-.217*(smooth((elapsed-.19)/.291)-smooth((elapsed-.63)/.316))
    if(!marked&&elapsed>=.481){
      seen[which]=true;marked=true
      card?.draw(seen,which)
    }
    if(elapsed>1.441&&seen.every(Boolean)){
      token??=charm(r,f)
      press.visible=false
      token.visible=true
      token.rotation.y=f.yaw-.33+.184*Math.sin(elapsed*3.48)
    }
    if(card){
      const slide=smooth((elapsed-.973)/.532)
      card.mesh.position.set(...f.point(0,.973+.066*slide,.455+.319*slide))
      card.mesh.rotation.x=-pi/2+.246*slide
    }
  }}
  r.drill=c=>{
    if(!active)return false
    const reveal=smooth((elapsed-.789)/.814)
    c.position.set(...f.point(-.184*(1-reveal),1.472+.097*reveal,.98+.106*reveal))
    c.lookAt(...f.point(0,1.078-.025*reveal,.467+.31*reveal))
    return true
  }
}
