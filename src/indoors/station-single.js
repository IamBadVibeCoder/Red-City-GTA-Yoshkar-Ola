import {counterTop,greens} from './branches.js'
import {sign} from './finish.js'
import {autumn} from './graphics.js'
import {print} from './press.js'
import {drawCard} from '../story/platform-postcards.js'
import {stationLife} from './station-life.js'
import {both,steel,coal,warm,white,row,baggage,passenger,tea} from './station-props.js'
import {boards} from './station-board.js'

const pi=Math.PI
function card(r,x,z,local){
  const k=r.kit,y=1.38,angle=pi/2
  k.box(0x865d36,x,1.323,z,.089,1.37,1.393)
  k.box(0xdac098,x+.048,1.323,z,.013,1.286,1.287)
  sign(r,x+.067,1.831,z,1.226,.229,angle,local.accent,'Путевые заметки')
  for(const a of both){
    k.box(white,x+.064,.927,z+.327*a,.021,.387,.576)
    for(let i=0;i<5;i++)k.box(steel,x+.075,1.014-.042*i,z+.327*a,.004,.014,.415)
  }
  k.box(0x614033,x+.081,y,z,.045,.597,.978)
  const name=r.tenant.name
  // A small original lino-print for each village, visible across the hall
  // and at reading distance. One atlas entry per room, no image download.
  print(r,'postcard-'+local.code,410,238,(c,w,h)=>{
    drawCard(c,w,h,local,name)
  },x+.107,y,z,.931,.539,angle)
  for(const s of both)k.rod(0xce3b34,x+.116,y+.229,z+s*.404,.029,.045,.029,0,angle)
  return {x:x+.829,z,pov:[x+1.173,1.434,z-.048,x+.088,y,z,36]}
}

function roseWindows(r){
  const k=r.kit,d=r.depth/2
  const kuyar=r.profile.code==='kuyar'
  for(const x of kuyar?[-3.219,3.376]:[-4.45,3.245,5.448]){
    autumn(r,x,1.77,d-.033,2.1,2.067,Math.sign(x))
    for(let j=-13;j<=13;j++){
      const a=j*pi/27
      k.box(kuyar?white:r.profile.accent,x+1.054*Math.sin(a),1.779+1.041*Math.cos(a),d-.107,.128,.094,.1,0,-a)
      const h=1-Math.cos(a)
      k.box(r.profile.color,x+1.047*Math.sin(a),2.88-h*.523,d-.052,.122,h*1.065+.107,.022)
    }
    k.box(white,x,1.78,d-.115,.076,2.09,.111)
    for(const s of both)k.box(kuyar?white:r.profile.accent,x+s*1.054,1.227,d-.116,.096,1.109,.117)
    k.box(white,x,1.778,d-.11,2.119,.064,.071)
    k.box(white,x,.721,d-.17,2.336,.084,.331)
    for(let i=-6;i<=6;i++)k.box(steel,x+i*.127,.382,d-.154,.108,.566,.271)
    r.block(x,d-.12,2.242,.388)
  }
}

function platformWindow(r){
  const k=r.kit,d=r.depth/2
  const x=-r.width/2+.198,y=1.793,z=d-4.01,radius=1.363
  // The prominent round window on the projecting bay faces the tracks.
  // The camera is separately placed outside that wall, 6.99 m from the
  // door's local axis. The other panes see the entrance itself.
  autumn(r,x,y,z,2*radius,2*radius,3,pi/2)
  for(let i=0;i<38;i++){
    const u=(i-18.5)/19,h=radius*Math.sqrt(1-u*u)
    for(const s of both)k.box(r.profile.color,x+.029,y+s*(radius+h)*.5,z+u*radius,.021,radius-h+.098,.075)
  }
  for(let i=0;i<54;i++){
    const a=pi*i/27,dy=Math.cos(a),dz=Math.sin(a)
    k.box(r.profile.accent,x+.083,y+1.36*dy,z+1.36*dz,.065,.132,.167,0,0,a)
    k.box(white,x+.093,y+1.265*dy,z+1.265*dz,.082,.062,.157,0,0,a)
  }
  for(let j=-2;j<=2;j++){
    const w=j*.462,b=2*Math.sqrt(1.256**2-w*w)
    k.box(white,x+.083,y,z+w,.091,b,.061)
  }
  for(const s of both){
    k.box(white,x+.097,y+s*.741,z,.074,.072,2.061)
    k.box(white,x+.114,y,z+s*.822,.081,1.367,.035,0,0,s*.34)
  }
  r.block(x,z,.258,2.762)
  for(const s of both){
    k.box(coal,s*.51,1.16,d-.079,1.007,2.32,.154)
    autumn(r,s*.51,1.314,d-.174,.905,1.868,s)
    k.box(warm,s*.13,1.193,d-.222,.055,.473,.036)
  }
  sign(r,0,2.539,d-.223,1.571,.343,pi,0x2d5947,'Выход')
  k.box(steel,0,.014,d-.78,2.339,.025,1.426)
  for(let i=0;i<7;i++)k.box(coal,0,.027,d-.198-.18*i,2.131,.013,.047)
}

