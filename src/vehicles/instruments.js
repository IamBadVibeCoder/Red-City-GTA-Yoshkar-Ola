import {revs} from './revs.js'
import * as T from 'three'
import {indicatorOn} from './flasher.js'
import {Batch,canvasTexture} from '../render/mesh.js'
import {abs,min,clamp} from '../life/math.js'

const PI=Math.PI
const pointer=t=>PI*(1.25-1.5*clamp(t,0,1))
const two=n=>String(n).padStart(2,'0')
const clock=minutes=>two(Math.floor(minutes/60)%24)+':'+two(Math.floor(minutes)%60)
function ink(c,text,x,y,size,color='',w=768){
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='700 '+size+'px Arial,sans-serif'
  if(color)c.fillStyle=color
  c.fillText(text,x,y,w)
}
function atlas(old){
  if(typeof document==='undefined')return null
  return canvasTexture(1024,512,(c,w,h)=>{
    const col=old?'#e7e2bb':'#cae6ef',accent=old?'#82bb84':'#7fcaff'
    const dark='#15181c',nickel=old?'#938c7e':'#919ca7'
    const disk=(r,s)=>{
      c.fillStyle=s;c.beginPath();c.arc(0,0,r,0,2*PI);c.fill()
    }
    const rect=(x,y,w,h,fill)=>{
      c.fillStyle=fill;c.fillRect(x,y,w,h)
    }
    rect(0,0,w,h,'#101317')
    for(let i=0;i<2;i++){
      c.save()
      c.translate(i?728:296,183)
      disk(179,'#05080b');disk(170,nickel);disk(166,'#070a0d')
      disk(155,'#161b1f')
      const count=i?40:45,div=i?5:5
      for(let j=0;j<=count;j++){
        const a=pointer(j/count),bold=j%div===0
        const hue=i&&j>30?'#ff7754':col
        c.save();c.rotate(-a)
        rect(bold?127:138,bold?-3:-2,bold?25:14,bold?6:4,hue)
        c.restore()
        if(bold){
          const n=i?j/5:j*4
          ink(c,n,Math.cos(a)*107,-Math.sin(a)*107,i?31:26,hue)
        }
      }
      ink(c,i?'×1000':'км/ч',0,54,23,col)
      if(!i){
        rect(-64,72,128,29,'#080c0f')
        for(let n=0;n<6;n++)ink(c,'129412'[n],-51+n*20.8,87,23,n===5?'#ce8648':col)
      }else ink(c,'об/мин',0,81,18,nickel)
      disk(17,'#272c31');disk(10,'#0e1114')
      c.restore()
    }
    // Cooling and charging scales are painted. Power and condition
    // indicators in the centre are separate live segments.
    for(const x of [65,959]){
      rect(x-49,60,98,233,'#25282b')
      rect(x-45,64,90,225,dark)
      ink(c,x<512?'12V':'°C',x,256,26,col)
      for(let j=0;j<13;j++){
        const k=x<512?j<2:j>10
        rect(x-26,214-j*11,j%3?24:48,3,k?'#ff6944':col)
      }
      rect(x-33,x<512?124:143,61,6,'#eb773c')
    }
    rect(461,125,101,132,'#090d0d')
    for(let n=0;n<6;n++){
      const x=296+n*86
      rect(x,380,73,56,'#080d0f')
      rect(x+3,383,67,50,'#242b30')
      ink(c,n+1,x+37,407,27,col)
    }
    ink(c,'FM',146,410,28,accent)
    ink(c,'AM',871,409,28,accent)
    for(let j=0;j<28;j++)rect(123+j*29,467,21,17,'hsl('+(206-j*7.7)+',64%,57%)')
    for(const x of [404,740])rect(x,459,5,39,nickel)
    for(let x=0;x<w;x+=3)rect(x,0,1,h,'rgba(0,0,0,.079)')
  },false)
}

