import {autumn} from './graphics.js'
import {sign} from './finish.js'
import {greens,counterTop} from './branches.js'
import {display} from './retail-fixtures.js'
import {both,steel,railRed,coal,warm,white,row,baggage,passenger,claim,easel,vending} from './station-props.js'
import {boards,clockFace} from './station-board.js'
import {stationLife} from './station-life.js'

const pi=Math.PI,brass=0xb99453,ivory=0xfffaeb,ink=0x323535

function ring(k,x,y,z,r,color,thickness,height,steps){
  for(let i=0;i<steps;i++){
    const a=pi*2*i/steps
    k.box(color,x+r*Math.sin(a),y,z+r*Math.cos(a),r*2*Math.tan(pi/steps)*1.023,height,thickness,a)
  }
}

// The centre of the double-height atrium is a basket chandelier. The thin
// faceted prisms are lit strips in the existing batches, not point lights.
function chandelier(k,x,z,h,scale,fine){
  const y=h-2.67*scale,n=fine?24:12
  k.rod(brass,x,h-.14,z,.122,.281,.122)
  k.rod(brass,x,h-1.09*scale,z,.053,2.184*scale,.053)
  ring(k,x,y+1.16*scale,z,.482*scale,brass,.036,.065,n)
  ring(k,x,y,z,1.332*scale,brass,.069,.089,n)
  ring(k,x,y-.808*scale,z,.455*scale,brass,.051,.041,n)
  k.rod(brass,x,y-.846*scale,z,.36*scale,.084,.36*scale)
  for(let i=0;i<n;i++){
    const a=i*2*pi/n,c=Math.cos(a)*scale,s=Math.sin(a)*scale
    const light=i%3?0xf9df9e:0xfdf6cd
    k.box(brass,x+s*.904,y+.579*scale,z+c*.904,.017,1.49*scale,.017,a,0,-.637)
    if(i%2===0){
      const X=x+s*1.381,Z=z+c*1.381
      k.box(brass,X,y+.132*scale,Z,.037,.315*scale,.04)
      k.rod(brass,X,y+.292*scale,Z,.111*scale,.046,.111*scale)
      k.lamp(0xffe6a3,X,y+.395*scale,Z,.071*scale,.19*scale,.071*scale,a)
    }
    const strands=fine?3:1
    for(let j=0;j<strands;j++){
      const b=a+j*pi*2/(n*strands),u=Math.sin(b)*scale,v=Math.cos(b)*scale
      k.box(light,x+u*1.183,y-.224*scale,z+v*1.183,.023,.55*scale,.024,b,0,.574,j%2===0)
      k.box(light,x+u*.739,y-.631*scale,z+v*.739,.025,.69*scale,.025,b,0,1.021,j%2!==0)
    }
  }
}

function moulding(f,x,r,baseline,z){
  const n=20
  for(let i=0;i<n;i++){
    const a=pi*(i+.5)/n
    f.box(white,x+Math.cos(a)*r,baseline+r*Math.sin(a),z,.153,r*.164,.171,0,a)
    f.box(warm,x+Math.cos(a)*(r+.102),baseline+(r+.102)*Math.sin(a),z-.039,.062,(r+.12)*.165,.103,0,a)
  }
  for(const s of both){
    f.box(white,x+s*r,baseline*.5,z,.127,baseline,.154)
    f.box(white,x+s*r,baseline-.078,z,.243,.148,.22)
  }
}

function bay(r,x,base,radius,point,offset){
  const z=r.depth/2
  // Hide only the upper corners of the tall sheet of glass. Room shader
  // handles the daylight, rain and view towards the actual street.
  const k=r.kit,top=base+radius
  autumn(r,x,(top+point)*.5,z-.127,radius*2,top-point,offset)
  for(let j=-13;j<=13;j++){
    const u=j/13.5
    const len=radius*(1-Math.sqrt(Math.max(0,1-u*u)))+.051
    k.box(r.profile.color,x+radius*u,top+.035-len/2,z-.185,radius*.076,len,.026)
  }
  for(const j of [-1,0,1]){
    const u=radius*.501*j
    const height=base+Math.sqrt(radius**2-u*u)-point
    k.box(white,x+u,point+height/2,z-.215,.071,height,.132)
  }
  for(let y=base;y>point+.123;y-=1.17)k.box(white,x,y,z-.192,2*radius,.082,.093)
  moulding(display(r,0,z,pi),-x,radius,base,.25)
  if(point>2.66)return
  k.box(warm,x,point,z-.264,radius*2+.187,.102,.473)
  for(let i=-9;i<=9;i++)k.box(white,x+.118*i,point/2,z-.186,.092,point-.18,.209)
  r.block(x,z-.191,radius*2,.369)
}

