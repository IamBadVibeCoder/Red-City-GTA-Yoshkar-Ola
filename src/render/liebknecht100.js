import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {tileUV} from './district-textures.js'
import {residenceSeed} from './home-lights.js'
import {notice,intercom} from './porch.js'

// 100 Karla Libknekhta. Each stairwell is an axis for the paired strips
// of red brick and the landings. Split the bays at the actual corners
// rather than omitting the two short elevations as blank end walls.
const brick=0xe3ded3,rust=0xa04731,ledge=0xb6aea1,steel=0x5c6166
export function paleBrickBlock(g,b,e,i,detail,face){
  const {length:L,x,z,angle}=e,H=b.h,n=b.levels,base=.81,h=(H-base)/n
  const w=new Wall(g.use('district'),x,z,angle)
  const t=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  const tower=b.id===520
  const doors=b.porches.filter(p=>p.i===i)
  const bays=Math.max(1,doors.length,Math.round(L/24.9))
  const slim=tower&&L<3.41
  const covered=tower&&i===8
  const flue=tower&&(i===6||i===4||i===15)
  const paint=slim&&flue?rust:brick
  const faceWidth=L/bays
  const window=(index,u,y,d,width,height,k,j,tint=0xf0edea)=>{
    const code=residenceSeed(b.id,i,j,k)
    face(w,index+code%10,tint,u,y,d,width,height,.992,code)
  }
  face(w,1,tower?0x9c5e57:0x736855,L*.5,base*.5,0,L,base,.676)
  t.rect(ledge,L*.5,H-.166,.043,L,.331)
  // The ten-storey block ends in a blind brick gable above the
  // low annex. The next elevation has windows and red corner bands.
  if(b.liebknecht&&i===3){
    const panels=6
    for(let j=0;j<panels;j++){
      const m=L/panels
      for(let k=0;k<n;k++)face(w,1,brick,(j+.5)*m,base+(k+.5)*h,0,m,h,.917)
    }
    t.rect(0x958978,L-.902,(H+base)/2,.019,.066,H-base)
    t.rect(0xb1a593,L-.816,(H+base)/2,.019,.087,H-base)
    if(detail){
      t.bar(0x574b43,[.694,3.669,.064],[.694,H-.122,.064],.049)
      for(let y=5.1;y<H-.322;y+=2.79)t.box(0x49443c,.694,y,.062,.17,.061,.142)
    }
    return
  }
  if(covered||slim){
    face(w,1,paint,L*.5,(H+base)*.5,0,L,H-base,.922)
    return
  }
  const returns=(a,c,d,lo)=>{
    for(const v of [a,c])t.batch.quad(0x958b7e,t.point(v,lo),t.point(v,lo,d),
      t.point(v,H,d),t.point(v,H))
    t.batch.quad(0x827a6f,t.point(a,lo),t.point(c,lo),t.point(c,lo,d),t.point(a,lo,d))
    t.rect(ledge,(a+c)*.5,H-.158,d+.019,c-a,.316)
  }
  // The return of 12Б has a brick pier, an inset lobby and a band of
  // enclosed balconies. None of its adjacent walls is a 16 m slab end.
  if(tower){
    const glazed=i===7||i===0||i===16||i===11
    const stripe=i===6||i===3||i===14
    if(glazed)returns(.18,L-.18,.246,base+h)
    for(let k=0;k<n;k++){
      const lo=base+k*h
      const d=glazed&&k?.246:0
      face(w,1,brick,L/2,lo+h/2,d,L,h,.913)
      if(!k&&doors.length)continue
      const count=Math.max(1,Math.round(L/(glazed?4.1:3.72)))
      for(let j=0;j<count;j++){
        const step=L/count,u=step*(j+.5)
        window(glazed?30:20,u,lo+h*.583,d+.045,glazed?step-.22:Math.min(step*.62,1.8),h*.528,k,j)
      }
      if(detail&&glazed)t.rect(0xb9b0a1,L*.5,lo,d+.043,L,.079)
    }
    if(stripe)t.rect(0xb66349,.49,H*.5,.062,.938,H)
    return
  }
  for(let j=0;j<bays;j++){
    const a=faceWidth*j,c=a+faceWidth
    const door=doors.find(q=>q.u>=a&&q.u<c)
    const core=door?Math.min(c-3.23,Math.max(a+3.26,door.u-.503)):(a+c)*.5
    const l=core-2.385,r=core+2.385
    const pieces=door?[[a,l],[r,c]]:[[a,c]]
    if(door){
      // Warm red courses run continuously through the stairwell.
      for(const sign of [-1,1])for(const offset of [1.587,1.936]){
        const u=core+sign*offset
        t.rect(rust,u,(H+base)*.5,.026,.228,H-base)
      }
      for(let k=0;k<n;k++){
        const lo=base+k*h
        face(w,1,brick,core,lo+h*.5,0,r-l,h,.897)
        if(k===0)continue
        for(const s of [-1,1]){
          const u=core+s*.794,y=lo+.77,code=j*36+(s+1)
          window(20,u,y,.041,.978,.762,k,code)
          if(detail)t.rect(0x9c9585,u,y-.418,.061,1.078,.054)
        }
      }
    }
    for(const [sign,[from,to]] of pieces.entries()){
      const W=to-from
      const rear=!door
      // Enclosed loggias on the rear facade alternate with small
      // paired kitchen windows, including around the south-east bend.
      const pane=rear?Math.min(W*.562,13.2):Math.min(7.46,W*.707)
      const mid=rear?(from+to)*.5:sign?to-pane*.5:from+pane*.5
      const left=mid-pane*.5,right=mid+pane*.5,d=rear?.513:.604
      const projecting=pane>2.66&&i!==3&&i!==7
      if(projecting)returns(left,right,d,base)
      for(let k=0;k<n;k++){
        const lo=base+k*h,y=lo+h*.558,ident=j*36+sign*12+3
        const units=projecting?[[from,left],[right,to]]:[[from,to]]
        for(const [v,[p,q]] of units.entries()){
          const wid=q-p
          if(wid<.002)continue
          face(w,1,brick,(p+q)*.5,lo+h*.5,0,wid,h,.899)
          if(wid<1.6||k===0&&i===2)continue
          const count=Math.max(1,Math.floor(wid/2.29))
          for(let a=0;a<count;a++){
            const start=p+wid*(a+.5)/count
            window(20,start,y,.036,Math.min(wid/count*.604,1.41),h*.473,k,ident+v*3+a)
          }
        }
        if(!projecting)continue
        face(w,1,brick,mid,lo+h*.5,d,pane,h,.934)
        if(!(k===0&&i===2)){
          const count=Math.max(1,Math.round(pane/3.66)),step=(pane-.31)/count
          for(let col=0;col<count;col++){
            const u=left+.155+step*(col+.5)
            const timber=(k*797+j*71+sign*17+i)%11<2
            window(30,u,y,d+.046,step-.04,h*.494,k,ident+7+col,timber?0xb68564:0xe9e9e9)
          }
          if(detail)t.rect(0xa19788,mid,y-h*.253,d+.086,pane-.25,.067)
        }
        if(detail&&k)t.rect(0xaa9e8f,mid,lo,d+.051,pane,.057)
      }
    }
  }
  if(detail&&doors.length){
    t.box(0xc3a04e,L*.5,3.83,.744,L+.019,.072,.077)
    for(let j=0;j<L;j+=4.65)t.box(0x776b56,j,3.809,.362,.033,.059,.76)
  }
}
function masonry(w,a,b,y,h,d,tint=brick){
  w.batch.quad(tint,w.point(a,y,d),w.point(b,y,d),w.point(b,y+h,d),w.point(a,y+h,d),tileUV(1),.92)
}

