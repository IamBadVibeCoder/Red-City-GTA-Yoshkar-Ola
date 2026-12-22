import {display} from './retail-fixtures.js'
import {black,steel,plant} from './food-display.js'
import {glass} from './food-cases.js'
import {monitor,plaque,files} from './hardware-desk.js'
import {header,slope} from './care-art.js'
import {receptionWing} from './care-corners.js'
import {text,css} from './press.js'
const paper=0xf5f2ea,ink=0x30405a,coal=0x384043

function records(f,x,width,c){
  f.box(c,x,.92,.116,width,1.81,.106)
  f.box(coal,x,1.076,.152,width-.025,1.366,.089)
  for(const s of [-1,1])f.box(c,x+s*(width*.5-.026),.942,.208,.039,1.86,.367)
  for(let j=0;j<5;j++){
    const y=.414+j*.354
    f.box(c,x,y,.223,width,.037,.387)
    if(j<4)for(let i=0;i<11;i++){
      const u=x+(i-5)*((width-.09)/11),h=.228+(i*4+j*9)%10*.007
      f.box([0xe5e5e3,0xcec7aa,0xd3dadb,0xeee7d2][(i+j)%4],u,y+h/2+.011,.245,
        (width-.11)/11,h,.295+.012*(i%3),0,(i%3)*.008)
      f.box(i%2?0x628b80:0xfefefa,u,y+.14,.412,(width-.17)/11,.056,.013)
    }
  }
  f.block(x,.208,width,.425)
}

function credentials(f,x,y,count){
  for(let j=0;j<2;j++)for(let i=0;i<count;i++){
    const u=x+(i-(count-1)/2)*.446,v=y+j*.532
    f.box(0xdee0dd,u,v,.068,.39,.501,.064)
    f.box(paper,u,v,.111,.341,.461,.026)
    f.box(i%2?0x824c4d:0x264f72,u,v+.142,.131,.23,.033,.01)
    for(let n=0;n<6;n++)f.box(n%2?steel:0xb8bec3,u,v+.085-n*.034,.131,.286-n*.008,.009,.009)
    f.rod(i%3?0x8eacc3:0x42778e,u+.074,v-.16,.131,.079,.011,.079,0,0,Math.PI*.5)
  }
}

function clock(f,u,y,animals){
  f.rod(steel,u,y,.092,.454,.091,.454,0,0,Math.PI*.5)
  f.label('clock',126,126,(c,W,H)=>{
    box(c,0,0,W,H,animals?0xc1d336:0xd9d7c8)
    c.translate(63,63)
    c.fillStyle=css(animals?0xf3dd47:paper);c.beginPath();c.arc(0,0,57,0,Math.PI*2);c.fill()
    for(let i=0;i<12;i++){
      text(c,String(i+1),47*Math.sin((i+1)*Math.PI/6),-47*Math.cos((i+1)*Math.PI/6),19,'bold 12px Arial',animals?0xce3375:coal)
    }
    for(const [a,l] of [[-.94,28],[.43,40]]){
      c.save();c.rotate(a)
      box(c,-2,2-l,4,l,ink)
      c.restore()
    }
  },u,y,.14,.361,.361)
}
function box(c,x,y,w,h,t){c.fillStyle=css(t);c.fillRect(x,y,w,h)}

function divider(r,f,width){
  const n=width>3.9?3:2
  for(let j=0;j<n;j++){
    const right=width*((j+1)/n-.5),left=width*(j/n-.5),u=(left+right)*.5
    for(const x of [left,right])f.rod(steel,x,1.416,.269,.028,.798,.027)
    f.box(steel,u,1.812,.269,right-left,.024,.021)
    for(const s of [-1,1])f.box(steel,u,1.615+.129*s,.273,.074,.038,.045)
    glass(r,[f.point(left,1.179,.272),f.point(right,1.179,.272),f.point(right,1.804,.272),f.point(left,1.804,.272)])
  }
}

