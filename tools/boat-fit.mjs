import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {Pedalo} from '../src/render/pedalo.js'
import {riverLife} from '../src/river-life.js'
import library from '../public/actors-v6.json' with {type:'json'}
const cast=new Cast(library)
export function inspectBoat(){
  const view={cast,q:1,box:new T.Frustum(),actorBounds:new T.Sphere()}
  view.box.intersectsSphere=()=>true
  const scene=new T.Scene(),game={world:{sites:{pier:true}},minutes:978,player:{x:920,z:-236},t:0}
  const rentals=new Pedalo(scene,game.world)
  riverLife(game,0)
  const output=[]
  for(const trip of game.boats){
    for(let i=0;i<48;i++){
      const b=trip
      game.t=i/22;game.player.x=b.x+3;game.player.z=b.z
      b.crank=i*Math.PI/24;b.helm=Math.cos(b.crank)
      rentals.tourists(game,view,1/30)
      scene.updateMatrixWorld(true)
      const {ship,rigs}=rentals.visitors[b.i]
      for(const [seat,{n,rig}] of rigs.entries()){
        const {bones}=rig.userData
        const score=output.find(x=>x.model===n.variant)||{model:n.variant,foot:0,hand:0,bench:0,count:0}
        if(!score.count)output.push(score)
        score.count++
        for(const sign of [-1,1]){
          const side=sign<0?'L':'R'
          const sole=ship.worldToLocal(bones['foot'+side].localToWorld(new T.Vector3(0,-.106,-.105)))
          const transform=new T.Matrix4()
          ship.userData.pedals.getMatrixAt(2*seat+(sign===1?1:0),transform)
          const pedal=new T.Vector3(0,.017,0).applyMatrix4(transform)
          score.foot=Math.max(score.foot,sole.distanceTo(pedal))
          if(!seat||sign>0){
            const palm=ship.worldToLocal(bones['hand'+side].localToWorld(new T.Vector3(0,-.071,-.011)))
            const grip=!seat&&sign===1?new T.Vector3(.008,.361,.061).applyMatrix4(ship.userData.tiller.matrix):new T.Vector3(sign*.672,.505,.306)
            score.hand=Math.max(score.hand,palm.distanceTo(grip))
          }
        }
        const hip=ship.worldToLocal(bones.torso.localToWorld(new T.Vector3(0,-.171,0)))
        score.bench=Math.max(score.bench,Math.abs(hip.y-.471))
      }
    }
  }
  return output
}
if(import.meta.main)console.table(inspectBoat())
