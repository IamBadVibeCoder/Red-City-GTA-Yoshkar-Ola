import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,tiled} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {footSpeed} from '../src/pace.js'

// Cases recorded before the landing pass. Include walks across several
// adjoining porches in Surok, and the 78 m walk on Molodyozhnaya.
const before=[
  2909,3146,3370,3399,3409,3418,3442,3676,3715,3770,4073,4500,4533,4764,5075,5079,5507,5510,5831,
  5845,5921,6014,6100,6278,6496,6632,6633,6635,6677,6681,6696,6952,7003,7031,7049,7055,7115,7320,
  7402,7403,7404,7677,7761,7839,7859,7871,7934,7974,7975,7976,8003,8109,8110,8123,8129,8210,8264,
  8269,8272,8299,8312,8329,8331,8411,8430,8434,8445,8467,8485,8486,8513,8527,8537,8547,8562,8576,
  8601,8641,8650,8689,8690,8691,8696,8710,8714,8755,8756,8757,8758,8759,8760,8763,8764,8781,8782,
  8810,8811,8836,8837,8840,8850,8948,8949,8958,8977,8993,9003,9004,9009,9010,9011,9012,9046
]
const doors=[...before.map(id=>w.doors[id]),...w.buildings[6370].doors.filter(d=>d.porch)].sort(tiled)

test('Все тропы до жилых входов проходят по ступеням без обрыва на краю площадки',()=>{
  let checked=0
  for(const d of w.doors){
    const q=approachPath(w,d)
    assert.ok(q?.road&&q.path.length>1,d.id+' '+d.b.addr)
    if(!d.porch)continue
    checked++
    let h=w.floor(q.path[0].x,q.path[0].z)
    for(let i=1;i<q.path.length;i++){
      const a=q.path[i-1],b=q.path[i],n=Math.max(1,Math.ceil(dist(a,b)/.0835))
      for(let j=1;j<=n;j++){
        const next=w.floor(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n,h)
        if(Math.abs(next-h)>.20)assert.fail([d.id,d.b.addr,i,j,h,next].join(' '))
        h=next
      }
    }
  }
  assert.ok(checked>4750)
})

test('Ураева и 113 боковых подходов. Герой заходит в подъезд и возвращается на улицу пешком',async()=>{
  await warmRooms()
  assert.equal(doors.length,119)
  for(const mobile of [false,true]){
    const game=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    game.load(true,{})
    game.life.cars.length=0
    const p=game.player,dt=mobile?1/30:1/60
    for(const d of doors){
      const tag=d.id+' '+d.b.addr
      const {path}=approachPath(w,d),v=path.at(-1)
      Object.assign(p,{x:v.x,z:v.z,ground:w.floor(v.x,v.z),speed:0,y:0,vy:0})
      game.fixtures.refresh(p)
      function go(target){
        while(dist(p,target)>.0005){
          const h=dist(p,target),k=p.ground,sprint=h>3&&mobile
          game.cameraYaw=Math.atan2(target.x-p.x,p.z-target.z)
          const forward=Math.min(1,h/(footSpeed({sprint},false,false)*dt))
          game.go(dt,{forward,sprint})
          assert.ok(Math.abs(k-p.ground)<=.20,tag)
          assert.ok(dist(p,target)<h-.000013,tag)
        }
      }
      for(let i=path.length-2;i>=0;i--)go(path[i])
      assert.equal(game.interaction?.[2]?.id,d.id,tag)
      game.action()
      assert.equal(game.door?.id,d.id,tag)
      game.leave(false)
      for(let i=1;i<path.length;i++)go(path[i])
      assert.ok(dist(p,v)<.001,tag)
    }
  }
})