function face(b,x,y,z,w,h,top=0,bottom=1,color=0xffffff){
  const u=w*.5,v=h*.5
  b.quad(color,[x-u,y-v,z],[x+u,y-v,z],[x+u,y+v,z],[x-u,y+v,z],
    [0,1-bottom,1,1-bottom,1,1-top,0,1-top])
}
function liveSurface(){
  if(typeof document==='undefined')return null
  return canvasTexture(512,128,(c,w,h)=>c.clearRect(0,0,w,h),false)
}
function instrumentMeshes(root,skin,x,y,z,w){
  const b=new Batch()
  face(b,x,y,z,w,.16,0,.714)
  face(b,0,y-.173,z+.042,.231,.021,.721,.856)
  face(b,0,y-.222,z+.043,.246,.017,.879,.994)
  const dialMat=new T.MeshBasicMaterial({map:atlas(skin.old),toneMapped:false,side:T.DoubleSide})
  const dials=b.build(dialMat,root,false,false)
  const lcd=new Batch()
  face(lcd,0,y+.004,z+.044,.239,.064)
  const light=new T.MeshBasicMaterial({map:liveSurface(),toneMapped:false,side:T.DoubleSide})
  const display=lcd.build(light,root,false,false)
  const red=new Batch()
  for(let i=0;i<2;i++){
    const shift=x+(i?1:-1)*.211*w
    red.quad(0xff631e,[shift,y,z+.004],[shift,y,z+.004],[shift,y,z+.004],[shift,y,z+.004])
    red.quad(0xffbd6f,[shift,y,z+.004],[shift,y,z+.004],[shift,y,z+.004],[shift,y,z+.004])
  }
  for(const s of [-1,1])face(red,x+s*.013,y+.016,z+.003,.014,.008,0,1,0x263531)
  face(red,x,y-.009,z+.003,.027,.009,0,1,0x1c242b)
  const needles=red.build(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}),root,false,false)
  needles.frustumCulled=false
  return {needles,dials,display}
}
function displayText(ctx,label,time,skin,kmh,gear,alert){
  ctx.fillStyle=skin.old?'#111b15':'#101722'
  ctx.fillRect(0,0,512,128)
  const bright=alert?'#ff7751':skin.old?'#f8b457':'#a9dcff'
  ink(ctx,label,156,67,53,bright,292)
  const name=skin.cab?time:kmh+' '+gear
  ink(ctx,name,412,67,52,bright,177)
  ctx.fillStyle=bright;ctx.fillRect(313,19,3,92)
  ctx.fillStyle='rgba(0,0,0,.22)'
  for(let y=1;y<128;y+=5)ctx.fillRect(0,y,512,2)
}
export function instruments(root,skin,x,y,z,w){
  const {needles,dials,display}=instrumentMeshes(root,skin,x,y,z,w)
  const p=needles.geometry.attributes.position
  const c=needles.geometry.attributes.color
  const shade=new T.Color()
  const speedo={speed:0,rpm:0,turn:0,gear:0,display}
  function setNeedle(i,amount){
    const shift=x+(i?1:-1)*.211*w
    const a=pointer(amount),dx=Math.cos(a),dy=Math.sin(a)
    for(let n=0;n<2;n++){
      const off=i*8+n*4,h=z+.004+n*.001
      const u=n?.0012:.0027,d=(n?.124:.147)*w
      p.setXYZ(off,shift-dx*.014-dy*u,y-dy*.014+dx*u,h)
      p.setXYZ(off+1,shift+dx*d-dy*u*.39,y+dy*d+dx*u*.39,h)
      p.setXYZ(off+2,shift+dx*d+dy*u*.39,y+dy*d-dx*u*.39,h)
      p.setXYZ(off+3,shift-dx*.014+dy*u,y-dy*.014-dx*u,h)
    }
  }
  function light(n,color){
    shade.setHex(color)
    for(let j=16+4*n;j<20+4*n;j++)c.setXYZ(j,shade.r,shade.g,shade.b)
  }
  function update(car,t,night,minutes,dt){
    const on=car.hp>0,kmh=abs(car.speed||0)*3.6
    const {gear,rpm:target}=revs(car,speedo.gear)
    speedo.speed=kmh
    speedo.gear=gear
    speedo.rpm+=(target-speedo.rpm)*(speedo.initial?min(1,dt*9.6):1)
    speedo.initial=true
    setNeedle(0,kmh/180)
    setNeedle(1,speedo.rpm/8000)
    p.needsUpdate=true
    const emergency=car.hazard>0
    const blink=indicatorOn(car,t)
    light(0,blink&&(emergency||car.turn<0)?0x72e29b:0x263531)
    light(1,blink&&(emergency||car.turn>0)?0x72e29b:0x263531)
    light(2,car.hp<32?0xff532d:car.brake?0xff9142:on?0x4ab174:0x1c242b)
    c.needsUpdate=true
    dials.material.color.setScalar(on?.81+.24*night:.24)
    const label=car.hp<32?'СЕРВИС':skin.cab?(car.passengers?'ЗАНЯТ':'СВОБОДЕН'):
      car.police?'ПАТРУЛЬ':skin.van?'РАДИО':clock(minutes)
    const code=gear<0?'R':gear||'N'
    const key=[label,Math.floor(minutes),skin.cab?0:Math.round(kmh),code].join('/')
    display.visible=on
    if(on&&display.material.map&&speedo.key!==key){
      const texture=display.material.map
      displayText(texture.image.getContext('2d'),label,clock(minutes),skin,Math.round(kmh),code,car.hp<32)
      texture.needsUpdate=true
      speedo.key=key
    }
  }
  return Object.assign(speedo,{update})
}
