import {display} from './retail-fixtures.js'
import {text} from './press.js'
import {study} from './gallery-art.js'

const pi=Math.PI,ink=0x30292b,steel=0x81796e
const ebony=0x2d1f1b,wood=0xb36a2d,gold=0xd6af5a
function score(c,w,h){
  c.fillStyle='#efe2c4';c.fillRect(0,0,w,h)
  text(c,'Дождь над Кокшагой',w/2,11,w-9,'italic 12px Georgia','#2f2721')
  c.fillStyle='#403434';c.lineWidth=.85
  for(let i=0;i<5;i++){
    const y=25+24*i
    for(let n=0;n<5;n++)c.fillRect(7,y+n*2.7,w-14,.9)
    for(let j=0;j<4;j++)c.fillRect(7+j*(w-14)/3,y,.97,11.3)
    for(let j=0;j<12;j++){
      const x=11+j*(w-15)/12,b=y+Math.sin(j*.7+i)*4+6
      c.beginPath();c.ellipse(x,b,2.4,1.58,-.32,0,2*pi);c.fill()
      c.fillRect(x+1.5,b-8,1.05,9)
      if((j+i)%7===3)c.fillRect(x+1.4,b-8,5,1.7)
    }
  }
}

function chair(k){
  k.box(0x392e2a,0,.452,0,.438,.057,.408)
  k.box(ink,0,.485,0,.428,.035,.402)
  k.box(ink,0,.817,-.208,.438,.198,.066,0,0,-.071)
  for(const s of [-1,1]){
    for(const n of [-1,1])k.rod(steel,s*.191,.231,n*.172,.023,.47,.022,0,0,-n*.137)
    k.rod(steel,s*.193,.626,-.191,.023,.442,.023,0,0,-.139)
  }
}
function stand(k){
  k.rod(ink,0,.648,0,.022,.906,.022)
  k.rod(steel,0,.569,0,.028,.643,.028)
  k.box(ink,0,1.093,0,.466,.342,.023,0,0,-.281)
  k.box(ink,0,.937,.069,.479,.03,.067)
  for(let i=0;i<3;i++)k.rod(ink,0,.112,0,.025,.303,.025,i*pi/3,0,1.02)
  for(let i=0;i<2;i++)k.label('score',116,147,score,.106*(i?1:-1),1.103,.021,.206,.307,true,-.28)
}
function cello(k,m){
  k.rod(ebony,0,.136,0,.018,.27,.018)
  k.rod(steel,0,.018,0,.052,.036,.052)
  // The upper and lower bouts are joined at the narrow waist.
  const contour=[[.015,.198],[.142,.207],[.205,.242],[.241,.301],[.255,.361],[.227,.474],
    [.163,.507],[.133,.551],[.135,.613],[.156,.658],[.199,.692],[.206,.766],
    [.177,.831],[.099,.878],[.034,.904],[.019,.907]]
  let last
  for(const [w,y] of contour){
    const row=[]
    for(let i=0;i<20;i++){
      const a=i*pi/10,x=w*Math.cos(a),e=Math.sin(a)
      const col=i===1||i===9?0x783412:i>9?0x7d421d:wood
      row.push(m.point(col,...k.point(x,y,Math.sign(e)*.057+.055*e)))
    }
    if(last)m.strip(last,row)
    last=row
  }
  k.box(0x874325,0,1.051,0,.072,.69,.083)
  k.box(ebony,0,.885,.11,.08,.644,.043)
  k.box(ebony,0,.311,.117,.072,.23,.041)
  k.box(0xdfb76e,0,.493,.13,.122,.022,.067)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.014
    k.box(gold,x,.792,.149,.0039,.896,.004)
    const s=i%2?1:-1
    k.ball(ebony,s*.062,1.267+.034*i,0,.099,.039,.043)
  }
  k.ball(0xaa541b,0,1.427,-.015,.106,.133,.138)
  for(const s of [-1,1]){
    k.ball(ink,s*.096,.561,.107,.026,.057,.026,s*.32)
    k.rod(ink,s*.098,.52,.108,.015,.092,.012,.02,-s*.198)
    k.ball(ink,s*.109,.478,.107,.023,.023,.023)
  }
  k.rod(ebony,.346,.413,.131,.011,.833,.011,0,.216)
  k.rod(gold,.372,.413,.131,.007,.759,.007,0,.216)
}
function violin(k,m){
  // A second instrument rests horizontally on the next seat.
  const r={point:(x,y,z)=>k.point(x*.48,.586+z*.48,-.448+y*.48)}
  for(const name of ['rod','box','ball']){
    r[name]=(color,x,y,z,w,h,d,yaw=0,rz=0)=>k[name](color,x*.48,.586+z*.48,
      -.448+y*.48,w*.48,h*.48,d*.48,rz,0,pi/2+yaw)
  }
  cello(r,m)
}