function forestWindow(r){
  const {depth,kit:k}=r,d=depth/2
  // The glazed bay at Нолька rises to a point under the left gable.
  const x=-4.113,y=1.829,w=4.959,h=3.022
  autumn(r,x,y,d-.082,w,h,4)
  for(let j=-3;j<=3;j++)k.box(white,x+j*w/6,y,d-.16,.091,h,.12)
  for(const s of both)k.box(white,x+s*w/4,3.001,d-.149,w*.519,.144,.171,0,-.243*s)
  for(let i=0;i<28;i++){
    const u=(i-13.5)/28*w,len=.077+.257*Math.abs(u)
    k.box(r.profile.color,x+u,y+.5*h+.057-len*.5,d-.109,w/28+.006,len,.031)
  }
  for(const v of [.34,1.063,2.441])k.box(white,x,v,d-.166,w+.064,.076,.079)
  k.box(warm,x,.283,d-.193,w+.117,.115,.352)
  r.block(x,d-.162,w,.363)
  for(let j=0;j<3;j++){
    const u=2.227+j*1.858
    autumn(r,u,1.617,d-.107,1.283,1.492,1)
    for(const s of [-1,0,1])k.box(white,u+s*.641,1.61,d-.187,.074,1.588,.12)
    k.box(white,u,1.994,d-.178,1.28,.071,.122)
    k.box(white,u,.865,d-.184,1.441,.067,.265)
  }
}

// The smallest halt uses the whole hut. Longer stations have an independent
// waiting row, plants, notice board and one passenger side of the aisle.
export function smallHall(r){
  const {kit:k,width:w,depth:d,zCounter:z,profile:p}=r
  const timber=p.code==='kuyar'||p.code==='key',tiny=w<7
  const sx=tiny?1.043:1.739,wood=0x92623f
  const sheet=timber?wood:p.accent
  for(const s of both){
    k.box(sheet,s*(w/2-.052),.649,0,.104,1.23,d)
    k.box(sheet,s*(w/2-.069),1.298,0,.136,.092,d)
    if(timber)for(let i=-d*.5+.186;i<d*.5;i+=.234)
      k.box(0x714323,s*(w/2-.111),.656,i,.021,1.151,.018)
  }
  if(p.code==='nolka')forestWindow(r)
  if(p.code==='kuyar')platformWindow(r)
  if(p.code==='kuyar'||p.code==='aksamatovo')roseWindows(r)
  k.box(sheet,0,.469,z,2*sx,.927,.77)
  k.box(coal,0,.954,z,2*sx+.069,.073,.828)
  k.box(white,0,2.182,z,2*sx,.401,.126)
  sign(r,0,2.182,z+.075,2*sx-.044,.361,0,p.accent,r.tenant.name)
  for(const s of both){
    k.box(white,s*(sx-.043),1.469,z,.069,1.167,.152)
    k.box(white,s*(sx*.5+.12),.478,z+.41,.673,.488,.052)
  }
  k.box(0xf4ecc9,0,1.705,-d*.5+.063,2.36,1.123,.110)
  for(let i=-3;i<=3;i++)k.box(p.accent,.248*i,1.719,-d*.5+.125,.209,.781,.019)
  r.block(0,z,sx*2+.097,.844)
  counterTop(r,-sx*.554,.994,z)
  const x=tiny?1.735:3.419,b=tiny?1.477:2.762
  const bz=z+.512,by=tiny?1.898:1.915
  k.box(steel,x,1.094,bz-.206,b+.123,2.11,.193)
  k.box(p.color,x,.684,bz-.112,b+.132,1.325,.124)
  r.block(x,bz-.131,b+.182,.457)
  const board=boards(r,p.code,[[x,by,bz,b]])
  const table={x:tiny?2:x,z:bz+(tiny?1.269:.873),pov:[x-.011,1.703,bz+b*.951,x,by,bz,38]}
  const postcard=card(r,-w/2+.141,tiny?.923:p.code==='kuyar'?-2.185:-.184,p)
  if(!tiny){
    const u=w*.5-2.147,v=d*.5-1.446
    row(r,u,v,5,1,timber?0xbd8451:0x7d939a,timber)
    passenger(r,timber?25:26,u+.626,v+.068,0,p.code==='nolka')
    tea(r,u-.624,.478,v)
    baggage(r,u-1.922,v,0x60453a,true)
    if(w>12){
      row(r,-u,v,4,1,0xae7856,true)
      baggage(r,-u+1.622,v,0x86724f)
      greens(k,-w/2+.615,0,-d/2+.651,1.14)
      r.block(-w/2+.615,-d/2+.651,.509,.496)
    }
  }else{
    row(r,1.687,2.142,2,1,0xc68a58,true)
  }
  stationLife(r,{board,table,postcard})
}
