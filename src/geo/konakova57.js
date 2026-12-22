import {localFrame,clearanceTools,awning} from './civic-square.js'
import {courtApron} from './court-aprons.js'

function side(p,j){
  const k=(j+2)%p.length,dx=p[k]-p[j],dz=p[k+1]-p[j+1]
  return {...localFrame(p[j],p[j+1],Math.atan2(dz,dx)),length:Math.hypot(dx,dz)}
}
function apron(w,f,coords,kerbs,material='tar'){
  const p=[]
  for(const [u,v] of coords){
    const {x,z}=f.at(u,v)
    p.push(x,z)
  }
  return courtApron(w,{p,kerbs,material})
}

// Local coordinates are measured on the same curb and wall as the meshes.
// The obstacle and roof profiles share dimensions with the utility kiosks.
export function konakova57(w){
  if(!w.sites.konakova56||w.sites.konakova57)return
  const deck=w.buildings[30341],tower=w.buildings[5182],flat=w.buildings[5122]
  if(deck?.p[0]!==244.5||deck.p.length!==8||deck.doors.length||
    deck.p[2]!==tower.p[0]||deck.p[1]!==flat.p[3])return
  const {post,barrier}=clearanceTools(w)
  const slab=1.17
  const east=side(deck.p,0),west=side(deck.p,4)
  const vent={u:21.32,left:20.33,right:22.31,back:-1.6,front:.43,h:3.74}
  deck.konakovaPodium={east,west,vent}
  deck.h=slab
  for(const f of [east,west])barrier(f.at(.08,-.095),f.at(f.length-.08,-.095),.057,slab+1.54)
  barrier(east.at(vent.left,.21),east.at(vent.right,.21),.22,vent.h)
  awning(w,east,vent.left,vent.right,vent.back,vent.front,slab,vent.h)
  const north=side(tower.p,2),court=tower.konakovaCourt={north}
  const kiosks=court.kiosks=[
    {left:4.29,right:9.66,back:-.03,front:3.47,h:2.28},
    {left:10.33,right:13.12,back:-.03,front:2.84,h:2.61},
    {left:9.75,right:14.19,back:19.1,front:22.34,h:2.69,brick:true}
  ]
  for(const {left:l,right:r,back:b,front:f,h} of kiosks){
    const A=north.at(l,b),B=north.at(l,f),C=north.at(r,f),D=north.at(r,b)
    for(const [a,z] of [[A,B],[B,C],[C,D],[D,A]])barrier(a,z,.037,h)
    awning(w,north,l,r,b,f,0,h)
  }
  const lamp=court.lamp={u:2.35,v:18.82}
  post(north.at(lamp.u,lamp.v),.111,6.14)
  const apron62=apron(w,north,[[2.5,-.05],[14.68,-.05],[14.68,4.76],[4.32,4.76],[2.5,4.01]],[1])
  const drive62=apron(w,north,[[14.68,4.76],[14.68,10.17],[-6.18,10.17],[-6.18,3.54],
    [1.71,3.54],[2.5,4.01],[4.32,4.76]],[[1,0,5.21],[1,6.83,20.86],3,4])
  const paths=[
    apron(w,north,[[14.68,8.35],[36.78,8.35],[36.78,10.17],[14.68,10.17]],undefined,'stone'),
    apron(w,north,[[7.85,10.17],[9.47,10.17],[9.47,23.53],[7.85,23.53]],undefined,'stone'),
    apron(w,north,[[9.47,18.89],[14.47,18.89],[14.47,22.64],[9.47,22.64]],undefined,'stone')
  ]
  w.sites.konakova57={deck:deck.id,apron62,drive62,paths}
}
