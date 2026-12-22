import {caption,doors,steps,venueWall} from './venue-parts.js'
import {face,sash,soffitLamp,officeGlass} from './academic-base.js'

const ivory=0xf6efdb,cream=0xf3ebd2,white=0xfbf9ee,lead=0x5e6569,gray=0xbcbeb9
const brown=0x715242,red=0x9a4539,salmon=0xde9583,ochre=0xecc768,blue=0x486078
const sides=[-1,1]
const dorms={7910:[0xe8c98e,0x793f38],7693:[0xe0c2ae,0xc0a596],7694:[0xd39488,0x985446],605:[0xebe9d8,0x76565b],30234:[0xeee9db,0x838185],29891:[0xe6dbbc,0x762d23],613:[0xda967e,0x854031]}
const floorColors={
  3957:[0xf0dda8,0xb47565],295:[ochre,0xad6352],345:[0xf4e8bf,0x765049],909:[0xe8cda5,0x824738],
  7692:[0xc7c6c2,lead],7699:[0xc7c6c2,lead],7702:[0xc7c6c2,lead],
  703:[salmon,0xdac6a6]
}
const emblems={mp:'МарГУ • П',mb:'МарГУ • Б',md:'МарГУ • Д',me:'МарГУ • Е',ml:'МарГУ • УЛК',ce:'Студпит',p3:'ПГТУ • № 3'}
const name='Марийский государственный университет'
const shared=(b,i)=>b.id===7699&&i===1||b.id===7692&&i===9
function sill(w,x,y,d,width,h,seed){
  if(w.detail)sash(w,x,y,d,width,h,seed,0xc0c9cd)
  else{
    w.rect(ivory,x,y,d,width+.178,h+.158)
    face(w,0xb7c5c6,x,y,d+.02,width,h,26,.76)
  }
}
function stripe(w,u,y,v,width,h,color,ink,title){
  w.rect(color,u,y,v,width+.041,h+.041)
  caption(w,u,y,v+.012,width,h,title,color===ivory?'#efe8d6':'#762421',ink)
}
function wing(w,b,L,side){
  const pitch=b.h/b.levels,u=L/2
  for(let j=0;j<b.levels;j++){
    const c=j===1?0xc49487:j===0?0x9fa5a4:j===3?0xb5b9b8:0xe6ded4
    face(w,c,u,(j+.5)*pitch,.014,L,pitch,3,.956)
    if(w.detail){
      const n=Math.max(1,Math.round(L/.966))
      for(let l=1;l<n;l++)w.rect(0x807e78,l*L/n,(j+.5)*pitch,.025,.016,pitch)
      for(let l=0;l<4;l++)w.rect(0x878987,u,(j+l/4)*pitch,.023,L,.017)
    }
  }
  if(side){
    const x=side.u,n=6
    w.rect(lead,x,b.h*.5,.031,4.022,b.h)
    for(let i=0;i<4;i++)for(let j=0;j<n;j++)
      face(w,0x677a95,x+(i-1.5)*.993,3.401+(j+.5)*(b.h-3.601)/n,.063,.95,(b.h-3.601)/n-.056,28,.832)
  }else if(L>5.5){
    const n=Math.floor(L/3.456)
    for(let i=0;i<n;i++)for(let j=0;j<b.levels;j++)
      sill(w,(i+.5)*L/n,(j+.532)*pitch,.071,1.601,pitch*.494,i+j)
  }
  w.box(ivory,u,3.66,.111,L,.142,.222)
}

