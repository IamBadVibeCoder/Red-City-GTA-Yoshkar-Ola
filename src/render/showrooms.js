import {edge} from '../geo/blocks.js'
import {entryFrame} from './arrival-parts.js'
import {venueWall,doors,steps,caption,pavement,flank} from './venue-parts.js'
import {panel} from './retail-base.js'

const iron=0x343b3c,black=0x232327,slate=0x596160,cream=0xe5ddd1,umber=0xb48353,green=0x4e7338
const lampUV=[.311,.062,.313,.062,.313,.064,.311,.064]
function glow(w,x,y,d,width,h,tint=0xffe6af){
  const a=x-width*.5,b=x+width*.5,l=y-h*.5,t=y+h*.5
  w.retail.quad(tint,w.point(a,l,d),w.point(b,l,d),w.point(b,t,d),w.point(a,t,d),lampUV)
}
function cladding(w,a,b,low,top,c,pitch=1.167,rise=.648,d=.046){
  const width=b-a,h=top-low,m=(a+b)*.5,y=(low+top)*.5
  w.rect(c,m,y,d,width,h)
  if(!w.detail)return
  const lines=c===iron?black:0x514638
  const n=Math.max(1,Math.round(width/pitch))
  for(let i=1;i<n;i++)w.rect(lines,a+width*i/n,y,d+.016,.017,h)
  for(let z=low+rise;z<top-.079;z+=rise)w.rect(lines,m,z,d+.017,width,.022)
}
function display(w,a,b,l,h,count,upper=false){
  const width=b-a,m=(a+b)*.5,y=(l+h)*.5
  if(!w.detail){
    w.rect(0x41515a,m,y,.02,width,h-l)
  }else{
    // Behind the mullions the rear wall, lighting and sample boards sit
    // on distinct planes. The shop signs do not use photographs.
    const distance=upper?1.831:1.41
    w.rect(upper?0x524438:0x373741,m,y,-distance,width,h-l)
    w.box(0x756759,m,l-.05,-distance*.5,width,.089,distance)
    w.box(0x605952,m,h+.059,-distance*.5,width,.137,distance)
    for(const k of [-1,1])w.box(slate,m+k*width*.5,y,-distance*.5,.087,h-l,distance)
    for(let i=0;i<count;i++){
      const pitch=width/count,x=a+(i+.5)*pitch
      if(upper){
        panel(w,i%2?8:9,x,y,-distance+.03,pitch,h-l,0x928672)
        if(a>18){
          const r=.172+(i%3)*.033,z=h-.832-(i%3)*.304
          w.cylinder(iron,x,z,-.936,.018,h-z,.018,4)
          w.ring(0x977546,x,z,-.94,r+.047,r+.018,11)
          for(const j of [-1,0,1])glow(w,x+j*.107,z,-.89,.093,.149)
          if(i%2)w.ring(cream,x,z,-.897,r,r-.028,12,0,Math.PI*2,.711)
        }else glow(w,x,y+.976,-.67,pitch*.884,.033,0xeee9d9)
      }else{
        panel(w,a<16?31:21,x,y,-distance+.06,pitch,h-l,a<16?0xf9ebe4:0xd9bfa9)
        glow(w,x,h-.231,-.64,.649,.054,cream)
        if(a<16&&i>=2&&i%3!==1){
          const q=flank(w,x,-.579,.213*(i%2?1:-1))
          q.box(black,0,1.58,0,.81,2.369,.109)
          panel(q,i%2?0:1,0,1.621,.065,.742,2.134,cream)
          q.rect(iron,0,1.841,.085,.737,.027)
          q.rect(iron,0,1.123,.086,.737,.027)
          q.rect(cream,.229,.679,.094,.178,.128)
        }else if(a>=16){
          w.box(0x66412e,x,.976,-.665,pitch*.99,.125,.849)
          w.box(0x472e22,x,.654,-.667,.25,.69,.25)
          w.box(0x94492c,x+.286,.741,-.427,.391,.569,.219)
          w.cylinder(iron,x,2.714,-.681,.013,.928,.013,4)
          w.cylinder(0x4c4947,x,2.474,-.689,.237,.242,.112,8)
          glow(w,x,2.47,-.565,.264,.063)
        }
      }
    }
  }
  for(let j=0;j<=count;j++)w.rect(iron,a+width*j/count,y,.082,.071,h-l)
  w.rect(slate,m,upper?y+.173:2.857,.086,width,.073)
  w.rect(iron,m,h,.069,width,.161)
  w.rect(black,m,l,.096,width,.229)
}
function trimLamp(w){
  // The upstairs sign continues as an outline of a table lamp.
  const path=[[19.011,7.828],[20.222,7.828],[20.533,7.071],[18.711,7.071],
    [19.011,7.828],[18.711,7.071],[19.517,7.071],[19.517,6.85],
    [19.287,6.782],[19.452,6.613],[19.281,6.29],[19.201,6.016],[19.344,5.691],
    [19.242,5.582],[19.314,5.465],[20,5.465],[20.096,5.553],[19.946,5.691],
    [20.02,6.043],[19.927,6.353],[19.776,6.606],[19.946,6.754],[19.73,6.867],[19.73,7.071]]
  for(let i=1;i<path.length;i++){
    if(i===5)continue
    const a=path[i-1],b=path[i]
    w.bar(0xe1e7db,[a[0],a[1],.145],[b[0],b[1],.145],.026,4)
  }
  for(const [a,b,y] of [[13.344,18.792,7.886],[13.346,18.69,5.746],[19.242,20.029,5.627]]){
    glow(w,(a+b)*.5,y,.16,b-a,.036,cream)
  }
  for(const x of [13.344,18.702])glow(w,x,6.817,.161,.043,2.168,cream)
}
export function designMall(g,b,detail){
  const f=edge(b.p,6),w=venueWall(g,b,detail,f),l=f.length,h=b.h
  w.batch.horizontal(0x595b56,b,h)
  for(let i=0;i<b.p.length/2;i++)if(i!==6){
    const e=edge(b.p,i),q=venueWall(g,b,detail,e)
    cladding(q,0,e.length,0,h,i===5||i===7?umber:0x989789,1.243,.819,0)
    q.rect(iron,e.length*.5,.306,.031,e.length,.611)
    q.rect(slate,e.length*.5,h-.14,.031,e.length,.28)
  }
  const platform=b.doors[0].stairs
  steps(w,l*.5,platform,false,0xb1aaa5)
  w.rect(0x53463f,l*.5,.193,.026,l,.388)
  cladding(w,0,2.472,.301,h,umber)
  cladding(w,2.472,12.834,7.923,h,iron)
  cladding(w,12.832,20.701,4.766,h,iron)
  cladding(w,20.7,32.158,8.073,h,umber)
  cladding(w,32.158,l,.308,h,umber)
  display(w,2.464,12.846,4.717,7.927,8,true)
  display(w,20.683,32.178,4.717,8.084,8,true)
  display(w,2.459,19.745,.425,3.994,12)
  display(w,19.748,32.166,.425,3.994,9)
  w.box(iron,l*.5,4.451,.642,l+.425,.926,1.571)
  w.rect(0x788078,l*.5,4.841,1.437,l+.414,.086)
  w.box(0x8c867b,l*.5,h-.094,0,l+.139,.19,.201)
  if(!detail)return
  for(const d of b.doors){
    const x=(d.x-f.x)*f.nz-(d.z-f.z)*f.nx
    doors(w,x,.326,.153,1.708,2.379,black,0xede9df)
    w.rect(0x413b30,x,2.693,.218,1.813,.196)
    const name=d.id===2317?'ПЛИТКА':d.id===7534?'СВЕТ   ↑ 2':'КАФЕ'
    caption(w,x,2.705,.227,1.463,.193,name,'#343731','#f9ebce')
  }
  for(let i=0;i<17;i++){
    w.box(black,1.179+i*1.942,3.987,.936,.211,.119,.201)
    glow(w,1.179+i*1.942,3.93,1.042,.186,.061)
  }
  for(let i=0;i<5;i++){
    const u=13.124+i*1.789
    w.box(black,u,h-.179,.179,.213,.169,.258)
    glow(w,u,h-.238,.314,.174,.059)
  }
  caption(w,3.787,4.397,1.462,3.664,.694,'Плитка','#323635')
  caption(w,10.331,4.397,1.462,8.419,.714,'KERAMA MARAZZI','#323635')
  caption(w,17.146,4.397,1.462,4.036,.694,'Плитке','#323635')
  caption(w,23.769,4.397,1.462,4.263,.684,'Автопицца','#323635','#8ed838')
  caption(w,29.363,4.397,1.462,4.018,.684,'Автосуши','#323635','#f88141')
  w.box(cream,26.618,4.381,1.457,1.059,.743,.166)
  w.ring(iron,26.626,4.468,1.551,.338,.296,10,Math.PI,Math.PI*2,.721)
  w.rect(black,16.062,6.805,.092,5.37,2.119)
  trimLamp(w)
  caption(w,16.021,6.994,.147,4.967,1.013,'FanDeco','#252b2a')
  caption(w,16.643,6.174,.149,3.649,.431,'Салон освещения','#252b2a')
  caption(w,1.141,2.374,.173,1.031,.574,'13А','#23558a')
  pavement(w,-.37,4.049,l+.026,4.049,7.741,0xdddfd8,-.012)
}
function planter(w,x,z,tint){
  w.box(iron,x,.274,z,.782,.57,.567)
  for(let i=0;i<4;i++)w.rect(0x75462f,x,.122+i*.117,z+.288,.722,.096)
  for(let k=0;k<8;k++){
    const u=x-.303+k*.086,h=.689+Math.sin(k*17)*.085
    w.cylinder(k%2?green:0x3f582d,u,.56,z,.128,h-.416,.058,4)
    w.ring(k%2?tint:cream,u,h+.023,z+.095,.066,.007,5)
  }
}
function rounded(w,u,y,d,width,h,depth,tone){
  const half=width*.5
  w.box(tone,u-half*.4,y+h*.5,d+depth*.5,width*.6,h,depth)
  w.box(tone,u+half*.567,y+h*.5,d+depth*.21,width*.435,h,depth*.42)
  for(let i=0;i<8;i++){
    const at=(k,H)=>{
      const a=k*Math.PI/16
      return w.point(u+half*(.172+.828*Math.cos(a)),H,d+depth*(.412+.588*Math.sin(a)))
    }
    const center=w.point(u+half*.155,y+h,d+depth*.388)
    w.batch.quad(tone,center,at(i,y+h),at(i+1,y+h),center)
    w.batch.quad(tone,at(i,y),at(i+1,y),at(i+1,y+h),at(i,y+h))
  }
}
export function curtainShop(g,d){
  const w=entryFrame(g,d,true),upper=d.stairs.height,vol=d.drapery==='volkova'
  w.rect(vol?0x844831:0xd9d3c4,0,1.756,.079,4.478,3.54)
  if(vol){
    steps(w,0,d.stairs,true,0xb77968)
    doors(w,0,upper,.114,1.335,2.229,0x382928,0x92867f,1)
    w.box(0x56352a,0,upper+1.106,.201,.397,2.139,.034)
    for(const k of [-1,1]){
      const x=1.432*k
      w.box(cream,x,1.942,1.343,.426,2.707,.447)
      for(let i=0;i<5;i++){
        w.rect(0x9c5e40,x,.786+i*.546,1.574,.428,.114)
        w.rect(0x9c5e40,k*1.65,.786+i*.546,1.344,.019,.106)
      }
    }
    w.box(black,0,3.506,.984,3.488,.548,2.01)
    w.ring(0x9eae61,-1.416,3.521,2,.196,.183,16)
    caption(w,-.276,3.494,2.003,1.814,.479,'ШТОРЫ','#272e2c')
    caption(w,1.087,3.492,2.003,1.194,.239,'на Волкова','#272e2c','#a0e56a')
    glow(w,0,3.021,.151,.142,.144)
    w.rect(0x4c4034,1.122,1.863,.193,.364,.514)
  }else{
    rounded(w,0,0,0,3.16,.154,1.979,0x3c725a)
    rounded(w,0,.154,0,3.102,.024,1.996,0xd3cfc5)
    rounded(w,0,.176,0,3.096,.142,1.585,0x3c725a)
    rounded(w,0,.318,0,3.148,.023,1.591,0xcac9c4)
    doors(w,0,upper,.103,1.633,2.494,cream,0xe2e1d7)
    w.rect(iron,.003,2.602,.204,1.506,.328)
    w.box(iron,-1.554,1.481,1.215,.096,2.942,.107)
    for(let i=0;i<26;i++){
      const n=-1.553+Math.sin(i*1.732)*.118
      w.ring(i%2?0x436434:0x3f6026,n,.339+i*.105,1.345,.112,0,5)
    }
    rounded(w,0,2.886,0,3.567,.559,1.78,iron)
    caption(w,-.546,3.177,1.803,2.113,.487,'ШТОРЫ','#313936')
    const q=flank(w,.412,1.801,-.229)
    caption(q,.535,3.139,0,1.105,.247,'на бульваре','#313936','#a0e56a')
    for(const k of [-1,1])planter(w,k*1.977,.644,k<0?0xc64b3b:0x97b8c5)
  }
  caption(w,1.142,1.942,.221,.442,.293,'9–19','#433933')
  caption(w,-2.047,2.293,.171,.627,.431,vol?'14':'120','#224e7e')
  pavement(w,0,.617,0,vol?5.876:8.667,3.708,0xd6cfc2)
}
