import {MeshBasicMaterial,PlaneGeometry,Mesh,DoubleSide} from 'three'
import {display} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {plaque} from './hardware-desk.js'
import {readingDesk,issue,casework} from './reading-fit.js'
import {text,css} from './press.js'
import {autumn} from './graphics.js'

const pi=Math.PI,sides=[-1,1]
const black=0x343133,steel=0x686b6a,paper=0xffecd0,ivory=0xf5eee2,burgundy=0x892933,oak=0xd6ac78
const trolley=[
  '5 ноября 1970 года. На первый маршрут в Йошкар-Оле вышли два троллейбуса.',
  '24 декабря того же года троллейбусы на маршруте № 1 стали ходить регулярно.',
  'До февраля 1971 года ехать можно было бесплатно. Интересно, кто-нибудь всё равно просил билетик?'
]
const diary=[
  'Из тетради водителя. «На Первомайской сел старик с гармошкой. Всю дорогу молчал».',
  '«Перед самым выходом сказал, что на свадьбе наигрался. А теперь впервые слушал мотор».',
  '«Вытащил гармошку, дал одну ноту. В тон. Вышел. Я и не знал, что мы едем на соль-диезе».'
]
const archive={family:'archive',mode:'archive',code:'records',evidence:'part',
  title:'Государственный архив Марий Эл',w:12.61,d:13.12,h:3.34,grid:.597,
  color:0xf1dbbf,tiles:0xcdc6bd,frame:oak,case:0xaf7e55,chair:0x493432,
  trim:0xdaac7f,counter:0x81573f,desk:0xb4804b,accent:0x802f35}
export function archivePlan(door,t){
  if(t?.type==='government'&&t.name==='Государственный архив Республики Марий Эл'&&
    (t.addr||door.b?.addr)==='улица Эшкинина, 10В')return archive
}

function editions(room,x,z){
  const k=display(room,x,z,-pi/2)
  const covers=[0x235038,0x762d3d,0xc0ad86,0xe4ddca,0x1d3f39,0x71402d]
  for(const s of [-1,0,1]){
    k.box(steel,s*1.1,1.224,0,.043,2.447,.05)
    k.box(steel,s*1.1,.056,.173,.074,.067,.577)
  }
  for(const s of sides)k.box(steel,0,1.2+s*1.096,0,2.221,.056,.046)
  for(const s of sides){
    const u=s*.554
    k.box(ivory,u,2.203,.053,1.034,.243,.047)
    k.label('editions'+s,202,56,(c,W,H)=>{
      c.fillStyle=css(ivory);c.fillRect(0,0,W,H)
      text(c,s===-1?'ИЗДАНИЯ':'АРХИВА',W/2,H*.59,W*.9,'bold 38px Georgia',burgundy)
    },u,2.202,.078,.983,.22)
    for(let i=0;i<5;i++){
      const y=.267+i*.355
      k.box(steel,u,y,.184,1.042,.029,.291)
      k.box(steel,u,y+.034,.329,1.042,.051,.014)
      for(let j=0;j<4;j++){
        const a=u+(j-1.5)*.251,h=.285+.012*((i+j)%3),code=s<0?6:(i*5+j)%6
        const hue=covers[code]||ivory
        k.box(hue,a,y+.174,.189,.223,h,.033,0,0,-.469)
        k.label('edition'+code,81,109,(c,W,H)=>{
          c.fillStyle=css(hue);c.fillRect(0,0,W,H)
          if(code===6){
            c.fillStyle='#ab3030';c.fillRect(0,0,W,37)
            c.fillStyle='#983535'
            for(let i=0;i<39;i++)c.fillRect(4+(i*19)%72,57+(i*23)%32,3,4)
          }
          const color=code===2||code===3?black:0xffe6b4
          text(c,['ГОРОД','ДАТЫ','КНИГА','ВРЕМЯ','АРХИВ','КРАЙ','ЙОШКАР-ОЛА'][code],W/2,21,W*.86,'bold 13px Georgia',color)
          c.fillStyle=css(color);c.fillRect(14,37,53,1);c.fillRect(14,43,53,1)
          text(c,1965+code*9,W/2,98,W*.6,'10px Georgia',code===6?burgundy:color)
        },a,y+.182,.206,.216,h-.008,true,-.469)
      }
    }
  }
  k.block(0,.176,2.235,.589)
}

function viewingCase(room,f){
  f.box(steel,0,.811,0,2.062,.129,.842)
  f.box(black,0,.881,0,1.991,.022,.793)
  for(const s of sides){
    f.box(steel,.976*s,.429,0,.067,.782,.738)
    f.box(steel,0,1.25,s*.415,2.074,.022,.024)
    f.box(steel,s*1.021,1.25,0,.024,.022,.817)
    for(const a of sides)f.box(steel,1.021*s,1.071,.409*a,.019,.372,.019)
  }
  // An untextured top pane is the only blended draw per case.
  const pane=new Mesh(new PlaneGeometry(2.015,.808),new MeshBasicMaterial({
    color:0xb8e0de,transparent:true,opacity:.11,depthWrite:false,side:DoubleSide}))
  pane.material.forceSinglePass=true
  pane.position.set(...f.point(0,1.246,0))
  pane.rotation.set(-pi/2,f.yaw,0,'YXZ')
  room.scene.add(pane);room.extra.push(pane)
  f.block(0,0,2.073,.849)
}

