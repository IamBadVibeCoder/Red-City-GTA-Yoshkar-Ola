import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const silicate=0xe6e1d3,sill=0xe1dfd3,slab=0x9b998e,
  aluminium=0xb6b8af,base=0x8c5344,edge=0x756f68
const fronts=[0x9e9a8f,0x806b50,0xb7b5a7,0xb49b77,0xe2dfd3,0x98a39f]

function windowBay(face,w,s,u,y,width,h,seed,near,d=.035){
  face(w,width>1.91?30+seed%10:20+seed%10,0xf2eee4,u,y,d,width,h,.965,seed)
  if(near){
    s.box(sill,u,y-h*.5-.035,d+.019,width+.13,.069,.178)
    s.rect(0x9c988a,u,y+h*.5+.053,d-.009,width+.207,.079)
  }
}

// A repeating stack has a shared slab and side returns. Owners' glass,
// sheet cladding and railings differ from one floor to the next.
function balcony(face,w,s,u,y,span,k,seed,near){
  const half=Math.min(span*.46,1.694),n=near?3:2,z=.847
  const tone=fronts[seed%fronts.length]
  s.box(slab,u,y-1.383,.401,2*half+.082,.137,.97)
  if(near&&seed%7===0){
    windowBay(face,w,s,u-.361,y,1.34,1.393,seed,false)
    windowBay(face,w,s,u+.7,y-.199,.717,1.983,seed+7,false)
    s.box(0x675953,u,y-.367,z,2*half,.061,.071)
    s.box(tone,u,y-.964,z,2*half,.711,.069)
    for(let i=0;i<13;i++)s.rect(0x3e3936,u+half*(i/6-1),y-.527,z,.035,.337)
  }else{
    s.box(tone,u,y-.829,.434,half*2,1.011,.858)
    for(let j=0;j<n;j++)
      face(w,20+(seed+j)%10,0xe9ebde,u+(j+.5-n/2)*2*half/n,y+.475,z+.04,
        2*half/n-.024,1.49,.905,seed)
    if(near&&seed%4===0)for(let f=0;f<3;f++)
      s.rect(0x82766b,u,y-.558-f*.237,z+.041,2*half,.017)
  }
  for(const sign of [-1,1]){
    s.box(0x908b80,u+sign*half,y-.818,z*.5,.087,1.018,z)
    if(near)s.box(seed%7===0?sill:0x88857a,u+sign*half,y+.412,z*.5,.077,1.547,z+.031)
  }
  s.box(k%2?sill:aluminium,u,y+1.273,.431,2*half+.11,.084,.945)
}

function ribbon(w,s,face,u,y,width,k,seed,near){
  const n=near?Math.max(4,Math.round(width/1.53)):3
  const tone=fronts[seed%fronts.length]
  s.box(tone,u,y-.805,.39,width,1.116,.823)
  for(let j=0;j<n;j++){
    const x=u+width*((j+.5)/n-.5)
    face(w,20+(seed+j)%10,0xdbdcd5,x,y+.504,.846,width/n-.033,1.451,.934,seed)
    if(near&&j>0)s.box(sill,x-width/(2*n),y+.504,.858,.057,1.591,.092)
  }
  for(const sign of [-1,1])s.box(sill,u+sign*width*.5,y,.417,.108,2.83,.891)
  for(const dy of [-1.374,1.334])s.box(slab,u,y+dy,.416,width+.193,.162,.956)
}

function ordinary(b,i,L,d){
  const result=[]
  const row=(x,t,stair=false)=>result.push({u:x,width:t,stair})
  const openings=b.porches.filter(p=>p.i===i).sort((a,b)=>a.u-b.u)
  const span=(lo,hi)=>{
    const n=Math.max(1,Math.round((hi-lo)/3.474)),w=(hi-lo)/n
    if(w>1.53)for(let j=0;j<n;j++)row(lo+w*(j+.5),w)
  }
  if(openings.length){
    let a=0
    for(const p of openings){
      span(a,p.u-1.27)
      row(p.u,2.54,p)
      a=p.u+1.27
    }
    span(a,L)
  }else if(L>3)span(0,L)
  return result
}

