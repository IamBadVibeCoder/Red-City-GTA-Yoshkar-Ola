import {display} from './retail-fixtures.js'
import {board,marker,picture} from './restaurant-art.js'

const graphite=0x302a29,cream=0xebe4d9,steel=0xa9a7a5,red=0xc03424
// The photographed serving line is under a deep red bulkhead. Leave
// the existing seating, order queue and old saved positions intact.
export function boulevardPizza76(r,cooker){
  const k=display(r,0,-r.depth/2),h=r.height
  k.box(cream,0,1.671,.053,7.63,3.335,.092)
  k.box(steel,0,.512,.34,7.606,1.021,.656)
  for(let j=0;j<12;j++)k.box(0xc0b2a1,0,1.077+j*.106,.108,7.51,.009,.017)
  cooker(k,-2.323,1.019,.303,1.288)
  k.box(steel,2.669,1.433,.317,1.079,.042,.575)
  for(let j=0;j<7;j++)k.box(j%3?0xddaf6e:cream,2.766,1.492+j*.063,.327,.717,.061,.551)
  k.box(red,1.566,1.145,.24,.784,2.251,.479)
  marker(k,'НАПИТКИ',red,1.566,2.024,.498,.784,.204)
  k.box(graphite,1.566,1.475,.512,.704,.823,.076)
  for(let i=0;i<4;i++)k.box([red,0x679749,0xd18c35,0x427e9e][i],1.317+i*.168,1.761,.567,.144,.123,.062)
  board(r,k,0,1.621,.112,1.89,.979)
  k.box(0xbe3521,0,h-.154,1.246,7.779,.302,2.462)
  k.box(graphite,0,2.71,1.112,6.771,.908,.16)
  for(let j=-2;j<=2;j++){
    const x=j*1.336
    const dish=['dish-pizza','dish-sub','dish-pizza','dish-stand','dish-pizza'][j+2]
    picture(k,dish,x,2.688,1.218,1.209,.665,j+3,graphite)
  }
  for(const x of [-2.895,0,2.895]){
    k.box(graphite,x,h-.327,1.938,.706,.069,.334)
    for(const d of [-.168,.168])k.lamp(0xffe6c6,x+d,h-.369,1.938,.133,.035,.149)
  }
  for(const sign of [-1,1]){
    const wall=display(r,sign*r.width/2,0,-sign*Math.PI/2)
    wall.box(0x985139,0,1.726,.039,r.depth,3.456,.068)
    for(let i=0;i<29;i++)wall.box(0xd0a084,0,.09+.117*i,.078,r.depth,.011,.014)
    for(let j=-1;j<=1;j++){
      const x=j*3.403
      const motif=j===sign?'dish-sub':'dish-pizza'
      picture(wall,motif,x,1.938,.171,2.216,1.374,j+1,graphite)
      wall.box(graphite,x,2.802,.185,1.718,.074,.244)
      wall.lamp(0xffd9aa,x,2.746,.216,1.621,.045,.147)
    }
  }
  marker(k,'ДОДО ПИЦЦА',0xe85a1a,0,3.326,2.491,2.52,.243)
}

export function ramKitchen76(r,f,s,span){
  // The left end is the open kitchen. Its picture menu runs above
  // the serving hatch. The game puzzle remains on the plate wall.
  const x=s*(r.width/4+1.159)
  if(s<0){
    f.box(graphite,x,1.581,.094,span,2.911,.152)
    f.box(0x342e2c,x,1.582,.192,span-.22,1.219,.096)
    for(let i=0;i<3;i++){
      const u=x+span*((i+.5)/3-.5)
      picture(f,i===0?'dish-pizza':'dish-grill',u,2.612,.227,span/3-.173,.512,i+1,graphite)
      f.box(steel,u,1.047,.315,span/3,.109,.587)
    }
    for(let j=0;j<7;j++){
      const a=x-1.383+j*.456
      f.box(j%2?0xa86637:0xb69167,a,1.175,.399,.358,.131,.253)
    }
    f.box(steel,x-.734,1.731,.265,1.212,.936,.228)
    f.box(graphite,x-.734,1.72,.397,1.079,.718,.047)
    f.lamp(0xf19c55,x-.734,1.486,.429,.896,.066,.029)
    f.lamp(0xffe6bc,x,2.182,.295,span-.173,.042,.374)
    f.box(0x60432f,x,.51,.297,span,1.014,.613)
  }else picture(f,'flock',x,1.649,.145,span-.329,2.211,0)
  f.box(0x744829,x,.372,.539,span-.325,.726,.402)
  for(let i=0;i<5;i++)f.box(0x583625,x,.101+i*.145,.748,span-.341,.012,.014)
  for(let i=0;i<17;i++){
    const u=x+(span-.376)*((i+.5)/17-.5)
    f.ball([0x689444,0x829c39,0x4c7f2c][i%3],u,.815,.578,.297,.311+.111*Math.sin(5*i),.27,0,.451*Math.sin(i))
  }
}