function windows(room){
  const {kit:k}=room
  const z=-room.depth/2
  for(let i=0;i<3;i++){
    const x=7.21+i*3.431
    k.box(0xffefd7,x,1.826,z+.127,2.562,2.493,.19)
    // Swags of translucent white tulle are drawn as one emissive window.
    const a=display(room,x,z)
    a.label('chamber-window',177,224,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,'#e3eff9');g.addColorStop(.51,'#adc6d7');g.addColorStop(1,'#d7e6f4')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let j=0;j<4;j++){
        for(let l=-3;l<12;l++){
          c.beginPath();c.moveTo(j*w/4-2,l*21)
          c.bezierCurveTo(j*w/4+5,l*21+34,(j+1)*w/4-7,l*21+47,(j+1)*w/4+1,l*21+4)
          c.strokeStyle='#e2e8e991';c.lineWidth=7;c.stroke()
          c.strokeStyle='#fefbf4aa';c.lineWidth=1.6;c.stroke()
        }
      }
    },0,1.836,.239,2.386,2.331,false)
    k.box(0xfff0de,x,.615,z+.273,2.692,.094,.496)
    for(const side of [-1,1]){
      const x1=x+side*1.217
      for(let j=-2;j<3;j++)
        k.rod(j%2?0xa47637:0xcfa95f,x1+j*.109,1.986,z+.355,.146,2.603,.147,0,-side*.055)
      k.rod(0x6a4830,x1,3.239,z+.296,.056,.645,.056,0,pi/2)
      k.box(gold,x1+side*.04,2.821,z+.459,.603,.093,.076,0,-side*.114)
    }
  }
}
export function instruments(room,m){
  windows(room)
  const k=room.kit
  const x=10.667,z=-8.54
  k.box(0xdcd9c3,x,1.641,z-1.753,11.036,3.252,.145)
  for(let j=-1;j<3;j++){
    const a=(j-.5)*.624
    const px=x+Math.sin(a)*2.437,pz=z+1.995-Math.cos(a)*2
    const seat=display(room,px,pz,-a)
    chair(seat)
    room.contacts.spot(px,.007,pz,.977,.924,.52)
    if(j===0)cello(display(room,px+.154,pz+.468,.238),m)
    if(j===1)violin(seat,m)
    const sx=x+Math.sin(a)*1.496,sz=z+2.011-Math.cos(a)*1.052
    stand(display(room,sx,sz,-a))
    room.contacts.spot(sx,.007,sz,.54,.467,.47)
  }
  room.block(x,z+1.01,4.981,2.717)
  // Reserve the patch directly below the curtains as a shallow wall.
  room.block(x,z-1.59,10.072,.596)
}
export function studio(room){
  const k=display(room,-5.27,-7.226,.19)
  k.rod(0x8c4d2e,0,.68,0,2.275,.095,2.223)
  k.rod(0x955734,0,.352,0,.328,.65,.328)
  k.rod(0x74422b,0,.04,0,1.17,.076,1.17)
  k.block(0,0,2.352,2.352)
  for(let n=-1;n<=1;n++){
    const x=.498*n,z=-.32+.416*Math.abs(n)
    k.box(0xe4c491,x,.751,z,.428,.037,.495)
    k.box(0xffefcf,x,.772,z,.409,.022,.452)
    k.label('study'+(4+n),156,192,study(4+n),x,.788,z,.321,.381,true,-pi/2)
  }
  k.box(0xd6a969,.023,.772,.554,.611,.055,.366)
  for(let i=0;i<24;i++){
    const shade=[0xd22d1e,0xe87a23,0xe7d855,0x569143,0x188683,0x1767a6,0x57498b,0x87386f][Math.floor(i/3)]
    const x=(i-11.5)*.024+.023
    k.rod(shade,x,.808,.554,.02,.271,.02,0,0,pi/2)
  }
  const pos=k.point(.046,0,-1.423)
  chair(display(room,pos[0],pos[2],.27))
  room.block(pos[0],pos[2],.773,.782)
}
