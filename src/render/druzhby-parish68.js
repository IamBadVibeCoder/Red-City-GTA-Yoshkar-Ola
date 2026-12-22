import {side,face,sash} from './academic-base.js'
import {caption,doors,steps} from './venue-parts.js'
import {panel} from './retail-base.js'

const limestone=0xe1ceac,brick=0xd0a386,red=0xa55d49,iron=0x382f2a,white=0xf3efe7
const dark=0x473e35,glass=0xa1aaaa,ash=0x9a8d7e,ivory=0xe6e1d8
const sides=[-1,1]
function pediment(w,x,d,y,width,h,stone,cap,depth){
  const half=width*.5
  w.batch.quad(stone,w.point(x-half,y,d),w.point(x+half,y,d),
    w.point(x+.021,h+y,d),w.point(x-.021,h+y,d))
  for(const s of sides){
    const u=x+s*(half+.118),high=y+h+.154,low=y+.063
    w.batch.quad(cap,w.point(x,high,d+.063),w.point(u,low,d+.063),w.point(u,low-.161,d+.063),w.point(x,high-.161,d+.063))
    w.batch.quad(cap,w.point(x,high,d+.063),w.point(u,low,d+.063),w.point(u,low,d-depth),w.point(x,high,d-depth))
  }
}
function light(w,x,y,h,n,width=.99){
  const a=width*.5
  w.rect(red,x,y+.237,.171,width+.312,h+.844)
  sash(w,x,y,.197,width,h,n,0xa7adb1,true)
  const l=y+h*.5+.047
  w.batch.quad(0x756b61,w.point(x-a,l,.245),w.point(x+a,l,.245),w.point(x+.023,l+.535,.245),w.point(x-.023,l+.535,.245))
  if(w.detail){
    w.rect(white,x,y,.289,.059,h)
    w.rect(white,x,y-.234,.293,width,.051)
    for(const s of sides)w.bar(white,[x+s*a,l,.288],[x,l+.535,.288],.034)
  }
}
function porch(w){
  const u=w.len/2,d=w.b.doors.find(d=>d.id===1419)
  w.rect(iron,u,2.447,.066,1.665,2.381)
  doors(w,u,1.363,.1,1.561,2.242,0x44332b,0x322c28)
  if(d?.stairs)steps(w,u,d.stairs,true,ash)
  pediment(w,u,.159,3.575,1.803,.434,0x648187,white,.069)
  pediment(w,u,1.657,4.233,5.477,.943,ivory,iron,1.665)
  w.box(white,u,4.161,.796,5.49,.156,1.722)
  for(const s of sides){
    const p=u+s*2.444
    w.box(limestone,p,2.466,1.348,.37,3.414,.409)
    w.box(ash,p,.674,.744,.683,1.363,1.482)
    w.box(iron,p,1.882,.621,.043,.071,1.459)
    if(w.detail){
      w.rect(0x602822,u+s*1.292,2.966,.104,.572,.367)
      for(let j=0;j<7;j++)w.rect(ivory,u+s*1.29,3.091-.039*j,.111,j%3===0?.261:.442,.018)
      for(let j=0;j<6;j++)w.box(dark,p,1.689,j*.191,.026,.642,.028)
    }
  }
}
export function peaceChurch(g,b,detail){
  const {p}=b
  g.use('plain').horizontal(0x776659,{p:[...p.slice(0,8),...p.slice(12)]},8.48)
  for(let i=0;i<12;i++){
    const w=side(g,b,detail,p,i),x=w.len*.5
    const base=i===4||i===3||i===5?4.186:8.544
    face(w,limestone,x,base*.5,.014,w.len+.02,base,2,.92)
    w.box(ash,x,.37,.025,w.len+.012,.733,.098)
    if(i===4){
      porch(w)
      continue
    }
    if(i===3||i===5)continue
    w.box(iron,x,base-.077,.017,w.len+.078,.161,.242)
    if(i===2||i===6){
      for(const v of [x-1.752,x+1.663]){
        light(w,v,5.292,2.173,i+6)
        sash(w,v,2.511,.135,.978,1.366,9,glass)
        w.rect(red,v,3.681,.136,1.215,.822)
      }
    }else if(i===1||i===7||i===9||i===11){
      const n=Math.floor(w.len/3.519)
      for(let j=0;j<n;j++){
        const u=(j+.5)*w.len/n
        light(w,u,4.733,3.636,i+j,1.276)
        sash(w,u,1.328,.134,1.154,.704,j,glass)
      }
    }
  }
  // Extend the front wall across the recessed vestibule. Its low roof
  // tucks below the cross, in front of the taller roof of the nave.
  const projected=[...p.slice(4,6),...p.slice(14,16),...p.slice(16,18),...p.slice(2,4)]
  const f=side(g,b,detail,projected,0),x=f.len*.5
  face(f,limestone,x,6.354,.014,6.17,4.377,2,.937)
  pediment(f,x,.141,8.477,f.len,3.661,limestone,iron,7.828)
  for(const [w,h,y] of [[.364,4.414,7.827],[2.566,.346,8.817]]){
    f.box(0x715342,x+.153,y-.042,.211,w+.076,h+.085,.144)
    f.box(white,x,y,.344,w,h,.277)
  }
  for(const s of sides){
    f.box(red,x+s*4.449,9.122,-4.426,.693,1.792,.842)
    f.box(iron,x+s*4.449,10.06,-4.426,.819,.105,.967)
  }
  const r=side(g,b,detail,p,10)
  pediment(r,r.len*.5,.145,8.482,r.len,3.657,limestone,iron,15.419)
  for(let j=0;j<3;j++)light(r,r.len*(j+.5)/3,4.357,3.978,j,1.27)
}
export function station88(g,b,detail){
  g.use('plain').horizontal(0xa6a39d,b,3.914)
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),x=w.len*.5
    w.box(white,x,1.926,.005,w.len+.074,3.868,.09)
    w.box(ash,x,.198,.064,w.len+.095,.403,.108)
    w.box(0x008052,x,3.292,.063,w.len+.226,.746,.247)
    w.box(0xbcda48,x,3.695,.068,w.len+.219,.104,.245)
    w.box(white,x,3.868,.066,w.len+.234,.242,.257)
    if(i!==3)continue
    for(let j=0;j<8;j++){
      const u=3.155+j*.829
      panel(w,8+j,u,1.577,.091,.8,2.098,glass)
      w.box(ivory,u+.414,1.577,.109,.066,2.202,.146)
    }
    w.rect(dark,1.836,1.174,.081,1.616,2.345)
    doors(w,1.836,.009,.139,1.494,2.252,white,glass)
    w.box(white,5.369,2.681,.291,8.937,.137,.612)
    w.box(white,5.36,.129,.071,7.621,.226,.173)
    if(!detail)continue
    caption(w,7.584,3.543,.209,3.818,.621,'ТАТНЕФТЬ','#f3efe3','#007750')
    caption(w,1.84,2.34,.213,1.335,.192,'24 ЧАСА','#f3f1df','#147453')
  }
}
