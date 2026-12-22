import {text,css} from './press.js'
import {black,ivory} from './food-display.js'

const gold=0xe0aa54,green=0x284339
const turn=Math.PI*2
function oval(c,color,x,y,w,h,angle=0){
  c.fillStyle=css(color)
  c.beginPath()
  c.ellipse(x,y,w,h,angle,0,turn)
  c.fill()
}
function ribbon(c,color,points,width=1.6){
  c.strokeStyle=css(color)
  c.lineWidth=width
  c.beginPath()
  c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=6)c.bezierCurveTo(...points.slice(i,i+6))
  c.stroke()
}

function goat(c,w,h){
  const bg=c.createLinearGradient(0,0,w,h)
  bg.addColorStop(0,'#f8da7a')
  bg.addColorStop(.82,'#e39819')
  bg.addColorStop(1,'#cc7a0e')
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.translate(w*.47,h*.495);c.scale(w/356,h/324)
  for(let i=0;i<20;i++)oval(c,0xf5c24d,186*Math.sin(i*9.137),164*Math.cos(i*5.29),23+i%4*6,39,i*.287)
  c.rotate(-.317)
  const blue=0xb3abb0,white=0xfaf2db,shadow=0xd6c6b7,line=0x653f33
  for(const s of [-1,1]){
    c.save()
    c.scale(s,1)
    ribbon(c,line,[26,-47,28,-108,67,-146,113,-146],19)
    for(let i=0;i<7;i++){
      const x=38+7*i,y=-103-9*i+.649*i*i
      oval(c,0x92755f,x,y,5,12,-.69)
    }
    oval(c,white,98,-42,60,21,-.596)
    oval(c,0xe7ae88,103,-43,44,13,-.596)
    oval(c,shadow,71,-32,23,11,-.601)
    c.restore()
  }
  oval(c,shadow,0,3,83,98)
  oval(c,white,0,3,77,111)
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    oval(c,0xe3d3bd,58,-16,28,44,.134)
    ribbon(c,line,[28,-13,36,-42,68,-39,78,-27],6)
    oval(c,line,54,-8,19,12,.022)
    oval(c,gold,55,-11,11,11)
    oval(c,black,57,-12,9,3)
    oval(c,white,58,-15,2,2)
    for(let i=0;i<12;i++)
      ribbon(c,i%2?white:shadow,[56+i,-61,32+i,-87,27,-92,17,-85],1.6)
    oval(c,0xeedbc1,41,33,16,42,.449)
    c.restore()
  }
  for(let j=0;j<20;j++){
    const x=(j-10)*.029
    ribbon(c,j%2?white:shadow,[74*x,105,66*x,134,91*x,145,37*x+6,166],6)
    ribbon(c,j%3?white:blue,[124*x,-49,55*x,-64,51*x,-98,71*x,-115],7)
  }
  oval(c,0xf3dabc,0,66,59,45)
  oval(c,0xe4ac87,0,59,42,21)
  for(const s of [-1,1])oval(c,line,s*19,61,11,5,-.455*s)
  ribbon(c,line,[0,76,0,82,-1,88,-1,92],4)
  ribbon(c,line,[-38,88,-34,94,15,104,42,85],4)
  ribbon(c,green,[32,99,48,96,79,71,134,59],4)
  for(let i=0;i<6;i++)oval(c,i%2?green:0x66823e,68+i*11,83-i*4+(i%2?9:-9),7,19,i%2?-.642:.642)
}

function crescent(c,w,h){
  c.fillStyle='#242028';c.fillRect(0,0,w,h)
  for(let i=0;i<63;i++){
    const x=(i*67%109)*w/109,y=(i*137%89)*h/89,k=i%5
    c.fillStyle=css(i%2?0xa48960:0xf5dba7)
    c.fillRect(x-k,y-.42,2*k,.84);c.fillRect(x-.42,y-k,.84,2*k)
  }
  oval(c,0xf8ce5b,w*.459,h*.483,w*.312,h*.337)
  oval(c,0x242028,w*.609,h*.469,w*.286,h*.314)
  for(const [x,y,r] of [[.214,.437,.035],[.227,.551,.021],[.277,.623,.037],[.376,.713,.029],[.311,.278,.023]])
    oval(c,0xae6f2d,x*w,y*h,r*w,r*h)
  text(c,'Сырная',w*.611,h*.424,w*.554,'italic bold 27px Georgia',ivory)
  text(c,'Луна',w*.626,h*.563,w*.537,'italic bold 32px Georgia',gold)
}

