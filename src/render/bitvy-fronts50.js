import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {bitvyHomes} from '../geo/bitvy50.js'

const ivory=0xe7ded0,white=0xece7df,red=0xb15b43,slate=0x5f5853
const tiers={
  575:[0xe5bd77,0xba775a],574:[0xf2cc79,0xb85b40,0xb9b7a9],573:[0xefe9d4,0x684d46],
  570:[0xe9cf9d,0xaf7251],565:[0xddd2b8,0x9d6755],496:[0xc7beaa,0xaa654e],
  382:[0xcebba0,0x746359],497:[0xb6c4a4,0xbe7659],495:[0xe5cfc4,0x9a7062],
  498:[0xd8c6b3,0xb8725f],4471:[0xe9dfcb,0xb89c82],493:[0xc57147,0x989084],
  381:[0xa59583,0x7d7770,0xc3bbaa],5743:[0x82766a,0x514b45],486:[0xe3bc6c,0x826251]
}
const columns=Array.from({length:42},(_,j)=>j)
const pairs=columns.filter(j=>j%5===1||j%5===2)
const pale={tint:0xd9d2c2,stone:0x887364,glass:ivory,loggias:{0:pairs,2:pairs}}
const row={
  577:{...pale,tint:0xe5cfb9,glass:0xb19076},
  576:{...pale,tint:red,ochre:red,glass:ivory,loggias:{1:pairs}},
  512:{...pale,tint:0xdabca7,glass:white},
  499:{...pale,tint:0xd7d0bc,glass:0xc2b599,loggias:{0:pairs,6:pairs}},
  500:{...pale,stone:0x9c5e51,glass:red,loggias:{0:pairs}},
  501:{...pale,tint:0xcbbfa5,glass:0xa87861,loggias:{3:pairs,4:pairs,5:pairs}},
  481:{...pale,tint:0xd7cbb2,glass:0xb7bfad},480:pale,484:pale,
  483:{...pale,glass:0xb9735c,pipe:0xe0b44e},485:{...pale,tint:0xb7b09d},
  29906:{...pale,tint:0xd9d1c5,stone:0x614d43,door:0x6d4034,loggias:{10:pairs}},
  368:pale,5983:{...pale,tint:0xcebfa7,panel:true,seams:0xbfb5ac,stone:0xa87565}
}
export const bitvyFronts=Object.fromEntries(bitvyHomes.filter(([id])=>tiers[id]||row[id]).map(([id,address])=>{
  const low=tiers[id]
  const profile=low?{tint:low[0],stone:low[1],hip:0x776b5b}:row[id]
  return [id,{address,hoodStyle:low?'steel':'slab',hood:low?0x695a4c:0x9d9586,...profile}]
}))

// Use the district's glazing atlas so that lit apartments follow the same
// schedule in both LODs. A ribbon has its own mullions and corner reveals.
function frame(w,s,face,u,y,width,height,seed,detail,depth=.044,ribbon=false){
  if(detail)s.rect(0x5b5048,u,y,depth-.008,width+.137,height+.141)
  if(!ribbon){
    face(w,20+seed%10,0xede8df,u,y,depth,width,height,.963,seed)
    if(detail)s.box(white,u,y-height*.5-.05,depth+.019,width+.204,.067,.137)
    return
  }
  const n=detail?Math.max(3,Math.round(width/.864)):2
  for(let j=0;j<n;j++)
    face(w,21+(seed+j)%5,j%3?0xe8e5db:0xcdc6b1,u+width*((j+.5)/n-.5),y,depth,width/n,height,.933,seed)
  if(detail)for(const d of [-1,1])s.rect(white,u,y+d*height*.5,depth+.017,width+.074,.076)
}
function lowBlock(b,w,s,face,L,i,detail){
  const [tone,plinth,lower]=tiers[b.id],h=b.h
  const doors=b.porches.filter(p=>p.i===i)
  const n=L<13&&(b.id===493||b.id===575)?2:Math.max(2,Math.round(L/(b.id===4471?3.72:3.34)))
  const dx=L/n
  for(let j=0;j<n;j++){
    const u=(j+.5)*dx
    for(let k=0;k<2;k++){
      face(w,b.id===493?0:b.id===382?1:3,k?tone:lower||tone,u,h*(k+.5)*.5,0,dx,h*.5,k?1:.923)
      if(!k&&doors.some(d=>Math.abs(u-d.u)<1.932))continue
      const seed=residenceSeed(b.id,i,j,k)
      frame(w,s,face,u,1.951+k*h*.473,b.id===4471?1.31:1.55,1.559,seed,detail)
    }
  }
  face(w,7,plinth,L*.5,.319,.028,L,.638)
  if(detail){
    s.box(0x695945,L/2,h-.055,.084,L,.133,.188)
    if(b.id===4471||b.id===574)s.box(0xcbb792,L/2,h*.506,.058,L,.09,.133)
    for(const a of [.205,L-.205])s.cylinder(0x998e7c,a,.43,.095,.044,h-.539,.045)
  }
}

