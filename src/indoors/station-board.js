import {BufferGeometry, CanvasTexture, Float32BufferAttribute, Mesh, MeshBasicMaterial, SRGBColorSpace} from 'three'
import {railTimes} from '../life/rail-schedule.js'
import {print,text} from './press.js'

// Station displays and platform selection share the same local game
// clock. Intercity destinations outside the map are information only.
const schedules={
  rail:[
    ['Казань',1,'train',railTimes(2,-1)],
    ['Яранск',2,'yaransk',railTimes(2,1)],
    ['Москва',1,'moscow','1926'],
  ],
  bus:[
    ['Чебоксары',10,'cheb','0605 0730 0820 0910 0946 1015 1155 1300 1430 1540 1620 1730 1830'],
    ['Звенигово',1,'zven','0600 0655 0805 0940 1045 1204 1345 1425 1510 1558 1730 1815'],
    ['Козьмодемьянск',10,null,'1135 1325'],
    ['Казань',8,'kazan','0640 1010 1230 1515 1710 1930'],
    ['Волжск',4,null,'0610 0900 1110 1235 1350 1525 1640 1745 1840'],
    ['Москва',9,null,'2030'],
  ],
  aksamatovo:[['Йошкар-Ола',1,null,railTimes(4,-1)],['Яранск',1,null,railTimes(4,1)]],
  nolka:[['Йошкар-Ола',1,null,railTimes(5,-1)],['Яранск',1,null,railTimes(5,1)]],
  kuyar:[['Казань',1,null,railTimes(1,-1)],['Йошкар-Ола',1,null,railTimes(1,1)]],
}
const two=n=>String(n).padStart(2,'0')
const clock=m=>two(Math.floor(m/60))+':'+two(m%60)
function prepare(service){
  const list=[]
  for(const [name,gate,voice,times] of schedules[service==='key'?'kuyar':service])for(const time of Array.isArray(times)?times:times.split(' ')){
    const at=typeof time==='number'?time:Number(time.slice(0,2))*60+Number(time.slice(2))
    list.push({name,gate,voice,at,clock:clock(at)})
  }
  return list.sort((a,b)=>a.at-b.at)
}

export function departureBoard(service){
  const trips=prepare(service)
  const bus=service==='bus'
  const state={service,minute:-1,rows:[],clock:'',gate:bus?'пл.':'путь'}
  state.tick=(minutes,day=0)=>{
    const minute=Math.floor(minutes)%1440
    if(minute===state.minute&&day===state.day||!(minute>=0))return false
    state.day=day
    state.minute=minute
    state.clock=clock(minute)
    let i=trips.findIndex(q=>q.at>=minute)
    if(i===-1)i=trips.length
    state.rows=[]
    for(let n=0;n<Math.min(5,trips.length);n++){
      const trip=trips[(i+n)%trips.length]
      const tomorrow=trip.at<minute
      const wait=trip.at+(tomorrow?1440:0)-minute
      // After the seasonal service to Yaransk ends, only the in-game
      // shuttle to Lesnaya remains on the northern part of the track.
      const seasonal=trip.name==='Яранск'&&day+Number(tomorrow)>2
      const row=seasonal?{...trip,name:'Лесная',voice:null}:trip
      state.rows.push({...row,tomorrow,wait,boarding:wait>0&&wait<=(bus?7:13)})
    }
    const a=state.rows[0]
    state.message=(service==='key'?'Из Куяра · ':'')+a.name+' · '+(a.tomorrow?'завтра в ':'')+a.clock+' · '+state.gate+' '+a.gate+
      (!a.wait?' · отправление':a.boarding?' · посадка':'')
    return true
  }
  state.tick(720)
  return state
}

function paint(c,state){
  const W=640
  const bus=state.service==='bus'
  c.fillStyle=bus?'#151619':'#202634';c.fillRect(0,0,W,300)
  c.fillStyle=bus?'#b52818':'#b43230';c.fillRect(0,42,W,7)
  const ink=bus?'#ffcd72':'#f6dfaa'
  text(c,state.service==='key'?'ИЗ КУЯРА':'ОТПРАВЛЕНИЕ',20,24,285,'bold 26px Arial','#f1f0eb','left')
  text(c,state.gate.toUpperCase(),431,24,94,'bold 20px Arial','#f1f0eb')
  text(c,state.clock,W-62,24,108,'bold 32px monospace','#ff796c')
  state.rows.forEach((v,i)=>{
    const y=77+i*48
    c.fillStyle=i%2?'#242c32':'#151c22';c.fillRect(0,y-23,W,46)
    const col=v.boarding?'#a6efc8':ink
    text(c,v.name,18,y,241,'bold 26px Arial',col,'left')
    text(c,v.clock,322,y,120,'bold 28px monospace',col)
    text(c,''+v.gate,430,y,65,'bold 26px Arial',col)
    const label=!v.wait?'отпр.':v.boarding?'посадка':v.tomorrow?'завтра':'через '+v.wait+' мин'
    text(c,label,551,y,153,'bold 21px Arial',col)
  })
}