export function universityWall49(g,b,e,i,detail){
  if(b.id===604)return canteenWall(g,b,e,i,detail)
  if(dorms[b.id])return dormWall(g,b,e,i,detail)
  const palette=floorColors[b.id]
  if(!palette||shared(b,i))return false
  const w=venueWall(g,b,detail,e),L=e.length,u=L/2,h=b.h
  const d=b.doors.find(d=>d.university49?.i===i)?.university49
  if([7692,7699,7702].includes(b.id)){wing(w,b,L,d);return true}
  const p=b.id===295,creamSchool=b.id===345,marble=b.id===703,med=b.id===909
  const n=b.levels,base=creamSchool?.867:med?.536:.54,H=(h-base-.337)/n
  const front=p&&d
  const [tone,plinth]=palette
  face(w,tone,u,h/2,.017,L,h,3,.938)
  w.rect(plinth,u,base/2,.044,L,base)
  w.box(ivory,u,h-.205,.052,L,.242,.226)
  if(marble){
    const z=base+2*H
    w.rect(cream,u,(z+h)/2,.031,L,h-z)
    w.box(ivory,u,z,.069,L,.166,.243)
    w.rect(0x968275,u,z-.139,.052,L,.042)
    if(detail){
      const ny=14,step=(z-base)/ny
      for(let j=0;j<ny;j++){
        const y=base+(j+.5)*step
        w.rect(0xf3d9b8,u,y-step/2,.034,L,.024)
        for(let x=.479+(j%2)*.513;x<L;x+=1.026)w.rect(0xf3d9b8,x,y,.036,.023,step)
      }
    }
  }
  const pitch=marble?3.932:med?3.78:creamSchool?2.871:3.446
  const count=Math.floor(L/pitch)
  const width=marble?1.38:med?2.37:creamSchool?1.521:1.75
  if(front){
    w.box(white,d.u,h-.489,.218,18.028,.831,.447)
    for(const dir of sides)for(let y=0;y<3;y++){
      const x=d.u+dir*(1.847+y*3.594)
      w.box(ivory,x,h/2,.212,.733,h-.057,.569)
      w.box(0xd19b82,x,.393,.206,.754,.793,.601)
      w.box(white,x,h-.924,.22,.924,.281,.651)
    }
    for(let j=0;j<n;j++)for(let k=-2;k<=2;k++){
      if(j===0&&Math.abs(k)<2)continue
      sill(w,d.u+k*3.594,base+(j+.514)*H,.069,2.312,H*.71,j+k)
    }
  }
  if(creamSchool&&d){
    w.rect(ochre,d.u,2.484,.053,10.447,3.511)
    for(const s of sides)sill(w,d.u+3.689*s,2.613,.071,1.373,2.148,2)
  }
  if(marble&&d?.key==='ce'){
    w.rect(ivory,d.u,2.277,.081,3.191,4.353)
    w.ring(ivory,d.u,4.351,.079,1.592,.01,24,0,Math.PI)
    for(const s of sides){
      for(let i=0;i<8;i++)w.box(0xebdcc3,d.u+s*1.243,.722+i*.473,.126,.722,.427,.115)
      for(let i=0;i<6;i++)w.bar(lead,[d.u,4.351,.083],[d.u+s*1.574*Math.sin(i*.2618),4.351+1.574*Math.cos(i*.2618),.085],.021)
    }
  }
  for(let j=0;j<n;j++)for(let k=0;k<count;k++){
    const x=(k+.5)*L/count,y=base+(j+.5)*H
    const skip=front?9.8:creamSchool?5.814:med?2.251:marble&&d?.key==='ce'?2.384:1.922
    if(d&&Math.abs(x-d.u)<(b.id===3957?3.651:med?3.674:skip)&&(front||j===0||marble&&j===1))continue
    const hh=(creamSchool||p)?.595*H:.531*H
    if(creamSchool)w.rect(0x8c8a83,x,y-H*.361,.064,width+.178,H*.198)
    sill(w,x,y,.086,width,hh,k+j)
  }
  return true
}