export function vestibule(g,p,detail){
  const {x,z,nx,nz,lobby:{left:L,right:R,top:T,base:B,length:D}}=p
  const n=p.stairNo,angle=Math.atan2(-nx,nz)
  const w=new Wall(g.use(detail?'details':'plain'),x,z,angle)
  const s=new Wall(g.use('district'),x,z,angle)
  const metal=n<=3,paint=metal?0x808486:0xbdb5a8,head=B
  const roof=(T+head)*.5
  w.box(paint,(R+L)*.5,roof,D*.5,R-L,T-head,D)
  w.box(0x6a685f,(R+L)*.5,T+.026,D*.5,R-L+.167,.078,D+.129)
  w.box(paint,(L-1.026)*.5,head*.5,D*.5,-1.026-L,head,D)
  w.box(paint,(R+1.026)*.5,head*.5,D*.5,R-1.026,head,D)
  if(!metal){
    masonry(s,L,R,B,T-B,D+.009)
    masonry(s,L,-1.02,0,B,D+.01)
    masonry(s,1.02,R,0,B,D+.01)
    if(n===6)w.box(0x898c8b,(L-1.026)*.5,T*.5,D+.033,-1.026-L,T,.048)
    for(const u of [L-.008,-1.018,1.017,R+.008]){
      const normal=new Wall(s.batch,...[x+nz*u,z-nx*u],angle+Math.PI*.5)
      masonry(normal,0,D,0,B,0,u>L&&u<R?0x938776:brick)
    }
  }
  if(n===4){
    const end=5.53,v=2.92,mid=(R+end)*.5
    w.box(0xd0c3ac,mid,1.608,v*.5,end-R,3.215,v)
    w.box(0xb2ab96,mid,.228,v+.028,end-R,.456,.064)
    w.box(0x95836d,mid,3.226,v*.5,end-R+.141,.085,v+.119)
    if(detail){
      for(let y=.557;y<3.19;y+=.137)w.rect(0xaca38e,mid,y,v+.013,end-R,.018)
      for(const u of [R+1.04,end-1.13]){
        w.box(0xe4ddca,u,1.801,v+.068,1.12,1.184,.114)
        w.rect(0x636966,u,1.81,v+.128,.983,1.057)
        w.rect(0xe2dfd0,u-.12,1.81,v+.137,.057,1.08)
        w.box(0xd7d1bc,u,1.205,v+.148,1.208,.055,.134)
      }
    }
  }
  const steps=g.world.steps(x+nx*.83,z+nz*.83)
  const {height:h,count,depth,start}=steps
  w.box(0x312c29,0,h+1.144,.071,1.94,2.284,.116)
  w.box(n===5?0x696b6b:0x4e5053,0,h+1.11,.145,1.78,2.221,.067)
  for(let j=0;j<count;j++){
    const v=start+(depth-start)*(j+1)/count,y=h*(1-j/count)
    const left=steps.ramp?.edge??-1.03,r=1.03
    w.box(0x847d73,(r+left)*.5,y*.5,v*.5,r-left,y,v)
    w.box(0xb4aca0,(r+left)*.5,y-.027,v*.5,r-left+.018,.054,v+.041)
  }
  if(steps.ramp){
    const {edge:r,depth:v}=steps.ramp,l=-1.026
    w.box(0xb6aaa0,(r+l)/2,h/2,start/2,r-l,h,start)
    w.batch.quad(0x91786c,w.point(l,h,start),w.point(l,.022,v),w.point(r,.022,v),w.point(r,h,start))
    for(const u of [l,r]){
      w.batch.quad(0x776659,w.point(u,0,start),w.point(u,0,v),w.point(u,.022,v),w.point(u,h,start))
      w.bar(0x76604d,[u,h+.024,start],[u,.046,v],.042,5)
    }
    if(detail){
      for(const y of [.561,.88])w.bar(0x8e8d86,[-.965,h+y,start],[-.965,y,v],.031,6)
      for(const t of [0,.5,1]){
        const d=start+(v-start)*t
        w.bar(0x88847e,[-.965,h*(1-t),d],[-.965,h*(1-t)+.88,d],.033,5)
      }
      for(let t=.06;t<1;t+=.068){
        const d=start+(v-start)*t
        w.box(0xb6a89b,(r+l)/2,h*(1-t)+.024,d,r-l-.094,.021,.033)
      }
    }
  }
  if(!detail)return
  if(metal||n===6){
    for(let u=L+.062;u<R;u+=.112){
      if(n===6&&u>-1.02)break
      const opening=u>-1.008&&u<1.015
      const y=opening?head:.021
      w.rect(0x73767a,u,(T+y)*.5,D+(n===6?.059:.013),.028,T-y)
    }
    for(let v=.052;v<D;v+=.139)for(const u of [L-.008,R+.008])w.box(0x747778,u,T*.5,v,.025,T,.048)
  }
  if(n===3||n===6||n===7){
    const u=(L-1.02)*.5
    w.box(0x73695d,u,1.74,D+.102,1.21,1.46,.064)
    w.rect(0x454a49,u,1.735,D+.14,1.085,1.301)
    w.rect(0xd0c8b7,u,1.73,D+.151,.059,1.33)
    if(n===3)w.box(0xbcbab7,u,2.47,D+.164,1.29,.194,.124)
    else for(let j=-4;j<=4;j++)w.rect(0x463f39,u+j*.115,1.736,D+.164,.022,1.359)
  }
  if(n===5)notice(w,-2.16,1.664,D+.074)
  if(n===7){
    // Visible grille along the outer cheek of the end entrance.
    w.box(0x41403a,R+.015,1.727,1.625,.063,1.698,2.241)
    for(let v=.54;v<2.71;v+=.178)w.box(0xafa596,R+.057,1.721,v,.043,1.73,.038)
  }
  w.box(steel,-.34,h+1.14,.188,.021,2.216,.025)
  intercom(w,-.48,h+1.185,.198,true)
  w.box(0x928674,-.192,h+1.079,.246,.046,.319,.082)
  w.box(0xefe3b6,0,h+2.431,.216,.324,.084,.093)
  if(!steps.ramp)w.bar(0x53504b,[-.965,h+.81,start],[-.965,.817,depth+.164],.025,5)
  const [u,v,t]=w.point(R-.22,2.311,D+.14)
  g.sign('№ '+n,u,v,t,nx,nz,.497,.253,'#5d292b','#fff7e2')
}

