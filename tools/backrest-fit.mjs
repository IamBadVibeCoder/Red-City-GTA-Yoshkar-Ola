import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {selection} from './seat-fit.mjs'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {seatPose,streetOccupants} from '../src/vehicles/passengers.js'
import library from '../public/actors-v6.json' with {type:'json'}
const camera=new T.PerspectiveCamera(88,2,.04,26)
const cast=new Cast(library)
const point=new T.Vector3(),body=new T.Matrix4(),local=new T.Matrix4()
export function samples(entry,riders,receive){
  const c={...entry.shape,x:0,z:0,yaw:0,driven:true,hp:100,speed:process.env.REVERSE?-2.8:5,passengers:3,fares:riders,speaker:'Даня'}
  const group=makeCar(c)
  const data=group.userData.vehicle,pose=seatPose(data,c,0)
  camera.position.set(0,pose.y+.44,pose.z-2.95)
  camera.lookAt(0,pose.y+.44,pose.z)
  camera.updateMatrixWorld()
  const states=[[0,0],[.046,.082],[-.046,-.082],[.046,-.082],[-.046,.082]]
  for(const [pitch,lean] of states){
    c.wheelAngle=lean*5.45
    poseCar(group,c,3)
    data.pitch=pitch;data.lean=lean
    for(const seat of data.crew||[])if(seat)seat.pitch=seat.roll=null
    streetOccupants(group,c,cast,3+lean+pitch,.1,camera,2,{car:c})
    group.updateMatrixWorld(true)
    body.copy(data.body.matrixWorld).invert()
    for(const [index,seat] of data.crew.entries()){
      if(!seat?.actor.visible)continue
      const {rig,skin}=seat.actor.userData
      rig.skeleton.update()
      local.multiplyMatrices(body,rig.matrixWorld)
      const sample=receive({key:entry.key,c,data,index,skin,pose:seatPose(data,c,index),lean,pitch})
      if(!sample)continue
      for(let i=0;i<rig.geometry.attributes.position.count;i++){
        rig.getVertexPosition(i,point).applyMatrix4(local)
        sample(point)
      }
    }
  }
  disposeCar(group)
}
if(process.argv[2]==='--profile'){
  const profiles={}
  for(const job of [['Соня','Лида','Тоня'],[3,4,1],[6,7,5],[2,21,0],[10,14,22],[7,11,15]]){
    samples(selection.find(e=>e.key==='cab'),job,({index,skin,pose})=>{
      const key=index===0?'pilot':skin
      const row=profiles[key]??=Array(17).fill(-1)
      return point=>{
        const i=Math.round((point.y-pose.y)*20)
        if(i>=0&&i<17&&Math.abs(point.x-pose.x)<.21)row[i]=Math.max(row[i],Math.round((point.z-pose.z)*1000))
      }
    })
  }
  for(const [name,row] of Object.entries(profiles))console.log(name.padEnd(10),row.join(' '))
}

import {Batch} from '../src/render/mesh.js'
import {bucket} from '../src/vehicles/upholstery.js'
// Project every actual pad triangle on the 1 mm hip-local x/y grid. Record
// both faces for distinguishing a surface contact from a visible breach.
const planes=new Map(),W=540,H=880
function project(rear,large,full){
  const key=(+rear)*4+(+large)*2+(+full)
  if(planes.has(key))return planes.get(key)
  const b=new Batch()
  bucket(b,{x:0,y:0,z:0},0x303338,rear,large,full)
  const near=new Float32Array(W*H).fill(10),far=new Float32Array(W*H).fill(-10)
  const pts=b.pos.map((v,i)=>i%3===2?v:v*1000+(i%3===0?W*.5:0))
  for(let i=0;i<b.idx.length;i+=3){
    const [a,d,e]=b.idx.slice(i,i+3).map(u=>u*3)
    const x=pts[a],y=pts[a+1],z=pts[a+2]
    const u=pts[d]-x,v=pts[d+1]-y,w=pts[d+2]-z
    const l=pts[e]-x,m=pts[e+1]-y,n=pts[e+2]-z
    const det=u*m-v*l
    if(Math.abs(det)<.00001)continue
    for(let i=Math.max(0,Math.ceil(y+Math.min(0,v,m)));i<=Math.min(H-1,y+Math.max(0,v,m));i++){
      for(let j=Math.max(0,Math.ceil(x+Math.min(0,u,l)));j<=Math.min(W-1,x+Math.max(0,u,l));j++){
        const s=((j-x)*m-(i-y)*l)/det
        const r=((i-y)*u-(j-x)*v)/det
        if(r<0||s<0||s+r>1)continue
        const k=i*W+j,h=z+s*w+r*n
        near[k]=Math.min(near[k],h)
        far[k]=Math.max(far[k],h)
      }
    }
  }
  const p={near,far}
  planes.set(key,p)
  return p
}
const jobs=[['Соня','Лида','Тоня'],[3,4,1],[6,7,5],[2,21,0],[10,14,22],[7,11,15]]
export function fit(entry,riders=jobs[0]){
  const peaks={head:-1000,back:-1000,break:-1000,knees:-1000}
  const where={}
  let poses=0
  samples(entry,riders,({c,index,pose,skin,data,pitch,lean})=>{
    poses++
    const large=!!(data.heavy||data.variant===2)
    const rear=index>=2
    const front=seatPose(data,c,1)
    const full=project(rear,large,true)
    const low=project(rear,large,false)
    const next=rear?project(false,large,true):null
    const y0=pose.y-(!index&&c.cab?.034:0)
    const top=(rear?.945:large?1.07:1)*.575
    const record=(name,value,x,y,z)=>{
      if(value*1000<=peaks[name])return
      peaks[name]=value*1000
      where[name]=[index,skin,x,y,Math.round(z*1000),pitch,lean]
    }
    return p=>{
      const y=Math.round((p.y-y0)*1000),x=Math.round((p.x-pose.x)*1000)
      if(y<0||y>=H||Math.abs(x)>=W*.5)return
      const k=y*W+x+W*.5,z=p.z-pose.z
      const reach=z-Math.min(full.near[k],low.near[k])
      if(y>=top*1000)record('head',reach,x,y,z)
      else if(y>=195)record('back',reach,x,y,z)
      if(y>=145){
        const back=Math.max(full.far[k],low.far[k])
        if(back>=.214)record('break',z-back,x,y,z)
      }
      if(next){
        const id=Math.round((p.y-front.y)*1000)*W+x+W*.5
        if(next.far[id]>.1)record('knees',next.far[id]-(p.z-front.z),x,y,z)
      }
    }
  })
  return {key:entry.key,poses,peaks,where}
}
if(process.argv[2]==='--all'){
  const peaks={},details={}
  let n=0
  for(const entry of selection){
    if(process.argv.length>3&&!process.argv.includes(entry.key))continue
    for(const job of jobs){
      const r=fit(entry,job)
      for(const [name,value] of Object.entries(r.peaks))if(!(name in peaks)||value>peaks[name]){
        peaks[name]=value
        details[name]=[entry.key,...(r.where[name]||[])]
      }
      n+=r.poses
    }
  }
  console.log(n,peaks,details)
}
