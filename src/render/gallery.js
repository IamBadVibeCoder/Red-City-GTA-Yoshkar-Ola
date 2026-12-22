import {Wall,lathe,oval} from './masonry.js'
import {art,artWings,artLamps,galleryPier,artTunnel} from '../geo/venues.js'
import {artClock} from './gallery-clock.js'
import {venueWall,doors,caption,pavement} from './venue-parts.js'

const brick=0xb85038,red=0x9b402c,shade=0x60271c,earth=0x784132,
  white=0xeee9dd,snow=0xfffcf0,cream=0xe6d6c3,stone=0xb6ab99,shadow=0x766353,
  windowColor=0x46525b,ebony=0x242b2c,iron=0x292c2d,forest=0x206a49,green=0x337350,
  gold=0xc89847,blue=0x314669,tau=Math.PI*2,F=1.414,center=1.047

export function cornice(w,l,r,d,y,tint=white){
  const u=(l+r)/2,width=r-l
  w.box(tint,u,y,d,width,.218,.36)
  w.rect(0x958777,u,y-.181,d+.081,width,.133)
  w.box(cream,u,y+.149,d+.042,width,.069,.334)
}
function decorated(w,x,y,d,r,tone=brick){
  w.ring(stone,x,y,d,r,0,13)
  w.ring(snow,x,y,d+.026,r*.938,0,13)
  w.ring(tone,x,y,d+.044,r*.78,0,13)
  for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]]){
    w.ring(white,x+a*r*.342,y+b*r*.342,d+.061,r*.421,0,8)
    w.ring(ebony,x+a*r*.334,y+b*r*.334,d+.081,r*.302,0,8)
  }
  w.ring(ebony,x,y,d+.103,r*.31,0,7)
}
export function pane(w,u,y,d,width,h,round=true){
  if(round){
    w.arch(cream,u,y,d,width+.243,h+.126)
    w.arch(0x212324,u,y,d+.027,width,h)
    w.arch(windowColor,u,y+.061,d+.053,width-.134,h-.134)
    w.rect(0x201e1c,u,y+h-width*.5,d+.078,width,.072)
  }else{
    w.rect(cream,u,y+h*.5,d,width+.257,h+.254)
    w.rect(ebony,u,y+h*.5,d+.025,width,h)
    w.rect(windowColor,u,y+h*.5,d+.049,width-.185,h-.163)
  }
  w.rect(ebony,u,y+h*.493,d+.086,.072,h-.074)
  w.rect(ebony,u,y+h*.426,d+.091,width,.063)
  w.rect(white,u,y-.056,d+.089,width+.27,.102)
}
export function roof(w,l,r,rear,front,y,tall,detail){
  const u=(r+l)/2,d=(rear+front)/2
  const shoulder=Math.min((r-l)*.483,(front-rear)*.217)
  const h=y>28?4.631:tall?3.611:3.375
  const a=w.point(l,y,front),b=w.point(r,y,front),c=w.point(r,y,rear),e=w.point(l,y,rear)
  const m=w.point(l+shoulder,y+h,d),n=w.point(r-shoulder,y+h,d)
  const g=w.batch
  g.quad(forest,a,b,n,m);g.quad(green,e,m,n,c)
  g.quad(0x24583e,b,c,n,n);g.quad(0x2d5941,e,a,m,m)
  if(detail){
    for(let i=1;i<13;i++){
      const t=i/13
      w.bar(0x427b5f,[l+(r-l)*t,y+.044,front],[l+shoulder+(r-l-2*shoulder)*t,y+h+.044,d],.037,4)
    }
    w.bar(0x448865,[l+shoulder,y+h,d],[r-shoulder,y+h,d],.083,5)
  }
}

