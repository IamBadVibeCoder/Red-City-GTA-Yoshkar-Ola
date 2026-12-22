import {DoubleSide,Mesh,MeshLambertMaterial} from 'three'
import {Batch} from '../render/mesh.js'
import {clamp} from '../life/math.js'
import profiles from './restraints.json' with {type:'json'}

// Garment silhouettes are baked from the cast in tools/webbing.mjs.
// Stretch a 46 mm belt over the convex side of each 2D section. Omitting
// concave folds keeps it taut across pockets and under the armpit.
const cache=new Map()
const mat=new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
function taut(row){
  const keep=[]
  for(let i=0;i<row.length;i++){
    while(keep.length>1){
      const a=keep.at(-2),b=keep.at(-1)
      if((row[b]-row[a])*(i-b)<(row[i]-row[b])*(b-a))break
      keep.pop()
    }
    keep.push(i)
  }
  let j=0
  return row.map((z,i)=>{
    if(i>keep[j+1])j++
    const a=keep[j],b=keep[j+1]
    return (row[a]+(row[b]-row[a])*(i-a)/(b-a)-7)*.001
  })
}
function band(batch,path){
  let last
  for(const [x,y,z,dx,dy,dz] of path){
    const row=[-1,-.862,.862,1].map(k=>[x+dx*k,y+dy*k,z+dz*k])
    if(last)for(let i=0;i<3;i++)batch.quad(i===1?0x292b31:0x555458,last[i],last[i+1],row[i+1],row[i])
    last=row
  }
}
function strap(skin,s){
  const key=skin+s
  if(cache.has(key))return cache.get(key)
  const data=profiles[skin],width=data[0]*.001
  const shoulder=taut(data[s<0?1:3])
  const lap=taut(data[s<0?2:4])
  const batch=new Batch()
  const catchX=-s*(width+.009)
  const catchZ=Math.min(shoulder[0],lap[0])+.024
  const start=[catchX,.002,catchZ,.022*s,-.006,.002]
  const top=s*width*.802
  const diag=shoulder.map((z,i)=>{
    const t=i/16
    return [s*width*(-.92+1.701*t),.032+.452*t,z,.0194*s,-.0123,0]
  })
  band(batch,[start,...diag,
    [top,.507,Math.min(-.011,shoulder[16]+.041),.0226*s,-.006,0],
    [top*1.073,.508,.059,.0225*s,0,0],
    // The upper return goes over the shoulder and enters the backrest.
    // It must not end in open space next to the window.
    [s*.153,.442,.144,.0227*s,-.002,.005],
    [s*.16,.306,.224,.0225*s,0,.001]])
  const waist=lap.map((z,i)=>{
    const t=i/16
    return [s*width*(-.96+1.92*t),.011+.039*Math.sin(Math.PI*t),z-.003,0,.0223,0]
  })
  band(batch,[[catchX,0,catchZ,.001,.019,.002],...waist,[s*width*1.12,-.012,.03,0,.021,-.006]])
  batch.box(0x171719,catchX,.001,catchZ,.037,.081,.045)
  batch.box(0xb23529,catchX,.024,catchZ-.023,.026,.018,.006)
  batch.box(0x868783,catchX,.037,catchZ-.004,.038,.009,.048)
  const g=batch.geometry()
  cache.set(key,g)
  return g
}
export function restrain(actor,pose){
  const data=actor.userData
  if(!data.bones||!profiles[data.skin])return
  const show=data.lod<2
  if(!data.belt&&show){
    const belt=new Mesh(strap(data.skin,pose.x<0?-1:1),mat)
    belt.name='Ремень безопасности'
    belt.userData.shared=true
    data.bones.torso.add(belt)
    data.belt=belt
  }
  if(data.belt)data.belt.visible=show
}

// Load transfer is already filtered by the sprung chassis. The head
// counters the shoulders. Apply before fitting the hands to the wheel.
export function balance(seat,data,dt,driver){
  const b=seat.actor.userData.bones
  if(!b)return
  const blend=dt>0?1-Math.exp(-Math.min(.18,dt)*(driver?15.7:11.2)):0
  // A soft backrest limits rearward tilt much sooner than the belt
  // catches a passenger under heavy braking.
  const forward=clamp((data.pitch||0)*(driver?1.54:2.86),driver?-.035:-.012,driver?.075:.116)
  const side=clamp((data.lean||0)*(driver?.593:1.482),-.109,.109)
  const pitch=seat.pitch=(seat.pitch??forward)*(1-blend)+forward*blend
  const roll=seat.roll=(seat.roll??side)*(1-blend)+side*blend
  b.torso.rotation.x-=pitch
  b.torso.rotation.z+=roll
  b.head.rotation.x+=pitch*.54
  b.head.rotation.z-=roll*(driver?.92:.613)
}
