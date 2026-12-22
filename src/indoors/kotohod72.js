import {display,desk} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'

const ivory=0xffeed3,ink=0x343238,wood=0xb6895c,pale=0xe6dac4
const coats=[0xc06829,0x557c88,0xb46063,0x64666a,0xe29d3f,0x77563f]
function cat(f,u,y,v,h,kind){
  const color=coats[kind%coats.length],scarf=kind%2?0x9d2936:0x256079
  const p=(shape,c,x,b,d,w,t,l,rz=0)=>f[shape](c,u+x*h,y+b*h,v+d*h,w*h,t*h,l*h,0,rz)
  p('ball',color,0,.33,0,.446,.641,.425)
  p('ball',ivory,0,.292,.137,.292,.44,.177)
  p('ball',color,0,.707,0,.555,.437,.436)
  p('rod',scarf,0,.512,0,.413,.094,.418)
  p('box',scarf,.11,.433,.214,.073,.193,.022,.33)
  for(const s of [-1,1]){
    p('ball',color,s*.126,.065,.132,.188,.128,.294)
    p('flare',color,s*.172,.901,.005,.174,.198,.155,-s*.372)
    p('ball',ivory,s*.097,.746,.189,.139,.125,.061)
    p('ball',ink,s*.096,.746,.218,.048,.077,.022)
    p('ball',ivory,s*.046,.642,.208,.122,.083,.073)
    if(kind===0)for(let k=-1;k<=1;k++)p('box',ink,s*.164,.638+.021*k,.228,.176,.006,.007,k*s*.157)
  }
  p('ball',ink,0,.674,.239,.062,.047,.044)
}

// Flat illustrated prints, distinct from the ceramic pieces on the plinths.
const drawing=seed=>(c,W,H)=>{
  c.fillStyle=['#faf4e1','#d5e7db','#f5dac7'][seed%3]
  c.fillRect(0,0,W,H)
  c.fillStyle=['#bc5e26','#3c5d6e','#aa513a','#e59426'][seed%4]
  c.beginPath()
  c.moveTo(W*.24,H*.17)
  for(const [x,y]of [[.385,.323],[.621,.323],[.77,.16],[.774,.544],[.638,.595],[.775,.878],[.223,.878],[.36,.595],[.23,.56]])c.lineTo(x*W,y*H)
  c.closePath()
  c.fill()
  c.fillStyle='#ffedbd'
  c.fillRect(.3*W,.581*H,.411*W,.063*H)
  for(const s of [-1,1]){
    for(const [a,b,color]of [[.084,.064,'#ffecbc'],[.028,.051,'#383337']]){
      c.fillStyle=color
      c.beginPath()
      c.ellipse((.5+s*.123)*W,.449*H,W*a,H*b,0,0,Math.PI*2)
      c.fill()
    }
  }
  c.fillRect(.46*W,.514*H,.084*W,.027*H)
}

export function kotohod72(room){
  const w=room.width/2,h=room.depth/2
  desk(room,0x55847f,wood,2.525)
  const back=display(room,0,-h)
  plaque(back,0,2.495,.129,3.911,.662,'Йошкин КотоХод',0x467c79,'ГАЛЕРЕЯ  •  МАРИЙ ЭЛ')
  cat(display(room,.688,room.zCounter-.017),0,1.011,0,.496,0)
  for(const s of [-1,1]){
    for(let i=0;i<2;i++){
      const u=s*(2.34+i*.765)
      back.box(wood,u,1.493,.079,.692,.927,.089)
      back.label('cat-wall'+(i+s+1),151,199,drawing(i+s+1),u,1.493,.127,.642,.868)
    }
    const f=display(room,s*w,0,-s*Math.PI/2)
    for(let j=-1;j<=1;j++){
      const x=j*2.445
      f.box(0x84a4a2,x,1.252,.063,2.335,2.45,.115)
      f.box(pale,x,.463,.289,2.34,.898,.569)
      f.block(x,.331,2.361,.679)
      for(const k of [-1,1])f.box(ivory,x+k*1.155,1.276,.319,.078,2.501,.573)
      for(const y of [.893,1.518,2.494])f.box(wood,x,y,.325,2.347,.069,.616)
      f.lamp(0xffefd7,x,2.427,.492,2.128,.034,.064)
      if(j===0)cat(f,x,.929,.293,.51,s+2)
      else for(let i=-1;i<=1;i++)cat(f,x+i*.659,.929,.328,.34+(i+1)*.059,j+s+i+5)
      for(let k=0;k<3;k++){
        const key=(k+2*j+s+4)%4
        const u=x+(k-1)*.688
        f.box(ink,u,1.959,.24,.591,.771,.058)
        f.label('cat-wall'+key,151,199,drawing(key),u,1.959,.273,.542,.717)
      }
    }
  }
}
