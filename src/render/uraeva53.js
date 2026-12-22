import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {bays,course} from './grade-bands52.js'

const sand=0xe0b75f,red=0xc46850,linen=0xefe3cd,coffee=0x814135
function pane(w,s,face,u,y,width,height,seed,detail){
  if(detail)s.rect(0x795b46,u,y,.036,width+.16,height+.153)
  face(w,20+seed%9,linen,u,y,.046,width,height,.966,seed)
  if(detail)s.box(linen,u,y-height*.5-.025,.082,width+.18,.067,.137)
}

// Brick spandrels sit between the long strips of glazing. Glass units are
// narrower than wall bays and share the same light schedule at both LODs.
function loggia(w,s,face,u,y,width,rise,seed,detail,brick){
  const pale=seed%13===0,panel=pale?0xddceb0:brick
  const depth=detail?.458:.263,glass=rise*.554,base=rise*.36
  const top=rise-glass-base,gy=y+(.5*rise-top-.5*glass)
  const open=seed%23===0
  s.box(panel,u,y+(base-rise)*.5,depth*.487,width,base,depth)
  s.box(linen,u,y+(rise-top)*.5,depth*.487,width,top,depth)
  s.rect(open?0x372f2e:0x695a4c,u,gy,open?.029:depth*.98,width,glass)
  const n=detail?Math.max(3,Math.round(width/1.26)):2
  if(!open){
    for(let k=0;k<n;k++)face(w,21+(seed+k)%5,pale?linen:0xd9d8d1,
      u+width*((k+.5)/n-.5),gy,depth,width/n-.033,glass-.04,.935,seed)
  }else{
    face(w,24,linen,u,gy,.044,width*.46,glass,.612,seed)
  }
  if(detail){
    s.box(linen,u,gy-glass*.5,depth+.003,width+.055,.087,.148)
    for(const dir of [-1,1])s.box(panel,u+dir*(width*.5-.045),gy,depth*.5,.108,glass,.984*depth)
  }
}

function end(w,s,face,e,h,detail){
  const l=e.length,levels=9
  bays(l,(u,a)=>{
    for(let j=0;j<levels;j++)face(w,0,j>6?red:sand,u,h*(j+.5)/levels,0,a,h/levels)
  })
  for(const u of [l*.225,l*.775]){
    s.rect(red,u,h*.5,.02,l*.222,h)
    if(detail)for(let y=2.2;y<h;y+=2.349)s.rect(sand,u,y,.026,l*.222,.096)
  }
  course(face,w,7,coffee,l,.426,.034,.852)
}

function avenue(b,w,s,face,L,i,detail){
  const step=L/6,base=.739,rise=(b.h-base)/9
  // The one-storey wings of the shops cover both corners facing the boulevard.
  for(let j=0;j<6;j++){
    const c=step*(j+.5),colors=[red,sand,sand,red]
    for(let k=0;k<9;k++){
      const y=base+(k+.5)*rise
      for(let m=0;m<4;m++){
        const balcony=m===0||m===3,u=c+step*[-.345,-.095,.095,.345][m]
        const width=step*(balcony?.31:.19)
        face(w,0,k>6?red:colors[m],u,y,0,width,rise)
        if(k===0&&(u<35.3||u>L-36.1))continue
        const seed=residenceSeed(b.id,i,j*4+m,k)
        if(balcony)loggia(w,s,face,u,y,width-.107,rise,seed,detail,
          (k>6?m===0:m===3)?red:sand)
        else if(k||Math.abs(u-49.84)>2)pane(w,s,face,u,y,1.545,1.485,seed,detail)
      }
    }
    if(detail){
      s.box(linen,c,3.664,.073,step,.127,.144)
      s.box(linen,c,b.h-.157,.16,step,.223,.348)
      for(const dir of [-1,1])s.rect(0xf1cd87,c+dir*step*.187,b.h*.5,.031,.173,b.h)
    }
  }
  // An unnumbered recess lies between the two low shopping wings.
  s.rect(0x4e3430,49.84,1.437,.067,1.919,2.874)
  s.box(0x89654b,49.84,2.977,.468,2.528,.163,.918)
}

function court(b,w,s,face,L,i,detail){
  const base=.658,rise=(b.h-base)/9
  const doors=b.porches.slice().sort((a,z)=>a.u-z.u)
  for(const [j,p]of doors.entries()){
    const a=j?(doors[j-1].u+p.u)*.5:0,end=j+1<doors.length?(p.u+doors[j+1].u)*.5:L
    const width=3.63
    for(let k=0;k<9;k++){
      const y=base+rise*(k+.5)
      face(w,0,k>6?sand:red,p.u,y,0,width,rise)
      if(k>0)pane(w,s,face,p.u,y-.794,1.384,1.506,residenceSeed(b.id,i,10*j,k),detail)
      for(const dir of [-1,1]){
        const n=(dir===1?end-p.u:p.u-a)-width*.5
        for(let m=0;m<2;m++){
          const u=p.u+dir*(width*.5+n*(.25+.5*m)),color=k>6?red:sand
          const seed=residenceSeed(b.id,i,j*10+4+dir*(m+1),k)
          face(w,0,color,u,y,0,n*.5,rise)
          if(m&&(!j&&dir===-1||j===5&&dir===1))
            loggia(w,s,face,u,y,n*.5-.138,rise,seed,detail,k>6?sand:red)
          else pane(w,s,face,u,y,1.964,1.57,seed,detail)
        }
      }
    }
    if(detail){
      for(const d of [-1,1])s.box(0x9a4939,p.u+d*1.776,b.h*.5,.092,.146,b.h,.168)
      s.box(linen,p.u,b.h-.086,.12,3.783,.27,.374)
    }
  }
}