function rails(k,x,z,length,side=false){
  const width=side?.137:length,depth=side?length:.137
  for(const y of [3.771,3.83,4.76])k.box(y>4?0x846554:ivory,x,y,z,width,.092,depth)
  const n=Math.floor(length/.257)
  for(let i=0;i<=n;i++){
    const at=i*length/n-length*.5
    const u=x+(side?0:at),v=z+(side?at:0)
    const end=i===0||i===n||i===Math.floor(n/2)
    if(end){
      k.box(white,u,4.254,v,.219,1.069,.219)
      k.box(warm,u,4.821,v,.283,.091,.283)
    }else{
      k.box(white,u,4.311,v,.068,.921,.068)
      k.box(white,u,3.991,v,.117,.204,.117)
      k.box(white,u,4.495,v,.106,.159,.106)
    }
  }
}

function gallery(r){
  const {kit:k,height:h,depth:d,width:w}=r
  const rear=-d/2
  for(const s of both){
    // Full-height columns at the four interior corners of the gallery.
    for(const dir of both){
      const x=s*4.652,z=dir*5.094
      k.box(0xcbbba1,x,h/2,z,.654,h,.657)
      k.box(0x483a37,x,.143,z,.729,.293,.729)
      k.box(coal,x,3.117,z,.731,.164,.731)
      k.box(white,x,3.261,z,.853,.173,.853)
      k.box(warm,x,h-.486,z,.876,.272,.876)
      r.block(x,z,.747,.747)
    }
    const x=s*5.633,b=.5*d-5.01
    k.box(warm,x,3.473,0,2.18,.409,10.042)
    k.box(white,s*4.516,3.582,0,.186,.266,10.051)
    rails(k,s*4.543,0,9.89,true)
    k.box(warm,0,3.473,s*(d/2-b*.5),13.461,.409,b)
    k.box(white,0,3.582,s*5.009,13.50,.266,.16)
    rails(k,0,s*5.033,9.019)
    for(let m=-3;m<=3;m++)k.lamp(0xfff2d6,1.796*m,3.249,s*(d/2-.748),.292,.032,.277)
    k.box(r.profile.color,x,(h+3.664)/2,0,.204,h-3.664,9.931)
    k.box(0xf0dcac,0,5.641,s*(d/2-.069),11.183,3.93,.117)
    k.box(white,x,h-.23,0,.512,.33,d)
    k.box(white,0,h-.23,s*(d/2-.132),w,.36,.33)
    const f=display(r,s*w/2,0,-s*pi/2)
    for(let j=-1;j<=1;j++){
      f.box(0xf2e5c7,j*4.55,2.025,.057,3.54,4.01,.058)
      moulding(f,j*4.55,1.84,4.066,.165)
    }
    f.box(white,0,h-.273,.24,d,.34,.437)
    f.box(white,0,h-.516,.19,d,.093,.263)
    // Each wing has its own rows of framed windows, pilasters and lights.
    for(const j of [-1,0,1]){
      bay(r,s*(10.47+j*3.46),4.726,1.376,.857,s)
      const u=s*(10.47+j*3.46)
      const arch=display(r,0,rear)
      moulding(arch,u,1.478,4.344,.182)
      k.box(0xf5ebd4,u,2.175,rear+.049,2.922,4.35,.076)
    }
    for(let j=0;j<4;j++){
      const u=s*(5.24+j*2.7)
      k.box(warm,u,3.189,rear+.187,.291,6.378,.249)
      k.box(white,u,5.886,rear+.17,.52,.309,.388)
      k.box(white,u,.42,rear+.17,.446,.844,.361)
      k.box(0x7d695b,u,1.488,rear+.361,.059,.257,.069)
      k.lamp(0xffe8b3,u,1.577,rear+.47,.12,.205,.117)
    }
    for(const z of [-3.592,3.016])chandelier(k,s*10.48,z,h,.674,false)
    for(let j=0;j<2;j++){
      const X=s*(w/2-.766),Z=5.352-j*10.316
      k.box(0xcf993e,X,.39,Z,.909,.778,.93)
      k.box(0x8e612d,X,.77,Z,.937,.054,.96)
      greens(k,X,.806,Z,1.281)
      r.block(X,Z,.958,.972)
    }
    k.box(0x975e49,s*5.779,.004,0,.324,.008,d)
    k.box(0x986047,s*1.274,.004,0,.294,.008,d)
    k.box(0x8b5a45,0,.003,5.79*s,w,.006,.326)
    for(const z of [-3.466,-1.207,1.079,3.341])k.box(0x9b694f,s*9.462,.003,z,6.772,.006,.142)
  }
  bay(r,0,4.557,2.307,3.973,1)
  chandelier(k,0,0,h,1.336,true)
  const cornice=display(r,0,rear)
  for(const x of [-3.036,0,3.036]){
    for(const s of both)cornice.box(white,x+s*1.144,5.848,.22,.077,3.012,.076)
    for(const y of [4.358,7.344])cornice.box(white,x,y,.22,2.311,.092,.076)
  }
  for(const a of [-1,1])k.box(0xe1b540,a*.213,.009,0,.052,.018,d)
  // The mezzanine is scenery. Keep a safe underside for the follow camera.
  r.canopy=(x,z)=>Math.abs(x)<6.803&&(Math.abs(z)>4.78||Math.abs(x)>4.35)?3.194:h
}

