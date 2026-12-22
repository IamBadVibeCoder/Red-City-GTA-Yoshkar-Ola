import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {caption,venueWall,glint} from './venue-parts.js'

const white=0xece9df,grey=0x8e9295,silver=0xbebdb5,blue=0x355d7d,ink=0x393133
const colours=[0xbea051,0x985140,0xe5cc8d,0xc0ad8e,0x9b4835,0xb64c43,0xf5eedf,0x335991,0x75a859]

export function stall71(g,b,detail){
  const press=b.stall71===1
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e),L=e.length,u=L/2
    w.rect(press?0xd4cfc3:0xb5b7b2,u,b.h/2,.006,L,b.h)
    w.box(0x646263,u,.103,.015,L+.047,.206,.059)
    w.box(white,.057,b.h/2,.012,.124,b.h,.074)
    if(i===2){
      if(!press){
        w.rect(0x848682,u*.587,1.169,.043,1.031,2.038)
        w.box(ink,u*.587-.343,1.223,.084,.032,.17,.061)
      }
      if(detail)for(let t=.278;t<L;t+=.258)w.rect(grey,t,1.227,.028,.014,2.098)
    }
    if(press)pressWall(w,L,i)
    else if(!i)counter(w,L-1.026,u,false)
  }
  g.use('plain').horizontal(0x7d7e7b,b,b.h+.006)
  if(!press)shelter(g,detail)
}

function counter(w,width,u,papers){
  const y=papers?1.196:1.393,h=papers?1.603:1.492
  w.rect(white,u,y,.045,width+.168,h+.16)
  glint(w,u,y,.072,width,h,papers?0x444642:0x43433b)
  if(papers){
    const mid=u+width*.163
    w.box(white,mid,y,.109,.047,h,.069)
    w.box(silver,u,y-h*.5,.087,width+.147,.058,.108)
  }else{
    w.box(white,u,y,.114,.081,h,.076)
    w.box(white,u,y+.37,.117,width,.064,.109)
    w.box(0x777570,u,y-h*.5,.144,width+.229,.07,.319)
  }
  if(!w.detail)return
  const rows=papers?3:4,cols=Math.max(2,Math.round(width/(papers?.26:.231)))
  for(let j=0;j<rows;j++){
    const v=y-h*.5+(j+.5)*h/rows
    for(let k=0;k<cols;k++){
      const x=u+width*((k+.5)/cols-.5)
      if(!papers&&Math.abs(x-u)<.42&&j>0&&j<3)continue
      const color=colours[(k*7+j*3+(papers?0:4))%(papers?9:5)]
      w.rect(color,x,v-.023,.085,width/cols*.859,h/rows*.647)
      if(papers)w.rect(0xf0edde,x,v+.078,.096,width/cols*.719,.071)
    }
    w.box(grey,u,v-h/rows*.481,.109,width,.027,.063)
  }
}

function pressWall(w,L,i){
  const u=L/2
  w.box(white,u,2.588,.059,L+.232,.585,.242)
  w.box(0x565154,u,2.239,.078,L+.271,.086,.238)
  if(w.detail)for(let x=.047;x<L;x+=.104)w.rect(0xbabbb9,x,2.595,.193,.023,.55)
  if(i===0){
    counter(w,L*.357,L*.226,true)
    counter(w,L*.266,L*.816,true)
    const x=u+.181
    w.box(white,x,1.141,.089,.924,2.126,.077)
    glint(w,x,1.367,.152,.8,1.416,0x565650)
    w.rect(0x7c786d,x,.386,.134,.799,.428)
    w.box(ink,x-.343,1.109,.187,.032,.198,.066)
    w.ring(0x566898,u,2.624,.215,.673,0,20,0,Math.PI*2,.44)
    w.ring(0xefe9e1,u,2.624,.221,.622,0,20,0,Math.PI*2,.42)
    if(w.detail)caption(w,u,2.623,.232,1.073,.272,'ПРЕССА','#efe9e1','#933f3a')
  }else if(i!==2)counter(w,L-.482,u,true)
}

function shelter(g,detail){
  const f=g.world.sites.prokhorova71,w=new Wall(g.use(detail?'details':'plain'),f.x,f.z,f.angle)
  const {left,right,front,back}=f,mid=(left+right)*.5
  const a=17.913,b=26.374,c=(a+b)*.5
  const post=(u,v)=>w.box(grey,u,1.288,v,.084,2.576,.088)
  for(const u of [left,mid,right])post(u,back)
  for(const z of [back+.923,front])post(right,z)
  for(const v of [.364,1.124,2.332]){
    w.box(grey,mid,v,back,right-left,.061,.071)
    w.box(grey,right,v,(back+front)*.5,.068,.061,front-back)
  }
  const seat=right-left-1.034
  for(const x of [mid-1.127,mid+1.127]){
    w.box(0x495567,x,.224,back+.477,.113,.44,.49)
    w.box(0x495567,x,.715,back+.269,.093,.779,.098)
  }
  for(const k of [-1,0,1]){
    w.box(0x8f7358,mid,.461,back+.477+k*.151,seat,.064,.142)
    w.box(0x8f7358,mid,.896+k*.13,back+.257,seat,.116,.077)
  }
  const arc=i=>[2.571+.711*(1-i*i),26.7445+i*1.4225]
  const N=detail?16:6
  for(let k=0;k<N;k++){
    const p=arc(k*2/N-1),q=arc((k+1)*2/N-1)
    w.batch.quad(k>N*.57?0x5c88a5:0x42658a,w.point(a,...q),w.point(b,...q),w.point(b,...p),w.point(a,...p))
    for(const x of detail?[a,a+2.118,left,mid,b]:[a,b])w.bar(blue,[x,...p],[x,...q],.041,5)
  }
  for(const d of [25.322,28.167])w.box(silver,c,2.576,d,b-a+.146,.089,.101)
  if(!detail)return
  w.box(white,right-.037,1.427,back+.588,.087,.982,.841)
  for(let j=0;j<7;j++)w.box(j?grey:blue,right-.095,1.837-.128*j,back+.578,.041,j?.035:.118,.715)
}
