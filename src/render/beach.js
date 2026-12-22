import {tower,towerAt,towerPosts,towerStair} from '../geo/beach.js'
import {Wall} from './masonry.js'

const blue=0x284781,edge=0x446abb,red=0xb33337,white=0xece7dd
const ring=Math.PI*2
function at(t,y,r){
  const q=towerAt(t,r)
  return [q.x,y,q.z]
}
function terrace(out,a,b,h,k,r1,r2,c,depth){
  out.quad(c,at(a,h,r1),at(a,h,r2),at(b,k,r2),at(b,k,r1))
  out.quad(0x41536d,at(a,h-depth,r1),at(b,k-depth,r1),at(b,k-depth,r2),at(a,h-depth,r2))
  for(const d of [r1,r2]){
    out.quad(blue,at(a,h,d),at(b,k,d),at(b,k-depth,d),at(a,h-depth,d))
  }
}
function guard(out,a,b,r,H,K,detail,full){
  function bar(c,h,w){
    out.quad(c,at(a,H+h-w,r),at(b,K+h-w,r),at(b,K+h,r),at(a,H+h,r))
    if(w>.037)out.quad(c,at(a,H+h,r-.031),at(b,K+h,r-.031),at(b,K+h,r+.031),at(a,H+h,r+.031))
  }
  if(full)out.quad(white,at(a,H,r),at(b,K,r),at(b,K+.674,r),at(a,H+.674,r))
  bar(full?red:blue,1.091,.055)
  if(detail){
    for(let i=full?4:1;i<=5;i++)bar(red,.149+i*.157,.018)
    if(full)bar(blue,.681,.03)
  }
}
function office(out,detail){
  const {x,z,top}=tower
  const n=detail?32:16
  const col=(color,y,r,h,upper=r)=>out.cylinder(color,x,y,z,r,h,upper,n,0)
  col(blue,2.822,1.825,.16)
  col(0xffffff,2.98,1.746,3.187)
  col(blue,top-.12,1.846,.142)
  for(const p of towerPosts){
    out.cylinder(blue,p.x,-.094,p.z,.159,9.382,.159,detail?9:5,0)
    out.cylinder(edge,p.x,-.13,p.z,.232,.36,.225,7,0)
    if(detail)for(const y of [2.717,6.248,8.936])out.cylinder(0x29467a,p.x,y,p.z,.203,.157,.203,7,0)
  }
  if(detail)for(let i=0;i<8;i++){
    const a=ring*i/8,f=new Wall(out,x,z,a,1.722)
    f.ring(0x3162a3,0,5.229,.042,.298,0,16)
    f.ring(0xcbd6de,0,5.229,.053,.259,0,16)
    f.ring(0x233d4d,0,5.229,.063,.224,0,16)
    f.ring(0x638497,-.019,5.261,.068,.181,0,9,.48,2.67)
  }
  col(blue,9.097,2.836,.08)
  col(white,9.174,2.872,.05)
  for(let i=0;i<(detail?6:3);i++){
    const n=detail?6:3,a=i*Math.PI/(n*2),b=(i+1)*Math.PI/(n*2)
    col(red,9.218+.761*Math.sin(a),2.784*Math.cos(a),.761*(Math.sin(b)-Math.sin(a)),2.784*Math.cos(b))
  }
  if(detail){
    const f=new Wall(out,x,z,0)
    for(let j=0;j<12;j++){
      const a=j*ring/12
      f.bar(0x544e42,[0,9.099,0],[Math.cos(a)*2.799,9.099,Math.sin(a)*2.799],.035,3)
    }
    for(let j=0;j<16;j++){
      const a=j*ring/16,b=(j+1)*ring/16
      guard(out,a,b,1.833,7.931,7.931,false,false)
    }
  }
}

export function beachTower(g,b,detail){
  const out=g.use('plain'),{inner,outer,first,second,last,exit,steps,top}=tower
  beachShade(out,b,detail)
  office(out,detail)
  for(const [a,d,n,flat] of [[0,first,steps,false],[first,second,4,true],[second,last,steps,false],[last,exit,9,true]]){
    for(let j=0;j<n;j++){
      const t=a+j*(d-a)/n,u=a+(j+1)*(d-a)/n
      const y=towerStair(t)+.022,h=towerStair(u)+.022
      if(flat||!detail)terrace(out,t,u,y,h,inner-.027,outer,flat?0xadb9c4:0x808d98,.168)
      else{
        const k=(y+h)*.5
        terrace(out,t,u,k,k,inner-.02,outer,j%2?0xa4a8ae:0xbcbeba,.184)
        for(const v of [outer+.002,inner-.022])
          out.quad(blue,at(t,y+.064,v),at(u,h+.064,v),at(u,h-.127,v),at(t,y-.127,v))
      }
      for(const r of t>=last?[outer]:[inner,outer]){
        guard(out,t,u,r,y,h,detail,false)
        if(j%3===0)out.cylinder(blue,...at(t,y-.123,r),.039,1.251,.039,4)
      }
    }
  }
  out.quad(blue,at(exit,top,inner),at(exit,top,outer),at(exit,top+1.09,outer),at(exit,top+1.09,inner))
  for(const r of [inner,outer])out.cylinder(blue,...at(exit,top-.095,r),.053,1.192,.053,5)
  const n=detail?37:16
  for(let i=0;i<n;i++){
    const a=exit+(ring+last-exit)*i/n,u=exit+(ring+last-exit)*(i+1)/n
    guard(out,a,u,inner,top+.011,top+.011,detail,true)
    if(i%3===0||i===n-1)out.cylinder(blue,...at(a,top,inner),.032,1.104,.032,5)
  }
}


function beachShade(out,b,detail){
  for(const p of b.shades){
    const f=new Wall(out,p.x,p.z,p.angle)
    f.cylinder(0x9d4837,0,-.116,0,.056,2.434,.048,detail?7:4)
    if(detail)f.cylinder(0x713823,0,1.987,0,.084,.173,.129,6)
    for(let i=0;i<4;i++){
      const g=new Wall(out,p.x,p.z,p.angle+i*Math.PI/2)
      const c=[0x2353ad,0x285dbc,0x274fa3,0x2556b4][i]
      const peak=g.point(0,2.994,0)
      out.quad(c,g.point(-1.351,2.157,1.351),g.point(1.351,2.157,1.351),peak,peak)
      if(!detail)continue
      g.rect(0x22407d,0,2.121,1.351,2.703,.072)
      g.bar(0x243b51,[0,2.1,0],[1.314,2.115,1.312],.033,3)
      for(let j=-4;j<5;j++){
        const x=j*.292,t=1-Math.abs(x)/1.351
        const stripe=(u,k)=>g.point(u,2.163+.835*k,1.351*(1-k))
        out.quad(0x315fb2,stripe(x-.025,0),stripe(x+.025,0),
          stripe(x+.017,t*.955),stripe(x-.017,t*.955))
      }
    }
  }
  for(const {a,b:end,len,dx,dz} of b.screens){
    const f=new Wall(out,(a.x+end.x)*.5,(a.z+end.z)*.5,Math.atan2(dz,dx))
    f.box(0x453e37,0,1.214,0,len,1.72,.053)
    f.box(0x292f33,-len*.5,1.039,0,.077,2.195,.077)
    if(!detail)continue
    for(let i=0;i<9;i++){
      f.box([0x604c40,0x705543,0x6a5043,0x735547][i%4],0,.465+i*.186,0,len-.092,.176,.066)
    }
    f.box(0x403b39,0,2.078,0,len,.051,.081)
  }
}