export function universityEntry49(g,d){
  const {key}=d.university49,p=d.stairs,y=p?.height||.051
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  if(p)steps(w,0,p,!p.turn&&p.count>=3,gray)
  const sign=emblems[key]||d.tenants[0].name
  if(key==='c3')return canteenDoor(w,p,y)
  if(dorms[d.b.id])return dormEntry(w,d,key,p,y)
  if(key==='mp'){
    for(let i=-1;i<=1;i++)doors(w,i*3.594,y,.191,2.342,2.598,ivory,0x76838a)
    for(const s of sides)stripe(w,s*1.847,y+1.784,.506,.521,.391,red,'#fff6db','МарГУ')
    stripe(w,0,y+2.993,.201,1.891,.498,red,'#f3d880',sign)
    return
  }
  if(key==='ce'){
    doors(w,0,y,.226,1.754,2.257,ivory,0x839692)
    const h=y+2.777
    w.box(ivory,0,h,1.224,3.781,.186,2.473)
    for(const s of sides){
      w.bar(0x69767b,[0,h+.644,2.383],[2.116*s,h+.044,2.383],.072)
      w.box(gray,s*1.309,h/2,1.144,.09,h,.096)
    }
    w.batch.quad(ivory,w.point(-2.082,h+.038,2.393),w.point(2.082,h+.038,2.393),
      w.point(.044,h+.644,2.393),w.point(-.044,h+.644,2.393))
    stripe(w,0,y+2.442,.225,1.526,.268,red,'#faf1e2',sign)
    return
  }
  if(key==='me'){
    const top=3.458
    w.box(0xdcd9d6,0,top+.292,1.63,9.614,.614,3.391)
    w.box(0x653f33,0,y+1.179,.092,2.732,2.378,.189)
    for(const s of sides){
      const x=s*2.444
      for(let j=0;j<7;j++){
        w.box(j%2?0xc2a58b:0xcfa88f,x,y+.202+j*.38,1.37,.638,.377,.664)
        w.box(j%2?0xb39784:0xd9b598,s*1.786,y+.201+j*.381,.084,.783,.377,.243)
      }
      w.box(ivory,s*.093,y+1.217,.226,.039,.452,.056)
      w.rect(0x465059,s*.665,y+2.059,.194,1.293,.537)
      stripe(w,s*1.852,y+1.848,.216,.605,.431,red,'#fff6dc',sign)
    }
    stripe(w,0,top+.312,3.338,7.23,.608,ivory,'#872e27',name)
    return
  }
  const b=key==='mb',med=key==='md',lab=key==='ml'
  const top=b?3.871:med?3.031:y+2.468
  const width=b?11.276:med?11.74:lab?4.537:2.706
  const depth=b?3.482:med?2.265:lab?1.665:1.113
  doors(w,0,y,.204,b?2.18:lab?3.832:1.722,b?2.558:2.302,med?brown:ivory,med?0x5e4536:0x758697,lab?4:2)
  w.box(gray,0,top+.137,depth/2,width,.272,depth)
  soffitLamp(w,0,top-.036,depth*.69,1.068,.235)
  if(b||med)for(const s of sides){
    const u=s*(p.half-.039)
    w.box(b?ochre:ivory,u,(top+y)/2,p.start-.098,.191,top-y,.211)
    stripe(w,(med?1.296:1.929)*s,y+1.818,.208,.761,.472,red,'#fff6dc',sign)
  }
  if(b||lab)stripe(w,0,top+.143,depth+.02,b?8.385:4.473,b?.518:.327,ivory,'#872e27',name)
  if(!b&&!lab&&!med)stripe(w,0,top+.151,depth+.012,2.015,.365,red,'#fff8dd',sign)
}