// All copies of the clock and split-flap board share one small dynamic
// texture. No rebuild or texture allocation while the minute stays the same.
export function boards(r,service,screens){
  const state=departureBoard(service),k=r.kit
  const coords=[],uv=[],tris=[]
  for(const [x,y,z,w] of screens){
    const h=w*300/640
    k.box(0x282b2d,x,y,z-.067,w+.075,h+.075,.129)
    const a=coords.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      coords.push(x+w*(u-.5),y+h*(v-.5),z+.003)
      uv.push(u,v)
    }
    tris.push(a,a+1,a+2,a,a+2,a+3)
  }
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=640;canvas.height=300
    const c=canvas.getContext('2d',{alpha:false})
    paint(c,state)
    const map=new CanvasTexture(canvas)
    map.colorSpace=SRGBColorSpace
    const geo=new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute(coords,3))
    geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geo.setIndex(tris)
    const mesh=new Mesh(geo,new MeshBasicMaterial({map}))
    mesh.name='Отправление · '+service
    r.extra.push(mesh)
    r.scene.add(mesh)
    const tick=state.tick
    state.tick=(minutes,day)=>{
      if(!tick(minutes,day))return false
      paint(c,state);map.needsUpdate=true
      return true
    }
  }
  return state
}
// The large round dial over the hall and the small timetable always agree.
// Paint only the dial once in the existing atlas, then move eight vertices
// in place when a whole minute passes, even across a saved midnight.
export function clockFace(r,state,x,y,z,d,roman=false){
  const k=r.kit,pi=Math.PI
  k.box(roman?0x292321:0x42413d,x,y,z-.076,d+.038,d+.038,.139)
  print(r,roman?'pub-minute':'station-minute',196,196,(c,w,h)=>{
    c.fillStyle=roman?'#292321':'#414644';c.fillRect(0,0,w,h)
    c.translate(98,98)
    c.fillStyle=roman?'#d4ab72':'#f9efd6'
    c.beginPath();c.arc(0,0,94,0,2*pi);c.fill()
    for(let i=0;i<60;i++){
      c.fillStyle=i%5?'#656060':'#2e3130'
      c.fillRect(i%5?-1:-2.6,-90,i%5?2:5.2,i%5?6:15)
      c.rotate(pi/30)
    }
    for(let n=1;n<=12;n++){
      const a=n*pi/6
      const number=roman?['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][n-1]:''+n
      text(c,number,60*Math.sin(a),-60*Math.cos(a),30,roman?'bold 17px serif':'bold 17px Arial','#332f2b')
    }
    c.fillStyle='#98372e'
    c.fillRect(-18,24,36,7)
  },x,y,z,d,d,0,false)
  const geometry=new BufferGeometry()
  const position=new Float32BufferAttribute(new Float32Array(24),3)
  geometry.setAttribute('position',position)
  geometry.setIndex([0,1,2,2,3,0,4,5,6,6,7,4])
  const m=new Mesh(geometry,new MeshBasicMaterial({color:0x272423}))
  m.name=roman?'Часы в пабе':'Вокзальные часы'
  m.position.set(x,y,z+.004)
  r.extra.push(m)
  r.scene.add(m)
  function draw(){
    for(let i=0;i<2;i++){
      const a=2*pi*state.minute/(i?60:720)
      let n=i*4
      for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const w=u*d*(i?.011:.022),l=d*(v<0?-.067:i?.427:.236)
        position.setXYZ(n++,Math.cos(a)*w+Math.sin(a)*l,Math.cos(a)*l-Math.sin(a)*w,.001*i)
      }
    }
    position.needsUpdate=true
  }
  draw()
  const tick=state.tick
  state.tick=(minutes,day)=>{
    if(!tick(minutes,day))return false
    draw()
    return true
  }
}
