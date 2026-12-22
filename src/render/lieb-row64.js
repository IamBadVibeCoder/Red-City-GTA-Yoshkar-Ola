import {edge} from '../geo/blocks.js'
import {venueWall,steps,glint,caption,doors} from './venue-parts.js'

const white=0xeeeae0,green=0x008740,grey=0x777975,steel=0x989d9a,coal=0x28272a
function pane(w,x,y,d,a,h,c=white,tint=0x4f605f){
  w.rect(0x534e49,x,y,d,a+.1,h+.1)
  w.rect(c,x,y,d+.016,a,h)
  if(w.detail){
    glint(w,x,y,d+.034,a-.112,h-.113,tint)
    w.rect(c,x-.16*a,y,d+.054,.062,h)
    w.rect(c,x+.17*a,y+.312*h,d+.054,.66*a,.056)
    w.box(white,x,y-.5*h,d+.058,a+.112,.05,.143)
  }else w.rect(tint,x,y,d+.035,a-.1,h-.1)
}
function five(w,x,y,d){
  w.ring(white,x,y,d,.443,0,24)
  w.ring(0xe12d18,x,y,d+.012,.407,0,24)
  w.ring(white,x,y-.096,d+.023,.205,.117,17,-2.61,2.42)
  w.rect(white,x-.12,y+.131,d+.024,.086,.18)
  w.rect(white,x+.005,y+.213,d+.024,.331,.074)
  w.ring(0x219451,x+.08,y+.307,d+.022,.153,0,9,0,Math.PI*2,.377)
}
function approach(w,door){
  const u=door.liebRow64.u,p=door.stairs,h=p.height,r=door.liebRamp
  const side=u+p.half,end=side+r.depth
  steps(w,u,p,false,0xcac0ad)
  const ramp=(x,d,y=0)=>w.point(x,h*(end-x)/r.depth+y,d)
  const a=.954-r.half,b=.954+r.half
  w.batch.quad(0x94948c,ramp(side,a),ramp(side,b),ramp(end,b),ramp(end,a))
  for(const d of [a,b])w.batch.quad(0x716f68,ramp(side,d),ramp(end,d),w.point(end,0,d),w.point(side,0,d))
  if(w.detail){
    for(const d of [a,b]){
      for(let j=0;j<=6;j++){
        const x=side+r.depth*j/6
        w.cylinder(steel,x,-.01,d,.023,h*(1-j/6)+.927,.022,5)
      }
      for(const y of [.123,.57,.918])w.bar(steel,[side,h+y,d],[end,y,d],.025)
    }
    for(const s of [-1,1]){
      const x=u+s*p.half
      for(const y of [.448,.723,.927]){
        if(s<0)w.bar(steel,[x,h+y,.043],[x,h+y,p.start],.023)
        w.bar(steel,[x,h+y,p.start],[x,y,p.depth],.024)
      }
      for(const v of [0,.5,1])w.cylinder(steel,x,h*(1-v),p.start+(p.depth-p.start)*v,.022,.937,.022,5)
    }
  }
  w.box(green,u,2.487,.073,2.664,4.24,.138)
  w.box(0x006a36,u,4.167,1.336,5.994,.131,2.81)
  w.box(green,u,4.677,1.277,6.018,1.006,2.937)
  for(const s of [-1,1]){
    w.cylinder(0x146b3c,u+s*2.52,0,2.328,.045,4.176,.046,8)
    if(w.detail)w.cylinder(0xfff1cc,u+s*1.225,4.074,1.433,.09,.032,.09,7)
  }
  five(w,u,4.699,2.76)
  doors(w,u,h,.178,1.337,2.241,0x939b95,0xb5cabc)
  if(!w.detail)return
  for(let i=1;i<6;i++)w.rect(0x007339,u+i-3,4.68,2.75,.012,.984)
  for(let i=0;i<5;i++)w.rect(0x137442,u,1.681+i*.5,.15,2.63,.011)
  caption(w,u-1.024,2.516,.181,.492,.389,'OZON','#2055ae')
  caption(w,u+1.031,2.371,.181,.514,.395,'8–22','#284033')
  caption(w,8.558,4.685,1.191,2.156,.539,'OZON','#006635','#eef9ff')
}
// Separate exterior mark for the toy shop in the shared vestibule.
function panda65(w,x,y,d){
  const black=0x242729,white=0xf8f8e9
  for(const k of [-1,1])w.ring(black,x+k*.182,y+.125,d,.093,0,10)
  w.ring(white,x,y,d+.013,.227,0,16)
  for(const k of [-1,1])w.ring(black,x+k*.086,y,d+.021,.055,0,8,0,Math.PI*2,1.42)
  w.ring(black,x,y-.096,d+.028,.035,0,6)
  const ink=['#146093','#e9582e','#fff779','#4073a8','#dc2127']
  for(let i=0;i<5;i++)caption(w,x+.416+i*.262,y,d,.264,.344,'ПАНДА'[i],'#00823d',ink[i])
}
function wing(w,i,L,H,site){
  w.rect(white,L/2,H/2,0,L,H)
  w.rect(0x878884,L/2,.447,.014,L,.894)
  if(i<7)return
  const band=H-.424
  w.box(0xdddcd5,L/2,band-.382,.504,L,.084,1.178)
  w.box(green,L/2,band,.992,L,.845,.352)
  if(w.detail){
    for(let j=1.44;j<L-.061;j+=1.44)w.rect(0x006434,j,band,1.172,.019,.841)
  }
  if(i===8){
    const x=site.side.liebRow64.u
    for(let j=0;j<16;j++){
      const u=7.108+j*3.22
      w.box(white,u-1.608,2.543,.083,.231,3.389,.232)
      if(j===5||Math.abs(u-x)<2.06)continue
      pane(w,u,2.879,.04,1.962,1.91)
      if(w.detail&&j<3){
        w.rect(0xc3c5b9,u+.334,2.709,.155,1.092,1.35)
        w.ring(j===0?0xc74828:0xd9a03b,u+.334,2.699,.164,.438,0,16)
        caption(w,u+.334,2.727,.171,.577,.308,['30','99','5'][j],j===0?'#b43d25':'#cd8727')
      }
    }
    for(let u=14.796;u<54.3;u+=12.88){
      w.box(0xb7bbb4,u,2.057,.154,.104,4.076,.099)
      if(w.detail)w.bar(0xc7c8c0,[u,3.68,.163],[u,4.248,.859],.06)
    }
    steps(w,x,site.side.stairs,true)
    doors(w,x,site.side.stairs.height,.138,1.253,2.284,white,0x778783,1)
    pane(w,x,3.498,.119,1.296,.503)
    approach(w,site.main)
    if(w.detail)panda65(w,14.01,band,1.205)
    five(w,20.651,band,1.201)
    if(w.detail)caption(w,23.169,band,1.198,3.987,.663,'Пятёрочка','#00823d')
  }else if(i===7){
    const x=site.endDoor.liebRow64.u
    steps(w,x,site.endDoor.stairs,false)
    doors(w,x,site.endDoor.stairs.height,.122,1.465,2.268,white,0x96948a,1)
    for(const u of [2.41,5.28,8.27,13.43,16.58,19.28])pane(w,u,2.837,.046,1.902,1.94)
    pane(w,x,2.999,.104,1.426,.474)
  }else{
    for(let x=2.04;x<L-1;x+=3.67)pane(w,x,2.877,.026,1.705,1.909)
  }
}
function bakery(w,i,L,H,d){
  const x=d.liebRow64.u,p=d.stairs,c=0xdbccb5
  w.rect(c,L/2,H/2,0,L,H)
  w.rect(0x746e63,L/2,.183,.017,L,.366)
  w.box(coal,L/2,H-.383,.134,L,.805,.318)
  if(i===4){
    const end=3.831,r=L-end
    w.box(0x903d26,end+r/2,2.059,.024,r,4.095,.079)
    if(w.detail){
      for(let j=end+.05;j<L;j+=.148)w.rect(0x682f23,j,1.726,.093,.027,3.431)
      for(let j=0;j<2;j++){
        const k=end+.938+1.559*j
        w.rect(0x232326,k,1.891,.126,1.335,1.874)
        w.rect(j?0x606d74:0x495849,k,1.891,.144,1.255,1.776)
        caption(w,k,2.366,.155,1.094,.364,j?'БУРГЕРЫ':'ГРИЛЬ',j?'#4d6067':'#343e38','#f5e1b9')
        w.ring(j?0xbf682a:0xbf914a,k,1.688,.159,.462,0,13,0,6.284,.7)
        w.rect(0x6b3b24,k,1.668,.173,.917,.143)
      }
      caption(w,L-1.55,3.607,.312,.724,.421,'24','#85341a','#ffd753')
    }
    for(const s of [-1,1])pane(w,x+s*1.116,1.694,.069,.852,2.489)
  }else{
    for(const j of [.889,2.294,3.438])pane(w,j,1.894,.034,.817,1.904)
    if(w.detail)for(let k=.176;k<L;k+=1.094)w.rect(0xb5a98e,k,1.823,.018,.016,2.971)
  }
  const span=i===4?3.805:L
  if(w.detail){
    caption(w,span/2,3.508,.317,span-.423,.576,i===3?'ПЕКАРНЯ   ХЛЕБНИЦА':'ХЛЕБНИЦА','#262329','#fff7e2')
    const n=Math.floor(span/.219),pitch=span/n
    for(let j=0;j<n;j++){
      const a=pitch*(j+.5),paint=j%2?0xf9eed5:0xc9ac7e
      w.rect(paint,a,2.969,.294,pitch,.288)
      w.ring(paint,a,2.823,.295,pitch*.5,0,6,Math.PI,Math.PI*2)
    }
  }
  steps(w,x,p,false,0xb1aba3)
  doors(w,x,p.height,.128,1.279,2.307,white,0x968c78,1)
}
function night(w,L,H,d){
  // The pointed black fascia is on the oblique corner, the bakery turns
  // onto the north wall. The two units have different cladding and lights.
  const x=d.liebRow64.u,y=d.stairs.height
  w.rect(0xe6e1d4,L/2,H/2,0,L,H)
  w.rect(0x483e33,L/2,.192,.017,L,.384)
  if(w.detail)for(let u=.093;u<L;u+=.119)w.rect(0xc8c4ba,u,1.912,.016,.018,3.281)
  pane(w,5.812,1.862,.114,1.883,1.866)
  pane(w,4.631,2.597,.102,.534,.622)
  steps(w,x,d.stairs,false,0x5c5148)
  doors(w,x,y,.169,1.543,2.169,white,0x717271)
  w.box(coal,x,3.337,.422,3.934,.542,.995)
  const a=w.point(x-1.967,3.604,.922),b=w.point(x+1.967,3.604,.922),c=w.point(x,4.198,.922)
  w.batch.quad(coal,a,b,c,c)
  for(const sign of [-1,1])w.bar(0x514b44,[x,4.198,.933],[x+sign*2,3.588,.933],.046)
  if(w.detail){
    caption(w,x,3.352,.947,2.401,.426,'На работе','#1e1b1b','#ffdb66')
    caption(w,x,3.762,.956,.668,.232,'КАФЕ','#211b1b','#ec5839')
    for(const sign of [-1,1])caption(w,x+sign*1.582,3.348,.95,.521,.238,'24','#181b1a','#ffde62')
    caption(w,x-.362,1.941,.283,.375,.348,'24','#22231e','#ffdb6c')
  }
}
export function liebRowExterior(g,b,detail){
  const site=g.world.sites.liebRow64,H=b.h
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e),L=e.length
    if(b===site.main.b)wing(w,i,L,H,site)
    else if(i===5)night(w,L,H,site.night)
    else if(i===3||i===4)bakery(w,i,L,H,i===3?site.bakery:site.corner)
    else{
      w.rect(i===2?0xd4c4a8:0xe8e5db,L/2,H/2,0,L,H)
      w.rect(0x6d6055,L/2,.191,.021,L,.382)
      w.box(0x47413c,L/2,H-.118,.066,L,.237,.206)
      if(i===0)pane(w,1.29,1.853,.061,1.447,1.725)
    }
  }
  g.use('plain').horizontal(0x706963,b,H)
}
