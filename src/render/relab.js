import {Wall} from './masonry.js'
import {edge} from '../geo/blocks.js'
import {tileUV} from './district-textures.js'
import {retailTile} from './retail.js'
import {approachPath} from '../geo/walk.js'

const ivory=0xefe9dc,blue=0x243341,brick=0xb25b47,frame=0x3e2822,iron=0x252326,granite=0x817872
function textured(w,batch,area,color,u,y,v,width,h,ao=.9){
  const pt=(a,b)=>w.point(u+a*width*.5,y+b*h*.5,v)
  batch.quad(color,pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),area,ao)
}
function lintel(w,u,y,v,width){
  const a=width*.5
  w.box(ivory,u,y,v,width,.182,.199)
  w.batch.quad(ivory,w.point(u-a,y,v+.087),w.point(u+a,y,v+.087),w.point(u+.159,y+.239,v+.087),w.point(u-.159,y+.239,v+.087))
  w.rect(0xc0ad9c,u,y-.112,v+.052,width-.152,.043)
  w.box(0xdacdb8,u,y+.015,v+.076,.247,.309,.159)
}
function balcony(w,u,y,width,depth,detail){
  w.box(0x887f73,u,y-.103,depth*.5,width+.176,.274,depth+.167)
  w.box(ivory,u,y-.101,depth+.092,width+.213,.222,.073)
  for(const z of [.11,.922])w.box(iron,u,y+z,depth,width,.052,.044)
  for(const side of [-1,1]){
    for(const z of [.11,.922])w.box(iron,u+side*width*.5,y+z,depth*.5,.042,.044,depth)
    w.box(iron,u+side*width*.5,y+.491,depth,.052,.947,.052)
  }
  if(!detail)return
  const n=Math.ceil(width/.221)
  for(let i=1;i<n;i++){
    const a=u-width*.5+i*width/n
    w.rect(iron,a,y+.5,depth,.028,.812)
    if(i%2)w.ring(iron,a,y+.535,depth+.018,.136,.112,8,0,Math.PI*2,1.951)
  }
  for(const side of [-1,1])for(let i=1;i<=5;i++)
    w.box(iron,u+side*width*.5,y+.513,i*depth/6,.024,.82,.024)
}
function crest(w,u,h,detail){
  const outline=[[0,2.939],[.341,2.874],[.599,2.686],[.723,2.39],[.82,2.052],[1.019,1.679],[1.322,1.328],[1.799,1.06],[1.829,.466],[2.133,.446],[2.133,.018]]
  const back=w.point(u,h-.343,-.12)
  for(const side of [-1,1]){
    for(let i=1;i<outline.length;i++){
      const [x,y]=outline[i-1],[a,b]=outline[i]
      const A=w.point(u+side*x,h+y,.082),B=w.point(u+side*a,h+b,.082)
      w.batch.quad(brick,w.point(u,h-.439,.082),A,B,w.point(u+side*a,h-.439,.082))
      w.batch.quad(0x6b3932,back,w.point(u+side*x,h+y,-.372),w.point(u+side*a,h+b,-.372),back)
      w.batch.quad(granite,A,B,w.point(u+side*a,h+b,-.372),w.point(u+side*x,h+y,-.372))
      w.bar(ivory,[u+side*x,h+y,.108],[u+side*a,h+b,.108],.104,6)
      if(detail&&i<9)w.bar(0xdcbaaa,[u+side*x*.841,h+y*.822,.106],[u+side*a*.841,h+b*.822,.106],.039,4)
    }
  }
  w.box(ivory,u,h+.81,.153,.713,1.199,.178)
  w.rect(0x776a64,u,h+.81,.252,.551,1.026)
  w.ring(ivory,u,h+1.903,.138,.233,0,9)
  if(detail){
    for(let k=-4;k<=4;k++)w.rect(ivory,u+k*.057,h+.81,.267,.023,.936)
    for(let k=-4;k<=4;k++)w.rect(ivory,u,h+.81+k*.104,.268,.517,.02)
    for(let k=-2;k<=2;k++)w.ring(ivory,u+k*.147,h+1.942-k*k*.035,.159,.124,0,10)
  }
}
function fenestra(g,w,u,bottom,h,width,k,detail){
  const top=bottom+h,y=bottom+h*.5
  w.rect(ivory,u,y,.117,width+.271,h+.32)
  w.rect(frame,u,y,.143,width,h)
  textured(w,g.use('retail'),retailTile(8+k%8),0xbab9ba,u,y,.151,width-.123,h-.143)
  w.rect(frame,u,top-h*.287,.158,width,.072)
  w.rect(frame,u,y-.239,.158,.062,h-.477)
  if(!detail)return
  lintel(w,u,top+.138,.132,width+.428)
  w.box(ivory,u,bottom-.087,.17,width+.394,.166,.26)
  w.rect(0x6c5141,u,bottom-.213,.108,width+.247,.068)
  for(const side of [-1,1])w.box(ivory,u+side*(width*.5+.083),y,.14,.121,h+.183,.124)
}
function entry(g,w,door,u,main,detail){
  const {height:h,start,depth,count,half}=door.stairs
  const width=half*2
  w.rect(0xe4d6c3,u,2.06,.144,3.257,3.815)
  for(const sign of [-1,1])w.box(ivory,u+sign*1.472,2.112,.274,.388,3.704,.391)
  const l=u-width*.5
  w.rect(frame,u,h+1.21,.233,1.857,2.441)
  for(const sign of [-1,1]){
    const x=u+sign*.414
    textured(w,g.use('retail'),retailTile(12),main?0x9ca49a:0xbbc5c6,x,h+1.239,.261,.746,2.217)
    w.box(frame,x,h+.19,.255,.788,.199,.103)
    if(detail)w.box(0xc0ac87,u+sign*.121,h+1.063,.388,.038,.499,.065)
  }
  if(main){
    const [x,,z]=w.point(u,3.416,.584)
    g.sign('R E L A B',x,3.473,z,-w.sin,w.cos,2.885,.624,'#43372f','#fff2dd')
    g.sign('КОКТЕЙЛЬНЫЙ БАР',x,3.018,z,-w.sin,w.cos,2.493,.19,'#412f28','#ecc890')
    if(detail){
      const [a,,b]=w.point(u+1.888,2.183,.272)
      g.sign('38',a,2.183,b,-w.sin,w.cos,.527,.42,'#294d74')
    }
  }
  for(let i=0;i<count;i++){
    const top=h*(i+1)/count,v=depth-i*(depth-start)/count
    w.box(0x787272,u,top/2,v/2,width+.122,top,v)
    w.box(0xaca59d,u,top-.026,v-.184,width+.142,.046,.398)
  }
  w.box(0x99928a,u,h-.038,start*.5,width+.147,.078,start+.129)
  for(const x of [l,l+width]){
    for(const [a,b,y,z] of [[.348,start,h,h],[start,depth,h,.128]]){
      for(const lift of [.132,.897])w.bar(iron,[x,lift+y,a],[x,lift+z,b],.025)
      w.box(iron,x,z+.474,b,.045,.919,.045)
      if(detail)for(let k=1;k<7;k++){
        w.box(iron,x,y+.489+(z-y)*k/7,a+(b-a)*k/7,.023,.784,.024)
      }
    }
  }
  if(!detail)return
  let p=door,total=0
  for(const t of approachPath(g.world,door)?.path||[]){
    total+=Math.hypot(p.x-t.x,p.z-t.z)
    if(total>47)break
    g.use('paving').strip(0xe5d6c1,p.x,p.z,t.x,t.z,3.496,.0038,3.6,.332)
    p=t
  }
}
export function relabHouse(g,b,detail){
  const plain=g.use('plain'),h=b.h
  plain.horizontal(0x57473b,b,h)
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),L=e.length,w=new Wall(plain,e.x,e.z,e.angle)
    const n=Math.round(L/3.08)
    for(let j=0;j<n;j++)for(let r=0;r<3;r++)textured(w,g.use('district'),tileUV(0),0xc9866b,(j+.5)*L/n,(r+.5)*h/3,0,L/n+.003,h/3+.003,r?.961:.803)
    w.box(granite,L*.5,.252,.055,L+.12,.509,.192)
    for(const y of [4.027,7.491,h]){
      w.box(ivory,L*.5,y,.074,L+.253,.175,.273)
      if(detail)w.rect(0xc4b49f,L*.5,y-.133,.116,L,.064)
    }
    for(const x of [.139,L-.139])w.box(ivory,x,h/2,.089,.289,h,.234)
    if(i!==1){
      for(let j=0;j<n;j++)for(let k=0;k<2;k++)
        fenestra(g,w,(j+.5)*L/n,1.127+k*3.643,1.95,1.04,j+k*4,detail)
      continue
    }
    for(const x of [2.019,6.401,10.18,L-6.377,L-2.084]){
      if(detail)for(let k=0;k<16;k++)w.rect(ivory,x,.796+k*.433,.099,.377,.207)
    }
    for(const [k,x] of [1.046,8.062,12.068,L-1.144].entries())for(const z of [0,1])
      fenestra(g,w,x,1.12+z*3.611,1.995,.914,k*2+z,detail)
    for(const [k,d] of b.doors.entries()){
      const x=(d.x-e.x)*e.nz-(d.z-e.z)*e.nx
      entry(g,w,d,x,k===1,detail)
      for(const side of [-1,1])fenestra(g,w,x+side*.934,4.145,2.493,.916,k*3+(side+1),detail)
      balcony(w,x,4.126,3.698,1.153,detail)
      crest(w,x,h,detail)
    }
    if(detail){
      for(const side of [1,L-1,8.312,12.026]){
        w.box(0xada599,side,7.773,.146,1.826,.451,.325)
        for(let i=-4;i<=4;i++)w.box(ivory,side+i*.188,7.634,.326,.124,.196,.137)
      }
      for(const x of [.414,L-.416,6.656]){
        w.cylinder(0x827b76,x,.145,.287,.076,h-.137)
        for(const y of [1.071,3.593,6.033,7.534])w.cylinder(0xb7afa2,x,y,.287,.087,.079)
      }
      for(const x of [1.098,10.18,L-1.206]){
        const width=x===10.18?7.413:1.955
        for(const a of [.123,.679])w.box(iron,x,h+a,.041,width,.044,.042)
        const n=Math.floor(width/.536)
        for(let j=0;j<n;j++){
          const u=x-width*.5+(j+.50)*width/n
          w.box(iron,u,h+.369,.036,.027,.819,.031)
          w.ring(iron,u,h+.408,.061,.217,.191,8)
        }
      }
    }
  }
}