// Dormitories share the central fire wall at Karl Marx Street.
// Leave the common face clear in both variants, even at low detail.
function dormWall(g,b,e,i,detail){
  if(b.id===29891&&i===5||b.id===613&&i===1)return true
  const w=venueWall(g,b,detail,e),L=e.length,h=b.h,u=L/2
  if(b.id===7910)return sovietDorm(w,h,L,b.doors.find(d=>d.university49?.i===i)?.university49)
  const [tone,base]=dorms[b.id],terracotta=b.id===613
  if(b.id===30234&&b.levels===1){
    const j=b.outerWall[i]
    face(w,0xb7bdbe,u,h/2,.016,L,h,3,.941)
    w.rect(base,u,.212,.048,L,.421)
    w.box(lead,u,h-.078,.047,L,.162,.213)
    if(j>=3&&j<=9&&j!==6)sill(w,u,1.687,.064,L-.317,1.366,i)
    return true
  }
  const entry=b.doors.find(d=>d.university49?.i===(b.outerWall?.[i]??i))?.university49
  const light=terracotta?0xc1a586:0xd9cfaf
  const pitch=(h-.857)/b.levels
  face(w,tone,u,h/2,.016,L,h,terracotta?1:2,.91)
  const twin=b.id===7693||b.id===7694
  if(b.id===7693)w.rect(0xf5ebdf,u,1.96,.041,L,3.82)
  if(terracotta)face(w,light,u,pitch+.421,.032,L,2*pitch+.771,3,.94)
  w.rect(base,u,.36,.058,L,.72)
  w.box(gray,u,h-.114,.077,L,.136,.154)
  if(terracotta){
    w.box(0xc7a183,u,pitch*2+.789,.097,L,.173,.238)
    if(detail&&L>4){
      const n=Math.floor(L/1.94)
      for(let j=0;j<n;j++)w.box(tone,(j+.5)*L/n,h+.225,.05,.79,.535,.244)
    }
  }
  const n=Math.floor(L/3.15)
  if(entry?.key==='p6'){
    w.bar(0xd0a833,[0,3.911,.13],[L,3.911,.13],.063)
    w.bar(0xd0a833,[.45,.721,.13],[.45,3.911,.13],.054)
  }
  for(let j=0;j<n;j++){
    const x=(j+.5)*L/n
    for(let k=0;k<b.levels;k++){
      const y=.658+(k+.491)*pitch
      if(twin&&entry&&k===0&&x<8.73)continue
      if(entry&&k===0&&Math.abs(x-entry.u)<(entry.key==='p7'?3.621:entry.key==='p6'?5.045:2.178))continue
      const balcony=terracotta&&k>=2&&entry&&j===1
      const wide=balcony?2.283:1.591
      const rise=balcony?2.033:1.428
      w.rect(lead,x,y,.066,wide+.223,rise+.229)
      w.rect(cream,x,y,.069,wide+.141,rise+.148)
      officeGlass(w,28,x,y,.082,wide,rise,0xc0c6c6,.79)
      if(detail){
        w.rect(white,x,y,.114,.069,rise)
        w.rect(white,x,y+.333,.115,wide,.049)
        w.rect(0x9a8e7c,x,y-rise/2-.138,.122,wide+.269,.116)
      }
      if(balcony){
        w.box(0x9a6952,x,y-1.071,.439,4.981,.157,.915)
        for(const y0 of [-.187,-.621,-.881])w.box(0x854238,x,y+y0,.876,4.933,.039,.037)
        for(const s of sides)w.box(0x854238,x+s*2.444,y-.167,.444,.049,.044,.853)
        if(detail)for(let l=-4;l<=4;l++)w.box(0x683733,x+l*.609,y-.594,.873,.03,.811,.037)
      }
    }
  }
  // The July panoramas show a second stack facing the street, next
  // to the central setback. The access stair faces the courtyard.
  if(twin&&(entry||i===11)){
    const dark=0x5d453d
    for(let k=2;k<b.levels;k++){
      const y=.645+k*pitch
      w.box(0xb6aea7,3.108,y,.536,6.17,.169,1.071)
      for(const h0 of [.119,.917,.737])w.box(dark,3.097,y+h0,1.049,6.17,.034,.033)
      w.box(dark,6.187,y+.914,.544,.034,.034,1.047)
      for(let j=0;j<=4;j++)w.box(dark,1.532*j+.047,y+.487,1.045,.038,.897,.039)
      if(detail)for(let j=0;j<20;j++)w.box(dark,(j+.5)*.303,y+.418,1.045,.018,.618,.018)
    }
    if(entry&&b.id===7694)for(const y of [4.215,4.323])w.bar(0xf0ba46,[0,y,.178],[L,y,.178],.039)
  }
  if(b.id===30234&&b.outerWall?.[i]===19){
    const x=L*.75,span=L*.49
    for(let k=1;k<b.levels;k++){
      const y=.647+k*pitch
      w.box(0xd0c8b3,x,y,.795,span,.194,1.598)
      w.box(0xe4b958,x,y+.572,1.555,span,.921,.129)
      w.box(0x887353,x,y+1.052,1.548,span,.049,.153)
      for(const s of sides){
        w.box(0xd1a959,x+s*(span*.5-.064),y+.541,.758,.126,.902,1.522)
        if(detail)w.box(0xa7884d,x+s*(span*.5-.064),y+1.151,1.533,.052,.245,.053)
      }
      if(detail){
        w.box(0xb18848,x,y+.278,1.621,span,.039,.025)
        w.box(0xd4c9a9,x,y+.877,1.621,span,.041,.046)
      }
    }
  }
  return true
}

