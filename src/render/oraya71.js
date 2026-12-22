import {edge} from '../geo/blocks.js'
import {entryWalk} from './entry-walk45.js'
import {steps,venueWall,caption} from './venue-parts.js'
import {panel} from './retail-base.js'
import {shade} from './mesh.js'

// Board strips clipped to the plinth and the cornice. The street side
// changes direction at each joint. The long wall has horizontal laps.
function boards(w,L,h,street){
  const tone=street?0x958b7d:0x89867e
  w.rect(tone,L/2,h/2,.001,L,h)
  w.rect(0x664f41,L/2,.336,.02,L,.698)
  w.rect(0x473b32,L/2,.694,.029,L,.065)
  w.box(0x635749,L/2,h-.072,.137,L,.15,.303)
  if(!w.detail)return
  const n=street?8:1,D=L/n,s=street?D*1.084:0
  for(let j=0;j<n;j++){
    const u=j*D,lo=.722
    w.rect(0x736658,u+.027,h*.5+.35,.022,.054,h-.7)
    if(!street){
      for(let y=.74;y<h-.06;y+=.176)w.rect(0x736e65,L/2,y,.023,L,.025)
      continue
    }
    const p=(a,y)=>w.point(u+(j%2?D-a:a),y,.019)
    for(let i=0;i<39;i++){
      const y=lo-s+.249*i,low=Math.max(lo-y,0),high=Math.min(h-y,s)
      if(high<=low)continue
      const a=low*D/s,b=high*D/s
      const col=shade(tone,.60+(i*3+j*11)%7*.029)
      const points=[p(a,y+low),p(b,y+high),p(b,Math.min(h,y+high+.069)),p(a,Math.min(h,y+low+.069))]
      w.batch.quad(col,...(j%2?points.reverse():points))
    }
  }
}

function hip(w,L,D,h,peak){
  const v=(u,y,z)=>w.point(u,h+y,z)
  const t=-D/2,offset=D*.231
  const a=v(-.42,0,.4),b=v(L+.42,0,.4),c=v(L+.42,0,-D-.4),d=v(-.42,0,-D-.4)
  const p=v(offset,peak,t),q=v(L-offset,peak,t)
  w.box(0x584e42,L/2,h-.057,t,L+.87,.129,D+.812)
  for(const [x,y,j,k]of [[a,b,q,p],[b,c,q,q],[c,d,p,q],[d,a,p,p]]){
    w.batch.quad(0x868179,x,y,j,k)
  }
  for(const [u,x]of [[offset,-.42],[L-offset,L+.42]])for(const z of [.4,-D-.4])
    w.bar(0xaba8a2,[u,h+peak+.011,t],[x,h,z],.085,5)
  w.box(0x6a453b,3.874,h+1.01,t-1.42,2.127,2.311,2.837)
  w.box(0x4c423d,3.874,h+2.178,t-1.42,2.369,.112,3.134)
}
function windowFrame(w,x,y,j,stair=false){
  const c=y<3?0x527686:0x6c6151
  const h=stair?2.45:1.841
  w.rect(c,x,y,.044,1.377,h+.16)
  panel(w,8+j%6,x,y,.058,1.18,h-.112,0xa5aaa2)
  if(stair)w.rect(0x95573d,x,y-.58,.076,1.125,.941)
  if(w.detail){
    w.rect(c,x,y+.398,.087,1.233,.061)
    w.rect(c,x-.145,y,.081,.065,h)
    w.box(0x665747,x,y-h/2-.078,.12,1.465,.087,.245)
    w.rect(shade(c,1.32),x,y+h/2+.065,.079,1.514,.116)
    if(!stair&&j%3)w.rect(c,x,y-.074,.084,1.241,.046)
  }
}

export function orayaWoodWalls(g,b,detail){
  const d=b.doors[0],s=g.world.sites.courtyardSteps.find(s=>s.porch===d.porch)
  const h=b.h
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),L=e.length,w=venueWall(g,b,detail,e)
    boards(w,L,h,i===0)
    if(i===1)hip(w,L,edge(b.p,0).length,h,b.roofHeight)
    const xs=i===0?[5.184,7.049,8.941,10.832]:i%2?[2.36,5.973,8.087,14.929,17.143,20.981]:[3.659,6.977,9.09,12.735]
    for(const [j,x]of xs.entries())for(const y of [1.761,4.987])windowFrame(w,x,y,i+j)
    if(i!==1){
      if(i===3)for(const y of [1.761,4.987])windowFrame(w,L*.5,y,6)
      continue
    }
    const x=d.porch.u
    steps(w,x,s,false)
    w.rect(0x383531,x,1.437,.072,1.601,2.298)
    w.rect(0x543d34,x,1.381,.088,1.16,2.123)
    w.box(0x504840,x,2.641,.712,2.07,.154,1.542)
    windowFrame(w,x,4.052,7,true)
    if(detail){
      w.box(0xc8bcac,18.901,4.623,.241,.791,.628,.47)
      w.box(0xa6a09a,x+.447,1.227,.146,.069,.282,.127)
      caption(w,x-1.31,2.252,.103,.656,.363,'№ 1','#374b5e','#f6f7ed')
      caption(w,.81,4.625,.078,.715,.433,'70','#2a4771','#f6f7ed')
    }
  }
  if(detail)entryWalk(g,d.porch,b,true)
}
