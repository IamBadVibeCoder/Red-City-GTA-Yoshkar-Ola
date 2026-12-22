import {panel,label,stock,glass} from './retail-base.js'
import {white,lobby,transom,cladding,header} from './shop-signs.js'

function canopy(w,half,u,y,band,rise,depth,tone,n){
  const apex=t=>y+rise*(1-Math.abs(t)/half)
  const A=(x,z=depth,offset=0)=>w.point(u+x,apex(x)+offset,z)
  for(const k of [-1,1]){
    const x=half*k
    w.batch.quad(tone,A(0),A(x),A(x,depth,band),A(0,depth,band))
    w.batch.quad(0x9b8472,A(0,.149),A(x,.149),A(x),A(0))
    w.batch.quad(0xc8bcac,A(0,.139,band),A(x,.139,band),A(x,depth,band),A(0,depth,band))
    w.batch.quad(tone,A(x,.149),A(x),A(x,depth,band),A(x,.157,band))
    if(w.detail)for(let i=1;i<=n;i++){
      const h=band*(i/(n+.5))
      w.batch.quad(0x896e58,A(0,depth+.019,h),A(x,depth+.019,h),
        A(x,depth+.019,h+.017),A(0,depth+.019,h+.017))
    }
    w.bar(white,[u,apex(0)+band,depth+.026],[u+x,apex(x)+band,depth+.026],.032,4)
  }
}

export function post(w,s){
  const {lo,hi}=s,tan=0xe6b695,bronze=0xcab088
  cladding(w,lo,hi,.014,6.195,tan,3)
  w.rect(0x8c5845,(lo+hi)*.5,.18,.141,hi-lo,.36)
  const x=-.644,W=8.719
  glass(w,x,.144,W,.835,4.846,8,0xbec5ce)
  // Two folded eaves, one lower for the canopy over the letterboxes.
  canopy(w,5.495,x,4.534,1.386,1.628,.893,bronze,11)
  for(const k of [-1,1]){
    const u=x+k*4.44
    w.batch.quad(0x3b4e56,w.point(x,4.841,.189),w.point(u,4.827,.189),
      w.point(u,4.918,.189),w.point(x,6.189,.189))
    w.bar(white,[x,6.131,.213],[u,4.791,.213],.078,4)
    for(let i=1;i<=4;i++){
      const u1=x+k*i*W/8
      const top=6.134-i*.35
      w.rect(white,u1,(top+.725)*.5,.218,.088,top-.724)
    }
    w.box(tan,k*1.874,1.49,.77,.329,2.994,1.364)
    w.box(0x7d5140,k*1.874,.189,.773,.332,.387,1.376)
  }
  w.rect(white,x,4.798,.222,W,.139)
  w.rect(white,x,3.319,.219,W,.097)
  w.rect(0x75604d,0,1.551,.231,3.666,3.107)
  lobby(w,6,1.789,2.484,0x899190,.157)
  canopy(w,2.153,0,2.916,1.183,.797,2.568,bronze,9)
  w.box(0xb9a382,0,2.96,1.266,4.297,.113,2.589)
  for(const k of [-1,1])w.batch.quad(0xb9a382,
    w.point(0,2.947,2.558),w.point(k*2.08,2.925,2.558),
    w.point(k*2.08,3.015,2.558),w.point(0,3.792,2.558))
  w.box(0x1d4377,-.332,3.808,2.641,1.575,.612,.092)
  label(w,-.612,3.928,2.716,.829,.219,'Почта','#12396c',true)
  label(w,-.612,3.689,2.716,.793,.222,'России','#12396c',true)
  label(w,.753,3.81,2.699,.578,.602,'Банк','#b82627',true)
  const emblem=0xe1e0df
  w.rect(emblem,.131,3.793,2.711,.434,.311)
  for(const k of [-1,1])w.bar(0x1d4377,[.132,3.789,2.728],[.13+.204*k,3.942,2.731],.016,4)
  w.box(0x9f846e,0,.071,1.328,3.404,.143,2.52)
  w.box(0xb9a284,-.014,.042,2.752,3.441,.086,.36)
  // A low ramp keeps its three rails outside the mission approach.
  const metal=0x5c5a5a
  for(const u of [1.745,3.041]){
    for(const h of [.202,.668,.978])
      w.bar(metal,[u,h+.226,.745],[u,h,7.853],.026,5)
    for(let i=0;i<6;i++)w.cylinder(metal,u,.04,.745+i*1.421,.027,1.137-i*.037,.027,6)
    w.batch.quad(0xaa7760,w.point(u,.01,.745),w.point(u,.01,7.856),w.point(u,.059,7.856),w.point(u,.288,.745))
  }
  w.batch.quad(0xc4b49f,w.point(1.745,.288,.745),w.point(1.745,.059,7.856),
    w.point(3.041,.059,7.856),w.point(3.041,.288,.745))
  if(w.detail){
    label(w,-5.588,2.443,.181,1.458,.343,'Советская 10','#1f3876')
    label(w,-2.974,1.659,.253,.746,.631,'Почта','#2f8593')
    label(w,1.154,1.921,.294,.708,.549,'425200','#103c77')
    w.box(0x1c5487,-1.426,1.257,.371,.416,.569,.154)
    w.rect(0x7197ba,-1.427,1.383,.463,.338,.076)
    w.rect(0x192c43,-1.427,1.383,.472,.291,.034)
    for(const u of [-12.282,-9.484]){
      transom(w,u,.16,2.233,.923,2.796,6,white,3)
      transom(w,u,.16,2.233,3.582,5.456,6,white,3)
    }
  }
}

export function magnit(w,s){
  const {lo,hi}=s
  const red=0xc62432,green=0x568b2e,letter='#c61b2b'
  cladding(w,lo,hi,.018,3.098,0xd4cec8,3)
  stock(w,-4.667,.131,6.544,.073,2.429,0)
  stock(w,4.288,.131,5.684,.074,2.429,0)
  stock(w,10.614,.131,6.392,.069,2.429,2)
  w.box(red,-.194,2.738,.182,15.954,.669,.187)
  w.box(green,10.575,2.738,.186,6.812,.672,.197)
  w.box(white,2.879,3.064,.366,22.857,.092,.818)
  header(w,-.299,2.733,.394,4.475,.516,'Магнит',letter,red)
  header(w,10.83,2.731,.396,4.184,.468,'Вита Экспресс','#447e29',green)
  for(const u of [-7.969,-1.328,1.33,7.129,13.89]){
    w.box(white,u,1.263,.164,.191,2.362,.196)
    w.rect(u>7?green:red,u,1.271,.272,.11,2.334)
  }
  lobby(w,0,2.438,2.407,white)
  for(const k of [-1,1]){
    w.rect(red,.625*k,1.558,.304,1.108,.118)
    w.rect(white,.625*k,1.547,.313,.117,.106)
  }
  if(w.detail){
    panel(w,56,3.407,1.664,.213,.632,.896)
    for(const u of [-6.159,5.271])panel(w,56,u,1.438,.211,.828,1.143)
    const u=7.65
    w.rect(white,u,2.714,.318,.337,.089)
    w.rect(white,u,2.714,.319,.089,.336)
  }
}
