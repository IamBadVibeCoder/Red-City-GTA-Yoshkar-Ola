import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {venueWall,caption,steps} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'
import {texture} from './suburb-venues41.js'
import {shade} from './mesh.js'

const brick=0xd6ac60,pale=0xe6ca8d,milk=0xefe2bd,rose=0xb97868
const chocolate=0x4c3738,honey=0xd5a358,porcelain=0xe7e2db,slate=0x47535b
const cream=0xd8c388

// A connected ridge, with one valley above the re-entrant corner.
// Using a single ridge on the longest side gives this L a blank full-height gable.
export function cornerRoof71(g,b){
  const h=b.h,roof=g.use('plain'),cap=0x3f6653
  const p=[]
  for(let i=0;i<6;i++)p.push([b.p[i*2],h,b.p[i*2+1]])
  const m=(i,j)=>[(p[i][0]+p[j][0])/2,h+1.53,(p[i][2]+p[j][2])/2]
  const joint=m(0,3)
  function end(t){
    const s=5.52/Math.hypot(joint[0]-t[0],joint[2]-t[2])
    return t.map((x,i)=>x+(joint[i]-x)*s)
  }
  const a=end(m(1,2)),d=end(m(4,5))
  roof.horizontal(0x58473d,b,h-.031)
  roof.quad(cap,p[0],p[1],a,joint)
  roof.quad(cap,p[1],p[2],a,a)
  roof.quad(cap,p[2],p[3],joint,a)
  roof.quad(cap,p[3],p[4],d,joint)
  roof.quad(cap,p[4],p[5],d,d)
  roof.quad(cap,p[5],p[0],joint,d)
}

// The July street view shows low timber returns and weathered grey
// corrugations. The footprint fixes the ridge, not each door partition.
export function garageWalls71(g,b,detail){
  const {i,n}=b.garages71,h=b.h-.437
  const sheets=[0x675a50,0x64504a,0x797e7b,0x868379,0x806158,0x5e6e6e]
  const wood=[0x725947,0x8b7d6a,0x786852,0x736658,0x938776,0x5d564b]
  const slate=[0x797875,0x716c63,0x70685d,0x7d7a70,0x8e8d82,0x625e55]
  g.use('plain').horizontal(0x4c4944,b,h-.108)
  for(let j=0;j<4;j++){
    const e=edge(b.p,j),L=e.length,w=venueWall(g,b,detail,e)
    const end=(i+j)%2===1,front=i===j
    if(end){
      w.rect(0x68594d,L/2,h/2,.006,L,h+.01)
      const N=detail?Math.round(L/.203):Math.round(L/.588)
      for(let k=0;k<N;k++){
        const u=(k+.5)*L/N,H=h-.099+.437*(1-Math.abs(2*u/L-1))
        w.rect(wood[(k*13+Math.floor(k/4)+b.id)%6],u,H/2,.014,L/N-.013,H)
      }
      w.batch.quad(0x594d43,w.point(0,h-.19,.005),w.point(L,h-.19,.005),
        w.point(L/2,b.h,.005),w.point(L/2,b.h,.005))
      for(const sign of [-1,1]){
        w.bar(0x51483e,[L/2,b.h-.069,.085],[L/2+sign*(L/2+.24),h-.059,.085],.084,4)
        w.box(0x625547,L/2+sign*(L/2-.133),h/2,.066,.136,h,.104)
      }
      w.box(0x5e544b,L/2,h-.29,.093,L,.143,.123)
      if(detail)w.bar(0x5f554a,[.191,.32,.067],[L-.209,h-.203,.067],.079,4)
      continue
    }
    const D=edge(b.p,(j+1)%4).length
    texture(w,L,h,0x948474)
    w.rect(0x655e55,L/2,.132,.029,L,.297)
    w.box(0x4e5053,L/2,h-.102,.103,L+.199,.196,.245)
    const unit=L/n
    for(let k=0;k<n;k++){
      const u=(k+.5)*unit,width=unit-.467,height=h-.356
      const color=slate[(b.id+(front?k:n-1-k))%6]
      const a=u-unit/2-(k===0?.178:0),c=u+unit/2+(k===n-1?.178:0)
      w.batch.quad(color,w.point(a,h,.251),w.point(c,h,.251),w.point(c,b.h,-D*.508),w.point(a,b.h,-D*.508))
      if(detail)for(let r=0;r<4;r++)
        w.bar(shade(color,r?.932:.794),[a+r*unit*.25,h,.25],[a+r*unit*.25,b.h,-D*.501],r?.013:.027,4)
      if(b.garages71.back){
        w.rect(wood[(k+3)%6],u,h/2,.035,unit-.029,h-.069)
        if(detail)for(let l=0;l<12;l++)w.rect(0x44332f,a+unit*l/12,h/2,.058,.019,h-.147)
        continue
      }
      if(!front)continue
      const timber=k%3!==0||b.id===10439
      const paint=timber?wood[(k+b.id)%6]:sheets[(b.id+13*k+Math.floor(k/3))%sheets.length]
      w.rect(0x413b35,u,height/2,.046,width+.18,height+.174)
      w.rect(paint,u,height/2,.064,width,height)
      w.rect(0x403c37,u,height/2,.085,.035,height)
      if(!detail)continue
      w.rect(0x6b6660,u,height+.175,.055,width+.472,.253)
      w.box(0x71655b,u,height+.241,.142,width+.439,.046,.314)
      if(timber){
        for(let l=1;l<12;l++)w.rect(0x503f35,u+width*(l/12-.5),height/2,.076,.024,height)
        for(const y of [.336,height-.263])w.rect(0x685949,u,y,.089,width,.105)
      }
      for(const sign of [-1,1])for(const y of [.35,height-.282])
        w.box(0x443f3d,u+sign*width/2,y,.091,.043,.19,.054)
      w.box(0x99978c,u+.021,1.195,.106,.204,.063,.071)
      if(!timber){
        w.rect(0x443f3d,u-.596,1.09,.088,.925,2.035)
        w.rect(paint,u-.596,1.09,.102,.858,1.944)
        w.box(0x939497,u-.291,1.05,.14,.044,.121,.055)
      }
    }
  }
}