// Paired circular arcs approach the apex with a visible cusp. Each opening
// has a matching underside and is open all the way to the entrance wall.
export function arcade(w,left,right,d,base,rise,cap,depth,thick,detail){
  const x=(left+right)*.5,r=(right-left)*.5
  const n=detail?10:4
  const point=(i,k=0,v=0,top=false)=>{
    const a=i*Math.PI/n,c=Math.cos(a),s=Math.sin(a)
    return w.point(x+(r+k)*c,top?cap:base+(rise+k)*s*(1-.316*Math.abs(c)),d+v)
  }
  for(let i=0;i<n;i++){
    const a=point(i),b=point(i+1)
    w.batch.quad(white,a,b,point(i+1,0,0,true),point(i,0,0,true))
    if(!detail)continue
    w.batch.quad(stone,a,point(i,0,-depth),point(i+1,0,-depth),b)
    w.batch.quad(cream,a,b,point(i+1,thick,.061),point(i,thick,.061))
  }
}
function pillar(w,x){
  w.box(earth,x,.496,-.127,.741,1.022,.78)
  w.box(white,x,1.712,-.127,.546,1.534,.592)
  w.box(cream,x,2.553,-.127,.659,.182,.721)
  w.box(white,x,2.728,-.127,.836,.201,.839)
  w.box(white,x,4.008,-.089,.507,2.532,.654)
}
function highArcade(w,l,r){
  const n=8,t=(r-l)/n
  w.rect(0x8e503d,(l+r)*.5,7.652,-1.815,r-l,4.573)
  for(let i=0;i<n;i++){
    const x=l+t*(i+.5)
    w.arch(ebony,x,5.618,-1.71,t-.571,3.719)
    w.rect(windowColor,x,7.137,-1.683,t-.798,2.653)
    w.rect(ebony,x,7.178,-1.659,.069,2.67)
    w.rect(white,l+i*t,8.448,.231,.327,2.058)
    arcade(w,l+i*t+.16,l+(i+1)*t-.16,.273,7.418,1.298,9.521,.486,.105,true)
    if(i>0){
      const u=l+t*i
      w.cylinder(white,u,5.7,-.031,.179,1.734,.166,7)
      w.box(cream,u,7.427,.006,.531,.161,.397)
      w.box(white,u,7.729,.017,.32,.543,.26)
      decorated(w,u,8.739,.347,.81,cream)
    }
  }
  for(const y of [5.74,9.605]){
    w.rect(0x8c7c70,(l+r)/2,y,.258,r-l,.72)
    w.box(cream,(l+r)/2,y+.369,.287,r-l,.11,.274)
    w.rect(cream,(l+r)/2,y-.338,.304,r-l,.063)
    for(let i=0;i<n*7;i++){
      const u=l+(i+.5)*t/7
      w.rect(white,u,y,.312,.11,.712)
      w.rect(cream,u,y+.012,.316,.172,.251)
    }
  }
}
function arcadeTop(w,l,r,tall){
  const L=r-l,u=(r+l)/2
  if(tall){
    w.box(brick,u,14.282,-.947,L,8.731,2.343)
    w.rect(0xa18662,u,17.974,.24,L,1.273)
    cornice(w,l,r,.293,10.138);cornice(w,l,r,.264,12.789)
    cornice(w,l,r,.257,17.327)
    for(let i=0;i<4;i++){
      const m=l+(i+.5)*L/4
      for(const k of [-1,1]){
        pane(w,m+k*.896,10.421,.278,1.413,1.939,false)
        pane(w,m+k*.836,14.134,.291,1.234,2.553)
      }
      w.rect(white,m,11.347,.406,.242,2.323)
      w.rect(white,m,15.13,.436,.222,2.193)
      if(i){
        const x=m-L/8
        w.ring(cream,x,16.416,.312,.431,0,12)
        w.ring(white,x,16.416,.345,.33,0,12)
        w.rect(cream,x,14.968,.371,.435,1.68)
      }
    }
    cornice(w,l-.098,r+.098,.26,18.792)
    highArcade(w,l,r)
  }else{
    w.box(red,u,9.908,-.928,L,9.441,2.303)
    cornice(w,l,r,.3,5.481);cornice(w,l,r,.3,10.878)
    cornice(w,l-.128,r+.128,.294,14.668)
    const n=Math.round(L/4.948)
    for(let j=0;j<n;j++){
      const x=l+(j+.5)*L/n
      w.ring(cream,x,8.817,.286,L/n*.47,L/n*.411,12,0,Math.PI,.784)
      w.ring(white,x,9.574,.321,.475,0,12)
      w.ring(cream,x,9.574,.343,.337,0,12)
      for(const k of [-1,1]){
        pane(w,x+k*.85,5.747,.278,1.338,3.283)
        pane(w,x+k*.89,11.461,.284,1.353,2.447,false)
      }
      w.rect(cream,x,7.072,.42,.217,2.969)
      if(j!==0)w.box(white,x-L/n*.5,9.99,.243,.29,8.755,.345)
    }
    w.box(cream,u,5.623,.378,L,.234,.249)
    for(let j=0;j<n*15;j++)w.rect(white,l+(j+.5)*L/(n*15),5.864,.418,.131,.587)
    w.rect(white,u,6.178,.424,L,.108)
  }
}
function serviceWindows(w,h,n,width,start=.953){
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*width/n
    for(let y=start;y<h-2.614;y+=4.546){
      w.rect(cream,u,y+1.317,.039,1.8,2.634)
      w.rect(windowColor,u,y+1.298,.062,1.59,2.327)
      w.rect(ebony,u,y+1.298,.079,.074,2.32)
      w.rect(ebony,u,y+1.611,.092,1.579,.065)
    }
  }
}
function wing(w,i,detail){
  const [l,r,n,tall]=artWings[i],u=(l+r)/2,L=r-l
  const rear=[-25.193,-18.663,-18.69,-19.6][i],height=tall?18.778:14.686
  w.box(brick,u,height*.5,(rear-2.058)*.5,L,height,-rear-2.058)
  roof(w,l-.104,r+.106,rear-.132,.517,height,tall,detail)
  if(!detail){
    w.rect(brick,u,(height+5.161)*.5,.018,L,height-5.159)
    w.rect(cream,u,5.239,.046,L,.361)
    for(let j=0;j<n;j++){
      const X=l+(j+.5)*L/n
      w.rect(0x895646,X,2.487,-2.015,L/n-.177,4.994)
      for(let y=7.216;y<height-1.355;y+=4.246)w.rect(0x582e26,X,y,.054,2.934,2.307)
    }
    return
  }
  w.rect(earth,u,.711,-2.028,L,1.432)
  w.box(cream,u,5.186,-.88,L,.276,2.591)
  for(let j=0;j<=n;j++){
    const x=galleryPier(i,j)
    if(j||i!==1&&i!==3)pillar(w,x)
    if(j===n)continue
    const a=galleryPier(i,j+1),mid=(x+a)/2
    arcade(w,x+.249,a-.249,.251,2.762,2.109,5.287,.721,.13,true)
    if(i===1&&j<=1)continue
    w.arch(cream,mid,.856,-2.012,3.447,3.641)
    for(const k of [-1,1])pane(w,mid+k*.767,1.041,-1.964,1.317,2.871)
  }
  arcadeTop(w,l,r,tall)
  const [x,,z]=w.point(u,0,rear)
  serviceWindows(new Wall(w.batch,x,z,w.angle+Math.PI),height,n+2,L)
  if(!i){
    const [x,,z]=w.point(l,0,-13.603)
    serviceWindows(new Wall(w.batch,x,z,w.angle+Math.PI*.5),height,5,23)
  }
}
function back(w,detail){
  w.box(red,-16.643,7.392,-21.988,12.221,14.787,6.581)
  w.box(forest,-16.643,14.818,-21.918,12.517,.181,6.851)
  w.box(red,-48.44,6.471,-14.141,3.546,5.341,4.794)
  w.box(0x386047,-48.39,9.176,-14.141,3.711,.251,4.905)
  // Narrow link above the stairs toward Leninsky and the right-hand return.
  w.box(brick,62.198,7.359,-3.994,13.139,14.726,4.562)
  w.box(forest,62.198,14.803,-3.994,13.351,.206,4.725)
  w.box(brick,58.948,7.454,-13.571,6.957,14.918,14.991)
  w.box(forest,58.948,15.004,-13.571,7.093,.204,15.172)
  w.cylinder(red,41.551,0,-16.938,6.276,13.827,6.276,14)
  w.cylinder(forest,41.551,13.813,-16.938,6.428,2.242,.761,14)
  if(detail)for(let y=1.309;y<13;y+=4.132)for(let i=0;i<5;i++)pane(w,56.966+i*2.554,y,-1.655,1.533,2.492)
}

