import {plane,stock,glass,panel} from './retail-base.js'
import {warehouseAt} from '../geo/grocery.js'

const frame=0x293737,steel=0x4a5555,white=0xecebe0,green=0x196943
function sign(w,x,y,d,width,h,text,bg,ink='#fffbe7'){
  const [u,,v]=w.point(x,y,d)
  w.g.sign(text,u,y,v,-w.sin,w.cos,width,h,bg,ink)
}
function entrance(w,u,brand){
  const c=brand?frame:0xe6e1d3
  w.box(frame,u,1.497,.183,3.719,2.994,.239)
  if(!w.detail){
    glass(w,u,.314,3.545,.112,2.863,2)
    return
  }
  for(const k of [-1,1]){
    const x=u+.892*k
    w.rect(c,x,1.468,.316,1.714,2.793)
    panel(w,k<0?16:24,x,1.473,.342,1.613,2.583,0xc3cfce)
    w.rect(steel,x,2.463,.371,1.633,.102)
    w.rect(white,x,1.138,.381,1.613,.076)
    w.box(c,u+.062*k,1.321,.437,.038,.583,.051)
  }
  w.box(0x958a77,u,.037,.511,4.132,.113,1.184)
  w.box(0x364141,u,.104,.782,3.197,.038,.556)
  if(brand){
    w.rect(0xa41f32,u+.801,1.63,.399,.752,.909)
    sign(w,u+.801,1.61,.426,.697,.23,'8–21','#ad2c32')
  }
}
function warehouseMark(w){
  const x=6.618,y=4.701
  w.box(0x223b34,x,y,.169,1.484,1.553,.213)
  w.rect(white,x,y,.306,1.386,1.465)
  const p=(u,v)=>w.point(x+u,y+v,.339)
  const quad=(c,x1,y1,x2,y2,x3,y3,x4,y4)=>w.batch.quad(c,p(x1,y1),p(x2,y2),p(x3,y3),p(x4,y4))
  quad(0xc1212b,-.63,.658,.398,.658,-.579,-.47,-.63,-.44)
  quad(0xc1212b,.604,.586,.635,.588,.635,-.093,.218,.153)
  quad(green,-.366,-.531,.087,.033,.628,-.427,.639,-.631)
  quad(green,-.366,-.531,.639,-.631,.601,-.671,-.364,-.671)
  sign(w,11.947,4.93,.268,8.739,1.097,'ПОБЕДА','#196943')
  if(w.detail)sign(w,11.917,4.047,.269,7.263,.412,'продсклад честных цен','#196943')
}
function front(w){
  const L=w.width
  const n=19
  w.box(green,0,4.533,.016,L,2.446,.151)
  w.box(frame,0,5.734,.076,L+.18,.132,.271)
  w.box(frame,0,3.366,.069,L+.08,.153,.239)
  w.box(0x3b4141,0,.131,.035,L+.057,.292,.195)
  const door=12.24
  w.box(frame,door-.522,1.695,.03,4.918,3.376,.104)
  glass(w,10.16,.129,.62,.148,3.272,1,0xc0caca)
  for(let i=0;i<n;i++){
    const step=L/n,x=(i+.5)*step-L*.5
    if(Math.abs(x-door)<1.618)continue
    if(i%5<2)stock(w,x,.127,step,.114,3.281,0)
    else glass(w,x,.127,step,.149,3.281,1,0xc5d5d5)
    w.box(frame,x-step*.5,1.705,.16,.096,3.287,.127)
    if(w.detail){
      w.rect(frame,x,2.443,.234,step,.079)
      for(let j=0;j<7;j++)w.rect(0x96948a,x-.61+j*.193,.363,.217,.117,.31)
    }
  }
  for(let i=0;i<4;i++)w.box(frame,-L*.5+i*L/3,4.531,.117,.107,2.386,.136)
  warehouseMark(w)
  entrance(w,door,true)
  if(w.detail)sign(w,15.557,2.447,.269,1.497,.399,'Либкнехта, 13','#224579')
}
function cladding(w,atRear){
  const L=w.width,h=w.b.h
  const n=Math.ceil(L/1.557)
  w.box(0x959b91,0,h*.5,-.05,L+.049,h,.127)
  w.rect(green,0,h-.994,.047,L,1.882)
  w.rect(frame,0,.257,.031,L,.61)
  w.box(frame,0,h,.046,L+.118,.183,.182)
  if(w.detail){
    for(let i=1;i<n;i++)w.rect(0x444c4a,i*L/n-L*.5,h*.5,.087,.021,h-.089)
    for(let j=1;j<=6;j++)w.rect(0xbeb9ac,0,.374+j*.468,.057,L,.024)
  }
  if(atRear){
    w.box(frame,3,1.879,.14,4.22,3.891,.347)
    w.rect(0x69716c,3,1.81,.338,3.88,3.557)
    if(w.detail){
      for(let i=0;i<15;i++)w.rect(0x4e5652,3,.118+i*.236,.368,3.875,.027)
      w.box(frame,3,3.875,.64,4.448,.153,1.62)
    }
  }
}
function courtyard(g,detail){
  const strip=(key,col,u,v,a,d,width,y)=>{
    const p=warehouseAt(u,v),q=warehouseAt(a,d)
    g.use(key).strip(col,p.x,p.z,q.x,q.z,width,y,key==='tar'?4.73:3.481)
  }
  strip('tar',0xd1cfca,-20.3,13.725,20.3,13.725,27.831,-.0331)
  strip('paving',0xdcd2bf,-19.35,2.114,19.35,2.114,4.747,-.0069)
  strip('tar',0xb7b8b5,-18.96,-30.41,18.96,-30.41,5.929,-.032)
  for(const side of [-1,1]){
    strip('tar',0xcdc8bd,side*15.2,25,side*15.2,32.33,6.235,.004)
    strip('paving',0xb7af98,side*18.77,-28.11,side*18.77,3.455,3.664,-.0175)
    if(detail)strip('stripes',0xd3cbb1,side*14.25,27,side*16.232,27,.119,.015)
  }
  if(detail)for(let k=0;k<8;k++){
    const d=9.608+.763*k
    strip('stripes',0xd3cbb1,10.96,d,13.51,d,.338,-.011)
  }
}
export function warehouseStore(g,b,detail){
  courtyard(g,detail)
  front(plane(g,b,0,detail))
  for(let i=1;i<4;i++)cladding(plane(g,b,i,detail),i===2)
  g.use('plain').horizontal(0x5d6767,b,b.h)
  if(detail){
    const w=plane(g,b,0,true)
    for(const u of [-12.14,10.04]){
      w.box(0x7f847d,u,b.h+.5,-23.14,2.12,1.014,2.534)
      w.box(0xbbc5c6,u,b.h+1.031,-23.14,2.17,.064,2.61)
    }
  }
}

