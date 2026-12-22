import {clipInstances} from './frustum.js'
import {riverGrass} from './river-margin.js'
import * as T from 'three'
import {DistrictBatch as Batch} from './district-batch.js'
import {canvasTexture} from './mesh.js'
import {Wall,oval,turn,tube,lathe} from './masonry.js'
import {wallMaterial,projectSurface,castIron} from './town-materials.js'
import {lamps,railSpans,waterline,railing,arcRail,arcFoot,lanternHeads} from './shoreline.js'
import {rims as rails,toes as feet,rim,toe} from '../geo/quay-surface.js'

const iron=0x272525, lightIron=0x34302b, brass=0x876944, stone=0x93806c
const partLength=2.31

function balustrade(){
  const b=new Batch(),w=new Wall(b,0,0,0)
  // Repeated cast sections. The two sides of the ironwork remain distinct
  // even when sighting nearly along the length of the balustrade.
  for(const [y,height,width] of [[.286,.052,.066],[1.005,.044,.058],[1.154,.071,.089]])
    w.box(iron,partLength*.5,y,0,partLength+.005,height,width)
  for(let i=0;i<5;i++){
    const u=(i+.5)*partLength/5
    for(const d of [-.016,.016]){
      w.ring(iron,u,.647,d,.235,.206,14,0,turn,1.52)
      w.rect(lightIron,u,1.066,d,.18,.036)
      w.ring(lightIron,u,1.064,d,.121,.094,6,0,turn,.67)
    }
  }
  w.cylinder(iron,0,.16,0,.106,.08,.096,6)
  w.cylinder(iron,0,.24,0,.072,.77,.056,6)
  w.cylinder(lightIron,0,.976,0,.085,.181,.076,6)
  w.cylinder(lightIron,0,1.137,0,.107,.076,.108,6)
  w.cylinder(iron,0,1.21,0,.058,.071,.058,6)
  oval(w,lightIron,0,1.321,0,.091,.092,.091,7)
  return b.geometry()
}

function lantern(){
  const b=new Batch(),lamp=new Batch(),f=new Wall(b,0,0,0)
  const ironGray=0x332f2b
  lathe(f,ironGray,0,0,0,[[.92,.17],[1.02,.16],[1.08,.206],[1.2,.143],[1.44,.125],
    [1.59,.131],[1.72,.092],[5.49,.065],[5.53,.101],[5.62,.109],[5.67,.074],[5.79,.05],[5.82,.01]],9)
  for(const {x,y:h,z} of lanternHeads){
    f.bar(ironGray,[0,5.47,0],[x*.69,5.73,z*.69],.056)
    f.bar(ironGray,[x*.69,5.73,z*.69],[x,h-.43,z],.05)
    f.bar(ironGray,[0,5.679,0],[x,h-.43,z],.039)
    f.cylinder(iron,x,h-.548,z,.087,.109,.13,7)
    f.cylinder(iron,x,h-.449,z,.128,.097,.192,6)
    lamp.cylinder(0xffe6ba,x,h-.36,z,.164,.684,.281,6)
    for(let k=0;k<6;k++){
      const dx=Math.cos(turn*k/6),dz=Math.sin(turn*k/6)
      f.bar(iron,[x+dx*.168,h-.36,z+dz*.168],[x+dx*.296,h+.325,z+dz*.296],.022,4)
    }
    f.cylinder(iron,x,h+.298,z,.334,.07,.35,6)
    f.cylinder(ironGray,x,h+.361,z,.348,.171,.067,6)
    f.cylinder(iron,x,h+.511,z,.076,.114,.045,6)
    f.cylinder(brass,x,h+.622,z,.044,.088,.015,6)
  }
  f.cylinder(iron,0,5.776,0,.05,.22,.031,7)
  return [b.geometry(),lamp.geometry()]
}

function railTexture(){
  if(typeof document==='undefined')return null
  return canvasTexture(512,296,(c,w,h)=>{
    c.strokeStyle='#282624';c.fillStyle='#302c27'
    for(let j=0;j<5;j++){
      c.lineWidth=7;c.beginPath();c.ellipse((j+.5)*w/5,165,51,75,0,0,turn);c.stroke()
      c.lineWidth=6;c.strokeRect(j*w/5+26,61,58,25)
    }
    for(const y of [44,89,241])c.fillRect(0,y,w,11)
    for(const x of [0,w]){
      c.fillRect(x-13,28,26,h-28)
      c.beginPath();c.arc(x,23,21,0,turn);c.fill()
    }
  })
}

function instanced(group,geometry,mat,poses){
  const mesh=new T.InstancedMesh(geometry,mat,poses.length)
  const transform=new T.Object3D()
  poses.forEach(({x,z,angle,scale=1},i)=>{
    transform.position.set(x,0,z)
    transform.rotation.y=-angle
    transform.scale.set(scale,1,1)
    transform.updateMatrix()
    mesh.setMatrixAt(i,transform.matrix)
  })
  clipInstances(mesh)
  mesh.computeBoundingSphere()
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  return mesh
}

