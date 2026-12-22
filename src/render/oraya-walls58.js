import {orayaShops} from './oraya74.js'
import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const white=0xefe9d9,steel=0x818784,shadow=0x655f59,brick=0xb36a55,
  mustard=0xd6ac60,dark=0x794e41,grey=0x92908a
function bay(w,s,face,x,y,width,h,seed,near,d=.024){
  face(w,width>1.92?30+seed%10:20+seed%10,0xeee9da,x,y,d,width,h,.953,seed)
  if(near){
    s.box(0xc8c9bf,x,y-h*.5-.036,d+.064,width+.089,.083,.167)
    s.rect(0x958e83,x,y+h*.5+.039,d-.005,width+.096,.077)
  }
}
function glass(w,s,face,x,lo,rise,width,tone,seed,near,depth=.608,cladding=1){
  const n=Math.max(2,Math.round(width/(near?1.69:2.55)))
  const band=rise-1.785,y=lo+rise-.974
  s.box(shadow,x,lo+.073,depth*.5,width+.113,.166,depth+.092)
  face(w,cladding,tone,x,lo+band*.5+.039,depth,width,band)
  for(const k of [-1,1])s.box(tone,x+k*width*.5,lo+rise*.5,depth*.5,.087,rise,depth)
  for(let j=0;j<n;j++){
    const u=x+((j+.5)/n-.5)*width
    face(w,20+(seed+j)%10,0xced2cc,u,y,depth+.004,width/n-.033,1.643,.933,seed+j)
    if(near)s.rect(white,u+width*.5/n-.009,y,depth+.021,.056,1.687)
  }
  s.box(0xb7b8ad,x,lo+band-.029,depth,width+.027,.073,.116)
}
function vent(w,s,u,y,d){
  s.rect(0x474742,u,y,d,1.176,.614)
  s.rect(0x272727,u,y,d+.006,1.03,.494)
  for(let i=0;i<5;i++)s.rect(0x89857a,u+(i-2)*.189,y,d+.019,.038,.482)
}
function pipes(s,x,h,u=0){
  s.bar(0xc09951,[u,h,.167],[x,h,.167],.053,5)
  s.bar(0xd0a254,[x,h,.167],[x,.83,.167],.059,5)
  for(const y of [h-.1,1.1])s.box(0x635e4c,x,y,.095,.07,.064,.287)
}
function basement(s,L,near){
  const u=L-2.081
  s.box(dark,u,.587,.612,3.54,1.306,1.28)
  s.box(mustard,u,1.479,.612,3.54,.678,1.28)
  s.box(steel,u,1.871,.661,3.781,.157,1.493)
  s.rect(0x443d36,u,.836,1.274,1.519,1.657)
  s.rect(0x5e4d44,u,.802,1.297,1.311,1.517)
  const l=.537,r=3.79,y=1.072
  s.box(dark,(l+r)/2,.199,.542,r-l,.557,.955)
  const p=(u,v,t)=>s.point(u,v,t)
  s.batch.quad(0xa6a7a4,p(l,1.361,.07),p(r,1.361,.07),p(r,.534,1.204),p(l,.534,1.204))
  for(const u of [l,r])s.batch.quad(dark,p(u,1.361,.07),p(u,.534,1.204),p(u,.405,1.204),p(u,.405,.07))
  if(near){
    s.bar(steel,[2.08,1.361,.07],[2.08,.544,1.204],.033,4)
    s.box(0xa19a8b,u-.457,y,1.315,.138,.059,.11)
  }
}

