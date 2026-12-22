import {registry} from '../geo/venues.js'
import {edge} from '../geo/blocks.js'
import {venueWall,glint,caption,doors,pavement} from './venue-parts.js'

const peach=0xf5c996,cream=0xffead1,white=0xf4eee2,glass=0x9cb8c0,brown=0x834f41,
  terracotta=0x945242,ochre=0xc99061,gold=0xd6ac53,ash=0x635c57

function casement(w,u,y,l,h,curve){
  w.rect(0xac8159,u,y,.065,l+.258,h+.204)
  w.rect(white,u,y+.017,.096,l+.181,h+.156)
  glint(w,u,y,.122,l,h,glass)
  w.rect(cream,u,y,.153,.059,h)
  w.rect(cream,u,y+h*.241,.158,l,.064)
  if(curve){
    w.ring(white,u,y+h*.5,.109,l*.5+.091,0,11,0,Math.PI,.687)
    w.ring(0x65727b,u,y+h*.5,.121,l*.5,0,11,0,Math.PI,.682)
    for(const a of [Math.PI/4,Math.PI/2,Math.PI*.75]){
      const dx=l*.5*Math.cos(a),dy=l*.341*Math.sin(a)
      w.bar(white,[u,y+h*.5,.157],[u+dx,y+h*.5+dy,.157],.026,4)
    }
    w.rect(white,u,y+h*.5,.161,l+.029,.058)
  }
  if(w.detail)w.box(white,u,y-h*.5-.087,.112,l+.247,.096,.337)
}
function entrance(w){
  w.rect(ochre,0,1.681,.081,4.172,3.29)
  w.rect(cream,0,1.642,.111,3.936,3.213)
  doors(w,0,.154,.16,2.296,2.425,0x645242,0xb3afad)
  for(const k of [-1,1]){
    glint(w,k*1.439,1.351,.176,.497,2.33,glass)
    w.rect(gold,k*1.433,1.927,.186,.52,.06)
    w.box(white,k*1.922,1.498,.159,.178,2.917,.287)
    w.box(cream,k*1.922,.252,.199,.293,.51,.345)
    w.box(cream,k*1.922,2.832,.214,.319,.229,.327)
    w.box(brown,k*1.716,2.661,.732,.068,.064,1.495)
    w.bar(brown,[k*1.716,2.197,.191],[k*1.716,2.704,1.413],.036)
  }
  w.box(0x655157,0,2.765,.843,4.123,.133,1.702)
  w.box(white,0,2.828,.862,4.191,.094,1.761)
  w.box(0xa48669,0,.058,.526,3.502,.177,1.071)
  w.box(0xc8afa1,0,.142,.543,3.536,.034,1.126)
  w.rect(ash,-1.622,.077,1.117,.174,.196)
  w.rect(ash,1.622,.077,1.117,.174,.196)
  w.rect(0x9e6649,0,3.475,.122,3.551,1.157)
  caption(w,0,3.528,.151,3.444,1.012,'ЗАГС','#6e3235','#f8d78a')
  caption(w,-2.631,2.124,.137,.75,.386,'50А','#203864')
  w.rect(0x916829,2.65,1.744,.158,1.079,.743)
  caption(w,2.65,1.758,.188,1.011,.357,'МЕДВЕДЕВО','#632e2f','#f4e0ab')
  for(const k of [-1,1])w.ring(gold,k*.167,4.496,.139,.321,.246,22)
  for(const x of [-7.023,-4.426,4.225]){
    for(const y of [1.82,4.684])casement(w,x,y,1.579,1.484,y>3)
  }
  for(const x of [-8.232,-5.759,-2.945,3.41,5.641,6.387]){
    w.box(cream,x,3.283,.042,.212,5.287,.167)
    w.box(white,x,5.792,.091,.381,.179,.221)
    w.box(ochre,x,.731,.08,.381,.281,.242)
  }
}
function rotunda(w){
  const b=w.b,g=w.g,detail=w.detail,cup=b.parts[0]
  for(const {x,z} of b.columns){
    const l=venueWall(g,b,detail,{x,z,angle:0})
    l.cylinder(0x897164,0,-.027,0,.488,.237,.477,12)
    l.cylinder(white,0,.201,0,.458,2.614,.388,12)
    l.cylinder(cream,0,2.808,0,.392,.236,.503,12)
    l.cylinder(white,0,2.986,0,.511,.13,.511,12)
    if(detail){
      l.cylinder(white,0,.202,0,.481,.174,.473,12)
      for(const h of [.383,2.634])l.cylinder(cream,0,h,0,h>2?.422:.463,.074,h>2?.421:.46,12)
    }
  }
  for(let i=0;i<cup.p.length/2;i++){
    const e=edge(cup.p,i),f=venueWall(g,b,detail,e)
    const length=e.length+.008,u=e.length*.5
    f.rect(peach,u,5.448,.006,length,4.696)
    f.box(white,u,3.341,.01,length+.037,.474,.177)
    f.box(ochre,u,3.621,.024,length+.031,.098,.161)
    f.box(cream,u,7.68,.016,length+.107,.312,.384)
    if(i>10&&i<21)continue
    f.rect(white,0,5.51,.079,.17,3.688)
    if([1,3,4,6,8,10,21].includes(i))casement(f,u,5.479,length*.627,2.042,true)
  }
  w.batch.horizontal(0xdcc4a5,cup,3.1)
  const n=detail?32:20,m=detail?10:6,r=5.604,ry=5.337
  const p=(a,t,d=0)=>[7.715+Math.cos(a)*(r+d)*Math.cos(t),7.817+(ry+d)*Math.sin(t),-8.498+Math.sin(a)*(r+d)*Math.cos(t)]
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,A=2*Math.PI*(i+1)/n
    for(let j=0;j<m;j++){
      const t=Math.PI*.5*j/m,T=Math.PI*.5*(j+1)/m
      const point=(a,t,d)=>w.point(...p(a,t,d))
      w.batch.quad(i%2?0x815341:0x735044,point(A,t),point(a,t),point(a,T),point(A,T))
      if(detail&&!(i%2))w.batch.quad(0x56352c,point(a+.008,t,.046),point(a-.008,t,.046),point(a-.008,T,.046),point(a+.008,T,.046))
    }
  }
  w.cylinder(brown,7.715,7.811,-8.498,5.793,.113,5.682,n)
  w.cylinder(terracotta,7.715,13.114,-8.498,.527,.158,.197,9)
}
export function registryHall(g,b,detail){
  const w=venueWall(g,b,detail,registry)
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),f=venueWall(g,b,detail,e),u=e.length*.5
    f.rect(peach,u,3.073,.003,e.length+.01,6.23)
    f.rect(0x958074,u,.304,.027,e.length+.016,.621)
    f.box(white,u,.625,.034,e.length+.027,.073,.15)
    f.box(cream,u,5.846,.043,e.length+.091,.188,.207)
    f.box(white,u,6.077,.056,e.length+.167,.231,.322)
    f.box(ash,u,6.194,.058,e.length+.182,.071,.382)
    if(i!==3&&i!==1)continue
    const n=i===1?3:4
    for(let j=0;j<n;j++){
      const x=e.length*(j+.5)/n
      casement(f,x,1.786,1.444,1.456,false)
      if(i!==1&&j>1)casement(f,x,4.729,1.397,1.448,false)
    }
  }
  w.batch.horizontal(0x8c8277,b,6.201)
  entrance(w)
  rotunda(w)
  pavement(w,-8.572,5.061,15.423,5.061,10.682,0xdacdbf)
  pavement(w,6.877,-8.405,15.413,-8.405,16.222,0xcac1b2,-.014)
  pavement(w,0,9.693,0,15.225,3.712,0xdacdbf,-.015)
}
