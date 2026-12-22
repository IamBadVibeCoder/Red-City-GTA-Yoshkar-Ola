import {BoxGeometry,Matrix4,InstancedMesh,MeshLambertMaterial,Color} from 'three'
import {shade} from './light.js'
import {marker} from './essen-displays54.js'

const wall=0xe6e1d6,frame=0x46525b,steel=0xadb2b4,sky=0x1d6895,blue=0x154567
const half=.886,spacing=3.841,car=1.479,both=[-1,1]
const smooth=t=>t*t*(3-2*t)
const number=i=>i<0?'Цоколь':i+1+' этаж'
const goal=(lane,n,top,base)=>lane===1?(n===base?top:base):lane===0?(n===top?n-1:n+1):(n===base?n+1:n-1)

// A single passenger cabin is needed behind the landing doors. Calls
// shift that cabin only while all the opaque landing doors are shut.
// Shaft walls and moving gates use the same local planes as collision.
export function shoppingLifts(r,{top,base,depth}){
  const k=r.kit,b=r.balcony,step=b.rise,back=-r.depth*.5,face=back+depth,door=face-.096
  const bays=[-spacing,0,spacing],stops=[]
  for(let n=base;n<=top;n++){
    const y=n*step
    for(const [lane,x] of bays.entries()){
      const to=goal(lane,n,top,base),width=spacing*.5-half
      stops.push({lane,n,x,y,to})
      for(const s of both){
        k.box(wall,x+s*(half+width*.5),y+step/2,door,width+.006,step,.189)
        k.box(frame,x+s*(half+.035),y+1.182,face,.079,2.369,.054)
      }
      k.box(wall,x,y+step*.5+1.16,door,2*half,step-2.32,.19)
      k.box(steel,x,y+.019,door,2*half,.036,.281)
      k.box(frame,x+1.142,y+1.356,face+.012,.147,.359,.04)
      k.lamp(0xf6c479,x+1.142,y+1.378,face+.044,.089,.092,.032)
      marker(r,(to>n?'↑   ':'↓   ')+number(to),x,y+2.656,face+.024,1.966,.433,0,lane===1?blue:sky)
    }
    const width=(r.width-spacing*3)*.5
    for(const s of both)k.box(wall,s*(spacing*1.5+width*.5),y+step/2,door,width+.018,step,.19)
  }
  const moving=new InstancedMesh(new BoxGeometry(),shade(new MeshLambertMaterial(),r.lighting),stops.length*4+52)
  r.extra.push(moving)
  r.scene.add(moving)
  moving.frustumCulled=false
  const M=new Matrix4(),tint=new Color()
  let j=0
  function panel(tone,x,y,z,w,h,d){
    moving.setMatrixAt(j,M.makeScale(w,h,d).setPosition(x,y,z))
    moving.setColorAt(j++,tint.set(tone))
  }
  // A seven-segment indicator travels with the car, including a minus
  // sign in the basement. No material allocation or canvas per frame.
  const numerals=['','bc','abdeg','abcdg','bcfg','acdfg']
  const segments=[['a',0,2],['b',1,1],['c',1,-1],['d',0,-2],['e',-1,-1],['f',-1,1],['g',0,0]]
  function indicator(x,y,floor){
    const z=back+.299,lights=0xffb763
    panel(0x282e34,x,y,z,1.027,.511,.054)
    const n=floor<0?1:floor+1
    if(floor<0)panel(lights,x-.144,y,z+.031,.142,.024,.021)
    for(const [letter,u,v] of segments){
      const on=numerals[n].includes(letter)
      panel(on?lights:0x393e3d,x+u*.077,y+v*.083,z+.031,u?.027:.126,u?.131:.027,.022)
    }
  }
  let active=null,open=0,height=0,ride=null,clock=0
  const paint=()=>{
    j=0
    for(const stop of stops){
      const offset=stop===active?open:0
      for(const a of both){
        const x=stop.x+a*(half*.5+offset*half)
        panel(steel,x,stop.y+1.169,door,half,2.34,.067)
        panel(0x5c6366,x-a*(half*.5-.017),stop.y+1.169,door+.038,.028,2.319,.012)
      }
    }
    if(active){
      const x=active.x,y=height,z=(door+back)*.5
      panel(0x8a8882,x,y-.057,z,car*2,.128,depth)
      panel(0xcfd2ce,x,y+2.45,z,car*2,.135,depth)
      panel(0xffefd6,x,y+2.377,z,1.26,.051,.966)
      panel(0x899190,x,y+1.22,back+.149,car*2,2.486,.181)
      panel(0x576369,x,y+1.482,back+.244,2.351,1.141,.034)
      panel(0xa6b8bf,x,y+1.482,back+.263,2.25,1.066,.028)
      indicator(x,y+1.639,Math.round(height/step))
      panel(frame,x,y+.961,back+.351,2.764,.059,.067)
      panel(0xe9e6d4,x,y+2.144,back+.275,2.276,.098,.046)
      for(const a of both){
        panel(0xbcbeb6,x+car*a,y+1.218,z,.077,2.443,depth-.143)
        panel(frame,x+(car-.135)*a,y+.963,z,.066,.059,depth-.427)
        panel(frame,x+(car+half)*.5*a,y+1.177,door-.138,car-half,2.356,.106)
        const u=x+a*(half*.5+half*open)
        panel(0xbdbfbb,u,y+1.183,door-.126,half,2.365,.068)
        panel(0x5f635f,u-a*(half*.5-.015),y+1.171,door-.164,.024,2.336,.015)
      }
    }
    moving.count=j
    moving.instanceMatrix.needsUpdate=moving.instanceColor.needsUpdate=true
  }
  paint()
  const original={blocked:b.blocked,upper:b.upper,floor:b.floor,headroom:b.headroom}
  const interior=(x,z)=>active&&Math.abs(x-active.x)<car&&z<face
  const near=(p,s)=>Math.abs((p.ground||0)-s.y)<.085&&Math.abs(p.x-s.x)<1.531&&p.z<face+1.898
  const boarded=p=>active&&open===1&&near(p,active)&&p.z<face-.785&&p.z>back+.411
  b.blocked=(x,z,radius,y=0)=>{
    if(z-radius>=face)return original.blocked(x,z,radius,y)
    if(!active||Math.abs(height-y)>.18||z-radius<back+.255)return true
    const u=Math.abs(x-active.x)+radius
    if(u>=car-.109)return true
    return z+radius>face-.329&&u>open*half-.036
  }
  b.floor=(x,z,y)=>interior(x,z)?height:original.floor(x,z,y)
  b.upper=(x,z,y)=>interior(x,z)||original.upper(x,z,y)
  b.headroom=(x,z,y)=>interior(x,z)?height+2.334:original.headroom(x,z,y)
  b.elevators={
    face,stops,
    get riding(){return !!ride},
    get opening(){return open},
    prompt(p){
      if(boarded(p)&&!ride)return ['Лифт · '+number(active.to),'mallLift']
    },
    go(p){
      if(!boarded(p)||ride)return false
      ride={at:active,destination:stops.find(s=>s.lane===active.lane&&s.n===active.to)}
      clock=0
      return true
    },
    // On reload, restore the corresponding landing, never an empty shaft.
    landing(q){
      if(q.z<back||q.z>face+.342||Math.abs(q.x)>spacing+car)return q
      const n=Math.max(base,Math.min(top,Math.round(q.ground/step)))
      return {...q,z:face+1.096,ground:n*step}
    },
    update(dt,p){
      if(ride){
        const {at,destination}=ride
        clock+=dt
        const elapsed=Math.max(0,clock-.639),duration=1.537+.477*Math.abs(at.n-destination.n)
        const travel=smooth(Math.min(1,elapsed/duration))
        active=travel===1?destination:at
        height=at.y+(destination.y-at.y)*travel
        p.ground=height
        p.speed=0
        open=travel===1?Math.min(1,(elapsed-duration)/.619):Math.max(0,1-clock/.619)
        paint()
        if(open===1){
          height=p.ground=destination.y
          ride=null
          return number(destination.n)
        }
        return
      }
      const next=stops.find(s=>near(p,s))
      if(!active&&!next)return
      if(!active){active=next;height=next.y}
      const f=next===active?Math.min(1,open+dt*1.53):Math.max(0,open-dt*1.49)
      if(open===f)return
      open=f
      if(!open)active=null
      paint()
    }
  }
}
