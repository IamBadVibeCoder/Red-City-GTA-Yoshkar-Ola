import {black,ivory,brass,steel,plant} from './food-display.js'
import {display} from './retail-fixtures.js'
import {nameplate} from './beauty-signs.js'

const wall=Math.PI/2,ink=0x262538,white=0xf5f2e9
const tones=[0x903444,0xa05665,0xd18d67,0x76314e]
function carousel(room,stock,x,z,petals){
  const {kit:k,profile:p}=room
  const support=p.mode==='botanical'?0x615133:0xeee8df
  k.rod(support,x,.447,z,1.304,.82,1.304)
  k.rod(p.accent,x,.105,z,1.361,.138,1.361)
  k.rod(brass,x,.807,z,1.324,.092,1.324)
  for(let tier=0;tier<3;tier++){
    const r=.882-tier*.21,y=.869+tier*.246,n=24-tier*7
    if(tier>0)k.rod(support,x,y-.131,z,r*1.691,.236,r*1.691)
    k.rod(white,x,y,z,2*r,.039,2*r)
    k.rod(p.trim,x,y-.031,z,2*r,.015,2*r)
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n
      const f=display(room,x,z,a)
      const choose=petals?'care':'scent'
      const idx=(Math.floor(i/3)+tier+1)%8
      if(tier===0||i%3)stock.bottle(f,0,y+.021,r-.128,choose,idx)
      else stock.carton(f,0,y+.021,r-.128,choose,idx)
    }
  }
  if(petals)plant(k,x,1.382,z,.696,true)
  else{
    k.rod(ink,x,1.686,z,.04,.612,.04)
    const f=display(room,x,z)
    nameplate(f,p,0,1.876,.035,.804,.294,'НОВИНКИ',true)
  }
  room.block(x,z,1.687,1.681)
}
function compactSide(room,stock,x,z,s,makeup=false){
  const p=room.profile
  const f=display(room,x,z,-s*wall)
  f.box(p.shelf,0,.371,0,1.891,.709,.927)
  f.box(ink,0,.059,0,1.932,.105,.976)
  f.block(0,.018,2.053,1.014)
  for(let j=0;j<3;j++){
    const v=-.152*j,y=.712+j*.222,width=1.992-.348*j
    f.box(j%2?p.trim:p.shelf,0,y+.062,v,width,.138,.895-.258*j)
    f.lamp(p.glow,0,y+.097,v+.451-j*.129,width-.034,.019,.016)
    if(j===0&&makeup){
      stock.makeup(f,0,y+.134,v+.292,9)
      continue
    }
    const n=10-j*2
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*.181
      if(j===0||i%2===0)stock.bottle(f,u,y+.134,v+.317-j*.113,makeup?'care':'scent',i+j)
      else stock.carton(f,u,y+.134,v+.315-j*.113,'scent',i)
    }
  }
}
function reedStand(room,x,z){
  const f=display(room,x,z)
  const p=room.profile
  f.block(0,0,1.463,.932)
  if(room.tenant.nagorny50==='ples'){
    f.box(ink,0,.097,0,1.415,.168,.91)
    for(let i=0;i<9;i++){
      const c=[0x3d3932,0x928058,0x346443,0x4e524d][i%4],u=.154*(i-4)
      f.rod(c,u,.284,.024,.159,.792,.154,0,0,wall)
      f.rod(ink,u,.284,.422,.077,.009,.077,0,0,wall)
      f.rod(ivory,u,.285,.081,.162,.151,.159,0,0,wall)
    }
    for(let j=0;j<3;j++){
      const u=(j-1)*.243
      f.rod(j===1?0x2a4926:0x322d31,u,.47,.104,.206,.647,.206,0,0,wall)
      f.rod(0x171719,u,.47,.432,.076,.008,.076,0,0,wall)
    }
    return
  }
  for(const s of [-1,1])for(const a of [-1,1])f.box(ink,s*.581,.434,a*.361,.037,.897,.036)
  f.box(0x714124,0,.183,0,1.341,.069,.842)
  f.box(0x8c5a39,0,.861,0,1.416,.078,.891)
  for(let i=0;i<6;i++){
    const u=(i-2.5)*.218
    for(let j=0;j<2;j++){
      const c=tones[i%4]
      f.box(c,u,.337,(j-.5)*.373,.197,.238,.246)
      f.box(ivory,u,.35,(j-.5)*.373+.124,.122,.099,.009)
      f.box(brass,u,.438,(j-.5)*.373+.121,.19,.018,.009)
    }
    const d=i%2?.162:-.113
    f.rod(i%3?0x733727:0x32232a,u,.992,d,.143,.194,.143)
    f.rod(black,u,1.119,d,.087,.063,.087)
    f.box(ivory,u,.994,d+.064,.089,.092,.012)
    f.box(black,u,1.003,d+.074,.061,.018,.007)
    for(let j=-2;j<=2;j++)f.rod(j%2?0x422a20:0x9d7033,u+.039*j,1.259,d+.029*(j%3),
      .009,.364,.009,0,-.159*j,.148*(j%3))
  }
  nameplate(f,p,0,.629,.428,1.391,.263,'АРОМАТЫ ДОМА',true)
}
function basket(room,x,z){
  const f=display(room,x,z)
  const p=room.profile
  f.block(0,0,.738,.592)
  f.box(steel,0,.076,0,.648,.078,.514)
  for(let i=0;i<6;i++){
    const y=.16+i*.063
    for(const s of [-1,1]){
      f.box(p.accent,0,y,s*.186,.529,.099,.036)
      f.box(p.accent,s*.259,y,0,.029,.099,.397)
    }
    f.box(p.trim,0,y+.059,.196,.521,.028,.029)
  }
  f.box(black,0,.519,-.185,.609,.026,.031)
  for(let i=0;i<19;i++)f.box(white,(i-9)*.026,.488,.208,.008,.072,.012)
}

