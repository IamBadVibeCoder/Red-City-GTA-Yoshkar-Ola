import {parish,circus,churchSteps,parishRail,pallets} from '../geo/medvedevo.js'
import {venueWall,flank,steps,pavement,caption} from './venue-parts.js'
import {face,side,band,timber} from './academic-base.js'
import {parishRoof,constructionDome} from './med-roofs.js'

const brick=0xc36a49,light=0xd88962,burnt=0x9b4835,slate=0x7d8480,ash=0xc5c1b6
const steel=0x4b5553,brass=0xb89744,sand=0xe0ae72,dark=0x43332a

function bonded(w,c,u,y,d,width,h,ao=.87){
  const n=Math.max(1,Math.round(width/3.91)),m=Math.max(1,Math.round(h/3.24))
  for(let i=0;i<n;++i)for(let j=0;j<m;++j){
    face(w,c,u+((i+.5)/n-.5)*width,y+((j+.5)/m-.5)*h,d,width/n+.005,h/m+.003,0,j?.965:ao)
  }
}
function tallWindow(w,u,y,a,h,d=.041){
  const rise=.476*a,top=y+h-rise,glass=0x3e494e
  w.arch(burnt,u,y,d,a+.272,h+.136,rise+.103,w.detail?7:4)
  if(w.detail)w.arch(dark,u,y+.063,d+.045,a+.05,h-.069,rise,7)
  w.arch(glass,u,y+.121,d+.063,a-.115,h-.194,rise-.079,w.detail?7:4)
  w.rect(0xbbb2a1,u,top,d+.077,a,.077)
  if(!w.detail)return
  w.ring(light,u,top,d+.142,a*.5+.263,a*.5+.14,9,0,Math.PI,.961)
  const base=y+.145
  w.box(ash,u,y-.082,d+.123,a+.538,.137,.269)
  for(const k of [-1,0,1]){
    w.rect(0x92867c,u+k*(a*.5-.043),(top+base)*.5,d+.083,.059,top-base)
    w.rect(0x675954,u,base+(top-base)*(.5+k*.25),d+.09,a-.134,.04)
  }
}
function chapel(g,b,detail){
  const w=venueWall(g,b,detail,parish)
  for(let i=0;i<14;i++){
    const f=side(g,b,detail,b.p,i),u=f.len*.5
    bonded(f,brick,u,b.h*.5,0,f.len,b.h+.027,.692)
    band(f,6.12,.213,light,.191)
    if(i===13)continue
    face(f,burnt,u,.608,.02,f.len,1.251,0,.652)
    band(f,1.295,.142,0xcca085,.162)
    if([2,10].includes(i)){
      for(const q of [3.51,13.711,23.613,33.404]){
        bonded(f,brick,q,3.546,.086,.571,4.816)
        f.box(light,q,5.852,.073,.759,.227,.221)
      }
      if(i===10){
        for(const x of [1.73,5.104,7.648,10.053,15.284,17.386,19.498,21.513,25.084,27.866,30.715,34.006]){
          tallWindow(f,x,1.915,1.277,3.595)
        }
      }else for(const x of [1.863,5.231,7.941,10.459,15.937,18.167,20.449,22.731,25.354,27.859,30.353,33.393])tallWindow(f,x,1.915,1.277,3.595)
    }else if([0,5,6,7,9,12].includes(i))tallWindow(f,u,1.871,1.198,3.457)
    else if([1,11].includes(i)){
      f.arch(burnt,u,1.331,.035,2.718,3.644)
      f.arch(brick,u,1.36,.051,2.488,3.483)
    }
  }
  g.use('venue').horizontal(slate,b,b.h)
  parishRoof(w,detail)
  w.arch(burnt,0,1.039,.042,4.148,4.422,1.973,8)
  w.arch(light,0,1.074,.095,3.848,4.211,1.816,8)
  w.arch(brick,0,1.117,.125,3.434,3.982,1.687,8)
  timber(w,0,churchSteps.height,.187,2.134,2.337)
  w.ring(0x7a4e39,0,4.41,.138,.618,0,12)
  w.ring(brass,0,4.41,.169,.453,.383,14)
  w.rect(brass,0,4.389,.166,.074,.575)
  w.rect(brass,0,4.47,.168,.407,.088)
  w.box(burnt,0,6.072,.09,6.993,.149,.297)
  w.cylinder(brass,0,8.941,-.592,.232,.463,.219,8)
  w.box(brass,0,9.816,-.592,.066,1.018,.067)
  w.box(brass,0,9.971,-.592,.568,.076,.067)
  if(detail){
    caption(w,-2.628,2.92,.201,.989,.502,'ХРАМ','#473423','#e3c36c')
    caption(w,2.628,2.92,.201,.862,.479,'№ 46','#523c25','#e3c36c')
  }
  steps(w,0,churchSteps,false,0xb7a58d)
  const {start,depth,height,half}=churchSteps
  for(const k of [-1,1]){
    const x=k*half
    w.box(brick,x,(height+.72)*.5,start*.5,.249,height+.72,start)
    w.box(light,x,height+.763,start*.5,.336,.13,start+.062)
    for(let i=0;i<8;i++){
      const delta=(depth-start)/8,z=start+(i+.5)*delta,y=height*(1-i/8)+.587
      w.box(brick,x,y*.5,z,.248,y,delta+.005)
      w.box(light,x,y,z,.281,.11,delta+.008)
    }
    w.bar(0xa6a09b,[x,height+.93,start],[x,.83,depth],.033,5)
    w.bar(0xa6a09b,[x,.74,depth],[x,.917,depth],.035,5)
  }
  pavement(w,0,.4,0,28.126,5.744,0xd7c8b7,-.006)
  pavement(w,-9.957,8.46,13.97,8.46,4.978,0xd8c6ae,-.008)
  pavement(w,10.326,8.105,10.326,-43.79,4.11,0xe3d1ba,-.008)
  pavement(w,10.326,-7.226,17.58,-7.226,3.998,0xe3d1ba,-.009)
  for(const [a,d,c,e] of parishRail){
    const f=flank(w,a,d,Math.atan2(e-d,c-a))
    const len=Math.hypot(c-a,e-d),n=Math.ceil(len/2.539)
    f.box(0x958477,len*.5,.079,0,len,.18,.139)
    f.box(steel,len*.5,1.266,0,len,.044,.063)
    f.box(steel,len*.5,.394,0,len,.038,.058)
    for(let j=0;j<=n;j++){
      const u=len*j/n
      f.box(steel,u,.793,0,.067,1.555,.08)
      if(!detail||j===n)continue
      const t=len/n
      for(const a of [-1,1]){
        const v=u+.5*t
        f.bar(steel,[v,.371,0],[v+a*.476,.82,0],.024,4)
        f.bar(steel,[v,1.3,0],[v+a*.476,.82,0],.024,4)
      }
      for(let k=1;k<10;k++)f.rect(steel,u+t*k/10,.833,0,.029,1.431)
    }
  }
}