function office(r){
  const k=r.kit,z=r.zCounter,back=-r.depth/2
  k.box(0xa89b8a,0,1.555,back+.202,8.112,3.11,.368)
  k.box(0x37302a,0,.181,back+.356,8.113,.36,.187)
  for(let j=-1;j<=1;j++){
    const x=2.052*j
    k.box(0xe0d5c1,x,.58,z,2.045,1.137,.475)
    k.box(0x362f27,x,.125,z+.147,2.048,.25,.251)
    k.box(0x65564b,x,1.021,z,2.046,.078,.75)
    for(const s of both)k.box(warm,x+s*.997,1.693,z,.048,1.36,.097)
    k.box(0x6a6b63,x,2.181,z,2.043,.044,.08)
    k.box(0x2a343b,x,2.529,z,2.047,.488,.124)
    k.box(railRed,x,2.269,z,2.04,.071,.135)
    sign(r,x,2.529,z+.071,1.942,.453,0,0x353c3e,'Касса '+(j+2))
    if(j){
      k.box(0x929992,x,1.64,z,1.963,1.134,.052)
      for(let i=0;i<17;i++)k.box(0xb9bdbb,x,1.085+i*.067,z+.036,1.957,.021,.023)
      sign(r,x,1.718,z+.055,.809,.211,0,0x5c6564,'Перерыв')
    }else{
      counterTop(r,-.49,1.062,z-.102)
      k.box(0x293d53,.76,1.298,z+.039,.24,.397,.136)
      k.lamp(0x468fdf,.76,1.381,z+.118,.133,.107,.019)
      k.rod(0x878d88,.669,1.462,z+.103,.058,.217,.058)
      k.ball(0x343737,.669,1.578,z+.114,.117,.131,.121)
    }
  }
  r.block(0,z,6.171,.775)
}
function lockers(r){
  const k=r.kit,x=9.02,z=-r.depth/2+1.254
  k.box(0xcfbb6e,x,1.13,z,4.498,2.234,.895)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const u=x+(i-2.5)*.732,y=.474+.697*j
    k.box(warm,u,y,z+.467,.705,.668,.058)
    k.box(edgeMetal,u-.293,y+.238,z+.512,.061,.061,.019)
    k.box(steel,u+.266,y,z+.516,.022,.194,.051)
  }
  k.box(0x393e3d,x,2.477,z+.411,4.221,.362,.09)
  sign(r,x,2.477,z+.465,4.111,.326,0,0x2b3134,'Камера хранения')
  r.block(x,z,4.56,1.067)
  const a=x-2.92
  k.box(warm,a,.473,z+.223,1.231,.946,.854)
  k.box(0xcbba90,a,.969,z+.223,1.314,.059,.948)
  k.box(warm,a-.392,1.491,z+.039,.43,1.04,.484)
  k.box(coal,a-.392,1.703,z+.294,.321,.224,.036)
  k.lamp(0x4c8387,a-.394,1.706,z+.318,.296,.206,.011)
  r.block(a,z+.223,1.31,.951)
  return claim(r,a+.151,1.011,z+.436,true)
}
const edgeMetal=0x555453

export function railHall(r){
  gallery(r)
  office(r)
  const k=r.kit,z=-r.depth/2+1.126
  const board=boards(r,'rail',[[-6.644,2.29,z,3.194]])
  clockFace(r,board,0,3.828,-4.862,1.036)
  k.box(steel,-6.644,1.369,z-.231,3.39,2.702,.221)
  r.block(-6.644,z-.226,3.404,.611)
  vending(r,-9.41,z)
  for(const s of both){
    for(let i=0;i<4;i++)row(r,s*8.679,4.25-i*2.29,5)
    row(r,s*12.248,-.903,3,-1)
    row(r,s*12.248,2.12,3,1)
  }
  const actor=passenger(r,13,-7.427,4.31)
  passenger(r,24,7.427,2.02)
  passenger(r,11,11.622,-.962,pi,true)
  passenger(r,20,-8.679,-2.564)
  easel(r,-5.99,4.29)
  baggage(r,-10.73,-.325,0x4a6179)
  baggage(r,6.524,2.042,0x93492b)
  baggage(r,10.667,4.248,0x5b482f,true)
  const pickup=lockers(r)
  const traveller={actor,x:actor.x+.297,z:actor.z-1.087,pov:[-6.586,1.258,2.81,-7.404,1.144,4.27,37]}
  const table={x:-6.681,z:z+1.144,pov:[-6.644,2.051,z+3.382,-6.644,2.072,z,40]}
  stationLife(r,{board,pickup,traveller,table})
}
