import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {caption,venueWall,glint} from './venue-parts.js'
import {residenceSeed} from './home-lights.js'

const brick=0xac5534,sand=0xe3b66b,pale=0xeae3d5,frame=0xefe9dd,stone=0x715855
const roof=0x3f7459

function glazing(w,s,face,u,y,width,h,d,seed,detail){
  const n=Math.max(1,Math.round(width/1.76)),a=width/n
  if(detail)s.rect(0x736658,u,y,d-.009,width+.087,h+.094)
  for(let j=0;j<n;j++){
    const x=u+(j-(n-1)*.5)*a
    face(w,20+seed%9,0xf5f2e7,x,y,d,a,h,.98,seed)
    if(detail&&j)s.rect(frame,x-.5*a,y,d+.006,.062,h)
  }
  if(detail)s.box(frame,u,y-.5*h-.036,d,width+.128,.068,.107)
}
function gutter(s,u,H){
  s.cylinder(0xaba69e,u,.396,.172,.07,H-.47,.07,7)
  s.bar(0x9e9c94,[u,.417,.17],[u,.216,.423],.071)
  for(let j=1.5;j<H;j+=3.072)s.cylinder(0x706f65,u,j,.172,.082,.062,.082,7)
}

function flats(b,e,side,w,s,face,detail){
  const L=e.length,H=b.h,n=b.levels,high=n>5
  const stairs=b.porches.filter(p=>p.i===side).map(p=>(p.x-e.x)*e.nz-(p.z-e.z)*e.nx)
  const shop=high||side===0||side===8||side===9
  const elevation=(H-(shop?3.982:.43))/(shop?n-1:n)
  const outside=[0,1,7,8,9].includes(side)
  const count=outside?Math.round(L/3.19):Math.round(L/3.334)
  if(side===2||side===6||L<3.12)return
  const step=(L-.82)/count
  for(let j=0;j<count;j++){
    const u=.41+(j+.5)*step
    if(stairs.some(x=>Math.abs(x-u)<2.132))continue
    const glass=outside?(high?j%4===2:(j%4===0||j%4===1)):!stairs.length&&j%3===1
    for(let k=shop?1:0;k<n;k++){
      const y=H-(n-k-.466)*elevation,seed=residenceSeed(b.id,side,j,k)
      if(glass){
        s.box(sand,u,y+.066,.173,step,elevation,.364)
        s.box(sand,u,y-.97,.207,step,.823,.396)
        glazing(w,s,face,u,y+.301,step-.164,1.874,.392,seed,detail)
        if(detail)s.rect(pale,u,y+.398,.431,step-.154,.042)
      }else{
        const width=j%3?1.54:1.946
        if(outside){
          const tint=j%4===0?brick:sand
          face(w,1,tint,u,y-.921,.052,width+.34,1.043)
          for(const d of [-1,1])s.rect(sand,u+d*(width*.5+.186),y,.065,.114,elevation+.012)
          if(detail&&seed%13===3){
            s.box(0xbbb2a5,u+.216,y-.944,.259,.772,.535,.463)
            s.ring(0x716864,u+.332,y-.944,.494,.179,0,9)
          }
        }
        glazing(w,s,face,u,y+.094,width,1.619,.089,seed,detail)
      }
    }
  }
  for(const u of stairs){
    for(let k=1;k<n;k++){
      const y=H-(n-k-.343)*elevation
      face(w,1,sand,u,y+.41,.038,3.8,elevation)
      glazing(w,s,face,u,y,1.536,1.474,.084,42,detail)
    }
    if(detail)gutter(s,u+1.456,H)
  }
}

export function sovietEastWall76(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,H=b.h,side=b.outerWall[i],base=b.party?.[i]||0
  for(let k=0;k<b.levels;k++){
    const h=(H-base)/b.levels,y=base+(k+.5)*h
    course(face,w,0,brick,L,y,0,h)
  }
  if(base)return
  const high=b.levels===7
  if(high||side===8||side===0||side===9)ground76(g,b,e,side,w,s,face,detail)
  course(face,w,7,stone,L,.416,.053,.843)
  flats(b,e,side,w,s,face,detail)
  if(detail&&high&&side===9)caption(venueWall(g,b,detail,e),L-1.865,3.493,.19,1.781,.349,'СОВЕТСКАЯ 28А','#304678','#fff8ee')
  s.box(roof,L*.5,H-.055,.051,L,.136,.277)
}