function retainingWall(bank,stonework){
  for(const [a,u] of [[arcRail[0],arcFoot[0]],[railing.at(-1),waterline.at(-1)]]){
    bank.quad(0x887968,[a.x,-3.35,a.z],[u.x,-3.35,u.z],[u.x,-.039,u.z],[a.x,-.04,a.z],
      [0,0,4.2,0,4.2,1.3,0,1.3],.48)
  }
  for(let i=0;i<rails.length-1;i++){
    const a=rails[i],b=rails[i+1]
    const angle=Math.atan2(b.z-a.z,b.x-a.x),length=Math.hypot(b.x-a.x,b.z-a.z)
    const u=feet[i],v=feet[i+1]
    bank.quad(0x9b8e7d,[a.x,rim,a.z],[b.x,rim,b.z],[v.x,toe,v.z],[u.x,toe,u.z],
      [0,0,length/5,0,length/5,2,0,2],.59)
    if(i>0&&i<arcFoot.length-2)riverGrass(bank,a,b,u,v,i)
    // Dark high-water stain, stone toe and vertical construction joints.
    const interp=(a,b,t,y)=>[a.x+(b.x-a.x)*t,y,a.z+(b.z-a.z)*t]
    bank.quad(0x483e30,interp(a,u,.929,-3.01),interp(b,v,.929,-3.01),
      [v.x,-3.212,v.z],[u.x,-3.212,u.z],[0,0,length/5,0,length/5,.16,0,.16],.47)
    const n=Math.max(1,Math.round(length/3.03))
    for(let i=0;i<n;++i){
      const t=i/n,h=t+.035/length
      bank.quad(0x514b43,interp(a,b,t,.012),interp(a,b,h,.012),
        interp(u,v,h,-3.23),interp(u,v,t,-3.23))
    }
    const gap=i-arcRail.length+1
    const curb=gap===13||gap===14?railSpans[gap]:{a,b,length}
    const f=new Wall(stonework,(curb.a.x+curb.b.x)/2,(curb.a.z+curb.b.z)/2,angle)
    f.box(stone,0,.004,0,curb.length+.13,.34,.423)
    f.box(0xbab1a1,0,.16,0,curb.length+.17,.072,.49)
    f.rect(0x604e40,0,.091,-.212,curb.length,.043)
  }
}

export function waterfront(_,world,group){
  const available=world.sites.square
  if(!available)return
  const stonework=new Batch(),bank=new Batch()
  retainingWall(bank,stonework)
  const granite=wallMaterial('stone')
  for(const q of lamps){
    const w=new Wall(stonework,q.x,q.z,q.angle)
    w.box(0x92867a,0,.557,0,.602,.978,.61)
    w.box(0xaf9e87,0,.243,0,.72,.17,.707)
    w.box(0x5d544b,0,.948,0,.69,.085,.68)
    w.box(0xbcab96,0,1.047,0,.739,.146,.748)
    w.box(0x4c4947,0,1.14,0,.513,.088,.518)
    for(const side of [-1,1]){
      w.rect(0x6b6053,0,.611,.311*side,.415,.518)
      w.rect(0x8c8076,0,.595,.318*side,.358,.47)
    }
  }
  const plinth=stonework.build(granite,group,true)
  projectSurface(plinth,3.8)
  plinth.userData.ownMaterial=true
  // A camera reflected about the wet pavement is behind this retaining wall.
  bank.build(granite,group,false).userData.belowStreet=true
  const metal=castIron(),glow=new T.MeshBasicMaterial({vertexColors:true})
  const [posts,glass]=lantern()
  instanced(group,posts,metal,lamps).userData.ownMaterial=true
  instanced(group,glass,glow,lamps).userData.ownMaterial=true
  const template=balustrade(),chunks=[]
  const distant=new T.MeshLambertMaterial({side:T.DoubleSide,map:railTexture(),alphaTest:.49})
  // Far spans use the same iron pattern projected on one quad. Full post
  // silhouettes and individually modelled rings are only needed nearby.
  let owned=true
  for(const span of railSpans){
    const {a,dx,dz,length,angle}=span
    const total=Math.max(1,Math.round(length/partLength)),step=length/total
    for(let at=0;at<total;at+=15){
      const n=Math.min(15,total-at),arr=[]
      for(let j=0;j<n;j++){
        const d=(at+j)*step
        arr.push({x:a.x+dx*d,z:a.z+dz*d,angle,scale:step/partLength})
      }
      const close=instanced(group,template,metal,arr)
      close.userData.shared=!owned
      const x=a.x+dx*step*(at+.5*n),z=a.z+dz*step*(at+.5*n)
      const single=new Batch(),f=new Wall(single,x,z,angle)
      const d=n*step/2
      single.quad(0xffffff,f.point(-d,.18),f.point(d,.18),f.point(d,1.422),f.point(-d,1.422),[0,0,n,0,n,1,0,1])
      const far=single.build(distant,group,false)
      far.userData.ownMaterial=owned
      owned=false
      chunks.push({x,z,close,far})
    }
  }
  return (minutes,seconds,player)=>{
    glow.color.setScalar(minutes>1000||minutes<445?2.16:1.07)
    for(const {x,z,close,far} of chunks){
      close.visible=(x-player.x)**2+(z-player.z)**2<45**2
      far.visible=!close.visible
    }
  }
}