export function pervomayskaya79(g,b,e,i,near,face){
  if(b.pervoSide==='west'&&i===0)konakovaArch(g,b.pervoSpan,near,face)
  const type=b.pervoSide
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const floor=b.party?.[i]||0,L=e.length,id=b.outerWall?.[i]??i
  const levels=b.levels,low=type==='shop'?.449:.826,rise=(b.h-low)/levels
  const cols=ordinary(b,id,L,type)
  const blind=(type==='west'&&(id===24||id===25))||(type==='south'&&id<3)||
    (type==='tower'&&id<0&&L<5.4)
  if(!floor)course(face,w,7,base,L,low*.5,.016,low)
  for(let k=0;k<levels;k++){
    const lo=low+rise*k,top=lo+rise,y=(lo+top)*.5
    if(top<=floor)continue
    const a=Math.max(floor,lo)
    course(face,w,1,silicate,L,(top+a)/2,0,top-a)
    if(blind||top-a<2.11)continue
    // The west wing has paired long glass galleries at the landings.
    // The taller block turns the glazing towards the yard on its end.
    if(type==='tower'&&id===2){
      windowBay(face,w,s,1.435,y,1.13,1.419,residenceSeed(b.id,i,1,k),near)
      if(k)ribbon(w,s,face,4.608,y,4.462,k,residenceSeed(b.id,i,2,k),near)
      else windowBay(face,w,s,4.568,y,2.021,1.529,9,near)
      continue
    }
    if(type==='west'&&id===1&&k){
      for(const [x,width]of [[3.019,4.907],[12.723,8.483],[20.33,4.089],[27.063,6.661],[36.404,8.421]])
        ribbon(w,s,face,x,y,width,k,residenceSeed(b.id,i,Math.floor(x),k),near)
      for(const x of [6.943,42.82])windowBay(face,w,s,x,y,1.37,1.461,residenceSeed(b.id,i,Math.floor(x),k),near)
      continue
    }
    if(type==='tower'&&id===3){
      if(!k)continue
      windowBay(face,w,s,1.704,y,1.227,1.47,residenceSeed(b.id,i,1,k),near)
      windowBay(face,w,s,4.037,y-.539,1.161,1.393,residenceSeed(b.id,i,2,k),near)
      continue
    }
    for(const [j,col]of cols.entries()){
      const {stair,u,width}=col
      const seed=residenceSeed(b.id,i,j,k)
      if(stair){
        if(!k)continue
        const tower=type==='tower'
        const h=tower?1.841:1.381,v=y-(tower?.284:.593)
        windowBay(face,w,s,u,v,tower?1.73:1.249,h,seed,near)
        if(near){
          s.box(slab,u,v+h*.5+.138,.059,tower?2.07:1.557,.139,.116)
          if(tower)for(const x of [-1.108,1.108])
            s.box(0xb9ac94,u+x,y,.056,.213,rise,.112)
        }
        continue
      }
      const shaft=type==='tower'?(id===3?j===1:id===4?j===0:id<0&&L>9?j===1:false):
        type==='east'?(id===6?j===2||j===6:id===8?j%3===1:false):
        type==='west'?id===1?j%4===2:j%3===1:
        type==='south'?id===5?j%5===2:id===3?j%4===1:id===4&&j===1:false
      if(shaft&&k&&width>2.65){
        balcony(face,w,s,u,y,width,k,seed,near)
      }else{
        const wide=(j+id)%4===1
        const size=Math.min(width-.331,type==='shop'?2.29:wide?2.027:1.479)
        windowBay(face,w,s,u,y-.009,size,type==='shop'?1.807:1.516,seed,near)
        if(near&&k>0&&width>2.85&&seed%17===2){
          const x=u+Math.min(width*.357,size*.5+.399)
          s.box(0xada99d,x,y-.648,.218,.622,.497,.373)
          s.ring(0x655f53,x-.084,y-.639,.412,.169,0,9)
        }
      }
    }
  }
  s.box(0x969187,L/2,b.h-.18,.084,L,.253,.181)
  s.box(0x534d48,L/2,b.h-.021,.087,L,.079,.253)
  if(near&&!floor&&L>8){
    const u=L-.315
    s.box(aluminium,u,b.h*.5,.12,.099,b.h-.673,.108)
    s.bar(edge,[u,.378,.12],[u,.279,.35],.055,5)
    if(type!=='shop'&&type!=='tower'){
      s.box(0xc29d46,L/2,3.401,.136,L,.064,.073)
      for(let j=.393;j<L;j+=4.5)s.box(edge,j,3.401,.072,.054,.123,.179)
    }
  }
  return true
}

// The drive passes under four habitable floors. Use the same brick
// course, sill and ceiling plane on both sides of the through passage.
export function konakovaArch(g,p,near,face){
  const poly=p.p,a=i=>[poly[i*2],p.base,poly[i*2+1]]
  const slab=g.use(near?'details':'plain')
  slab.quad(0x958c80,a(0),a(1),a(2),a(3))
  const top=i=>[poly[i*2],p.h,poly[i*2+1]]
  slab.quad(0x524c44,top(3),top(2),top(1),top(0))
  const h=(p.h-p.base)/4
  for(const i of [0,2]){
    const x=poly[i*2],z=poly[i*2+1],dx=poly[i*2+2]-x,dz=poly[i*2+3]-z
    const L=Math.hypot(dx,dz),angle=Math.atan2(dz,dx)
    const w=new Wall(g.use('district'),x,z,angle),s=new Wall(slab,x,z,angle)
    for(let k=0;k<4;k++){
      const y=p.base+(k+.5)*h
      course(face,w,1,silicate,L,y,0,h)
      for(let j=0;j<2;j++)windowBay(face,w,s,L*(.25+j*.5),y,1.56,1.51,residenceSeed(29885,i,j,k),near)
    }
    s.box(0x908c7e,L/2,p.base+.207,.073,L,.411,.149)
    s.box(0x64615a,L/2,p.h-.129,.065,L,.181,.148)
  }
}