// The single-storey transformer building has a flat roof.
export function serviceBlock(g,b,detail){
  const batch=g.use(detail?'details':'plain')
  const top=b.h
  const corners=[0,1,2,3].map(i=>[b.p[2*i],top,b.p[2*i+1]])
  batch.quad(0x727069,...corners)
  for(let i=0;i<4;i++){
    const {length:L,x,z,angle,nx,nz}=edge(b.p,i)
    const w=new Wall(batch,x,z,angle),t=new Wall(g.use('district'),x,z,angle)
    const mid=L*.5
    masonry(t,0,L,0,top,0,0xd4cfc5)
    w.box(0x857f73,mid,top-.073,.047,L+.25,.173,.172)
    w.rect(0x98948d,mid,.245,.023,L,.49)
    if(i===0||i===3){
      const bays=i===3?[2.36,L-2.36]:[1.89,L-1.89]
      for(const [j,u] of bays.entries()){
        w.rect(0x554d42,u,1.372,.038,2.192,2.745)
        w.rect(j?0xa9a89f:0x937163,u,1.342,.052,2.06,2.677)
        if(detail){
          w.rect(0x675a4b,u,1.34,.067,.042,2.681)
          for(const k of [-.506,.506])for(let n=0;n<6;n++)
            w.rect(0x594a40,u+k,2.006+.066*n,.071,.771,.023)
          w.box(0x5d4835,u,2.902,.29,2.46,.096,.608)
          w.rect(0xc9ae45,u+.435,1.681,.074,.271,.213)
        }
      }
    }
  }
}
