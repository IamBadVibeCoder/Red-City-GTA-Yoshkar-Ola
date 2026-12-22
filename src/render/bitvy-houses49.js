import {Wall} from './masonry.js'

const chalk=0xe6e1d6
function pane(s,u,y,w,detail){
  const h=1.49
  s.rect(0x463730,u,y,.051,w+.23,h+.27)
  s.rect(0x526265,u,y,.071,w,h)
  if(!detail)return
  for(const sign of [-1,1]){
    s.rect(chalk,u+sign*w*.5,y,.093,.092,h+.117)
    s.rect(chalk,u,y+sign*h*.5,.094,w+.166,.082)
  }
  s.rect(chalk,u,y,.095,.075,h)
  s.rect(chalk,u,y+.394,.096,w,.063)
  s.box(0xd0c8b7,u,y-.849,.109,w+.28,.069,.227)
}

function gates(s,n,L,detail){
  const iron=n===74?0x904635:0x743c31
  const width=Math.min(3.88,L*.51),u=L*.515
  s.rect(0x5e493a,u,1.244,.053,width+.14,2.477)
  if(n===74)s.rect(iron,L-.94,1.123,.059,1.14,2.17)
  for(const side of [-1,1]){
    const x=u+side*width*.251
    s.rect(iron,x,1.207,.065,width*.487,2.359)
    if(detail){
      s.rect(0x693c32,x,2.182,.091,width*.48,.08)
      s.rect(0x624437,u+side*.104,1.05,.094,.069,.216)
    }
  }
}

function pediment(s,x,y,d,w,h,color){
  const a=s.point(x-w*.5,y,d),b=s.point(x+w*.5,y,d),c=s.point(x,y+h,d)
  s.batch.quad(color,a,b,c,c)
}

function portico(s,x,detail){
  const base=0x9e8e75,trim=0xdeceb5
  s.box(0x67554a,x,1.51,.115,1.63,2.93,.208)
  s.box(base,x,3.54,.311,5.02,.512,.758)
  s.box(trim,x,3.89,.302,5.414,.213,.806)
  pediment(s,x,3.967,.702,5.339,1.238,trim)
  pediment(s,x,4.072,.719,4.422,.892,base)
  for(const side of [-1,1]){
    const u=x+side*2.013
    s.box(base,u,.427,.214,.753,.862,.491)
    s.cylinder(trim,u,.826,.252,.281,2.404,.214,9)
    if(detail){
      s.box(chalk,u,3.171,.258,.75,.152,.693)
      s.box(chalk,u,.87,.258,.66,.155,.616)
      s.box(0x8a6e53,x+side*.372,1.69,.236,.625,2.11,.048)
    }
  }
}

function dormer(s,x,y,d,detail){
  s.box(0xd8cdbb,x,y+.647,d-.847,1.992,1.245,1.83)
  pediment(s,x,y+1.251,d+.086,2.15,.82,0x735844)
  s.rect(0x44484a,x,y+.695,d+.094,1.267,.94)
  if(detail)s.rect(chalk,x,y+.701,d+.128,.065,.982)
}

export function bitvyWall(g,b,e,p,i,detail,face){
  const n=b.bitvy49,L=e.length,h=b.h,base=b.party?.[i]||0
  if(h<=base)return
  const a=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use('plain'),e.x,e.z,e.angle)
  const brick=n===74&&!b.garage49,tint=b.garage49?(n===74?0xba795a:0xd9cbb1):p.tint
  const tile=brick?0:b.garage49?1:p.tile
  const levels=base?1:b.levels,m=Math.max(1,Math.round(L/3.37))
  for(let k=0;k<levels;k++)for(let j=0;j<m;j++)
    face(a,tile,tint,(j+.5)*L/m,base+(k+.5)*(h-base)/levels,0,L/m,(h-base)/levels,k?1:.933)
  if(base)return
  face(a,7,0x807461,L*.5,.248,.019,L,.496)
  s.box(b.garage49?0x756d62:chalk,L*.5,h-.096,.057,L+.11,.167,.233)
  if(b.garage49){
    if(i===(n===74?0:3))gates(s,n,L,detail)
    return
  }
  const front=i===({61:2,63:3,70:2,72:0,74:1})[n]
  if(front&&n===70){
    portico(s,L*.51,detail)
    dormer(s,L*.51,h,-.205,detail)
    // The high chimney and cap are inset from the street edge.
    s.box(0xb2a894,L*.798,h+1.976,-4.58,1.242,4.084,1.227)
    s.box(0x685b51,L*.798,h+4.087,-4.58,1.513,.193,1.541)
  }
  if(front&&n===61)dormer(s,L*.5,h,-.304,detail)
  if(front&&n===74)pane(s,L*.5,h+1.123,1.45,detail)
  if(front&&n===72)pane(s,L*.5,h+.951,1.08,detail)
  if(L<3.8)return
  for(let j=0;j<m;j++){
    const u=(j+.5)*L/m
    if(front&&n===70&&Math.abs(u-L*.51)<3.406)continue
    for(let k=0;k<levels;k++)pane(s,u,1.938+k*3.13,n===74?1.58:1.291,detail)
  }
}
