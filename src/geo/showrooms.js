import {edge} from './blocks.js'
import {clearanceTools,awning,entranceFrame,localFrame} from './civic-square.js'

export const byShowroom=(x,z)=>x>2707&&x<2746&&z>121&&z<141||
  x>634&&x<644&&z> -969&&z< -959||x> -287&&x< -277&&z> -459&&z< -452

// A shallow platform with open sides: unlike a deep staircase the lip
// can be stepped onto from the side. It still keeps vehicles off the slab.
function landing(w,f,half,height,count,start,depth,porch){
  const step={x:f.x,z:f.z,nx:-f.s,nz:f.c,at:f.at,half,height,count,start,depth,porch}
  w.sites.courtyardSteps.push(step)
  return step
}
export function showroomIndex(w){
  const {move,steps,reserve,post}=clearanceTools(w)
  const tile=w.doors[2317],lamps=w.doors[7534],pizza=w.doors[2316]
  if(tile?.b.id===29986&&tile.b===lamps?.b&&tile.b===pizza?.b&&tile.b.p.length===18){
    const b=tile.b,e=edge(b.p,6),u=e.length/2,p=e.point(u)
    const f=localFrame(p.x,p.z,e.angle)
    b.h=9.184
    b.kerama=true
    const a=e.point(3.841)
    move(tile,localFrame(a.x,a.z,e.angle))
    const platform=landing(w,f,u,.326,2,2.214,2.901,tile)
    for(const d of [tile,pizza,lamps])d.stairs=platform
    awning(w,f,-u,u,0,1.426,3.988,4.914)
    reserve(e.point(-1.61,8.851),e.point(e.length+1.251,8.851),18.711)
    for(const u of [3.837,9.568,14.199,18.86,22.69,28.695]){
      const p=e.point(u,1.065)
      w.sites.civicLamps.push({...p,y:3.941,shop:true})
    }
  }
  const vol=w.doors[31],boulevard=w.doors[7537]
  if(vol?.b.addr==='улица Чехова, 14'&&vol.tenants[0]?.name==='Инглида'){
    vol.drapery='volkova'
    steps(vol,1.551,.648,4,1.784,3.198)
    const f=entranceFrame(vol)
    for(const k of [-1,1])post(f.at(k*1.423,1.342),.21,3.619)
    reserve(f.at(-2.01,2.986),f.at(2.07,2.986),6.12)
    awning(w,f,-1.749,1.749,0,1.987,3.236,3.772)
  }
  if(boulevard?.b.id===288&&boulevard.tenants[0]?.source==='inglida'){
    const f=entranceFrame(boulevard)
    boulevard.drapery='boulevard'
    boulevard.stairs=landing(w,f,1.569,.318,2,1.298,1.979,boulevard)
    post(f.at(-1.551,1.217),.114,3.422)
    for(const k of [-1,1])post(f.at(k*1.98,.645),.392,.817)
    reserve(f.at(-2.478,2.178),f.at(2.384,2.178),4.841)
    awning(w,f,-1.773,1.773,0,1.73,2.891,3.414)
  }
}