export function uraevaElevation(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const L=e.length
  if(i===1)court(b,w,s,face,L,i,detail)
  else if(i===3)avenue(b,w,s,face,L,i,detail)
  else return end(w,s,face,e,b.h,detail)
  const h=i===1?.658:.739
  course(face,w,7,coffee,L,h*.5,.022,h)
  if(detail)bays(L,(u,l)=>{
    s.box(0xcbb489,u,h,.071,l,.098,.175)
    s.box(0xd8d1c5,u,b.h-.117,.208,l,.177,.481)
  })
}

// Upper part of the end wall opposite the narrow passage between 7 and 7A.
function endSeven(b,w,s,face,L,detail){
  const center=.53*L,base=4.347
  course(face,w,0,0xad5b43,L,.5*base,0,base)
  const rise=(b.h-base)/8
  for(let j=0;j<8;j++){
    const y=base+(j+.5)*rise
    for(const [x,width,c] of [[.094,.188,sand],[.27,.164,0xe3e1d9],[.374,.044,red],[.636,.48,0xe3e1d9],[.938,.124,sand]])
      face(w,1,c,x*L,y,0,width*L,rise)
    s.rect(red,.41*L,y,.019,.194,rise)
  }
  for(const [y,c] of [[4.13,linen],[4.56,red],[4.91,sand],[5.16,red],[b.h-.213,red]])
    bays(L,(u,l)=>s.rect(c,u,y,.037,l,.182))
  if(detail){
    s.box(0x7d877f,center,2.067,.064,1.187,.884,.193)
    for(let i=0;i<5;i++)s.rect(0x373f3d,center,1.843+.113*i,.173,.916,.054)
  }
}

// The main facade of no. 3 uses the boulevard renderer. The customer
// entrance at 44.38 m remains free below the third glazed stack.
export function uraevaThree(f,height,windowFrame){
  const {brick:w,stone:t,solid:s,length:L}=f
  const width=L/6,base=.672,rise=(height-base)/11
  bays(L,(u,l)=>{
    t.rect(0x9c5847,u,.5*base,0,l,base)
    w.rect(0xb9ae99,u,(base+height)*.5,0,l,height-base)
  })
  for(let j=0;j<6;j++){
    const left=j*width,c=left+width*.5,wide=.417*width
    for(let k=0;k<11;k++){
      const y=base+rise*(k+.5)
      for(const dir of [-1,1]){
        const u=c+dir*width*.353
        windowFrame(f,u,y,.042,dir>0?1.664:1.946,1.496,k===0)
        s.rect(0x877966,u,y-.46*rise,.032,width*.288,.043)
        s.rect(0x94897c,u+dir*.145*width,y,.029,.036,rise)
      }
      if(!k&&j===2)continue
      const d=.438,band=y-.334*rise
      s.box(0xdcd9cc,c,y,.212,wide,rise,.423)
      for(const dir of [-1,1])
        windowFrame(f,c+dir*wide*.246,y+.347,d,wide*.482,1.667,k===0)
      s.rect(0xf0eee4,c,band,d,wide,.333*rise)
      const color=j<2?0xc57153:0xd9b65f
      s.ring(color,c,band-rise*.151,d+.017,wide*.214,0,9,0,Math.PI,.541)
      s.box(linen,c,band+.527,d+.026,wide+.038,.068,.139)
    }
  }
}

function streetWing(b,w,s,face,L,detail){
  const west=b.id===19125,accent=west?0xc23628:0x9d6652
  course(face,w,5,0xc3b8a8,L,b.h*.5,0,b.h)
  const n=Math.round(L/2.664)
  for(let j=0;j<n;j++){
    const width=L/n,u=width*(j+.5)
    if(!west&&u>L-5.3)continue
    s.rect(0x544d42,u,1.69,.048,width-.147,2.386)
    face(w,22+j%5,0xc0bbb0,u,1.697,.057,width-.272,2.24,.829)
    if(detail){
      s.rect(0xd0c7ae,u,1.691,.069,.061,2.234)
      s.rect(0xd0c7ae,u,2.327,.069,width-.193,.062)
    }
  }
  bays(L,(x,width)=>{
    s.box(0x786559,x,.235,.12,width,.47,.252)
    s.box(accent,x,b.h-.324,.262,width,.661,.556)
    if(detail)s.box(0x7d6b5b,x,b.h+.019,.252,width,.061,.604)
  })
}

export function uraevaStreet(g,b,e,i,detail,face){
  const fn=b.id===13185&&i===2?endSeven:
    (b.id===19125||b.id===19126)&&i===5?streetWing:null
  if(!fn)return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  fn(b,w,s,face,e.length,detail)
  return true
}
