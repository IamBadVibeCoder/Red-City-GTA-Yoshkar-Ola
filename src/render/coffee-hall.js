import {Wall} from './masonry.js'

// Tsargradsky 33 is a detached, two-storey pavilion. Three measured public
// shop doors face the quay, a string of seven gallery windows is above.
const brick=0xb4553b,orange=0xc86d4f,plaster=0xf5ebd6,stone=0xd6c6ab
const iron=0x34312d,lead=0x42534b,bronze=0xad8a4c,green=0x31664a
const axes=[4.975,11.89714,18.92676]
const half=11.745,depth=15.224
const cap=8.946
function roof(w,detail){
  const u=half,h=cap+.025,l=half+.568,rise=2.714,z=depth*.481
  const p=(a,d,y=0)=>w.point(a,h+y,d)
  const left=p(u-5.31,-z,rise),right=p(u+5.31,-z,rise)
  const a=p(u-l,.526),b=p(u+l,.526),c=p(u+l,-depth-.54),d=p(u-l,-depth-.54)
  w.batch.quad(green,a,b,right,left)
  w.batch.quad(0x235c41,d,c,right,left)
  w.batch.quad(0x30684d,b,c,right,right)
  w.batch.quad(0x295940,d,a,left,left)
  w.box(lead,u,h+rise,-z,10.716,.159,.229)
  if(detail)for(let j=-15;j<=15;j++){
    const x=u+j*l/15,d=-z*Math.min(1,(15-Math.abs(j))/8)
    if(d>-.064)continue
    const h1=rise*(-d/z)+.064
    w.batch.quad(0x284735,p(x-.026,.526,.025),p(x+.026,.526,.025),p(x+.026,d,h1),p(x-.026,d,h1))
  }
  for(const k of [-1,1]){
    const x=u+k*3.86
    w.box(0x664238,x,h+2.803,-6.037,1.255,1.885,1.046)
    w.box(0x2e4038,x,h+3.759,-6.037,1.469,.157,1.189)
  }
}
function frontWindow(set,u,y,width,height,variant,light=false,pointed=false){
  const {f,s,v,w,near,pane}=set,d=.159
  s.rect(plaster,u,y+height*.5,d,width+.384,height+.27)
  if(pointed)s.arch(plaster,u,y+height-.394,d,width+.43,.997,.795)
  const tint=light?0xd4c8bd:0xb8c3ce
  pane(light?w:v,u,y,d+.07,width+.084,height+(pointed?.489:0),pointed?2:0,variant%4,tint)
  if(!near)return
  s.box(stone,u,y-.09,d+.077,width+.49,.122,.265)
  f.rect(iron,u,y+height*.64,.252,width,.061)
  f.rect(iron,u,y+height*.496,.251,.049,height)
  if(pointed)for(const k of [-1,1])s.rect(stone,u+k*width*.58,y+height*.83,.252,.131,.098)
}
function door(set,u,i){
  const {s,v,f,near,pane,m}=set
  s.arch(plaster,u,.491,.137,2.369,2.936,.987)
  s.arch(0x492c21,u,.523,.155,1.986,2.699,.952)
  s.arch(0x322622,u,.551,.166,1.826,2.562,.884)
  for(const k of [-1,1]){
    const x=u+.426*k
    m.rect(0x49332b,x,1.641,.189,.793,1.986)
    pane(v,x,1.113,.202,.673,1.451,0,1,0xc0ad98)
    m.rect(iron,x,2.106,.227,.693,.07)
    m.rect(iron,x,.748,.209,.762,.069)
    if(near){
      m.box(bronze,u+k*.158,1.647,.241,.044,.427,.054)
      m.box(bronze,u+k*.204,1.683,.238,.052,.112,.059)
    }
  }
  const span=1.311,stonework=0xb7aaa0
  s.box(stonework,u,.287,.914,span*2,.59,1.864)
  const t=(3.126-1.835)/4
  for(let j=0;j<4;j++){
    const h=(4-j)*.1455
    s.box(j%2?0xa19790:0xb2aaa4,u,h*.5,1.835+t*(j+.5),2*span,h,t+.008)
  }
  for(const k of [-1,1]){
    s.box(0x8c6758,u+k*1.356,.277,1.519,.144,.579,3.033)
    if(near)s.box(0x9e7669,u+k*1.356,.591,1.519,.174,.057,3.079)
  }
  // White balcony under the pairs of pointed apertures.
  const ledge=i===1?3.2:3.703
  s.box(stone,u,2.983,.45,ledge,.191,.898)
  s.rect(0x7d685e,u,2.824,.14,ledge-.09,.182)
  for(const k of [-1,1]){
    const x=u+ledge*k*.438
    s.box(plaster,x,1.491,.166,.337,2.992,.288)
    s.box(0xb19c80,x,.354,.17,.492,.743,.469)
    s.box(stone,x,2.699,.24,.477,.134,.489)
    if(near)m.bar(iron,[x,2.389,.166],[x,2.919,.904],.054,4)
  }
  const broad=i===1?8.21:ledge
  s.box(plaster,u,3.897,.808,broad,.178,.354)
  s.box(stone,u,2.981,.413,broad+.162,.166,.981)
  const n=i===1?20:8
  if(near)for(let j=0;j<=n;j++){
    const x=u+broad*(j/n-.5)
    s.box(stone,x,3.433,.758,.119,.872,.204)
    s.box(plaster,x,3.361,.764,.188,.299,.247)
  }
  if(i<2)m.rect(0x534031,u,3.459,.956,i===1?6.826:3.214,.557)

}
function elevation(e,batches,near,pane,p,q,yaw,index){
  const {x,z}=e.point(p,q),a=e.angle+yaw
  const base=(b)=>new Wall(b,x,z,a)
  return {f:base(batches.brick),s:base(batches.stonework),v:base(batches.glass),
    w:base(batches.amber),m:base(batches.metalwork),near,pane,index}
}
function ends(set,n,width){
  const {s,f,near}=set
  const high=width/n
  for(let j=0;j<n;j++){
    const x=high*(j+.5)
    if(j%2===0){
      s.rect(plaster,x,4.527,.092,2.59,7.511)
      frontWindow(set,x,1.106,1.123,1.852,j)
      frontWindow(set,x,4.505,1.015,2.054,j+1,j%3===0,true)
    }else{
      const k=x-high*.387
      s.box(plaster,k,4.148,.116,.29,7.531,.248)
      if(near){
        s.box(stone,k,3.344,.153,.379,.341,.477)
        f.rect(0x8e4532,k+.31,4.571,.06,.171,7.617)
      }
    }
  }
  for(const h of [.407,3.549,8.489]){
    s.box(h===.407?0x806454:plaster,width*.5,h,.136,width+.07,h===.407?.894:.183,.307)
  }
}
export function coffeeHall(e,batches,near,pane){
  const set=elevation(e,batches,near,pane,0,0,0,0),{s,f,m}=set
  f.box(brick,half,cap*.5,-depth*.5,2*half,cap,depth)
  s.box(0x9b806f,half,.421,-depth*.5,2*half+.066,.881,depth+.093)
  s.box(stone,half,cap-.367,-depth*.5,2*half+.409,.248,depth+.298)
  s.box(lead,half,cap-.114,-depth*.5,2*half+1.156,.324,depth+.992)
  roof(m,near)
  s.rect(plaster,half,5.483,.081,8.817,4.874)
  if(near){
    for(let i=0;i<2;++i)for(let j=-5;j<=5;++j){
      const x=11.854+.667*j,y=7.021-i*.337
      s.rect(0x514539,x,y,.245,.241,.094)
      s.rect(0x514539,x,y,.246,.096,.243)
    }
  }
  for(let j=-3;j<=3;j++){
    const x=11.884+1.087*j
    frontWindow(set,x,4.066,.727,1.971,j+4,j===-1||j===2,true)
  }
  for(const k of [-1,1]){
    // Slightly advanced white pilasters on the two side bays.
    const u=11.894+6.977*k
    s.rect(plaster,u,5.11,.115,3.571,5.943)
    for(const j of [-1,1])frontWindow(set,u+j*.612,4.034,.718,2.291,j+5+k,k<0,true)
    for(const i of [-1,1]){
      const x=u+i*1.873
      f.box(orange,x,4.341,.158,.383,8.621,.389)
      s.box(stone,x,7.628,.211,.611,.244,.513)
      if(near)for(let j=0;j<5;j++)s.box(plaster,x,3.069+.196*j,.364,.417,.093,.119)
    }
    const a=half+10.388*k
    s.rect(plaster,a,4.771,.061,2.122,7.482)
    frontWindow(set,a,4.246,.826,2.591,2+k,k>0,true)
    frontWindow(set,a,1.11,.906,1.731,2+k,false,true)
  }
  for(const [l,r] of [[.04,3.659],[6.298,10.547],[13.25,17.574],[20.269,23.443]]){
    s.box(0x8d665a,(l+r)*.5,.289,.968,r-l,.588,1.941)
    s.box(0x9d8e86,(l+r)*.5,.59,.968,r-l,.076,1.982)
  }
  for(let j=0;j<3;j++)door(set,axes[j],j)
  for(const u of [8.665,9.866,13.914,15.047])frontWindow(set,u,.986,.886,1.763,4,true,true)
  s.rect(stone,half,7.202,.114,23.574,.178)
  for(const x of [4.951,11.875,18.998]){
    const len=x<8||x>16?4.096:7.711
    const middle=x>8&&x<16
    f.box(brick,x,8.142,.268,len,.886,.619)
    for(const k of [-1,0,1]){
      const a=x+k*len*.265
      s.rect(plaster,a,8.127,.616,.64,.74)
      m.rect(iron,a,8.114,.637,.397,.571)
    }
    const a=middle?9.058:8.891
    s.box(stone,x,a,.378,len+.528,.217,.872)
    m.box(green,x,a+.181,.42,len+.767,.285,.968)
    if(near)for(let j=-3;j<=3;j++)s.rect(stone,x+len*.145*j,a-.289,.152,.135,.32)
  }
  for(const [u,z,a,n,len] of [[2*half,0,-Math.PI*.5,5,depth],[0,-depth,Math.PI*.5,5,depth],[2*half,-depth,Math.PI,7,half*2]])
    ends(elevation(e,batches,near,pane,u,z,a),n,len)
}