function coast(c,w,h){
  c.fillStyle='#eadab8';c.fillRect(0,0,w,h)
  c.fillStyle='#afc0c5';c.fillRect(0,77,w,89)
  c.fillStyle='#194561';c.fillRect(76,29,116,132)
  for(let i=0;i<9;i++){
    c.fillStyle=i%2?'#306085':'#39759e'
    c.fillRect(11,28+i*14,61,12);c.fillRect(196,28+i*14,59,12)
  }
  c.fillStyle='#725641';c.fillRect(132,29,5,129)
  for(let j=0;j<3;j++){
    c.fillStyle='#dcdfcd';c.fillRect(77,42+j*48,114,4)
  }
  oval(c,0x1e4252,129,211,79,21)
  for(let i=0;i<6;i++)oval(c,0xffd26b,79+i*9,206-i*4,24,7,-.128)
  oval(c,0xece7c7,178,171,17,36,.091)
  for(let i=0;i<17;i++){
    const x=135+(i*61)%97,y=59+(i*131)%77
    ribbon(c,green,[177,149,174,128,x,y+21,x,y],2)
    oval(c,i%2?0x9f3a29:0xc83824,x,y,7,9,i*.784)
  }
}

export function painting(f,theme,y=1.62,w=2.546,h=2.482){
  const colors=theme==='moon'?0x33231b:0x634532
  f.box(colors,0,y,.077,w+.081,h+.081,.098)
  const [id,pw,ph,draw]=theme==='goat'?['goat',362,329,goat]:
    theme==='moon'?['cheese-night',311,274,crescent]:['shutters',266,258,coast]
  f.label(id,pw,ph,draw,0,y,.132,w,h)
  f.block(0,.072,w+.095,.148)
}

export function board(f,x,y,z,w,h,subject='lavka'){
  const classRoom=subject==='studio'
  f.box(0x5d3925,x,y,z,w+.077,h+.08,.047)
  f.label('sernur-board'+subject,301,238,(c,W,H)=>{
    c.fillStyle='#20262a';c.fillRect(0,0,W,H)
    text(c,classRoom?'ВРЕМЯ СЫРА':'СЫРНАЯ ЛАВКА',W/2,36,W-38,'bold 29px Georgia',gold)
    c.strokeStyle='#c1b181';c.lineWidth=2;c.strokeRect(8,9,W-16,H-18)
    const list=classRoom?['Мастер-класс','Дегустация','Сыры Марий Эл']:['Твёрдые сыры','Рассольные сыры','Молоко и творог']
    for(let i=0;i<list.length;i++){
      const y=85+43*i
      text(c,list[i],W*.51,y,W*.786,'italic 23px Georgia')
      ribbon(c,gold,[40,y+21,67,y+17,205,y+23,258,y+18],1.2)
    }
  },x,y,z+.026,w,h)
}

export const products=[
  ['Фреска','Горный орёл','Рикотта','Пионер','Моцарелла','Сливочный'],
  ['Кефир','Молоко','Йогурт','Ряженка','Молоко','Сливки'],
  ['Творог','Йогурт','Сметана','Йогурт','Творог','Творожок']
]
export function price(f,u,y,v,index,kind=0){
  const title=products[kind][index%6]
  f.box(black,u,y,v,.156,.096,.011,0,0,-.213)
  f.label('sernur-tag'+title+index,91,58,(c,w,h)=>{
    c.fillStyle='#282623';c.fillRect(0,0,w,h)
    text(c,title,w/2,h*.299,w*.912,'italic bold 16px Georgia')
    text(c,117+index*14+' ₽',w/2,h*.719,w*.811,'bold 17px Arial')
  },u,y,v+.008,.151,.093,false,-.213)
}