function vault(w,detail){
  const bays=[1.406,-3.609,-18.654]
  const at=(d,i,n,k=0,h)=>{
    const {u,r}=artTunnel(d),a=Math.PI*i/n
    return w.point(u+(r+k)*Math.cos(a),h??3.8+(r+k)*.913*Math.sin(a),d)
  }
  const n=detail?18:9
  for(let j=0;j<bays.length-1;j++){
    const d=bays[j],e=bays[j+1]
    const a=artTunnel(d),b=artTunnel(e)
    for(let i=0;i<n;i++){
      w.batch.quad(0x9e8d7a,at(d,i,n),at(e,i,n),at(e,i+1,n),at(d,i+1,n),undefined,.71)
      for(const v of j?[e]:[d]){
        w.batch.quad(cream,at(v,i,n),at(v,i+1,n),at(v,i+1,n,0,8.031),at(v,i,n,0,8.031))
      }
    }
    for(const k of [-1,1]){
      const u=k<0?-3.717:5.793,m=k<0?a.left:a.right,h=k<0?b.left:b.right
      const p=(x,z,y)=>w.point(x,y,z)
      const g=w.batch
      g.quad(0x9f907c,p(m,d,.659),p(h,e,.659),p(h,e,3.814),p(m,d,3.814))
      g.quad(0xc9a887,p(m,d,.03),p(h,e,.03),p(h,e,.66),p(m,d,.66))
      g.quad(0xc88955,p(u,d,0),p(u,e,0),p(u,e,8.124),p(u,d,8.124))
      g.quad(cream,p(u,d,0),p(m,d,0),p(m,d,8.037),p(u,d,8.037))
      if(j===1)g.quad(ochre,p(u,e,0),p(h,e,0),p(h,e,8.037),p(u,e,8.037))
    }
  }
  if(!detail)return
  const {u,r}=artTunnel(F)
  for(const [color,d,a,b] of [[white,.022,.181,0],[stone,.047,.236,.174],[white,.088,.39,.244],[cream,.101,.493,.422]]){
    w.ring(color,u,3.8,F+d,r+a,r+b,24,0,Math.PI,.913)
    for(const k of [-1,1])w.rect(color,u+k*(r+(a+b)/2),1.904,F+d,a-b,3.808)
  }
  for(const k of [-1,1]){
    w.box(white,u+k*4.307,4.123,F+.038,.562,8.26,.237)
    w.box(stone,u+k*4.26,.379,F+.064,1.078,.767,.31)
    for(let j=0;j<4;j++)decorated(w,u+k*(1.747+.697*j),7.4-j*.172,F+.152,.344,white)
  }
  for(const d of [-3.61,-7.924,-12.297,-16.652]){
    const {u,r}=artTunnel(d)
    w.ring(stone,u,3.82,d,r+.047,r-.161,15,0,Math.PI,.913)
    for(const k of [-1,1])w.rect(stone,u+k*(r-.081),1.9,d,.132,3.824)
    w.box(0xf8d996,u,5.685,d,.651,.121,.429)
  }
}
const ochre=0xce975b
function tower(w,detail){
  const x=center
  vault(w,detail)
  w.box(brick,x,18.717,-9.558,9.516,21.46,18.186)
  // The clock opening is a separate chamber in front of this wall.
  w.box(brick,x,9.118,.46,9.464,2.25,1.911)
  w.box(brick,x,24.329,.46,9.474,10.218,1.911)
  for(const k of [-1,1])w.box(ochre,x+k*4.114,14.819,.445,1.293,9.293,1.968)
  w.box(white,x,29.414,-8.554,9.958,.464,20.454)
  roof(w,-3.994,6.056,-18.823,1.76,29.626,true,detail)
  if(!detail){
    w.rect(blue,x,14.85,F+.138,7.209,9.141)
    w.ring(white,x,15.41,F+.214,2.208,0,12)
    w.ring(0x273c67,x,15.41,F+.298,1.794,0,12)
    w.arch(white,x,21.363,F+.076,5.029,4.866)
    return
  }
  for(const y of [8.244,10.263,19.497,27.037,29.313])cornice(w,-3.922,6.014,F+.288,y)
  w.rect(white,x,9.288,F+.081,9.471,1.633)
  for(let i=0;i<11;i++)decorated(w,-3.142+.836*i,9.261,F+.141,.335,cream)
  for(const k of [-1,1]){
    w.rect(cream,x+4.124*k,18.671,F+.196,1.237,20.899)
    w.box(white,x+k*3.661,18.511,F+.283,.244,20.412,.483)
    w.box(white,x+k*4.519,18.517,F+.268,.17,20.479,.376)
    for(let i=0;i<19;i++){
      const y=10.461+.891*i
      w.ring(0xcbb99e,x+4.09*k,y,F+.237,.209,.154,8)
    }
    w.box(0x8f6e54,x+k*3.759,29.884,-.014,.952,.612,.713)
    w.box(cream,x+k*3.759,30.246,-.014,1.041,.124,.812)
  }
  w.arch(white,x,20.797,F+.069,5.399,5.61,2.978,16)
  w.arch(0xd5c8b4,x,20.967,F+.093,4.995,5.169,2.981,15)
  for(const k of [-1,0,1]){
    const u=x+k*1.573
    w.arch(ebony,u,21.151,F+.135,1.327,2.354)
    w.rect(0x394550,u,21.821,F+.178,1.116,1.374)
    w.rect(0x786956,u,21.809,F+.198,.061,1.386)
    w.rect(0x786956,u,22.399,F+.218,1.124,.068)
  }
  w.box(cream,x,20.946,F+.211,5.769,.184,.396)
  for(const [u,y] of [[x-.77,24.057],[x+.77,24.057],[x,25.137]])decorated(w,u,y,F+.199,.673,cream)
  w.rect(0xdbb484,x,28.154,F+.216,9.346,1.514)
  for(let j=0;j<7;j++){
    const u=x+(j-3)*1.346,y=28.158
    const p=(k,d)=>w.point(u+k*.665,y+d*.628,F+.237)
    w.batch.quad(0x9a633f,p(-1,0),p(0,-1),p(1,0),p(0,1))
    w.ring(cream,u,y,F+.271,.414,.217,4)
    w.ring(gold,u,y,F+.286,.213,0,7)
  }
  const [a,,b]=w.point(x,0,-18.705)
  const rear=new Wall(w.batch,a,b,w.angle+Math.PI)
  serviceWindows(rear,29,3,9.408,9.726)
  const {u,r}=artTunnel(-18.654)
  const rearX=center-u
  rear.ring(white,rearX,3.8,.063,r+.282,r,21,0,Math.PI,.913)
  for(const k of [-1,1])rear.rect(white,rearX+k*(r+.141),1.923,.061,.282,3.846)
  for(const y of [8.387,18.866,28.943])cornice(rear,-4.718,4.718,.108,y)
  for(const k of [-1,1]){
    const [x,,z]=w.point(center+k*4.766,0,-8.632)
    const side=new Wall(w.batch,x,z,w.angle-k*Math.PI*.5)
    side.rect(0xb97846,0,27.977,.147,19.747,2.139)
    for(const y of [19.391,26.832,28.932])cornice(side,-9.984,9.984,.116,y)
    for(const u of [-8.751,-6.979,-.759,.759,6.979,8.751])pane(side,u,22.654,.072,1.281,2.859)
  }
}
function lamp(w,u,d){
  lathe(w,iron,u,0,d,[[-.04,.214],[.473,.177],[.542,.099],[3.543,.062],[3.883,.082],[5.01,.047]],7)
  for(const k of [-1,1]){
    w.bar(iron,[u,3.646,d],[u+k*.651,3.935,d],.041)
    const x=u+k*.981
    for(let i=0;i<5;i++){
      const p=j=>[u+k*(.536+.443*Math.cos(Math.PI*j/5)),4.651+.322*Math.sin(Math.PI*j/5),d]
      w.bar(iron,p(i),p(i+1),.027,4)
    }
    w.cylinder(iron,x,4.427,d,.176,.262,.048,6)
    oval(w,0xffe6b3,x,4.296,d,.186,.244,.186,6)
  }
  w.cylinder(iron,u,5.017,d,.073,.11,.209,7)
  oval(w,0xffe6b3,u,5.309,d,.204,.272,.204,6)
  w.cylinder(iron,u,5.585,d,.208,.228,.019,6)
}