function oraya(w,s,face,b,e,i,near){
  const light=b.id===23225,L=e.length,short=i%2===0
  const side=b.id===13555&&i===2,low=light?.669:1.168,rise=(b.h-low)/9
  const entries=b.doors.map(d=>d.porch).filter(p=>p?.i===i)
  const doors=b.doors.filter(d=>d.nx*e.nx+d.nz*e.nz>.97)
    .map(d=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
  course(face,w,7,light?0xb7b9b5:dark,L,(low-.112)*.5,.016,low+.112)
  for(let k=0;k<9;k++){
    const lo=low+rise*k,y=lo+rise*.5
    const tone=light?(k<2?0x8e9091:k===2||k===7?0xc57960:0xe8c47d):0xbc8068
    course(face,w,1,tone,L,y,0,rise)
    if(side){
      const cut=L*.247
      for(const u of [cut/2,L-cut/2]){
        face(w,1,k>1?mustard:0xbc8068,u,y,.016,cut,rise)
        if(near)for(const d of [-.947,-.251,.461,1.166])s.rect(0xd8af6f,u,y+d,.025,cut,.080)
      }
      for(const x of [cut,L-cut])s.box(mustard,x,y,.19,.379,rise,.413)
      glass(w,s,face,L*.5,lo,rise,L-2*cut-.28,tone,residenceSeed(b.id,i,1,k),near,.219)
      if(!k){
        for(const x of [L*.33,L*.67])vent(w,s,x,.533,.034)
        basement(s,L,near)
      }
      if(near&&k===1)pipes(s,L-.55,lo+.531)
      continue
    }
    if(b.id===13555&&i===3&&b.oraya74&&entries.length===3){
      // Three paired loggias are centred over the recessed lobbies.
      // Keep the passage to the steps clear on the ground floor.
      const band=k<3?0xb97f6c:mustard
      course(face,w,1,band,L,y,.024,rise)
      s.rect(0xe4c99c,L*.5,lo+rise-.131,.051,L,.176)
      let j=0,left=0
      const lightBay=(a,c)=>{
        const lanes=c-a>5?2:1,span=(c-a)/lanes
        if(span<1.38)return
        for(let l=0;l<lanes;l++){
          const x=a+(l+.5)*span
          bay(w,s,face,x,y,Math.min(span-.32,1.719),1.539,residenceSeed(b.id,i,j++,k),near,.068)
          if(!k&&near)vent(w,s,x,.568,.061)
        }
      }
      for(const {u} of entries){
        const half=5.998
        lightBay(left,u-half)
        left=u+half
        for(const sign of [-1,1]){
          const x=u+sign*2.821
          if(k)glass(w,s,face,x,lo,rise,5.384,k===7?0xc58565:0xc38d77,residenceSeed(b.id,i,j++,k),near,1.036)
          else{
            const end=u+sign*3.574
            s.box(0xbe8f75,end,y,.503,3.985,rise,1.028)
            s.box(dark,end,low*.5,.515,3.985,low,1.041)
            bay(w,s,face,end,y,3.537,1.517,residenceSeed(b.id,i,j++,k),near,1.034)
            if(near)vent(w,s,end,.543,1.052)
          }
          s.box(0xcf9d55,u+sign*5.715,y,.585,.408,rise,1.211)
          if(k===8)s.box(dark,x,lo+rise+.012,.552,5.831,.17,1.298)
        }
        if(k)s.box(0xd8af6a,u,y,.544,.392,rise,1.134)
        if(!k&&near)pipes(s,u+6.029,3.194,u+6.231)
      }
      lightBay(left,L)
      continue
    }
    const bays=short?4:18,step=L/bays
    for(let j=0;j<bays;j++){
      const u=(j+.5)*step,seed=residenceSeed(b.id,i,j,k)
      const passage=entries.some(p=>Math.abs(p.u-u)<1.827)
      const balcony=short?j===(i===2?3:0):j%6===1||j%6===4
      if(passage){
        if(k)bay(w,s,face,u,y-.315,1.231,1.112,seed,near)
        continue
      }
      if(!k&&doors.some(q=>Math.abs(q-u)<(light&&i===3?5.583:2.667)))continue
      if(balcony&&(k||light)){
        const hue=light?k<2?0x868988:k>6?brick:mustard:k%4===0?mustard:brick
        glass(w,s,face,u,lo,rise,step*.837,hue,seed,near,k?.748:.379)
      }else{
        bay(w,s,face,u,y,j%3===0?2.151:1.58,1.479,seed,near)
        if(!k&&near&&!light)vent(w,s,u,.562,.023)
      }
      if(!light&&j%3===1)s.box(mustard,u+step*.459,y,.091,.353,rise,.183)
    }
    if(!k||k===1||k===7)s.box(0xcdc6b7,L*.5,lo+rise-.051,.049,L,.132,.153)
    if(!k&&near){
      pipes(s,L-.372,3.212)
      if(!short)for(const j of [3,9,15])pipes(s,step*j+.49,3.19,step*j)
    }
  }
}

function oldBlock(w,s,face,b,e,i,near){
  const t=b.id===29884,id=b.outerWall?.[i]??i,L=e.length,base=b.party?.[i]||0
  const low=t?.683:.86,levels=b.levels,rise=(b.h-low)/levels
  const tone=t?0xd4cabc:0xc2b598,trim=t?0xbcb8b0:0xa98b78
  if(!base)course(face,w,7,t?0xa9a197:0xa5776b,L,(low-.112)*.5,.014,low+.112)
  const doors=b.doors.filter(d=>d.nx*e.nx+d.nz*e.nz>.96)
    .map(d=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
  for(let k=0;k<levels;k++){
    const lo=low+k*rise,top=lo+rise,y=(lo+top)/2
    if(top<=base)continue
    const from=Math.max(base,lo)
    course(face,w,t?2:1,tone,L,(top+from)*.5,0,top-from)
    if(top-from<2.187||L<3.1||id<0)continue
    const short=L<22,main=t&&id===3
    const n=short?3:t?16:21,step=L/n
    for(let j=0;j<n;j++){
      const u=(j+.5)*step,seed=residenceSeed(b.id,i,j,k)
      if(!k&&doors.some(v=>Math.abs(v-u)<2.165))continue
      if(main&&k&&j%4===1){
        glass(w,s,face,j*step+step,lo,rise,step*1.966,seed%5===1?trim:0xd9d8c8,seed,near,.783,2)
        continue
      }
      if(main&&k&&j%4===2)continue
      if(!t&&id===1&&k&&j%5===0){
        glass(w,s,face,u,lo,rise,3.21,seed%4===0?0xb5ab9d:0xd5ccba,seed,near,.61)
        continue
      }
      const stair=doors.some(v=>Math.abs(u-v)<1.39)
      bay(w,s,face,u,stair?y-.29:y,stair?1.331:j%3===0?1.961:1.53,stair?1.09:1.481,seed,near)
      if(near&&!k&&!t&&j%2===1){
        s.rect(0x49453d,u,.501,.04,.961,.392)
        s.rect(0x999693,u,.737,.05,1.24,.097)
      }
    }
    if(t&&near)for(let j=1;j<n;j++)s.rect(grey,j*step,y,.009,.038,rise)
    if(t)s.rect(grey,L*.5,top-.041,.011,L,.058)
  }
  if(levels===5)s.box(trim,L*.5,b.h-.143,.117,L,.227,.332)
}

function prokhorova(w,s,face,b,e,i,near){
  const id=b.outerWall[i],L=e.length,limit=b.party[i]||0,low=.969,rise=(b.h-low)/b.levels
  const windows=b.doors.map(d=>({d,u:(d.x-e.x)*e.nz-(d.z-e.z)*e.nx}))
    .filter(({d})=>d.nx*e.nx+d.nz*e.nz>.97)
  if(!limit)course(face,w,1,0x9f4f41,L,(low-.096)*.5,.019,low+.096)
  for(let k=0;k<b.levels;k++){
    const lo=low+rise*k,top=lo+rise
    if(top<=limit)continue
    const base=Math.max(limit,lo),y=(base+top)/2
    const penthouse=k===10
    course(face,w,1,penthouse?0xc0ad9d:0xd9cdb5,L,y,0,top-base)
    if(L<2.11||id<0||top-base<2.1)continue
    const broad=[3,8,12,16].includes(id),count=Math.max(1,Math.round(L/3.62))
    const step=L/count
    for(let j=0;j<count;j++){
      const u=(j+.5)*step,seed=residenceSeed(b.id,i,j,k)
      if(penthouse){
        if(j%2===0&&L>5.33)s.rect(0x736e66,u,y+.314,.013,.841,.44)
        continue
      }
      const stair=windows.some(q=>Math.abs(q.u-u)<2.009)
      if(!k&&stair)continue
      if(k&&broad&&((j===0||j===count-1)&&step>3)){
        glass(w,s,face,u,lo,rise,step*.937,k%5===3?0xc59880:0xb16b57,seed,near,.328)
      }else if(k&&id===20&&!stair&&j%3===0){
        glass(w,s,face,u,lo,rise,step*.86,brick,seed,near,.541)
      }else bay(w,s,face,u,y-(stair?.38:0),stair?1.324:j%3===0?2.135:1.518,stair?1.116:1.472,seed,near)
    }
    if(!k||k===b.levels-2)s.box(0xbd8b72,L*.5,top-.125,.031,L,.231,.107)
  }
}

export function orayaWall58(g,b,e,i,near,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  if(b.id===13555||b.id===23225){
    oraya(w,s,face,b,e,i,near)
    if(b.oraya74)orayaShops(g,b,e,i,near)
  }
  else if(b.id===200&&b.outerWall)prokhorova(w,s,face,b,e,i,near)
  else oldBlock(w,s,face,b,e,i,near)
}
