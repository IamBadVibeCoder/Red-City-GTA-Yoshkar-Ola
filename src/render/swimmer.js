import {Vector3,Quaternion} from 'three'
import {spanClearance,surfaceY,pierInWater} from '../geo/water.js'
const {min,max,sin,cos,PI}=Math
const TAU=2*PI
const between=(a,b,t)=>a+(b-a)*t
const unit=t=>min(1,max(0,t))
const smooth=t=>unit(t)**2*(3-2*unit(t))
const reach=new Vector3(),target=new Vector3(),palm=new Quaternion(),ankle=new Quaternion()
const down=new Vector3(0,-1,0),aim=new Vector3(),start=new Vector3()
const base={}
const limbs=['torso','head',...['L','R'].flatMap(s=>['arm','fore','hand','thigh','shin','foot'].map(k=>k+s))]
for(const key of limbs)base[key]=new Quaternion()

// Wrist and ankle positions relative to a moving shoulder or hip. Each
// track closes with a glide, keeping the return path below the surface
// during breaststroke, and above it during the recovery of the crawl.
const scull=[[0,-.116,.016,-.562],[.21,.354,-.087,-.382],[.395,.128,-.19,-.122],
  [.55,-.133,-.15,-.186],[.8,-.116,.016,-.562],[1,-.116,.016,-.562]]
const frog=[[0,0,-.105,.803],[.32,.006,-.107,.803],[.535,.17,-.03,.403],
  [.683,.327,-.167,.573],[.87,0,-.105,.803],[1,0,-.105,.803]]
const pull=[[0,.012,.046,-.566],[.158,.032,-.347,-.435],[.31,-.019,-.553,-.064],
  [.494,-.054,-.212,.492],[.618,.081,.055,.457],[.753,.287,.178,.035],
  [.88,.164,.223,-.342],[.958,.06,.105,-.519],[1,.012,.046,-.566]]
function track(rows,t,out){
  let j=1
  while(j<rows.length-1&&t>rows[j][0])j++
  const a=rows[j-1],b=rows[j],u=(t-a[0])/(b[0]-a[0])
  const s=between(u,smooth(u),.61)
  out.set(between(a[1],b[1],s),between(a[2],b[2],s),between(a[3],b[3],s))
}
function offset(root,proximal,pt){
  return target.copy(proximal.position).applyQuaternion(root.quaternion).add(root.position).add(pt)
}
export function swimmingPose(b,n,solve){
  const k=smooth(n.swimMix||0)
  if(!k)return
  const root=b.torso
  if(k<1){
    start.copy(root.position)
    for(const id of limbs)base[id].copy(b[id].quaternion)
  }
  const moving=smooth((n.speed-.1)/1.31)
  const t=n.stroke%1,w=t*TAU
  const crawl=n.crawl*moving
  const lift=.5-.5*cos(w+.28)
  const turn=.32*crawl*sin(w-.86)
  const pitch=between(.34,1.332-.177*lift,moving)+crawl*(.067+.068*lift)
  const shoulder=between(.938,1.184+.026*lift,moving)+crawl*.073
  root.position.set(.018*crawl*cos(w),shoulder+.018*sin(w+.71),moving*.05)
  root.rotation.set(-pitch,turn,-.033*(1-moving)*sin(w),'XYZ')
  const air=(n.stroke%2)<1?.5-.5*cos(w):0
  b.head.rotation.set(pitch*.797-.188*moving-.284*crawl*(1-air),.935*air*crawl,.049*sin(w),'YXZ')
  for(const s of [-1,1]){
    const side=s===1?'R':'L',phase=(t+(s>0?0:.5))%1
    const arm=b['arm'+side],thigh=b['thigh'+side]
    track(scull,t,reach)
    track(pull,phase,aim)
    reach.lerp(aim,crawl)
    reach.x=s*between(.18+.144*sin(w),reach.x,moving)
    reach.y=between(-.115+.034*cos(w),reach.y,moving)
    reach.z=between(-.253+.082*sin(w+.53),reach.z,moving)
    const recovery=crawl*max(0,sin((phase-.566)*7.24))
    palm.setFromUnitVectors(down,aim.set(reach.x*.32,-.094+reach.y*.54-recovery*.186,reach.z-.116).normalize())
    solve(root,arm,b['fore'+side],b['hand'+side],offset(root,arm,reach),palm,
      s*(.68-recovery*.33),-.342+moving*.578+recovery*.758,.174+recovery*.342)
    track(frog,t,reach)
    const kick=sin(TAU*phase*3+.4)
    reach.lerp(aim.set(.021,-.148+kick*.09,.801-kick*.033),crawl)
    reach.x=s*between(.112+.054*sin(w),reach.x,moving)
    reach.y=between(-.563+.088*cos(phase*TAU),reach.y,moving)
    reach.z=between(.19+.225*sin(phase*TAU),reach.z,moving)
    ankle.setFromAxisAngle(aim.set(1,0,0),-.48-moving*1.976+.184*kick*crawl)
    solve(root,thigh,b['shin'+side],b['foot'+side],offset(root,thigh,reach),ankle,
      s*(.36-.229*crawl),-.97,-.514)
  }
  if(k<1){
    root.position.lerp(start,1-k)
    for(const id of limbs)b[id].quaternion.slerp(base[id],1-k)
  }
}

