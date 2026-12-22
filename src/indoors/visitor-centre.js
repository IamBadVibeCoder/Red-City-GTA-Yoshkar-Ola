import {poster} from './exhibit.js'
import {desk,display} from './retail-fixtures.js'
import {text} from './press.js'
import {miniatures} from './gift-toys.js'
import {plaque} from './hardware-desk.js'
import {plant} from './food-display.js'

const white=0xf5f2e7,red=0xb52725,metal=0x32383d,pine=0xd4b68c
const covers=['ЙОШКАР-ОЛА','МАРИЙ ЭЛ','ВЫХОДНЫЕ','ПЕШКОМ']
const tones=[0xd33629,0x293d81,0xcf8024,0x256554]
const routes=[
  'У часов зайдите в «Лудо». У правой стены можно завести игрушечную реку и послушать, как плывут утята.',
  'На Царьградском, 33 загляните в «Пол-неба». На экране у правой стены можно пролистать историю имён города.',
  'На Ленинском, 24 поднимитесь в галерее наверх. Там у триптиха «Смена» прочтите историю одного таксиста.',
  'На Эшкинина, 2 поднимитесь на семнадцатый этаж. Слева выход на видовую площадку. Сделайте снимок для выставки.'
]

function cover(i){
  return (c,w,h)=>{
    c.fillStyle='#'+tones[i].toString(16)
    c.fillRect(0,0,w,h)
    text(c,covers[i],w/2,h*.2,w*.91,'900 17px sans-serif')
    c.fillStyle='#fff5c8'
    c.beginPath();c.arc(w*.69,h*.55,w*.201,0,Math.PI*2);c.fill()
    for(let n=0;n<6;n++){
      const left=w*n/6,top=h*(.57+((n+4*i)%5)*.069)
      c.fillStyle=n%2?'#fbdfa3':'#ec9652'
      c.fillRect(left,top,w/6+1,h)
      c.fillStyle='#6b301f'
      c.fillRect(left,top-5,w/6+1,6)
      c.fillRect(left+w/17,top+9,4,8)
    }
  }
}

function maps(f){
  f.box(pine,0,.995,.167,2.01,1.99,.302)
  f.box(metal,0,.273,.312,2.071,.538,.609)
  f.block(0,.348,2.114,.716)
  for(let i=0;i<4;i++){
    const y=.603+.381*i
    f.box(white,0,y,.459,2.093,.052,.334)
    for(let j=0;j<7;j++){
      const x=.281*(j-3),code=(i+j)%4
      f.box(tones[code],x,y+.161,.483,.232,.287,.103)
      f.label('cover'+code,144,177,cover(code),x,y+.161,.537,.229,.285)
    }
    f.box(metal,0,y+.061,.587,2.024,.018,.021)
  }
  plaque(f,0,2.223,.232,2.211,.372,'Маршруты выходного дня',red)
}

function lounge(r){
  const w=r.width/2
  for(const s of [-1,1]){
    const f=display(r,w*s,.89,-s*Math.PI/2)
    f.box(0x877b71,0,.244,.543,2.467,.323,.878)
    f.box(0xc5c1bb,0,.704,.231,2.419,.817,.287,0,0,-.074)
    f.block(0,.518,2.512,1.048)
    for(const a of [-1,1]){
      f.box(0xb1a79f,a*1.168,.524,.546,.179,.341,.838)
      f.box(0xd9d3c8,a*.54,.423,.617,1.065,.118,.697)
      f.box(0xd8d1c9,a*.541,.813,.344,1.062,.581,.135,0,0,-.071)
    }
    for(let i=0;i<3;i++)miniatures(f,(i-1)*.86,1.958,.038,.713,.904,i+3*(s+1))
    f.box(metal,0,2.771,.061,2.77,.062,.047)
    f.lamp(0xffefd7,0,2.734,.057,2.631,.044,.061)
    const [x,,z]=f.point(.54,0,.604)
    ;(r.waiting??=[]).push({x,z,phase:2.06+s,yaw:Math.PI-f.yaw,speed:0,
      seated:.478,variant:s<0?4:25,phone:s<0})
  }
}

function exhibition(r,x,z){
  poster(r,x,1.716,z,'Сними город на телефон')
  let selected=0,hold=0
  const exhibit={x,z:z+1.782,ground:0,prompt:'Смотреть фотовыставку',read(g){
    if(!g.photos?.length)return 'Сделайте снимок в игре и вернитесь. Ваш «Любимый уголок» появится на этом экране.'
    const count=Math.min(8,g.photos.length)
    if(hold>0)selected=(selected+1)%count
    else selected=0
    const pic=g.photos[selected]
    hold=4.8
    r.showPhoto?.(pic)
    return 'Любимый уголок  ·  '+(selected+1)+' из '+count+'  ·  '+(pic.label||'Йошкар-Ола')
  }}
  r.objects.push(exhibit)
  r.demonstration={advance(dt,p){
    if(hold<=0)return
    hold=Math.max(0,hold-dt)
    if(p.ragdoll||p.speed>.36||Math.hypot(p.x-x,p.z-exhibit.z)>1.55)hold=0
    exhibit.prompt=hold>0?'Следующий снимок':'Смотреть фотовыставку'
  },stop(){hold=0}}
  r.drill=(c,p)=>{
    if(hold<=0||p.ragdoll||p.speed>.36)return false
    c.position.set(x,1.711,z+2.332)
    c.lookAt(x,1.689,z)
    c.fov=Math.min(89,52*Math.max(1,1.62/c.aspect))
    return true
  }
}

// The little pavilion offers the map set and a gallery of LOCAL screenshots.
// No album URLs are sent elsewhere. The same wall display as the tower
// decodes only size-limited data URLs created by the in-game camera.
export function visitorCentre(r){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=r
  const back=display(r,0,-d/2)
  back.box(red,0,h*.5,.046,3.271,h,.087)
  plaque(back,0,2.474,.104,3.198,.669,'ЙОШКАР-ОЛА',red,'ТУРИСТИЧЕСКАЯ  СПРАВОЧНАЯ')
  desk(r,white,pine,2.81)
  for(let j=0;j<3;j++){
    const x=.397+j*.281
    k.box(tones[j],x,1.165,z+.169,.242,.307,.092)
    display(r,x,z+.219).label('cover'+j,144,177,cover(j),0,1.165,0,.241,.304)
  }
  for(const s of [-1,1]){
    plant(k,s*1.817,.014,z-.883,1.419)
    r.block(s*1.817,z-.883,.508,.486)
    for(let j=-1;j<2;j++)for(let i=-1;i<=1;i++)
      k.lamp(0xfffcf4,i*3.08+s*.438,h-.06,j*2.293,.739,.064,.305)
  }
  lounge(r)
  maps(display(r,3.227,-d/2))
  let step=0
  r.objects=[{x:3.227,z:1.602-d/2,ground:0,prompt:'Выбрать прогулку',
    read:()=>routes[step++%routes.length]}]
  exhibition(r,-3.143,.754-d/2)
}
