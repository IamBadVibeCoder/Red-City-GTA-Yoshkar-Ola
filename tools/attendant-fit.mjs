import {pathToFileURL} from 'node:url'
import {Vector3} from 'three'
import {catalogue} from '../src/garage.js'
import {Cast} from '../src/render/people.js'
import {besideCap} from '../src/vehicles/attendants.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {attachment} from '../src/render/fuel-hose.js'
import library from '../public/actors-v6.json' with {type:'json'}

// Cross section through the body and glazing. Include the local mirrors,
// handles and rails that a simple bounding box will miss.
function profile(side,cap,data){
  const W=600,H=675
  const chart=new Float32Array(W*H)
  const base=cap.z-.876
  for(const g of [data.body.geometry,data.glass?.geometry]){
    if(!g)continue
    const p=g.attributes.position
    for(let i=0;i<g.index.count;i+=3){
      const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2)
      const x=(p.getZ(a)-base)*300,y=p.getY(a)*300,z=p.getX(a)*side
      const u=(p.getZ(b)-base)*300-x,v=p.getY(b)*300-y,w=p.getX(b)*side-z
      const l=(p.getZ(c)-base)*300-x,m=p.getY(c)*300-y,n=p.getX(c)*side-z
      const det=u*m-v*l
      if(Math.abs(det)<.00001)continue
      for(let j=Math.max(0,Math.ceil(y+Math.min(0,v,m)));j<=Math.min(H-1,y+Math.max(0,v,m));j++){
        for(let k=Math.max(0,Math.ceil(x+Math.min(0,u,l)));k<=Math.min(W-1,x+Math.max(0,u,l));k++){
          const s=((k-x)*m-(j-y)*l)/det
          const r=((j-y)*u-(k-x)*v)/det
          if(r<0||s<0||s+r>1)continue
          const at=j*W+k,h=z+s*w+r*n
          chart[at]=Math.max(chart[at],h)
        }
      }
    }
  }
  return p=>{
    const col=Math.round((p.z-base)*300),row=Math.round(p.y*300)
    return col<0||col>=W||row<0||row>=H?5:side*p.x-chart[row*W+col]
  }
}

export function inspectVests(stress=false){
  const cast=new Cast(library)
  const tmp=new Vector3()
  let poses=0
  const worst={}
  const update=(name,dist,key)=>{
    if(!worst[name]||worst[name].dist>dist)worst[name]={dist,key}
  }
  for(const entry of catalogue){
    const c={...entry.shape,hp:100,x:0,z:0,yaw:0,driven:true,speed:0}
    const model=makeCar(c)
    poseCar(model,c,5)
    for(const side of [1,-1]){
      const point={nozzle:{x:side*2.418,y:1.287,z:0}}
      const {cap,curve}=attachment({station:{point},car:c},model)
      const target=besideCap(c,point),gap=stress?profile(side,cap,model.userData.vehicle):null
      const hose=curve.getPoints(85).slice(3)
      const handle=new Vector3(cap.x+side*.264,cap.y-.021,cap.z)
      for(const variant of [0,1,8,9,16,17]){
        const n={...target,attendant:{target},variant,hp:100,handle,speed:0,pumpReach:1}
        const group=cast.create(n),{rig,bones}=group.userData
        const hand=side===1?bones.handL:bones.handR
        group.userData.seed=variant*.137
        const levels=stress?[.17,.43,.65,.82,1]:[1]
        for(const level of levels){
          n.pumpReach=level
          cast.pose(group,n,1,1/30)
          group.updateMatrixWorld(true)
          const key=[entry.key,variant,side,level].join(' ')
          if(level===1){
            tmp.set(0,-.071,-.011).applyMatrix4(hand.matrixWorld)
            update('hand',-tmp.distanceTo(handle),key)
          }
          if(gap){
            rig.skeleton.update()
            for(let i=0;i<rig.geometry.attributes.position.count;i++){
              rig.getVertexPosition(i,tmp).applyMatrix4(rig.matrixWorld)
              if(level===1&&tmp.y<handle.y-.137&&Math.abs(tmp.z-cap.z)<.47){
                for(const v of hose){
                  if(Math.abs(v.y-tmp.y)>.165)continue
                  const d=tmp.distanceTo(v)-.019
                  if(!worst.line||d<worst.line.dist)
                    worst.line={dist:d,key,pos:tmp.toArray().map(n=>n.toFixed(3))}
                }
              }
              const free=gap(tmp)
              update(tmp.y>1.17?'head':tmp.y>.56?'body':'feet',free,key)
            }
          }
          poses++
        }
        cast.dispose(group)
      }
    }
    disposeCar(model)
  }
  return {poses,worst}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(inspectVests(process.argv.includes('--stress')))