function construction(g,b,detail){
  const w=venueWall(g,b,detail,circus)
  for(let i=0;i<20;i++){
    const f=side(g,b,detail,b.p,i),u=f.len*.5,y=b.h
    bonded(f,i%3?sand:light,u,y*.5,0,f.len,y+.047,.653)
    f.rect(0xac653e,u,.33,.041,f.len,.644)
    if(f.len<2.857)continue
    const n=Math.round(f.len/3.217)
    for(let j=0;j<n;j++){
      const a=(j+.5)*f.len/n,width=f.len/n*.584
      if(i===19&&Math.abs(a-u)<2.78)continue
      const painted=i===19
      f.rect(0x855140,a,2.534,.044,width+.239,2.376)
      if(painted){
        f.rect(0xffe6c6,a,2.534,.061,width,2.244)
        f.rect(0x4e5b61,a,2.534,.083,width-.176,2.105)
        f.rect(0xfff4da,a,2.56,.102,.069,2.129)
      }else{
        bonded(f,j%3===0?0xc38a61:0xc2bbb0,a,2.535,.058,width,2.081)
        f.box(ash,a,3.755,.041,width+.42,.176,.153)
        if(!(j%4)){
          bonded(f,brick,a-width*.766,2.221,.082,.388,4.521)
          f.box(0xc8bba2,a-width*.766,y+.083,.073,.431,.234,.312)
        }
      }
    }
    band(f,y-.224,.217,0xbe8552,.182)
  }
  g.use('venue').horizontal(0xbcb7aa,b,b.h)
  constructionDome(w,detail)
  // Portico remaining from the unfinished circus. Work continues on
  // both side wings, so the vestibule is not a public entrance.
  w.arch(brick,0,.389,.072,4.877,3.846,1.242)
  w.arch(dark,0,.428,.14,4.241,3.542,1.172)
  w.box(0x786052,0,4.283,.785,14.881,.343,1.934)
  bonded(w,brick,0,4.916,1.774,14.814,1.157)
  w.box(sand,0,4.696,1.758,14.942,.178,.204)
  w.box(ash,0,4.531,1.796,15.026,.119,.203)
  for(const k of [-6.678,-2.482,2.482,6.678]){
    w.box(light,k,2.274,.944,.822,3.899,.823)
    for(let j=0;j<13;j++)w.rect(j%3===1?0xae6842:sand,k,.553+j*.274,1.359,.844,.129)
    w.box(0x926749,k,.542,.944,.947,.264,.931)
  }
  w.arch(brick,0,5.047,1.803,6.877,2.52,2.42,8)
  w.arch(sand,0,5.143,1.84,4.164,2.171,1.99,8)
  w.ring(0x964a34,0,5.121,1.888,3.514,3.308,14,0,Math.PI,.698)
  w.ring(0x665954,0,6.183,1.927,.619,0,18)
  w.ring(0xafa9a7,0,6.183,1.958,.569,0,18)
  w.bar(steel,[0,6.183,1.987],[.314,6.428,1.987],.035,5)
  w.bar(steel,[0,6.183,1.987],[-.103,5.643,1.987],.033,5)
  for(let j=0;j<3;j++)w.box(0xa9a190,0,.069+j*.138,1.355,15.012,.154,3.71-j*.632)
  for(const k of [-1,1])w.box(0x708588,k*7,1.037,3.98,.126,2.183,2.278)
  for(let j=0;j<9;j++){
    const a=14*(j-4)/9
    w.box(0x637b7e,a,1.053,5.004,1.571,2.099,.089)
    w.box(0x92664c,a-.774,1.081,5.053,.068,2.218,.108)
    if(detail)for(let q=-4;q<=4;q++)w.rect(0x526266,a+q*.17,1.047,5.066,.048,2.08)
  }
  if(detail){
    caption(w,0,1.451,5.118,4.052,.473,'ДЕТСКАЯ ШКОЛА ИСКУССТВ','#f2e9db','#3f454a')
    caption(w,0,.921,5.119,4.053,.538,'ИДЁТ СТРОИТЕЛЬСТВО','#c07d39','#1c191a')
  }
  const road=g.use('soil')
  for(const [u,z,d,width] of [[-.25,11.145,-44.3,46.552],[-.25,8.225,27.338,5.562]]){
    const p=(c,k)=>w.point(u+width*c,-.0119-.0003*k,z+(d-z)*k)
    const count=Math.ceil(width/4.2)
    for(let i=0;i<count;i++){
      const left=i/count-.5,right=(i+1)/count-.5
      const t=Math.abs(d-z)*.191
      road.quad(0xc3ac95,p(left,0),p(left,1),p(right,1),p(right,0),[.751,0,.751,t,.999,t,.999,0])
    }
  }
  for(const [u,d,h,l,n] of pallets){
    for(let j=0;j<n;j++){
      const y=.124+j*.249
      w.box(j%2?0xa29887:0xbcb5aa,u,y,d,h,.211,l)
      for(const k of [-1,1]){
        w.box(0x795742,u+h*.308*k,y+.122,d,.077,.044,l-.094)
        if(detail){
          const q=flank(w,u+(h*.5+.009)*k,d,-k*Math.PI/2)
          for(let t=0;t<6;t++)q.ring(0x645f56,(t-2.5)*.216,y,0,.061,0,6)
        }
      }
    }
  }
}
export function medvedevo(g,b,detail){
  if(b.medvedevo==='church')chapel(g,b,detail)
  else construction(g,b,detail)
}
