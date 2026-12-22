import {desk,display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'

export function arcadePlan71(t){
  const gate=t.arcade71
  if(gate==='mail')return {
    family:t.type==='post_office'?'post':'pickup',postCounter:true,brand:t.type==='outpost'?'wb':undefined,
    side:1,code:'424036',settlement:'Йошкар-Ола',w:8.353,d:9.837,h:3.296,
    color:0xf0e7dc,tiles:0xd9d3ca,accent:0x264785,evidence:'analogue'}
  if(gate==='notary'||t.name==='КорпусПро'){
    const law=gate==='notary'
    return {family:'reception',code:law?'notary71':'korpus71',w:law?5.924:6.754,d:law?7.46:8.149,h:3.223,
      accent:law?0x72332f:0x3e4884,color:0xefe9e2,tiles:0xd3c9b9,evidence:'analogue',
      grid:.62,ceiling:0xf0f0eb,rib:0xb9b7b2,linear:true}
  }
  if(gate==='planet'||gate==='plus'){
    const all=gate==='planet'
    return {family:'dispensary',code:all?'emgudo71':'plus71',side:all?1:-1,w:all?8.349:6.722,d:8.234,h:3.245,
      accent:all?0x31854e:0x375692,color:0xeeefec,tiles:all?0xe5e3d8:0xe9e9eb,
      ceiling:0xeeeeec,grid:.604,rib:0xb2b4b1,evidence:'analogue'}
  }
  if(t.name==='Астер')return {family:'retail',code:'aster71',department:'florist',evidence:'part',
    w:6.721,d:7.564,h:3.216,tiles:0xe2dccc,grid:.605,color:0xf4eee2,accent:0xd45371}
  if(t.name==='Головные уборы')return {family:'accessories71',code:'hats71',w:6.737,d:7.747,h:3.249,blind:true,
    grid:.605,tileSpan:.602,evidence:'hall',accent:0xc95032,color:0xf1eddf,tiles:0xdfd7bd,ceiling:0xf2f2ef}
}

const colors=[0x302d36,0xcac0b4,0x413b4f,0x753848,0xcfac8c,0x282e47,0x522f2e,0xd66f9b,0x948674]
const metal=0x59494a,warm=0xefe4cc,orange=0xe56c35
function hat(f,u,y,z,n){
  const tint=colors[n%colors.length]
  f.ball(tint,u,y+.123,z,.277,.244,.268)
  f.rod(tint,u,y+.069,z,.293,.074,.285)
  if(n%4===0)f.ball(colors[(n+3)%colors.length],u,y+.244,z,.083,.086,.084)
  else if(n%4===2)f.rod(tint,u,y+.022,z,.377,.043,.373)
  f.box(warm,u+.058,y+.075,z+.134,.051,.041,.013)
}

// Narrow, orange-framed cabinets line the aisle. Preserve the central
// path and the walk behind the till in the compact ground-floor stall.
export function hats71(room){
  const half=room.width*.5
  desk(room,0xcbac8d,warm,2.139)
  const back=display(room,0,-room.depth/2)
  plaque(back,0,2.544,.073,3.456,.417,'ГОЛОВНЫЕ УБОРЫ',0x973d49)
  for(const s of [-1,1]){
    const f=display(room,half*s,0,-s*Math.PI*.5)
    for(let i=0;i<3;i++){
      const u=(i-1)*1.664
      f.box(0xd4c9ad,u,1.14,.056,1.59,2.193,.064)
      f.box(orange,u,2.267,.359,1.611,.234,.656)
      f.box(0xcbc8bb,u,.169,.359,1.611,.318,.655)
      f.block(u,.384,1.589,.714)
      for(const col of [-1,1])f.box(orange,u+col*.778,1.185,.648,.042,2.095,.043)
      if(s===-1&&i===1){
        f.box(metal,u,1.924,.474,1.548,.044,.042)
        for(let j=0;j<10;j++){
          const x=u+(j-4.5)*.136
          f.box(colors[j%colors.length],x,1.319,.531,.114,1.186,.108)
          f.box(colors[(j+3)%colors.length],x,.853,.594,.116,.061,.014)
        }
        continue
      }
      for(let j=0;j<4;j++){
        const y=.365+j*.448
        f.box(0xb7bbb4,u,y,.382,1.523,.026,.577)
        for(let k=0;k<4;k++)hat(f,u+(k-1.5)*.364,y+.02,.457,5*i+2*j+k+(s>0?3:0))
      }
      if(i===1)plaque(f,u,2.253,.686,1.388,.175,'НОВАЯ КОЛЛЕКЦИЯ',0xb84927)
    }
    const a=display(room,1.873*s,.471)
    a.box(0xc8baa7,0,.419,0,1.071,.804,1.372)
    a.box(warm,0,.832,0,1.122,.044,1.443)
    a.block(0,0,1.112,1.432)
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)hat(a,.438*(j-.5),.854,(i-1)*.447,4*i+j+(s<0?2:1))
  }
}