function volume(batch,detail){
  const w=new Wall(batch,art.x,art.z,art.angle)
  for(let i=0;i<artWings.length;i++)wing(w,i,detail)
  tower(w,detail)
  back(w,detail)
  if(detail)for(const [u,d] of artLamps)lamp(w,u,d)
  return w
}
export function artGallery(batch,world,group,clocks){
  return artClock(batch?volume(batch,true):new Wall(null,art.x,art.z,art.angle),group,clocks)
}
export function farGallery(batch){
  volume(batch,false)
}
export function galleryEntry(g,b,detail){
  if(b.id!==8029)return
  const w=venueWall(g,b,detail,art)
  const x=-18.985
  pavement(w,1.092,-18.767,1.092,1.989,8.365,0xe7d2c2,-.01)
  w.box(earth,x,.085,-1.536,4.027,.179,1.053)
  w.box(0xb78d79,x,.173,-1.547,4.049,.069,1.083)
  doors(w,x,.208,-1.943,2.458,2.531,0x684732,0xaab5ab)
  for(const u of [-21.109,-16.369]){
    pane(w,u,.797,-1.891,1.093,2.679)
    w.box(0x603322,u,1.974,-1.709,.811,.963,.157)
    caption(w,u,2.058,-1.617,.763,.291,u<x?'24':'АФИША','#722427','#f2d594')
  }
  const mid=(galleryPier(1,0)+galleryPier(1,1))/2
  w.box(0x722629,mid,3.052,.273,4.651,.63,.439)
  w.box(0x83352c,mid,3.207,-.828,4.167,.199,1.945)
  caption(w,mid,3.053,.512,4.598,.59,'НАЦИОНАЛЬНАЯ ГАЛЕРЕЯ','#a52625')
  for(const k of [-1,1]){
    w.bar(0x5c4337,[mid+k*1.892,3.164,.266],[mid+k*1.892,3.574,-1.798],.036)
    w.box(0xd8ad7b,mid+k*2.293,3.056,.493,.033,.617,.032)
  }
  w.box(0x604637,-15.273,1.768,-1.959,1.096,1.779,.121)
  w.rect(0xf6e6c6,-15.273,1.768,-1.888,.972,1.652)
  w.ring(0x954335,-15.273,2.061,-1.868,.297,0,13)
  w.rect(0x3c4651,-15.272,1.78,-1.856,.684,.377)
  caption(w,-15.272,1.44,-1.837,.854,.246,'ВЫСТАВКА','#673922')
}