function ground76(g,b,e,side,w,s,face,detail){
  const L=e.length,v=venueWall(g,b,detail,e)
  course(face,w,0,0x864330,L,2.073,.022,3.876)
  for(const y of [.842,1.391,1.946,2.513,3.068,3.614]){
    s.rect(sand,L*.5,y,.04,L,.067)
    if(detail)s.rect(sand,L*.5,y+.101,.04,L,.037)
  }
  const front=side===9&&b.levels===7
  if(!front&&side!==8&&side!==0)return
  const windows=front?9:3,step=(L-1.026)/windows
  const doors=b.doors.filter(d=>!d.porch).map(d=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx)
  for(let j=0;j<windows;j++){
    const u=.513+step*(j+.5)
    if(doors.some(x=>Math.abs(x-u)<step*.5+2.01))continue
    const a=step*.61
    s.rect(frame,u,1.937,.077,a+.155,2.116)
    s.rect(0x456064,u,1.941,.091,a,1.986)
    if(detail){
      glint(v,u,1.941,.104,a,1.975,0x9eaca5)
      s.rect(frame,u,1.941,.123,.064,1.986)
      s.rect(frame,u,2.433,.124,a,.062)
      s.box(frame,u,.894,.12,a+.197,.092,.146)
    }
  }
}

export function pushkinFront76(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,H=b.h
  course(face,w,6,0xe0d5bd,L,H*.5,0,H)
  course(face,w,7,0x9b9587,L,.284,.026,.568)
  s.box(0xbcbab1,L*.5,H-.224,.093,L+.22,.432,.295)
  if(i===2)return
  if(detail){
    for(let k=1;k<L;k+=.57)s.rect(0xa6a090,k,H*.46,.017,.007,H*.899)
    for(let y=.581;y<H-.44;y+=.57)s.rect(0xbcb4a3,L*.5,y,.023,L,.012)
    for(const y of [.092,.172,.252,.334])s.rect(0x989893,L*.5,H-y,.245,L+.21,.034)
  }
  if(i===0){
    for(const side of [-1,1])for(let k=0;k<3;k++){
      const u=L*(.5+side*(.161+.12*k))
      glazing(w,s,face,u,1.958,L*.066,1.676,.052,42,detail)
      if(detail&&b.id===21052)for(let f=-3;f<=3;f++)s.rect(0x6a6560,u+.163*f,1.924,.149,.015,1.559)
    }
  }
}

export function pushkinEnd76(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length,H=b.h
  course(face,w,1,0xdbb461,L,H*.5,0,H)
  const span=L*.296
  for(const x of [L*.145,L*.5,L*.855])courseAt(x)
  function courseAt(x){
    face(w,1,0xb7ae9c,x,H*.5,.018,L*.074,H)
  }
  for(let k=1;k<b.levels;k++)for(const side of [-1,1]){
    const y=H-(b.levels-k)*2.921,u=L*(.5+side*.157)
    const seed=residenceSeed(b.id,i,side,k)
    face(w,1,0x948474,u,y+1.447,.024,span,2.868)
    glazing(w,s,face,u,y+1.308,span-.614,2.153,.076,seed,detail)
    glazing(w,s,face,L*(.5+side*.362),y+1.412,1.308,1.454,.073,seed+7,detail)
    s.box(0xc5b5a1,u,y-.022,.359,span+.139,.118,.817)
    const shut=b.id===13155&&side===1&&k%2===1
    if(shut)glazing(w,s,face,u,y+1.606,span-.111,2.291,.769,seed,detail)
    if((k+side)%3||shut)s.box(0xb78342,u,y+.536,.765,span-.058,.882,.042)
    for(const h of [.121,.976])s.box(0x49483e,u,y+h,.813,span,.037,.047)
    if(detail)for(let j=0;j<=16;j++)s.rect(0x474739,u+span*(j/16-.5),y+.527,.837,.026,.847)
  }
}
