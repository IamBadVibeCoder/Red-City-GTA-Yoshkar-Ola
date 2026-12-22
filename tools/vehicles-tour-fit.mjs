// Sample posed character joints against the actual instanced pedals,
// tiller grip, rails and deck. No DOM, WebGL or renderer stubs required.
import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {Pedalo} from '../src/render/pedalo.js'
import {boardTour,disembark,pedal} from '../src/boating.js'
import {riverLife} from '../src/river-life.js'
import {surfaceY} from '../src/geo/water.js'
import {World} from '../src/geo/index.js'
import {readFileSync} from 'node:fs'
import actors from '../public/actors-v6.json' with {type:'json'}

const cast=new Cast(actors)
const dt=1/30
function room(world){
  const view={cast,q:1,box:new T.Frustum(),actorBounds:new T.Sphere()}
  view.box.intersectsSphere=()=>true
  const scene=new T.Scene(),game={world,
    minutes:978,player:{x:920,z:-236,hp:100,role:'Даня',speed:0},t:0,
    life:{voice(){},report(){}},sound:{fx(){}},cameraYaw:0,pitch:.195,save(){},hint(){},plan(){}}
  const rentals=new Pedalo(scene,game.world)
  riverLife(game,0)
  const p=game.player,rig=cast.create(p)
  scene.add(rig)
  const draw=()=>{
    rentals.update(game)
    rentals.tourists(game,view,dt)
    cast.pose(rig,p,game.t,dt)
    rentals.fit(rig,p,game.t)
    scene.updateMatrixWorld(true)
  }
  return {game,p,view,scene,rig,rentals,draw}
}
const coords=v=>v.toArray().map(x=>+x.toFixed(3))
const center=(ship,bone,offset=new T.Vector3())=>ship.worldToLocal(bone.localToWorld(offset))
const v=(...args)=>new T.Vector3(...args)
function joints(ship,{userData:{bones}}){
  const read=(name,p)=>center(ship,bones[name],p)
  return {hip:read('torso'),bottom:read('torso',v(0,-.171,0)),head:read('head',v(0,.122,0)),
    handL:read('handL',v(0,-.071,-.011)),handR:read('handR',v(0,-.071,-.011)),
    soleL:read('footL',v(0,-.106,-.105)),soleR:read('footR',v(0,-.106,-.105))}
}
function controls(ship,points,seat,result){
  for(const k of [-1,1]){
    const side=k===1?'R':'L'
    const transform=new T.Matrix4()
    ship.userData.pedals.getMatrixAt(2*seat+(k===1?1:0),transform)
    const pedal=v(0,.017,0).applyMatrix4(transform)
    result.foot=Math.max(result.foot,points['sole'+side].distanceTo(pedal))
    if(!seat||k===1){
      const grip=!seat&&k===1?v(.008,.361,.061).applyMatrix4(ship.userData.tiller.matrix):v(k*.672,.505,.306)
      result.hand=Math.max(result.hand,points['hand'+side].distanceTo(grip))
    }
  }
  result.bench=Math.max(result.bench,Math.abs(points.bottom.y-.471))
}

export function inspectTour(debug=false,world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))){
  const summary=[]
  for(const [i,mode]of [[0,'seize'],[1,'guest'],[1,'swap'],[2,'seize']]){
    const {game,p,rig,rentals,draw}=room(world),b=game.boats[i]
    const direction=i===1?1:-1
    Object.assign(p,{swimming:true,ground:surfaceY-1.35,x:b.x+direction*2.39*Math.cos(b.yaw),
      z:b.z+direction*2.39*Math.sin(b.yaw),yaw:b.yaw-direction*Math.PI/2})
    game.cameraYaw=p.yaw
    if(!boardTour(game,mode==='seize'))throw Error(mode)
    const result={i,mode,foot:0,hand:0,bench:0,step:0,headStep:0,overhead:0,hipGap:9,faceGap:9,
      stern:0,grip:0,ankleStep:0,wristStep:0,frames:0,samples:0,back:0}
    summary.push(result)
    let prior=null
    function measure(label){
      draw()
      const entry=rentals.visitors[i],ship=p.boat?rentals.model:entry.ship
      const now=[rig,...entry.rigs.map(r=>r.rig)].map(o=>joints(ship,o))
      for(const [k,a] of now.entries()){
        if(!k&&!p.boat)continue
        const {hip,head}=a
        for(const [n,b] of now.entries())if(n>k){
          result.hipGap=Math.min(result.hipGap,hip.distanceTo(b.hip))
          result.faceGap=Math.min(result.faceGap,head.distanceTo(b.head))
        }
        if(prior){
          const dx=prior[k].hip.distanceTo(hip)
          const dy=prior[k].head.distanceTo(head)
          for(const side of ['L','R']){
            const ankle=prior[k]['sole'+side].distanceTo(a['sole'+side])
            const wrist=prior[k]['hand'+side].distanceTo(a['hand'+side])
            result.ankleStep=Math.max(result.ankleStep,ankle)
            result.wristStep=Math.max(result.wristStep,wrist)
            if(debug&&(ankle>.224||wrist>.246))console.log('limb',i,label,k,result.frames,side,ankle,wrist)
          }
          if(debug&&(dx>.179||dy>.223))console.log('jump',i,label,k,result.frames,dx,dy,coords(hip))
          result.step=Math.max(result.step,dx)
          result.headStep=Math.max(result.headStep,dy)
        }
        if(Math.abs(head.x)<.852&&head.z>-.699&&head.z<1.12)
          result.overhead=Math.max(result.overhead,head.y)
      }
      if(debug&&result.frames%3===0)console.log(label,result.frames,coords(now[0].hip),coords(now[0].head),coords(now[1].hip),coords(now[1].head))
      if(!p.boat){
        if(!b.returnSeat){
          controls(ship,now[1],0,result)
          if(now[2])controls(ship,now[2],1,result)
          result.back++
        }
      }else if(!b.change){
        const seat=b.guest?1:0
        controls(ship,now[0],seat,result)
        if(b.guest)controls(ship,now[1],0,result)
        else{
          if(now[2])controls(ship,now[2],1,result)
          result.stern=Math.max(result.stern,Math.abs(now[1].bottom.y-.336))
          result.grip=Math.max(result.grip,Math.abs(now[1].handL.y-.421),Math.abs(now[1].handR.y-.421))
        }
        result.samples++
      }
      result.frames++
      prior=now
    }
    function motion(){
      while(b.change&&result.frames<500){
        measure(b.change.mode)
        game.t+=dt
        pedal(game,dt,{})
      }
    }
    motion()
    if(mode==='swap'){
      if(!boardTour(game,true))throw Error('swap')
      motion()
    }
    const start=b.crank
    for(let k=0;k<48;k++){
      b.crank=start+k*Math.PI/24
      b.helm=Math.sin(b.crank)
      game.t+=dt
      measure('turn')
    }
    disembark(game)
    motion()
    for(let k=0;k<51;k++){
      game.t+=dt
      riverLife(game,dt)
      measure('return')
    }
  }
  return summary
}
if(import.meta.main)console.table(inspectTour(process.argv.includes('--detail')))
