import {glass,closeGlass} from './food-cases.js'
import {print, text} from './press.js'
import {sign} from './finish.js'

export function baumanaPlan(d,t){
  const key=d.baumana
  const base={family:'baumana',h:3.2,linear:true,grid:.605,ceiling:0xf4f4f3,
    color:0xf1e9e0,tiles:0xd9d3be,evidence:'part',code:key}
  if(key==='shoe')return {...base,w:5.22,d:7.95,accent:0x72583b,tiles:0x9b7855}
  if(key==='parts'&&t?.type==='car_parts')return {...base,w:6.96,d:7.81,accent:t.name==='Радар'?0x963831:0x1c4d83}
}

const white=0xe5e4d8,iron=0x6f7776
function lobby(r){
  const {kit:k,width:w,depth:d}=r
  const left=-w/2+.386,z=.973
  r.block(left,z,.554,2.52)
  k.box(0x593b2d,left,.482,z,.509,.097,2.55)
  k.box(0x6e4937,left-.218,.714,z,.067,.417,2.55)
  for(const s of [-1,1])k.box(0x392d22,left,.233,z+s*1.115,.431,.461,.068)
  k.box(0x795141,0,.012,z,1.52,.022,3.55)
  for(const s of [-1,1]){
    k.box(0xd0a76e,s*.655,.025,z,.057,.003,3.44)
    k.box(0xc9a97b,0,.025,z+s*1.627,1.312,.003,.048)
  }
  for(let i=0;i<8;i++){
    k.box(0xc8a369,0,.025,z-1.304+i*.368,.231,.004,.231,Math.PI/4)
    k.box(0x8c503d,0,.028,z-1.304+i*.368,.158,.004,.158,Math.PI/4)
  }
  const x=w/2-.647
  r.block(x,z,1.112,.349)
  k.box(0xdfd5c1,x,1.388,z,1.141,2.78,.212)
  print(r,'vinyl',246,513,(c,W,H)=>{
    c.fillStyle='#efe5df';c.fillRect(0,0,W,H)
    for(let i=0;i<23;i++){
      const u=(i%3)*78+44,v=Math.floor(i/3)*62+37+(i%3===1?10:0)
      for(const [a,fill]of [[31,'#151616'],[27,'#252526'],[25,'#1b1c1e'],[10,['#9a2936','#ba904b','#486272','#e5dbcd'][i%4]],[2,'#d7cdb5']]){
        c.fillStyle=fill;c.beginPath();c.arc(u,v,a,0,Math.PI*2);c.fill()
      }
    }
  },x,1.58,z+.113,1.084,2.147)
  print(r,'atlas',512,264,(c,W,H)=>{
    c.fillStyle='#82bbcf';c.fillRect(0,0,W,H)
    c.strokeStyle='#c2dfdb';c.lineWidth=.73
    for(let i=0;i<20;i++){
      c.beginPath();c.moveTo(i*27,0);c.lineTo(i*27,H);c.stroke()
      c.beginPath();c.moveTo(0,i*27);c.lineTo(W,i*27);c.stroke()
    }
    const land=[
      [11,56,41,37,96,23,143,45,177,25,196,49,164,92,126,126,113,139,92,117,73,80,54,64,16,75],
      [123,134,144,122,178,137,198,154,182,178,148,228,133,232,139,188,115,157],
      [161,13,212,7,213,23,179,40],[218,102,255,90,278,96,315,130,291,151,284,184,257,190,251,154,214,129],
      [224,82,233,61,253,66,265,30,306,38,331,21,412,20,482,41,426,58,420,102,384,120,377,151,362,105,332,135,319,106,267,84],
      [397,177,428,157,450,172,457,192,437,207,422,189,397,196],
    ]
    for(const points of land){
      c.beginPath()
      for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
      c.closePath()
      const g=c.createLinearGradient(0,20,0,202)
      g.addColorStop(0,'#d7dcbd');g.addColorStop(.42,'#98ae5e')
      g.addColorStop(.63,'#d9b566');g.addColorStop(1,'#789951')
      c.fillStyle=g;c.fill();c.stroke()
      c.save();c.clip()
      c.fillStyle='#a18b4a'
      for(let j=0;j<460;j++)c.fillRect((j*91)%W,(j*179)%H,3,2)
      c.restore()
    }
    text(c,'МИР',W*.5,H*.91,81,'600 14px Arial','#284561')
  },-w/2+.134,1.67,.51,1.746,.889,Math.PI*.5,false)
  k.box(0x8a6c45,0,1.152,-d/2+.096,1.758,2.3,.114)
}
export function treatment(r){
  const {kit:k,width:w}=r
  const x=w/2-1.534,z=2.479,teal=0x197e7e
  r.block(x,z,2.442,2.906)
  k.box(white,x,.17,z,1.05,.306,1.67)
  k.rod(iron,x,.413,z,.58,.437,.58)
  k.box(teal,x,.766,z,.73,.208,.77)
  k.box(teal,x,.571,z+.713,.656,.154,.862,0,.39)
  k.box(teal,x,1.127,z-.583,.709,.173,1.16,0,.93)
  k.box(teal,x,1.679,z-.954,.387,.219,.286,0,.65)
  k.box(white,x,1.141,z-1.383,1.944,.854,.164)
  k.box(0x7f9c9b,x,1.148,z-1.296,1.812,.735,.019)
  const arm=x+.798
  k.rod(white,arm,1.287,z-.155,.084,2.23,.084)
  k.box(white,arm,1.06,z+.062,.413,.317,.751)
  k.box(white,arm-.411,2.317,z-.136,.864,.084,.093)
  k.box(iron,x,2.141,z-.146,.487,.184,.131,0,.68)
  k.lamp(0xfff4cd,x,2.108,z-.062,.373,.102,.056,0)
  for(let i=0;i<4;i++)k.rod(iron,arm-.15+i*.099,1.169,z+.373,.042,.208,.042)
  k.box(0xdde8e7,x-1.238,1.355,z-.64,.106,2.701,2.07)
  k.box(0x748f95,x-1.299,1.52,z-.588,.039,1.262,1.738)
  sign(r,x-1.322,1.54,z-.524,1.35,.416,Math.PI*-.5,0x326980,'КАБИНЕТ 1')
  r.block(x-1.24,z-.63,.145,2.08)
}
function cases(r){
  const {kit:k,width:w,zCounter:z}=r
  const colors=[0x243b51,0xc3782c,0x213967,0x893234,0xb3a081,0x294e4a]
  for(const s of [-1,1]){
    const x=s*(w/2-.57)
    for(let n=0;n<3;n++){
      const p=z+.02+n*1.54
      r.block(x,p,.714,1.457)
      const front=x-s*.338
      glass(r,[[front,.278,p-.671],[front,.278,p+.671],[front,2.2,p+.671],[front,2.2,p-.671]])
      k.box(iron,x,.144,p,.675,.281,1.418)
      k.box(0x566268,x+s*.243,1.131,p,.102,2.148,1.415)
      for(const f of [-1,1])k.box(0xb8b8b2,x-s*.312,1.165,p+f*.676,.035,2.106,.037)
      for(let j=0;j<5;j++){
        const y=.32+.397*j
        k.box(0xabb9b8,x,y,p,.697,.023,1.394)
        for(let l=0;l<4;l++){
          const px=p+(l-1.5)*.331,h=.184+((l+j+n)%3)*.058
          if((l+j+n)%5===0){
            k.rod(0x262933,x,y+.127,px,.239,.226,.239)
            k.rod(iron,x,y+.25,px,.131,.053,.131)
          }else k.box(colors[(l+j+3*n)%6],x,y+h/2+.012,px,.422,h,.296)
          k.box(0xeee9ce,x-s*.277,y+.091,px,.015,.065,.114)
        }
      }
      k.box(0xc4c5be,x,2.247,p,.721,.103,1.483)
    }
  }
  closeGlass(r)
  for(const s of [-1,1])k.box(0xa42422,s*.937,.008,z+1.6,1.27,.012,.042)
  print(r,'parts',336,104,(c,W,H)=>{
    c.fillStyle='#18345e';c.fillRect(0,0,W,H)
    text(c,'АВТОЗАПЧАСТИ',W*.5,H*.395,W*.91,'800 29px Arial')
    text(c,'ВАЗ    ГАЗ    УАЗ',W*.5,H*.763,W*.82,'800 18px Arial','#ffd650')
  },0,.625,z+.402,1.61,.474)
}

export function baumanaRoom(room){
  if(room.profile.code==='shoe')lobby(room)
  else cases(room)
}