function cornerLanding(w,key,p,y,title){
  const n=key==='m4'?4:5,h=p.half,run=(p.depth-p.start)/p.count
  const side=h+run*p.count,metal=0x784c39
  for(let i=0;i<p.count;i++){
    const x=h+run*(i+.5),top=p.height*(1-i/p.count)
    const depth=p.start+run*(i+1)
    w.box(0x80766c,x,top*.5-.017,depth*.5,run+.009,top+.033,depth)
    w.box(gray,x,top-.009,depth*.5,run+.026,.034,depth+.019)
  }
  for(const s of sides){
    const end=s>0?side:-h,x=s*h
    if(s<0)w.bar(metal,[x,y+.882,.027],[x,y+.882,p.start],.048)
    else w.bar(metal,[x,y+.882,.092],[side,.882,.092],.047)
    w.bar(metal,[x,y+.882,p.start],[end,.887,p.depth],.048)
    w.cylinder(metal,x,y+.438,p.start,.029,.883,.029,6)
    w.cylinder(metal,x,y+.438,.092,.029,.883,.029,6)
    if(s>0)w.cylinder(metal,side,.438,.092,.029,.883,.029,6)
    w.cylinder(metal,end,.447,p.depth,.029,.881,.029,6)
  }
  const tone=n===4?0xf9ead9:0xba8774
  w.box(tone,-1.092,y+1.149,.176,5.574,2.294,.346)
  w.batch.quad(0x753a2f,w.point(-3.956,y+2.31,1.132),w.point(1.913,y+2.31,1.132),w.point(1.913,y+2.867,.026),w.point(-3.956,y+2.867,.026))
  w.box(0x643a30,-1.021,y+2.313,1.132,5.872,.068,.084)
  for(const x of [-2.681,0,2.249]){
    const width=x<0?2.151:1.04
    const v=x>2?.126:.394
    w.box(0x49332b,x,y+1.064,v,width,2.139,.094)
    w.box(0x9a8f7a,x+.321,y+1.126,v+.074,.031,.236,.071)
    if(x===0){
      w.box(n===5?0xf1ba34:ivory,x,y+1.646,v+.069,.196,.269,.041)
      w.box(0x545353,.718,y+1.232,v+.024,.081,.167,.112)
    }
  }
  stripe(w,2.751,3.915,.146,1.298,.469,red,'#fff8dd',title+' • № '+n)
}
function dormEntry(w,d,key,p,y){
  const n=d.tenants[0].name.match(/№(\d+)/)?.[1]
  const title=d.tenants[0].name.includes('МарГУ')?'МарГУ':'ПГТУ'
  if(key==='m8'){
    w.box(0x56352e,0,1.443,.135,3.456,2.788,.276)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.833
      w.rect(0x88473b,x,1.236,.283,.794,2.174)
      w.rect(0x755041,x,1.273,.291,.654,1.874)
      w.rect(0x513833,x,1.239,.293,.647,.036)
      w.rect(0x6a7479,x,2.588,.287,.719,.382)
      w.box(gray,x+(i%2?.274:-.274),1.16,.338,.039,.159,.079)
    }
    for(const s of sides){
      w.box(0xdec8ab,s*1.989,1.578,.404,.459,3.133,.868)
      w.box(ivory,s*1.989,3.051,.431,.564,.237,.917)
      stripe(w,s*2.671,1.862,.147,.508,.352,red,'#f9f0d7','МарГУ')
    }
    w.box(ivory,0,3.224,.387,4.647,.242,1.052)
    stripe(w,0,2.562,.321,.769,.397,red,'#ffffff',title+' • № '+n)
    return
  }
  if(p?.turn)return cornerLanding(w,key,p,y,title)
  if(key==='p6'){
    w.box(lead,0,y+1.328,.227,8.243,2.652,.469)
    for(let i=-5;i<=5;i++)w.rect(i===0?0x72787d:0x858789,i*.732,y+1.189,.468,.699,2.371)
    w.box(0xc8a053,0,y+2.514,.451,8.221,.243,.059)
    w.box(0x929190,0,y+2.821,1.307,8.359,.349,2.638)
    for(const s of sides)w.box(gray,s*(p.half-.052),y+1.323,p.start-.039,.174,2.662,.185)
    stripe(w,4.668,y+1.793,.168,.856,.445,red,'#fff6dc',title+' • № '+n)
    w.box(ivory,1.306,y+1.511,.484,.248,.353,.029)
    w.box(0x2d3539,.267,y+1.149,.519,.034,.276,.094)
    return
  }
  if(key==='p9'){
    doors(w,0,y,.163,1.638,2.278,cream,0x8c939a)
    stripe(w,0,y+2.558,.204,1.661,.348,red,'#ffffff',title+' • № '+n)
    return
  }
  const upper=key==='p8',light=key==='p7'
  const width=upper?2.873:light?1.801:3.251
  const shade=light?0x4e3a32:0x9c5e52
  w.box(lead,0,y+1.151,.096,1.678,2.254,.202)
  w.box(0x633f31,0,y+1.127,.211,1.521,2.244,.053)
  w.box(0xdac6a7,-.371,y+1.347,.253,.367,.247,.023)
  w.box(0x372c2b,-.612,y+1.079,.283,.046,.273,.074)
  w.box(shade,0,y+2.446,.783,width,.115,1.627)
  for(const s of sides)w.bar(lead,[s*width*.431,y+1.793,.017],[s*width*.431,y+2.391,1.493],.036)
  const x=light?2.229:-1.339
  if(light)sill(w,x,y+1.241,.071,1.833,1.572,1)
  stripe(w,x,light?y+2.393:y+1.492,.195,light?1.873:.899,.437,red,'#f8eadd',title+' • № '+n)
}