export function aisleEnds(room,stock,side,x,z){
  const {profile:p}=room
  const middle=z-.378
  if(p.mode==='perfume'){
    carousel(room,stock,x,middle,side<0)
    return true
  }
  if(p.mode==='makeup'&&side===p.side){
    compactSide(room,stock,x,middle,side,true)
    return true
  }
  if(p.mode==='botanical'){
    if(side>0)compactSide(room,stock,x,z,side,false)
    else reedStand(room,x,z)
    return true
  }
  if(p.code==='ples'&&p.variation%2===1&&side===p.side){
    reedStand(room,x,middle)
    return true
  }
  return false
}

export function seasonal(room,stock){
  const {profile:p,width:w,depth:d,kit:k}=room
  if(p.mode==='home'){
    if(w>7.328)basket(room,-w/2+1.084,d/2-.843)
    if(w>8.612&&p.variation%2===0)basket(room,w/2-1.071,d/2-.843)
    const side=p.side
    const f=display(room,side*1.146,d*.113)
    for(const s of [-1,1])f.box(black,s*.639,room.height-.322,0,.013,.633,.015)
    nameplate(f,p,0,room.height-.743,.023,1.546,.429,room.tenant.nagorny50==='ples'?'КОВРИКИ':p.code==='ples'&&p.variation%3?'ЧИСТЫЙ ЧЕТВЕРГ':'СКИДКА ДНЯ')
    return
  }
  if(p.mode==='island'){
    const z=d/2-2.403
    const sx=w*.5-1.348
    if(w>=6.5&&d>8.132)carousel(room,stock,-sx,z-.155,false)
    if(d>8.893){
      for(const s of [-1,1]){
        const f=display(room,s*(w*.5-1.108),-d/2)
        for(let i=0;i<3;i++){
          f.box(black,0,1.074+.303*i,.143,1.663,.036,.362)
          for(let j=0;j<8;j++)stock.carton(f,(j-3.5)*.188,1.091+.303*i,.188,'scent',i+j)
        }
        f.block(0,.14,1.694,.391)
        nameplate(f,p,0,2.056,.148,1.711,.314,s<0?'УНИСЕКС':'ПОДАРКИ')
      }
    }
    if(w>6.56)k.box(brass,0,.942,room.zCounter+.416,2.316,.012,.015)
    return
  }
  if(p.mode==='botanical'){
    for(const s of [-1,1]){
      const x=s*(w/2-.898),z=d*.5-1.113
      plant(k,x,.032,z,1.473,true)
      room.block(x,z,.713,.719)
    }
  }
}
