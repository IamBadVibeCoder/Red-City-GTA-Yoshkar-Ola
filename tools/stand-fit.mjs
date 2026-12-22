import {World} from '../src/geo/index.js'
import {attendants,behindGlass} from '../src/kerb-sales.js'
import {Cast} from '../src/render/people.js'
import {Vector3} from 'three'
import library from '../public/actors-v6.json' with {type:'json'}
import archive from '../public/data/world.json' with {type:'json'}

const cast=new Cast(library)
const g={world:new World(archive),player:{},t:0,life:{time:0}}
const tmp=new Vector3()
for(const clerk of attendants(g)){
  const d=clerk.window,a=d.streetCounter||d
  const model=cast.create(clerk),{bones}=model.userData
  const states={}
  const add=n=>{
    if(n!==clerk)return
    cast.pose(model,n,g.t,1/30)
    model.updateMatrixWorld(true)
    const row=states[n.task.kind]??={lo:[10,10,10],hi:[-10,-10,-10]}
    for(const hand of [bones.handL,bones.handR]){
      tmp.set(0,-.071,-.011).applyMatrix4(hand.matrixWorld)
      const dx=tmp.x-a.x,dz=tmp.z-a.z
      const pt=[dx*a.nz-dz*a.nx,tmp.y,dx*a.nx+dz*a.nz]
      for(let j=0;j<3;j++){
        row.lo[j]=Math.min(row.lo[j],pt[j])
        row.hi[j]=Math.max(row.hi[j],pt[j])
      }
    }
  }
  for(const u of [-.8,0,.8]){
    for(let i=0;i<270;i++){
      const v=i<151?6:1
      g.player.x=a.x+v*a.nx+u*a.nz
      g.player.z=a.z+v*a.nz-u*a.nx
      if(i===201)clerk.gave=g.t
      g.t+=1/30
      behindGlass(g,1/30,add)
    }
  }
  console.log(d.id,JSON.stringify(states,(_,x)=>typeof x==='number'?+x.toFixed(3):x))
  cast.dispose(model)
}