// Follow just above the surface and stay below bridge beams. Do not
// reject the water itself as a camera obstacle under a crossing.
export function swimmingLens(graphics,g,cam,wide){
  const p=g.player,w=g.world,u=sin(g.cameraYaw),v=-cos(g.cameraYaw)
  const focus=surfaceY+max(.215,1.542-p.swimDepth)
  const k=p.swimMix,offset=-.52+.32*k
  let x=p.x-offset*v,z=p.z+offset*u
  if(spanClearance(w,x,z,.15)<.6){x=p.x;z=p.z}
  const angle=max(-.29,min(.96,g.pitch+.087*k))
  const slope=Math.tan(angle)
  let distance=4.26-.84*k,ceiling=surfaceY+spanClearance(w,p.x,p.z,.12)-.19
  for(let d=.13;d<distance;d+=.153){
    const a=x-u*d,b=z-v*d,c=spanClearance(w,a,b,.186)
    const terrain=w.submerged(a,b)?surfaceY:w.riverBank(a,b)
    if(c<.56||pierInWater(w,a,b,.1)||terrain>max(surfaceY+.17,focus+d*slope)-.12){
      distance=max(.16,d-.23)
      break
    }
    ceiling=min(ceiling,surfaceY+c-.19)
  }
  if(graphics.lastCamPlayer===p&&g.t-graphics.raisedAt<.25&&g.t>graphics.raisedAt)
    distance=min(distance,(graphics.prevLength??distance)+(g.t-graphics.raisedAt)*8)
  const h=min(ceiling,max(surfaceY+.23,focus+distance*slope))
  cam.position.set(x-u*distance,h,z-v*distance)
  // A phone's top panel otherwise covers people on a boat at
  // boarding distance. Offset the frame only while facing them.
  let lift=0
  if(g.mobile&&g.boats&&distance>1.41){
    for(const boat of g.boats){
      if(!boat.active)continue
      const dx=boat.x-p.x,dz=boat.z-p.z,d=Math.hypot(dx,dz)
      if(d<.2||d>22.2)continue
      const toward=(dx*u+dz*v)/d
      const weight=smooth((22.2-d)/13.8)*smooth((toward-.45)/.43)
      lift=max(lift,.136*weight*(distance+1.65))
    }
  }
  cam.lookAt(x+u*1.65,focus-1.65*(h-focus)/distance+lift,z+v*1.65)
  cam.fov=(45+3*k)/Math.pow(wide,.34)
  graphics.prevLength=graphics.camDist=distance
  graphics.raisedAt=g.t;graphics.lastHeight=h;graphics.lastCamPlayer=p;graphics.camRoom=g.room
}