export function distantCoffee(b,e){
  const f=new Wall(b,e.x,e.z,e.angle)
  f.box(brick,half,cap*.5,-depth*.5,2*half,cap,depth)
  f.box(plaster,half,3.391,.173,2*half,.173,.492)
  for(const u of axes){
    f.rect(plaster,u,5.347,.227,u<8||u>16?3.743:7.802,3.037)
    for(const k of [-1,0,1])f.rect(iron,u+k*1.069,5.468,.281,.651,2.492)
    f.rect(iron,u,1.377,.288,1.869,2.734)
  }
  roof(f,false)
}

export function coffeeSigns(g,b,detail){
  const w=new Wall(g.use('paving'),1172.9,-320.7,Math.atan2(8.2,22))
  const ground=(d,h,width,c)=>{
    const [x,,z]=w.point(-3.21,0,d),[u,,v]=w.point(26.331,0,d)
    w.batch.strip(c,x,z,u,v,width,h,3.443,.101)
  }
  ground(4.024,-.016,8.117,0xe3dbcd)
  for(const d of [4.481,4.858])ground(d,-.014,.193,0xb87e62)
  if(!detail)return
  for(const [i,d] of b.doors.entries()){
    const n=1.027,name=d.tenants[0]?.name
    if(!name||i===2)continue
    g.sign(name,d.x+n*d.nx,3.459,d.z+n*d.nz,d.nx,d.nz,i===1?6.73:3.154,i===1?.641:.453,
      i===1?'#554133':'#6c372e','#ffebbb')
  }
  const panel=new Wall(g.use('venue'),1172.9,-320.7,w.angle)
  for(const u of [17.967,19.577])panel.box(iron,u,3.289,.904,.027,.077,.329)
  const point=panel.point(18.921,3.067,1.091)
  g.sign('ПОЛ-НЕБА',point[0],point[1],point[2],-w.sin,w.cos,2.218,.487,'#443531','#ffb718')
  g.sign('КОФЕЙНЯ',point[0],3.379,point[2],-w.sin,w.cos,1.158,.213,'#443531','#ffbd27')
  panel.ring(0xffb52a,20.216,3.061,1.085,.413,.321,15)
  panel.rect(iron,19.486,3.224,1.038,2.852,.096)
  const table=16.547
  panel.cylinder(0x373432,table,.619,1.026,.061,1.084,.062,6)
  panel.cylinder(0x845030,table,1.683,1.026,.389,.072,.387,12)
  for(const k of [-1,1]){
    const x=table+k*.718
    for(const a of [-1,1])for(const v of [-1,1])
      panel.bar(iron,[x+.182*a,.576,1.026+v*.193],[x+.146*a,1.219,1.026+v*.124],.017,4)
    panel.box(0x713921,x,1.217,1.026,.427,.066,.401)
    panel.box(0x73391d,x+k*.189,1.417,1.026,.043,.389,.435)
  }
  panel.cylinder(0x4a3e34,19.829,.593,.46,.156,.284,.21,7)
  panel.cylinder(0x4d6939,19.829,.862,.46,.217,.279,.082,7)
  const [bx,,bz]=panel.point(21.398,0,4.345)
  const sign=new Wall(g.use('venue'),bx,bz,w.angle+.339)
  for(const k of [-1,1])for(const j of [-1,1])
    sign.bar(0x673724,[.326*k,0,.248*j],[.326*k,1.116,0],.031,4)
  sign.box(0x523021,0,.562,0,.711,.966,.146)
  for(const k of [-1,1]){
    sign.rect(0x303435,0,.572,k*.078,.622,.835)
    const [x,,z]=sign.point(0,.66,k*.093)
    g.sign('ГОРЯЧИЙ',x,.819,z,-k*sign.sin,k*sign.cos,.567,.134,'#303435')
    g.sign('КОФЕ',x,.569,z,-k*sign.sin,k*sign.cos,.563,.151,'#303435','#fff0b0')
    g.sign('С СОБОЙ',x,.338,z,-k*sign.sin,k*sign.cos,.563,.131,'#303435')
  }
  const d=b.doors[0],x=d.x+d.nx*.471-d.nz*1.782,z=d.z+d.nz*.471+d.nx*1.782
  g.sign('33',x,2.131,z,d.nx,d.nz,.486,.361,'#21446b')
}