function sovietDorm(w,h,L,entry){
  const u=L/2,e=entry?.u
  face(w,0xe6c789,u,h*.5,.014,L,h,3,.942)
  w.rect(0xdac6af,u,1.667,.047,L,3.302)
  w.rect(0x863e30,u,.123,.068,L,.243)
  w.box(ivory,u,3.239,.088,L,.153,.213)
  w.box(0x615444,u,h-.112,.114,L,.231,.311)
  const n=Math.floor(L/3.343)
  const opening=(x,y,j)=>{
    if(j){
      w.rect(ivory,x,y,.078,2.217,2.373)
      w.rect(0xcaaa7a,x,y,.081,2.028,2.156)
      w.box(ivory,x,y+1.014,.089,2.066,.136,.217)
    }
    sill(w,x,y,.092,1.642,j?1.687:1.518,j)
    w.box(0x92806c,x,y-.892,.142,1.916,.103,.179)
  }
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    const x=(i+.5)*L/n
    if(!entry||Math.abs(x-e)>4.129)opening(x,(j+.495)*h/3,j)
  }
  if(!entry)return true
  w.box(0xf0cd91,e,h+.286,.091,5.972,.729,.263)
  w.box(lead,e,h+.673,.114,6.127,.082,.313)
  w.box(cream,e,h-.284,.184,6.417,.181,.469)
  for(const s of sides){
    for(const y of [5.06,8.096])opening(e+s*1.087,y,1)
    w.box(ivory,e+2.831*s,6.422,.089,.373,6.211,.263)
    w.box(0xc3b192,e+2.831*s,6.408,.174,.389,.132,.231)
    w.box(cream,e+2.831*s,9.32,.154,.555,.429,.266)
  }
  for(let i=-8;i<=8;i++)w.box(cream,e+i*.261,6.69,.136,.129,.474,.136)
  for(const y of [6.418,6.955])w.box(white,e,y,.133,4.512,.086,.173)
  return true
}