export function lesnayaWalls71(g,b,e,i,detail,face){
  const trim=b.sosny72?.cap??0x326649
  const L=e.length,H=b.h,X=L/2,elbow=b.id===16931
  const w=venueWall(g,b,detail,e),a=new Wall(g.use('district'),e.x,e.z,e.angle)
  const stairs=b.porches.filter(p=>p.i===i).sort((a,b)=>a.u-b.u)
  const light=elbow?milk:0xe9dfc7,gold=elbow?brick:pale
  const step=2.949
  const n=Math.max(1,Math.round(L/3.501))
  for(let f=0;f<5;f++)for(let j=0;j<n;j++)
    face(a,1,f?gold:rose,(j+.5)*L/n,(f+.5)*H/5,.006,L/n+.006,H/5+.011)
  w.rect(chocolate,X,.602,.025,L,1.221)
  w.rect(rose,X,3.54,.022,L,.753)
  w.rect(honey,X,3.918,.026,L,.121)
  w.box(0x534a3e,X,H-.086,.108,L+.19,.16,.29)
  for(let f=0;f<5;f++)w.rect(light,X,3.756+f*step,.029,L,.105)
  if(L<14.2){
    // Gables in the street photo have no end windows.
    for(const k of [.072,.28,.72,.928]){
      const u=k*L
      w.rect(gold,u,10,.033,L*.137,11.86)
      if(detail)for(const j of [-1,1])w.rect(light,u+j*.0685*L,10,.042,.085,11.871)
    }
    if(detail){
      w.rect(cream,X,3.296,.036,L,.276)
      w.box(0xbc9b53,X,2.61,.111,L,.037,.058)
      w.box(0xb89453,X+2.42,2.292,.11,.056,.685,.057)
    }
    return
  }
  function window(u,y,W,f,front=0){
    const seed=residenceSeed(b.id,i,Math.floor(u*2),f)
    const frame=seed%19===1?0x92725e:porcelain,tint=seed%11===1?0xb5b7b7:0xf6f2eb
    const height=front?1.701:1.415,d=front||.122
    w.rect(frame,u,y,d,W+.117,height+.117)
    face(a,20+seed%10,tint,u,y,d+.026,W,height,.96,seed)
    if(!detail)return
    if(!front)w.box(0xe4ddcd,u,y-.785,d+.041,W+.188,.066,.147)
    const parts=front?3:2
    for(let k=1;k<parts;k++)w.rect(frame,u+W*(k/parts-.5),y,d+.042,.053,height+.008)
    if(seed%8===0)w.rect(frame,u,y+.36,d+.047,W,.038)
  }
  function loggia(u,width){
    const depth=1.008,top=H-.16,bot=1.338
    w.box(0x615858,u,bot-.05,depth/2,width,.216,depth)
    // Keep the ground floor recess open under the cantilever.
    for(const k of [-1,1]){
      const t=u+k*(width/2-.078)
      w.box(shade(gold,.89),t,(top+bot)/2,depth*.49,.153,top-bot,depth*.99)
      if(detail)w.box(0xd0cec2,t+k*.09,top/2+.065,depth+.045,.082,top-.11,.091)
    }
    const bays=Math.max(1,Math.round(width/2.29)),pitch=(width-.182)/bays
    for(let f=0;f<5;f++){
      const y=bot+f*step
      for(let j=0;j<bays;j++){
        const s=u+(j-(bays-1)/2)*pitch
        const hue=f===0?rose:(f+j%2)%2===1&&j%3===0?0xc58571:gold
        face(a,1,hue,s,y+.588,depth,pitch+.01,1.196)
        window(s,y+2.033,pitch-.112,f,depth+.043)
      }
      w.rect(light,u,y+1.162,depth+.12,width,.076)
      w.rect(0xa9826c,u,y+.061,depth+.094,width,.085)
    }
    w.box(trim,u,top+.033,(depth+.099)/2,width+.079,.114,depth+.122)
  }
  if(stairs.length){
    const bounds=[0,...stairs.map(p=>p.u),L]
    for(let j=1;j<bounds.length;j++){
      const lo=bounds[j-1]+(j===1?.292:4.209),hi=bounds[j]-(j===bounds.length-1?.292:4.209)
      if(hi-lo>2.047)loggia((lo+hi)/2,hi-lo)
    }
    for(const {u}of stairs){
      // Narrow brick pilasters and a semi-circular head mark the stair.
      w.rect(rose,u,9.994,.043,2.09,12.014)
      w.arch(rose,u,H-.115,.049,2.908,.947,.943,11)
      w.ring(0x795149,u,H-.123,.064,1.501,1.342,12,0,Math.PI,.688)
      w.arch(pale,u,H-.292,.062,2.219,.766,.63,10)
      for(const j of [-1,1]){
        const v=u+j*1.35
        w.rect(gold,v,10.03,.057,.679,12.022)
        w.rect(light,v+j*.311,10.03,.069,.056,12.022)
        const x=u+j*2.881
        if(x<.916||x>L-.916)continue
        for(let f=0;f<5;f++){
          if(f)w.rect(0xb97665,x,1.885+step*f,.047,1.75,1.047)
          window(x,3.061+f*step,1.35,f)
        }
        if(detail){
          w.rect(0xf1c056,x,3.759,.199,2.364,.059)
          w.box(0xc39538,u+j*1.647,3.413,.181,.052,.695,.051)
        }
      }
      for(let f=0;f<4;f++){
        const y=4.376+step*f
        w.rect(gold,u,y,.064,2.057,2.74)
        w.rect(light,u,y+1.039,.078,3.388,.122)
        window(u,y,1.34,f)
      }
      w.rect(gold,u,15.137,.067,2.155,1.136)
      w.rect(light,u,15.666,.076,3.297,.113)
      if(!detail)w.rect(slate,u,1.801,.123,1.734,2.36)
      const flue=u<3.67?u+2.408:u-1.771
      w.box(trim,flue,H+.986,-4.73,.618,2.375,.681)
      w.box(0x35463c,flue,H+2.172,-4.73,.719,.077,.738)
    }
    return
  }
  // Fewer loggias on the rear elevations. Keep the same brick courses
  // and a continuous sill line at each level.
  const groups=Math.max(1,Math.round(L/16.73)),pitch=L/groups
  for(let k=0;k<groups;k++){
    const x=(k+.5)*pitch
    loggia(x,.375*pitch)
    for(let f=0;f<5;f++)for(const j of [-2,-1,1,2])
      window(x+Math.sign(j)*pitch*(Math.abs(j)===1?.271:.422),3.061+step*f,1.41,f)
  }
}