// Three recent towers on Konakova: red courses under the parapet and
// above the grey plinth, broad stacked glazing on the long returns.
export function konakovaTower(g,b,e,i,near,face){
  const L=e.length,short=b.id===5201,court=i===(short?3:2)
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  const rise=b.h/b.levels,cream=0xeed494,brick=0xd77d5b,white=0xe9e9de
  const wall=(k,at,width,tone)=>{
    const n=Math.ceil(width/3.5)
    for(let j=0;j<n;j++)
      face(w,1,tone,at+(j+.5)*width/n,(k+.5)*rise,0,width/n,rise)
  }
  for(let k=0;k<b.levels;k++){
    const y=(k+.5)*rise
    const base=k===0||short&&i===0&&k===1
    const red=k===1||k===b.levels-2
    const main=base?0x989d9e:red?brick:cream
    if(short&&i===0){
      const cut=L*.39,end=L*.734
      wall(k,0,cut,base?main:k===2||k===7?brick:cream)
      wall(k,cut,end-cut,base?main:brick)
      wall(k,end,L-end,base?main:k===2||k===7?brick:cream)
      if(k)windowBay(face,w,s,L*.877,y,1.297,1.35,residenceSeed(b.id,i,1,k),near)
      if(k===1&&near)for(const u of [.316,.579]){
        s.box(0x887f77,L*u,5.758,.137,.263,.312,.258)
        s.rect(0xe4ddce,L*u,5.76,.281,.191,.19)
      }
    }else{
      wall(k,0,L,main)
      if(k){
        const skip=court?b.id===5182?1:0:-1
        const pane=(u,j)=>windowBay(face,w,s,u,y,1.449,1.477,residenceSeed(b.id,i,j,k),near)
        const deckFace=b.id===5182&&i===3||b.id===5122&&i===1
        const broad=short?i===1||i===2:i===3||i===0||deckFace||b.id===5182&&i===1
        if(broad){
          const u=L*(i===3?.398:b.id===5182&&i===1?.411:.712),d=.817,width=L*.281
          const n=near?5:3
          for(let j=0;j<n;j++)
            face(w,20+(k+j)%10,0xadb8ba,u+((j+.5)/n-.5)*width,y,d,width/n-.033,rise-.213,.93,residenceSeed(b.id,i,j,k))
          s.box(aluminium,u,y-rise*.5+.087,d*.5,width+.113,.185,d+.065)
          for(const side of [-1,1])s.box(0x929a99,u+side*width*.5,y,d*.5,.087,rise,d)
          if(near)s.rect(white,u,y-.372,d+.043,width,.078)
          for(const c of [.112,.276,.425,.603,.775,.9])
            if(Math.abs(c*L-u)>width*.5+1.12)pane(c*L,Math.round(c*20))
        }else for(let j=0;j<6;j++){
          const u=(j+.5)*L/6
          if(j===skip&&k>1)windowBay(face,w,s,u,y-.35,1.519,1.112,residenceSeed(b.id,i,j,k),near)
          else pane(u,j)
        }
      }else{
        const podium=b.id===5182&&i===3||b.id===5122&&i===1
        if(podium){
          s.box(0x646e6a,L/2,rise*.55,.018,L-.155,rise*.893,.069)
          s.box(0xbab9ad,L/2,rise-.169,.42,L-.059,.242,1.084)
          for(let j=0;j<7;j++)s.box(0x9c9c96,L*j/6,y+.346,.29,.297,rise-.491,.566)
          s.rect(0x524847,L*.59,2.027,.073,1.62,1.73)
        }
        const blank=court?b.doors.map(d=>e.nz*(d.x-e.x)-e.nx*(d.z-e.z)):[]
        for(let j=0;j<6;j++){
          const u=(j+.5)*L/6
          if(!podium&&blank.every(x=>Math.abs(u-x)>2.38))
            windowBay(face,w,s,u,y+.105,1.896,1.619,residenceSeed(b.id,i,j,k),near)
        }
      }
    }
    const wide=!k||k===b.levels-1
    s.box(wide?0xb7b9b1:white,L*.5,(k+1)*rise-.047,wide?.135:.022,L+.046,wide?.193:.082,wide?.34:.084)
  }
  course(face,w,7,0x777a76,L,.324,.026,.648)
  if(near)s.box(white,.081,b.h*.5,.043,.083,b.h,.089)
}
