import {desk,display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'

const white=0xf8f8f2,blue=0x218fa9,tile=0x81d0dc,steel=0xa7b7bd
function pool(r,z,i){
  const f=display(r,-r.width/2+2.039,z)
  f.box(0xcedbdb,0,.427,0,3.54,.859,3.775)
  f.box(0x2da4ae,0,.863,0,3.31,.031,3.571)
  for(const s of [-1,1]){
    f.box(white,s*1.715,.923,0,.176,.145,3.862)
    f.box(white,0,.923,s*1.851,3.279,.145,.16)
    f.box(tile,0,.74,s*1.889,3.53,.129,.026)
    f.box(tile,s*1.771,.74,0,.037,.129,3.751)
    for(const x of [1.357,1.976])f.rod(steel,x,1.06,s*.292,.046,.701,.046)
    f.box(steel,1.667,1.415,s*.292,.662,.053,.052)
  }
  for(let k=0;k<4;k++)f.box(steel,1.976,.219*(k+1),0,.193,.039,.614)
  for(let j=0;j<21;j++){
    const u=Math.sin(i*3+j*9.766)*.897,v=(j-10)*.161
    f.box([0x4cbec4,0x52b9bc,0x62c7c9][j%3],u,.883,v,.692+.19*Math.cos(j),.006,.036,.087*Math.cos(j*2.7))
  }
  for(let j=0;j<4;j++)f.ball([0xffbc41,0xc0df58,0xff7373,0x409bd8][j],-1.304+j*.171,.943,-1.426+.188*(j%2),.202,.202,.202)
  f.block(.149,0,3.966,3.87)
}
function shoal(f){
  f.label('akula74-sea',604,298,(c,w,h)=>{
    c.fillStyle='#ceeaf0'
    c.fillRect(0,0,w,h)
    function oval(x,y,a,b,color){
      c.fillStyle=color
      c.beginPath()
      c.ellipse(x,y,a,b,0,0,Math.PI*2)
      c.fill()
    }
    for(let i=0;i<34;i++){
      const x=19+i*17,y=145+Math.sin(i*4.74)*106
      oval(x,y,8,8,'#ecfbfc')
      oval(x+1,y+1,6,6,'#ceeaf0')
    }
    for(const [x,y,a,b,col] of [[298,146,153,79,'#6f9dc1'],[128,79,43,23,'#f3bb6c'],[493,231,53,28,'#ed9396']]){
      c.fillStyle=col
      c.beginPath()
      c.moveTo(x+a*.762,y)
      c.lineTo(x+a*1.371,y-b*.716)
      c.lineTo(x+a*1.371,y+b*.716)
      c.fill()
      oval(x,y,a,b,col)
      oval(x-a*.122,y+b*.526,a*.768,b*.458,'#edf5ef')
      oval(x-a*.589,y-b*.209,a*.081,b*.16,'#304d6c')
      oval(x-a*.62,y-b*.254,a*.028,b*.053,'#fff')
    }
  },0,1.829,.089,4.963,2.447)
}

export function aqua74(r){
  const {width:w,depth:d,height:h}=r
  desk(r,blue,white,2.49,true)
  const back=display(r,0,-d*.5)
  plaque(back,0,2.171,.082,3.337,.79,'АКУЛЁНОК',blue,'ДЕТСКОЕ ПЛАВАНИЕ')
  const left=display(r,-w/2,0,Math.PI/2)
  for(let i=0;i<37;i++){
    const u=(i-18)*d/37
    for(let j=0;j<5;j++)left.box([white,tile,0xe6eafa,0xccdeed][(i*i+3*j+i*j)%4],u,h-.354-j*.308,.038,d/37-.009,.297,.068)
  }
  pool(r,-2.548,0)
  pool(r,2.303,1)
  const hall=display(r,w*.5,0,-Math.PI/2)
  shoal(hall)
  for(let i=0;i<6;i++){
    const u=i*.414-4.992
    hall.box(i%2?tile:0xe9efed,u,1.014,.231,.404,1.892,.435)
    hall.box(steel,u+.117,1.031,.477,.039,.161,.043)
  }
  hall.block(-3.957,.238,2.49,.491)
  for(let i=0;i<3;i++){
    const u=(i-1)*.84
    hall.box(white,u,.46,.424,.742,.102,.649)
    hall.box(i===1?tile:white,u,.698,.161,.742,.486,.075)
    for(const x of [-.29,.29])for(const z of [.172,.686])hall.box(0xbdb6a6,u+x,.23,z,.047,.46,.047)
  }
  hall.block(0,.419,2.457,.68)
}