function papers(room,f){
  const s=surface(room,'Свитки и письма')
  function roll(k,x,z,width,length,twist){
    const pos=(u,v)=>{
      const t=u/length
      const rise=.172*Math.sin(t*5.61+twist)**4
      return f.point(x+u,.902+rise+.02*k+.003*Math.sin(v*33),z+v+.037*Math.sin(t*6.28))
    }
    const ink=0x917d65,base=k?0xe9d2a4:0xf0dda8
    for(let j=0;j<76;j++){
      const a=length*j/76,b=length*(j+1)/76
      const point=(u,v)=>s.point(base,...pos(u,v))
      s.quad(point(a,0),point(a,width),point(b,width),point(b,0))
      if(j%2||j<3||j>71)continue
      const line=(u,v)=>{
        const [x,y,z]=pos(u,v)
        return s.point(ink,x,y+.0023,z)
      }
      for(let l=0;l<11;l++){
        const v=width*(.107+.069*l)
        const u=a+.0015*Math.sin(13*j+2*l),d=.003+.005*Math.cos(j*l)**2
        if(Math.sin(j*23+l*11)<-.64)continue
        s.quad(line(u,v),line(u+.003,v+.012),line(u+d,v+.011),line(u+d,v))
      }
    }
  }
  roll(0,-.821,-.28,.197,1.369,.911)
  roll(1,-.221,-.032,.176,1.142,1.087)
  for(let i=0;i<4;i++){
    const u=-.592+.078*i
    f.box(i%2?paper:0xe9d6ac,u,.901+.008*i,.104,.298,.009,.233,.21*i)
  }
  for(const u of [-.547,.635])f.box(ivory,u,.897,.302,.317,.011,.094)
  s.finish()
}

function depot(f){
  const blue=0x287a95,glass=0x384a51
  for(const s of sides){
    const u=s*.503
    f.box(s<0?blue:burgundy,u,.993,0,.788,.114,.216)
    f.box(ivory,u,1.079,0,.784,.094,.214)
    f.box(ivory,u,1.134,0,.761,.041,.203)
    for(const a of sides){
      f.box(glass,u+.395*a,1.076,0,.006,.071,.202)
      for(let i=0;i<8;i++){
        const x=u+(i-3.5)*.096
        f.box(glass,x,1.079,.109*a,.083,.073,.008)
        f.box(ivory,x,1.091,.113*a,.084,.004,.004)
      }
      for(const j of sides){
        const x=u+j*.237
        f.rod(black,x,.952,.107*a,.095,.028,.096,0,0,pi/2)
        f.rod(s<0?ivory:0x8c4a3e,x,.952,.122*a,.049,.008,.047,0,0,pi/2)
      }
      f.rod(ivory,u-.398,.987,.081*a,.028,.008,.027,0,pi/2)
      f.box(steel,u+.223,1.195,a*.034,.429,.006,.007,0,.158)
    }
    f.box(steel,u,1.164,0,.156,.016,.149)
    f.box(ivory,u,.898,.262,.527,.008,.112)
    f.label('first-route'+s,165,47,(c,W,H)=>{
      c.fillStyle='#f9ebce';c.fillRect(0,0,W,H)
      text(c,s<0?'НОЯБРЬ':'1970',W/2,H/2,W-17,'bold 29px Georgia',black)
    },u,.903,.265,.471,.099,true,-pi/2)
  }
}

export function records(room){
  const {width:w,depth:d,profile:p}=room
  issue(room)
  const rear=display(room,0,-d*.5)
  for(const s of sides){
    for(let j=0;j<2;j++)casework(rear,s*(3.25+j*1.346),0,1.34,11+j,p,6)
    const f=display(room,s*2.844,-.234,-s*pi/2)
    viewingCase(room,f)
    if(s===1)depot(f)
    else papers(room,f)
    plaque(f,0,.676,.411,1.769,.221,s<0?'ИЗ ТЕТРАДИ ВОДИТЕЛЯ':'ПЕРВЫЙ МАРШРУТ',p.accent)
    let i=0
    const lines=s===1?trolley:diary
    ;(room.objects??=[]).push({x:s*1.683,z:-.234,ground:0,prompt:s===1?'История троллейбуса':'Прочесть отрывок',
      get caption(){return lines[i]},read(){const line=lines[i];i=(i+1)%lines.length;return line}})
    readingDesk(room,s*3.431,3.389,0,'paper',2,s<0)
    readingDesk(room,s*4.538,-2.974,-s*pi/2,'computer',3)
  }
  editions(room,w/2-.133,-.295)
  const a=display(room,-w/2,0,pi/2)
  for(let i=-1;i<=1;i++){
    const u=3.022*i
    a.box(ivory,u,1.747,.077,2.342,2.045,.154)
    autumn(room,...a.point(u,1.745,.162),2.226,1.945,i===1?1:-1,pi/2)
    a.box(ivory,u,1.753,.185,.049,1.953,.036)
    a.box(ivory,u,.742,.231,2.419,.066,.462)
    a.block(u,.216,2.357,.451)
  }
}
