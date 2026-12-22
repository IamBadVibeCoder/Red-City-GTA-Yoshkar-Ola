import {display} from './retail-fixtures.js'
import {study} from './gallery-art.js'
import {cushion} from './inn-fabric.js'

const pi=Math.PI
export const ink=0x241e1d,ivory=0xfff1d8,gold=0xb88f56,walnut=0x5a3626,oak=0x9d6943,lit=0xffe6ad
export const both=[-1,1]

export function pot(room,x,z,short=false){
  const k=display(room,x,z)
  const h=short?.39:.568,w=short?.386:.49
  k.rod(ink,0,.026,0,w*.914,.051,w*.914)
  k.rod(0xebe2ce,0,h*.5+.039,0,w,h,w)
  k.rod(gold,0,h+.025,0,w+.022,.026,w+.022)
  k.rod(walnut,0,h+.046,0,w-.05,.017,w-.05)
  for(let i=0;i<16;i++){
    const a=pi*.764*i
    const length=h*(1.18+((i*3)%11)*.151)
    const r=h*(.28+((i*7)%13)*.034)
    const u=Math.sin(a)*r,v=Math.cos(a)*r
    const color=[0x3c6132,0x598042,0x637341,0x2d6839][i%4]
    k.rod(color,.5*u,h+.5*length,.5*v,.017,length+.026,.017,a,0,Math.atan2(r,length))
    k.ball(color,u,h+length,v,.211,.544,.093,a,0,1.043)
    k.ball(0x6a8a43,u*.77,h+length*.856,v*.77,.144,.463,.087,a+.95,0,.792)
  }
  k.block(0,0,w+.084,w+.084)
}

export function painting(k,x,y,w,h,n,v=.086){
  k.box(walnut,x,y,v-.04,w,h,.067)
  k.box(0xf9eedc,x,y,v,w-.052,h-.052,.02)
  k.label('local-work'+n,168,196,study(n),x,y,v+.012,w-.17,h-.17)
}

export function coffeeTable(room,x,z,black=false){
  const k=display(room,x,z)
  k.rod(ink,0,.025,0,.469,.05,.469)
  k.rod(gold,0,.242,0,.082,.424,.082)
  k.rod(gold,0,.464,0,.719,.04,.719)
  k.rod(black?ink:ivory,0,.505,0,.764,.063,.764)
  k.rod(0x6e8e91,0,.641,0,.105,.209,.105)
  for(let i=-1;i<=1;i++){
    k.rod(0x577746,.036*i,.79,0,.014,.301,.014,0,-.309*i)
    k.ball([ivory,0xb64d3e,0xf5c777][i+1],.083*i,.924-.03*i,0,.134,.112,.099)
  }
  k.box(0xa85946,.119,.548,.172,.204,.023,.163,.27)
  k.box(ivory,.119,.557,.172,.194,.013,.149,.27)
  k.block(0,0,.762,.762)
}

export function pendant(k,x,h,z,style='cane',drop=.7){
  const y=h-drop
  k.rod(ink,x,h-drop*.5,z,.021,drop,.021)
  if(style==='brass'){
    k.rod(gold,x,y,z,.293,.471,.293)
    k.rod(0xd0a367,x,y-.227,z,.337,.036,.337)
    k.lamp(lit,x,y-.246,z,.228,.027,.221)
  }else if(style==='crystal'){
    k.rod(gold,x,y+.066,z,.139,.393,.139)
    for(let i=0;i<7;i++){
      const a=i/7*2*pi,u=x+.317*Math.sin(a),v=z+.317*Math.cos(a)
      k.rod(gold,(x+u)*.5,y-.018,(z+v)*.5,.021,.339,.021,a,0,pi/2)
      k.rod(gold,u,y,v,.062,.157,.062)
      k.lamp(lit,u,y+.178,v,.074,.184,.073)
      k.ball(0xc5c4b8,u,y-.17,v,.082,.184,.087)
    }
  }else{
    k.flare(0xc39357,x,y,z,.589,.36,.589)
    for(let i=0;i<8;i++){
      const span=.316+i*.042
      k.rod(i%2?0xa47649:0xd9b478,x,y+.16-i*.048,z,span,.012,span)
    }
    k.lamp(lit,x,y-.186,z,.423,.012,.418)
  }
}

export function settee(m,k,color,buttons=false){
  k.box(walnut,0,.216,0,1.968,.241,.694)
  for(const s of both){
    cushion(m,k,color,s*.439,.425,0,.868,.253,.738)
    cushion(m,k,color,s*.907,.559,0,.224,.461,.766)
  }
  cushion(m,k,color,0,.682,-.319,1.971,.767,.291,-.111)
  if(buttons)for(let i=-5;i<=5;i++)for(let j=0;j<3;j++)
    k.rod(0x38211b,i*.15+.059*(j&1),.573+j*.149,-.159-j*.019,.043,.027,.043,0,0,Math.PI*.5)
  k.block(0,-.029,2.067,.875)
}
export function localMap(k,x,y,width,v=.084){
  const height=width*.784
  k.box(walnut,x,y,v-.041,width+.083,height+.087,.068)
  k.label('inn-directions',386,304,(c,w,h)=>{
    c.fillStyle='#efe4c9'
    c.fillRect(0,0,w,h)
    c.translate(w*.5,h*.5+22)
    c.rotate(.31)
    for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++){
      c.fillStyle=(i+j)%5?'#c3aea3':'#9daf7b'
      c.fillRect(i*42,j*32,36,26)
    }
    c.strokeStyle='#6999a1';c.lineWidth=28
    c.beginPath();c.moveTo(81,185);c.bezierCurveTo(101,41,3,13,58,-132);c.stroke()
    c.strokeStyle='#b87356';c.lineWidth=4
    c.beginPath();c.moveTo(3,-178);c.lineTo(3,180);c.moveTo(-225,-33);c.lineTo(224,-33);c.stroke()
    c.rotate(-.31)
    c.fillStyle='#693d2b'
    c.fillRect(-w*.5,-h*.5-22,w,52)
    c.fillStyle='#f9ebce';c.font='bold 22px Arial';c.textAlign='center'
    c.fillText('ЦЕНТР   •   ЙОШКАР-ОЛА',0,-h*.5+11)
    for(const [a,b,t] of [[-104,-36,'Кремль'],[-41,74,'Театр'],[91,-53,'Мост']]){
      c.fillStyle='#7d2f22'
      c.beginPath();c.arc(a,b,8,0,2*pi);c.fill()
      c.font='bold 18px Arial';c.fillText(t,a,b+24)
    }
  },x,y,v,width,height)
}