export function careDesk(r){
  const {zCounter:z,profile:p,width:w,depth:d,height:h,kit:k}=r
  const f=display(r,0,z),back=display(r,0,-d/2),c=p.code,m=p.mode
  const family=m==='family',cabinet=m==='dental',primary=p.accent
  const curved=c==='medten'||c==='belaya'||c==='lab45'||family||m==='donor'
  const cap=c==='medten'?0x855140:c==='lobach'?0xc59d6e:c==='inter'?0x97643e:c==='marx'?0xb6b8bf:paper
  const width=Math.min(w-.544-(curved?.81:0),
    c==='lobach'?5.91:c==='marx'?3.74:m==='clinic'?4.56:family?3.516:cabinet?2.16:2.79)
  r.desk=width
  if(c!=='zdravaki70')header(r)
  f.box(p.front,0,.512,0,width,.926,.743)
  f.box(coal,0,.075,0,width,.119,.749)
  f.box(cap,0,.98,0,width+.087,.081,.807)
  if(curved)for(const s of [-1,1]){
    f.rod(p.front,width*.5*s,.512,0,.742,.926,.742)
    f.rod(coal,width*.5*s,.075,0,.746,.119,.746)
    f.rod(cap,width*.5*s,.98,0,.806,.081,.806)
  }
  f.block(0,.026,width+(curved?.84:.112),.843)
  if(c==='medten'){
    for(const s of [-1,1])records(back,s*1.472,.891,0xb9987e)
    f.box(0x926458,0,.672,.392,width,.107,.041)
  }else if(c==='marx')slope(f,width,p.front)
  else if(family||c==='lab45'){
    for(let i=0;i<2;i++){
      const y=.341+i*.396
      f.box(0x8a8684,0,y,.38,width,.092,.021)
      for(const s of [-1,1])f.rod(0x8a8684,width*.5*s,y,0,.762,.093,.762)
    }
  }else if(c==='lobach'){
    f.box(cap,0,.717,.435,width-.018,.054,.165)
    for(let i=-2;i<3;i++)f.box(steel,i*.932,.658,.396,.023,.139,.118)
  }else if(c==='alpha'){
    for(let j=0;j<4;j++)f.box(coal,(j-1.5)*.51,.511,.376,.012,.843,.009)
    f.box(coal,0,.598,.382,width,.014,.013)
    f.box(0x58ecc6,.853,.558,.39,.378,.722,.018,0,0,0,false)
    f.box(black,0,1.046,.37,width+.091,.059,.089)
  }else if(!['medal','belaya','mrt'].includes(c)){
    for(let i=0;i<2;i++)f.box(primary,0,.358+.393*i,.377,width,.033,.018)
    const name=stationName(m)
    plaque(f,0,.551,.412,1.643,.276,name,primary)
  }
  if(m==='clinic'||c==='marx'||c==='lobach'||family||m==='lab')divider(r,f,width-.095)
  monitor(f,-.454,1.023,-.05,coal)
  if(width>3.187)monitor(f,width*.5-.41,1.023,-.031,coal)
  for(let i=0;i<4;i++)f.box(i===2?primary:paper,.495,1.026+i*.009,-.078,.238,.012,.276,.053*(i-1))
  f.rod(0x36637b,.519,1.075,-.139,.012,.182,.012,.271,.17,Math.PI*.5)
  if(m==='clinic'||c==='marx'||c==='lobach'||family){
    const rw=Math.min(w*.186,1.19)
    for(const s of [-1,1])records(back,s*1.347,rw,c==='petrov'?p.front:0xc2bbb0)
    if(c==='marx'||family){
      for(const s of [-1,1])plaque(f,s*.945,1.948,.273,.684,.216,'ОКНО '+(s===-1?'1':'2'),0x576a75)
    }
    if(family||m==='clinic')clock(back,Math.min(w*.414,2.833),2.406)
  }else if(cabinet){
    if(c==='inter'||c==='alpha'){
      for(const s of [-1,1])credentials(back,s*1.633,1.253,3)
    }else if(c!=='medal'&&c!=='belaya')credentials(back,0,1.133,7)
    if(c==='belaya'||c==='medal'||c==='alpha'){
      const l=c==='belaya'?1:3
      for(let i=0;i<l;i++){
        const x=(i-(l-1)/2)*.737,y=2.197+(c==='alpha'&&i===1?.123:0)
        f.rod(coal,x,(h+y)/2,.162,.014,h-y,.014)
        f.rod(0xb5905e,x,y+.058,.162,.074,.155,.074)
        if(c==='alpha')f.flare(0xb8bab9,x,y-.054,.162,.285,.255,.285)
        f.rod(0xffedc1,x,y-.148,.162,.123,.114,.122,0,0,0,false)
      }
    }
  }else{
    if(m==='groom')clock(back,1.726,1.667,true)
    else clock(back,Math.min(w*.41,2.172),2.013)
    back.box(0xc8cac4,-1.332,.912,.224,1.283,.078,.405)
    files(back,-1.624,.957,.25)
    files(back,-1.206,.957,.25)
    back.block(-1.332,.2,1.283,.405)
  }
  if(w>6.04&&c!=='medal'&&!receptionWing(r)){
    const x=Math.max(1.47,w/2-.549)
    if(!['pets','vetshop','groom','audio','ortho'].includes(m)){
      plant(k,x,.011,z-.479,1.264,c==='belaya')
      r.block(x,z-.479,.541,.542)
    }
  }
}
function stationName(mode){
  return ({lab:'ЛАБОРАТОРИЯ',optics:'МНТК',donor:'СЛУЖБА КРОВИ',audio:'СТУДИЯ СЛУХА',
    ortho:'ОРТОПЕДИЯ',groom:'УХОД',pets:'ПРИЁМ',vetshop:'ВЕТАПТЕКА'})[mode]||'РЕГИСТРАТУРА'
}