function canteenWall(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e),L=e.length,u=L/2,h=b.h
  const d=b.doors.find(d=>d.university49?.i===i)?.university49
  face(w,0xf2cbb1,u,h*.5,.014,L,h,3,.942)
  w.rect(0xc8957a,u,.406,.043,L,.795)
  w.box(lead,u,h-.077,.067,L,.143,.162)
  if(d){
    for(let i=0;i<4;i++){
      const x=d.u+i*3.372-9.986
      sill(w,x,5.483,.075,i===1?1.686:1.027,1.796,i)
      if(i<2)sill(w,x,2.156,.069,i===1?1.71:1.075,1.675,i)
    }
    w.rect(0x606666,L-1.232,5.736,.075,1.335,1.121)
    if(detail)for(let i=-2;i<=2;i++){
      w.rect(0x384446,L-1.232+i*.241,5.736,.091,.023,1.107)
      w.rect(0x394851,L-1.232,5.736+i*.219,.085,1.317,.026)
    }
    w.rect(0x464543,d.u+4.855,.433,.064,1.544,.487)
  }else if(L>12){
    const count=Math.floor(L/4.44)
    for(let j=0;j<count;j++)for(let k=0;k<2;k++)sill(w,L*(j+.5)/count,2.239+3.287*k,.064,1.799,1.643,k)
  }
  return true
}

function canteenDoor(w,p,y){
  for(const s of sides){
    const x=s*1.347,u=s*p.half
    w.box(0xdec0a4,u,(y+.621)*.5,p.start*.5,.174,y+.621,p.start)
    for(let i=0;i<p.count;i++){
      const v=p.start+.292*(i+.5),H=y*(1-i/p.count)
      w.box(0xc3987d,u,(H+.628)*.5,v,.188,H+.628,.296)
      if(s>0)w.box(0x975947,0,H+.024,v,p.half*2-.151,.033,.279)
    }
    w.rect(s<0?0xc19474:0x372c2b,x,y+1.104,.137,1.071,2.183)
    w.rect(s<0?0xdfb297:0x4c3a36,x,y+1.097,.164,.973,2.114)
    w.box(brown,x+.348,y+1.126,.21,.03,.225,.082)
    if(s>0)w.rect(0xe4ddca,x,y+1.564,.198,.226,.312)
  }
  w.box(0xd8b69b,0,y+2.831,.811,5.814,.207,1.679)
  w.box(0x998e7c,0,y+2.879,1.67,5.891,.093,.042)
  stripe(w,0,y+2.328,.193,1.179,.483,red,'#fff8dd','СтудПит')
}