function terrace(b,w,s,face,L,i,detail){
  const h=b.h,base=.81,rise=(h-base)/5,c=b.stairCentre
  if(i===2||i===0){
    // No false windows between adjoining roof steps. The first return
    // starts above the roof of the actual two-storey annex.
    const bottom=b.party[i]||0
    if(h>bottom)face(w,1,0xd1c8b9,L*.5,(h+bottom)*.5,0,L,h-bottom)
    return
  }
  const strips=i===1?[[0,c-1.355],[c-1.355,c+1.355,true],[c+1.355,L]]:[[0,L]]
  for(const [a,end,stair] of strips){
    const n=Math.max(1,Math.round((end-a)/3.17)),width=(end-a)/n
    for(let j=0;j<n;j++){
      const u=a+(j+.5)*width
      for(let k=0;k<5;k++){
        const y=base+(k+.5)*rise
        face(w,1,0xdad1c3,u,y,0,width,rise,k?1:.927)
        if(stair&&!k||width<1.6)continue
        const seed=residenceSeed(b.id,b.terrace38*10+i,Math.floor(u),k)
        const ribbon=i===3&&k>0&&j>=1&&j<=2
        frame(w,s,face,u,stair?y-.82:y,stair?1.379:ribbon?width-.042:Math.min(width-.481,j%2?1.51:1.94),stair?.873:1.421,seed,detail,.058,ribbon)
        if(ribbon)face(w,2,seed%2?ivory:0xb4a391,u,y-1.098,.041,width,.757)
      }
    }
  }
  face(w,7,0x57483e,L/2,base*.5,.017,L,base)
  if(detail&&i===1){
    s.box(0x968069,L*.5,3.718,.104,L,.071,.087)
    const side=c<L*.5?1:-1
    s.rect(0x736a5d,c+side*2.39,.359,.032,.842,.531)
    s.rect(0x3f3c35,c+side*2.39,.359,.047,.672,.432)
  }
}

// At no. 8 the rear elevation alternates continuous glazed balconies,
// white window courses and pairs of tall masonry ribs.
function rearEight(b,w,s,face,L,detail){
  const start=.95,h=b.h,rise=(h-start)/5,pitch=L/4
  face(w,7,slate,L*.5,start*.5,.016,L,start)
  for(let t=0;t<4;t++){
    const mid=pitch*(t+.5)
    for(let j=0;j<4;j++){
      const u=t*pitch+pitch*(j+.5)/4,run=j===1||j===2
      for(let k=0;k<5;k++){
        const y=start+(k+.5)*rise,seed=residenceSeed(b.id,3,t*4+j,k)
        face(w,0,red,u,y,0,pitch/4,rise,k?.978:.891)
        if(!run)face(w,1,ivory,u,y,.021,pitch/4,1.485)
        frame(w,s,face,u,y,run?pitch/4-.045:1.674,1.401,seed,detail,.072,run)
      }
    }
    for(const d of [-1,1]){
      const u=mid+d*(pitch/4+.37)
      s.box(0xd6cfc2,u,(h+start)*.5,.141,.789,h-start,.431)
      if(detail)s.box(0xac5543,u,(h+start)*.5,.388,.216,h-start,.092)
    }
    if(detail)s.rect(0x493f3b,mid,.39,.039,1.59,.377)
  }
}

function pairedLoggias(b,w,s,face,L,i,n,start,detail){
  const h=b.h,pitch=L/n,base=.75,rise=(h-base)/b.levels
  face(w,7,bitvyFronts[b.id].stone,L*.5,base*.5,.012,L,base)
  for(let j=0;j<n;j++){
    const mid=pitch*(j+.5)
    for(let q=0;q<4;q++){
      const u=pitch*(j+(q+.5)/4)
      for(let k=0;k<b.levels;k++){
        const y=base+(k+.5)*rise,run=(q===1||q===2)&&k>=start
        const seed=residenceSeed(b.id,i,j*4+q,k)
        face(w,1,0xd5ccba,u,y,0,pitch/4,rise,k?.953:.881)
        if(!run){
          if(n>1||k<start&&q>0&&q<3)
            frame(w,s,face,u,y,1.521,1.414,seed,detail)
          continue
        }
        const col=b.id===500?0xb46146:seed%7===1?0x749b8b:seed%4===2?0xb5b593:ivory
        s.box(col,u,y-.967,.173,pitch/4,1.084,.385)
        frame(w,s,face,u,y+.348,pitch/4-.04,1.568,seed,detail,.328,true)
        s.box(0x978d7b,u,y+1.351,.176,pitch/4,.342,.382)
      }
    }
    if(detail)for(const d of [-1,1]){
      const bottom=base+rise*start
      s.box(0xc6bda8,mid+d*pitch*.25,(h+bottom)*.5,.167,.203,h-bottom,.413)
    }
  }
}

export function bitvyElevation(g,b,e,i,detail,face){
  const {length:L}=e
  const rear=b.id===576&&i===3
  const n=b.id===500&&i===0?5:b.id===499&&(i===6||i===0)?3:(b.id===481||b.id===480)&&i===3?1:0
  if(!(b.terrace38||tiers[b.id]||rear||n)||b.id===565&&i===2)return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(b.terrace38)terrace(b,w,s,face,L,i,detail)
  else if(rear)rearEight(b,w,s,face,L,detail)
  else if(n)pairedLoggias(b,w,s,face,L,i,n,b.id===500?0:1,detail)
  else lowBlock(b,w,s,face,L,i,detail)
  return true
}
