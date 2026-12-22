import {display,desk} from './retail-fixtures.js'
import {bottle} from './food-display.js'

const pi=Math.PI,sides=[-1,1],iron=0x29272b,wood=0x613d2d

// Curved café chairs, powder-coated high seats or low padded seats. The
// height of the table and both chair centres drives the existing snack pose.
function chair(f,color,up,round,soft){
  const y=up?.756:.447
  const metal=soft?iron:color
  for(const s of sides){
    for(const t of sides)f.box(metal,.19*s,y/2,t*.177,.029,y,.03,0,.074*s,-.067*t)
    f.box(color,.192*s,y+.156,-.177,.031,.326,.032)
  }
  if(round){
    f.rod(color,0,y,0,.488,.07,.45)
    f.box(color,0,y+.34,-.222,.253,.061,.041)
    for(const s of sides)f.box(color,s*.176,y+.339,-.176,.154,.064,.043,-s*.59)
  }else{
    f.box(color,0,y,0,.514,.074,.428)
    f.box(color,0,y+.313,-.199,.483,soft?.233:.079,.061)
    if(!soft)for(const j of [-1,0,1])f.rod(color,j*.076,y+.153,-.193,.018,.291,.018,0,j*.183)
  }
  if(up)f.rod(metal,0,.288,.163,.025,.401,.025,0,pi/2)
}
export function tables66(r,x,z,mode,busy=false){
  const surface=mode===2?0xf9eedf:mode===1?0x2a292c:0x493128
  const k=display(r,x,z)
  k.box(surface,0,.737,0,1.215,.074,.749)
  for(const s of sides){
    const c=mode===2?s===1?0xcb4548:0x49a298:mode===1?0x536e76:wood
    const f=display(r,x,z+s*.698,s===1?pi:0)
    chair(f,c,false,mode===0,mode===1)
    k.rod(iron,.361*s,.353,0,.076,.704,.076)
    k.rod(iron,.361*s,.023,0,.331,.042,.331)
    if(busy)r.waiting.push({
      variant:s===1?10:17,x,z:z+s*.698,yaw:s===1?0:pi,seated:.481,speed:0,phase:s>0?2.36:1.291,
      table:{snack:true,side:s,height:.774,distance:.698}
    })
    else{
      k.rod(0xe4ded2,.097*s,.782,.177*s,.252,.014,.249)
      k.rod(mode===1?0xae4a26:0xdd9829,.097*s,.797,.177*s,.173,.027,.169)
      k.rod(0x83a2a3,-.304*s,.853,.171*s,.082,.149,.082)
    }
  }
  k.box(mode===2?0xd33c38:0xbba177,.418,.836,0,.157,.119,.113)
  k.box(0xfff8ea,.418,.897,0,.123,.039,.037)
  k.block(0,0,1.25,1.929)
}
export function lounge66(r,x,z,width,body,cap){
  const k=display(r,x,z)
  desk(r,body,cap,width)
  for(const s of sides){
    const u=s*(width*.5-.399),f=display(r,x+u,z+.921,pi)
    chair(f,r.profile.chair,true,r.profile.code==='stoika66',r.profile.code==='smena66')
    f.block(0,0,.51,.536)
    k.rod(0x233d48,u,1.082,.152,.096,.148,.096)
    k.box(0xf6d196,u,1.156,.152,.08,.008,.062)
  }
  return k
}
export function rack66(f,x,width,color,light,offset=.952){
  f.box(0x31272a,x,1.307,.109,width,2.597,.179)
  for(let j=0;j<3;j++){
    const y=offset+j*.49
    f.box(color,x,y,.229,width,.051,.343)
    f.lamp(light,x,y+.418,.264,width-.046,.024,.054)
    const n=Math.floor(width/.213)
    for(let i=0;i<n;i++)bottle(f,x+(i-(n-1)*.5)*.199,y+.026,.217,i+2*j)
  }
  f.block(x,.191,width,.393)
}