// Ground-floor wrap of the existing five-storey block at Рябинина, 33.
// A single central threshold serves both food shops. Плёс uses the end wall.
export function chizhik(g,b,detail){
  const w=plane(g,b,2,detail)
  const d=b.doors.find(d=>d.id===1206)
  const u=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
  const L=w.width,light=0xe2d3b5
  const [ax,,az]=w.point(-L*.5,0,2.338),[bx,,bz]=w.point(L*.5,0,2.338)
  g.use('paving').strip(0xb3ab9d,ax,az,bx,bz,4.711,.0028,4.02,.428)
  g.use('paving').strip(0xc5c0b4,d.x-d.nx*.026,d.z-d.nz*.026,
    d.x+d.nx*15.22,d.z+d.nz*15.22,4.08,.0051,4.02,.428)
  w.box(light,0,1.624,.038,L+.042,3.36,.213)
  w.box(0x33262b,0,.218,.071,L+.069,.49,.198)
  w.box(0x353b40,0,3.307,.109,L+.114,.768,.281)
  const gold=0xffce26
  w.box(0x45413c,u,3.104,.346,4.758,.123,.864)
  entrance(w,u,false)
  const brand=u+11.92
  sign(w,brand,3.333,.282,4.928,.678,'ЧИЖИК','#353b40','#ffe135')
  w.ring(gold,brand-2.95,3.341,.278,.348,0,18)
  w.ring(0x25231d,brand-2.996,3.347,.291,.229,0,12,Math.PI,Math.PI*2.15)
  w.ring(0x25231d,brand-2.79,3.418,.296,.113,0,10)
  sign(w,u-8.726,3.317,.329,7.212,.612,'Родная сторона','#353b40','#ffc968')
  if(detail){
    sign(w,brand+4.282,3.464,.288,3.081,.241,'продукты','#353b40','#ffda1d')
    sign(w,brand+4.282,3.148,.288,3.414,.247,'по низким ценам','#353b40','#ffda1d')
    sign(w,u-3.909,3.325,.28,2.089,.408,'Йола','#691823')
    sign(w,u-19.254,3.337,.28,3.09,.366,'Рябинина, 33','#373c40')
    for(let i=-21;i<=21;i++){
      const x=i*1.854
      w.rect(0xb8a789,x,1.678,.157,.022,2.504)
      if(i%3===0)w.box(0x232834,x,3.023,.425,.185,.092,.429)
    }
  }
  for(const [x,width,col] of [[u-12.048,15.9,0xf5ebdf],[u+10.287,13.994,gold],[u+23.166,9.899,0xe9e9d4]]){
    w.rect(0x8e8370,x,1.654,.159,width+.154,2.169)
    w.rect(col,x,1.671,.174,width,2.113)
  }
  if(!detail)return
  sign(w,brand-2.258,1.98,.197,9.362,.551,'НИЗКИЕ ЦЕНЫ','#ffce26','#38372a')
  sign(w,brand-2.258,1.222,.197,9.362,.548,'БЕЗ ХИТРОСТЕЙ','#ffce26','#38372a')
  sign(w,u-11.849,2.041,.196,12.41,.657,'Родные продукты','#f5ebdf','#852535')
  sign(w,u-11.849,1.087,.196,9.4,.639,'Йола-маркет','#f5ebdf','#852535')
  for(let i=0;i<3;i++)panel(w,8+i,u+20.193+i*2.978,1.498,.194,2.911,1.719,0xbfdce6)
  for(let i=0;i<6;i++){
    const x=u-4.631+i*.409
    w.bar(steel,[x,.036,.87],[x,.597,.429],.024)
    w.bar(steel,[x,.597,.429],[x,.036,.263],.024)
  }
}