export function lesnayaEntry71(g,p,b){
  const trim=b.sosny72?.cap??0x326649
  const w=entryFrame(g,p,true)
  const s=g.world.steps(p.x+.95*p.nx,p.z+.95*p.nz),h=s.height
  steps(w,0,s,false,0xbdb6a6)
  for(const k of [-1,1]){
    const x=s.half*k
    w.box(0x693d34,x,h/2+.118,s.start/2,.144,h+.234,s.start)
    w.box(0x74463e,x,h+.126,s.start/2,.163,.132,s.start)
    w.bar(0x583f37,[x,h+.769,.11],[x,h+.769,s.start],.031)
    w.bar(0x583f37,[x,h+.769,s.start],[x,.813,s.depth-.039],.036)
    for(const d of [.101,s.start,s.depth-.048]){
      const y=d>s.start?.024:h
      w.box(0x704739,x,.389+y,d,.071,.788,.072)
    }
  }
  w.box(0x34363b,0,h+1.097,.132,1.758,2.194,.216)
  for(const sign of [-1,1]){
    const x=.408*sign
    w.rect(sign<0?slate:0x4e5e66,x,h+1.057,.251,.803,2.109)
    for(const y of [.239,1.784])w.box(0x9f9e97,x+sign*.389,h+y,.261,.033,.125,.043)
  }
  w.box(0xb9b5b2,-.127,h+1.083,.307,.037,.291,.073)
  w.box(slate,-.924,h+1.36,.227,.157,.227,.049)
  w.rect(0xb8a894,-.924,h+1.36,.269,.094,.185)
  w.box(0x6f5842,0,h+2.357,.788,2.728,.167,1.67)
  const y=h+2.472
  for(const sign of [-1,1]){
    const x=sign*1.427,z=.119
    w.bar(0x455448,[x*.838,y-.71,z],[x*.838,y-.089,1.435],.049)
    const a=w.point(0,y+.32,-.027),q=w.point(x,y,-.027)
    const r=w.point(x,y,1.681),d=w.point(0,y+.32,1.681)
    if(sign<0)w.batch.quad(trim,a,q,r,d)
    else w.batch.quad(trim,a,d,r,q)
    w.bar(trim,[x,y,1.681],[0,y+.32,1.681],.066)
    w.bar(trim,[x,y,.043],[x,y,1.676],.048)
  }
  w.batch.quad(trim,w.point(-1.43,y,1.68),w.point(1.43,y,1.68),w.point(0,y+.32,1.68),w.point(0,y+.32,1.68))
  caption(w,0,h+2.363,1.641,1.047,.195,'ПОДЪЕЗД '+p.stairNo,'#324863','#f3eee1')
  if(p.stairNo===1||p.stairNo===b.porches.length)
    caption(w,1.143,h+2.041,.318,.466,.338,b.addr.split(', ').at(-1),'#274c78','#fffaf2')
}
