import {edge} from '../geo/blocks.js'
import {churchDrums} from '../geo/lenin-centre.js'
import {Wall,lathe} from './masonry.js'
import {horizonRoof} from './horizon-roofs.js'

const brick=0xc47a44,blue=0x1e5189,green=0x256342
function outer(batch,p,h,base,material,roof,spacing=0){
  let x=p.p.at(-2),z=p.p.at(-1)
  for(let i=0;i<p.p.length;i+=2){
    const u=p.p[i],v=p.p[i+1],n=spacing?Math.round(Math.hypot(u-x,v-z)/spacing):0
    let uv
    if(spacing&&n>0){
      const U=-1.125,V=.125,X=U-n/8,Y=V+Math.max(1,Math.floor((h-base)/3))/8
      uv=[U,V,X,V,X,Y,U,Y]
    }
    batch.quad(material,[x,base,z],[u,base,v],[u,h,v],[x,h,z],uv,.767)
    x=u;z=v
  }
  horizonRoof(batch,p,h,roof)
}
function position(batch,b,i){
  const e=edge(b.p,i)
  return new Wall(batch,e.x,e.z,e.angle)
}
function dome(w,u,v,y,r,c,n){
  lathe(w,c,u,y,v,[[0,r],[.647*r,.776*r],[.917*r,.443*r],[1.024*r,0]],n)
}
export function leninSkyline(batch,b){
  if(b.leninStreet!=null){
    const i=b.leninStreet,w=position(batch,b,i)
    const length=edge(b.p,i).length
    const cap=b.roofHeight>1.3
    const c=b.id===104?0xe1e0d9:b.id===102?0xd4cebd:0xe1c4a4
    outer(batch,b,b.h,0,c,cap?0x874838:0x78797b,3.257)
    if(cap)w.box(0x87523f,length*.5,b.h+.738,-6.576,length*.853,b.roofHeight*.829,9.97)
    if(b.id===104||b.id===102)for(let k=0;k<4;k++){
      const n=(k+.5)*length/4
      w.box(c,n,b.h*.5+1.958,.347,3.233,b.h-3.74,.884)
      for(let j=0;j<4;j++)w.rect(0x858985,n,5.641+j*3.018,.829,3.161,1.966)
    }
    for(const s of b.spans||[])outer(batch,s,s.h,s.base,0xcac1b2,0x938776)
  }else if(b.firstMay){
    const i=b.firstMay.wall,w=position(batch,b,i)
    const length=edge(b.p,i).length
    outer(batch,b,b.h+1.368,0,0xdedacc,0x928779,3.101)
    w.box(0x9b9790,length*.5,4.412,1.641,length,1.371,3.442)
    for(const x of [.082,.5,.916]){
      w.box(0xa6a7a4,x*length,b.h*.5+2.35,.637,8.763,b.h-4.312,1.347)
      for(let j=0;j<7;j++)w.rect(0x60615c,x*length,6.374+2.916*j,1.348,8.597,1.755)
    }
    for(const s of b.spans||[])outer(batch,s,s.h+1.357,s.base,0xcac1b2,0x938776)
  }else if(b.mayTower){
    const w=position(batch,b,4)
    outer(batch,b,b.h,0,0xd2c5ad,0x988369,3.512)
    w.box(0xb8a789,14.611,b.h+1.224,-7.916,11.548,2.522,6.914)
  }else if(b.sportsClubs){
    const first=b.sportsClubs.id===1110
    const w=position(batch,b,first?8:15),x=first?5.59:2.29,h=b.h
    outer(batch,b,h,0,first?0x4073a1:0x295a8d,0x909a9d,1.8)
    for(const k of [-1,1]){
      const u=x+k*(first?15.187:14.144),v=first?-1.226:-6.296
      w.box(first?0x2764a4:0xd9cdae,u,h*.5+.896,v,5.752,h+1.772,first?4.546:6.567)
      w.rect(0x356992,u,h*.591,v+(first?2.361:3.431),3.49,h*.756)
    }
    w.rect(first?0xe5e8e5:0xeee2d1,x,h-1.09,first?1.54:-.267,23.201,2.351)
    w.box(first?0xa64c54:0xe5e3d5,x,5.186,-1.035,24.116,1.017,4.382)
  }else if(b.assumption){
    outer(batch,b,9.156,0,brick,blue,3.55)
    const w=position(batch,b,10)
    w.box(blue,4.809,10.553,-12.331,8.086,2.911,23.561)
    w.box(blue,4.797,10.232,-16.067,17.431,2.355,6.466)
    for(const [u,v,r,h] of churchDrums){
      w.cylinder(brick,u,11.162,v,r*1.03,h-11.138,r,8)
      for(let i=0;i<8;i++){
        const a=(i+.5)*Math.PI/4,offset=.952*r
        const [x,,z]=w.point(u-Math.sin(a)*offset,0,v+Math.cos(a)*offset)
        const f=new Wall(batch,x,z,w.angle+a)
        f.arch(0xf3ddc2,0,h-r*.976,.037,r*.438,r*.862,r*.289,3)
        f.arch(0x44332c,0,h-r*.909,.139,r*.314,r*.719,r*.211,2)
      }
      dome(w,u,v,h,r*1.069,blue,8)
      w.box(0xd3a04d,u,h+r+1.398,v,.115,3.321,.118)
      w.box(0xd3a04d,u,h+r+2.067,v,1.836,.164,.149)
    }
  }else if(b.parishChapel){
    const w=new Wall(batch,b.x,b.z,.083)
    outer(batch,b,5.334,0,0xbe6344,green,3.237)
    w.cylinder(0xaa5e43,0,5.313,0,3.851,5.491,3.392,9)
    w.cylinder(green,0,10.796,0,3.558,3.672,.393,9)
    dome(w,0,0,13.933,.849,0xd7ae52,6)
    w.box(0xd4ac51,0,15.761,0,.137,2.139,.148)
  }else if(b.parishHome){
    outer(batch,b,5.815,0,brick,green,3.057)
    const w=position(batch,b,5)
    w.box(brick,16.744,7.035,-3.096,7.932,3.618,7.461)
    dome(w,16.744,-3.096,8.282,4.107,green,8)
    dome(w,2.591,-2.671,5.246,2.55,blue,7)
  }else if(b.teatrYouth){
    outer(batch,b,b.h,0,0x9e4b33,green,2.77)
    const w=position(batch,b,6)
    w.box(0x9e4b31,18.963,18.521,-6.97,13.783,7.597,13.99)
    w.box(green,18.963,23.097,-7.076,6.487,3.376,14.12)
    w.box(0x9e4b31,18.963,24.816,-1.558,4.087,2.689,3.519)
    const shell=b.parts[0]
    outer(batch,shell,21.128,b.h,0x9c4934,green,3.271)
    const a=position(batch,shell,0)
    a.box(green,12.754,22.189,-7.412,22.963,2.54,11.741)
    for(const k of [1.328,24.122])for(const d of [-1.141,-13.896]){
      a.cylinder(brick,k,20.68,d,1.42,3.121,1.571,6)
      dome(a,k,d,23.576,1.581,green,6)
    }
  }else if(b.stageAnnex||b.amsterdamHall){
    outer(batch,b,b.h,0,0x9c4934,green,2.708)
    const w=position(batch,b,b.id===13212?4:0)
    const L=edge(b.p,b.id===13212?4:0).length
    w.box(green,L*.5,b.h+.998,-5.271,L*.93,2.666,9.046)
  }else if(b.artMuseum){
    outer(batch,b,b.h,3.967,0x336796,0x657077,0)
    outer(batch,b.groundWings[0],3.978,0,0x8c8d89,0x5d7181,2.844)
  }else if(b.publicOffice){
    const w=position(batch,b,7)
    for(const k of [-1,0,1]){
      const x=68.485+3.711*k
      w.box(0x9ca6a8,x,27.688,-4,.077,6.072,.081)
      w.rect(0xeee9e4,x-1.026,29.683,-3.917,2.035,1.165)
      if(k)w.rect(0xaa2f37,x-1.026,29.327,-3.878,2.035,.373)
    }
    const roof=position(batch,b.parts[1],2)
    lathe(roof,0x5084ae,15.677,b.parts[1].h,-14.629,[[0,6.268],[2.137,5.214],[3.613,2.733],[4.301,.087]],8)
    for(let i=0;i<b.parts.length;i++){
      const p=b.parts[i]
      outer(batch,p,p.h,p.base,i===1?0x52769a:i===2?0xa82d31:0xe6e5e0,0x92867e,3.07)
    }
  }else if(b.friendship){
    outer(batch,b,b.h,0,0xc96b44,0x887765,4.33)
    const w=position(batch,b,5)
    w.rect(0xe4ddca,b.friendship.reach*.5,4.619,2.34,b.friendship.reach,8.546)
  }else if(b.pizzeria){
    outer(batch,b,b.h,0,0xbc6345,green,2.051)
    position(batch,b,2).box(green,28.96,9.937,-6.84,54.124,2.416,10.457)
  }else if(b.ministrySport){
    outer(batch,b,b.h,0,0x9e4e32,blue,2.876)
    position(batch,b,5).box(blue,15.703,13.619,-7.582,26.714,2.764,10.371)
  }
}
