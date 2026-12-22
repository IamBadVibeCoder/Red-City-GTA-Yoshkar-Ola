import {Wall} from './masonry.js'
import {plane,panel,label} from './retail-base.js'
import {entryWalk} from './entry-walk45.js'

const ivory=0xe6e1d6, tile=0xc6beb1, pink=0xb47c70, base=0x875045
const slate=0x524c48, steel=0x777e81, dark=0x343b3c, paint=0xf6f5ee
function bay(w,x,y,width,h,index){
  w.rect(ivory,x,y,.049,width+.14,h+.14)
  panel(w,8+index%7,x,y,.069,width,h,[0xd2d5ce,0x9ea5ab,0xb7bbb9][index%3])
  if(!w.detail)return
  const u=x+width*.167
  w.rect(paint,u,y,.09,.061,h)
  w.rect(paint,x,y+h*.223,.091,width,.048)
  if(width>1.8)w.rect(paint,x-width*.167,y,.09,.051,h)
  if(y<5.4)w.box(0xb4aea4,x,y-h/2-.039,.119,width+.21,.065,.167)
  else w.rect(0xb4aea4,x,y-h/2-.039,.084,width+.21,.065)
}
function ac(w,x,y){
  w.box(0x756f69,x,y,.162,.819,.53,.291)
  w.box(0xe4ddca,x,y,.241,.807,.507,.322)
  w.ring(0x879597,x-.154,y,.415,.201,0,9)
  w.ring(0xb4b7b2,x-.154,y,.418,.158,.131,9)
  w.rect(0x778794,x+.251,y+.097,.419,.158,.047)
  for(const s of [-1,1])w.box(slate,x+s*.288,y-.293,.247,.057,.089,.42)
}
function skin(w,n,lo,hi,levels,kind,avoid=[],blank=false){
  const W=w.width,H=hi-lo,pitch=hi/levels,mid=(lo+hi)*.5
  const city=kind==='city',clinic=kind==='clinic',republic=kind==='republic'
  const color=city?tile:clinic?0xddcca9:0xe1dfd4
  w.rect(color,0,mid,0,W,H)
  if(lo===0)w.rect(city?base:slate,0,.286,.018,W,.572)
  w.box(0x938e81,0,hi+.057,.01,W+.077,.196,.236)
  if(city&&w.detail){
    // Porcelain cladding joints stop at the edge of each return.
    for(let i=1;i<Math.floor(W/.598);i++)w.rect(0xaca496,i*.598-W/2,mid,.007,.013,H)
    for(let i=lo+.6;i<hi;i+=.6)w.rect(0xaca496,0,i,.008,W,.014)
  }
  if(blank)return
  const step=W/n,ww=Math.min(step*.679,2.14),y0=Math.ceil(lo/pitch-.01)
  for(let j=y0;j<levels;j++){
    const y=pitch*(j+.548)
    if(republic||clinic){
      const stripes=[0x9cb583,0xb4bb69,0xe5ca56,0x8db5a8,0xd3c776,0xf3ebdf]
      w.rect(republic?stripes[j%6]:[0xe0d4b8,0xc79991,0xf0e3c9][j],0,y,.018,W,2.16)
    }
    if(city&&j===levels-1)w.rect(pink,0,y+.87,.018,W,.426)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*step
      if(!j&&avoid.some(([pos,z])=>Math.abs(pos-x)<ww*.5+z))continue
      if(republic&&n>6&&(i%8===1||i%8===2))w.rect(0xb8584b,x,y,.029,step,pitch-.23)
      bay(w,x,y,ww,Math.min(pitch*.487,1.687),i+3*j+w.id)
      if(city&&w.detail&&j>0&&n>2&&(i*17+j*11+w.id*3)%23===2)ac(w,x-.125,y-1.228)
    }
  }
  if(city&&hi>4&&W>3.74){
    for(let i=0;i<n;i+=2){
      const x=(i-n*.5)*step+.086
      w.rect(pink,x,mid,.031,.281,H)
      if(w.detail){
        w.rect(0xa56659,x+.028,mid,.053,.021,H)
        w.box(0xd0c8b7,x+.181,mid,.089,.08,H,.16)
      }
    }
  }
}
function buildingWall(g,b,detail,part,k){
  const lev=Math.round(part.h/3.1)
  for(let i=0;i<part.p.length/2;i++){
    const w=plane(g,part,i,detail),n=Math.max(1,Math.round(w.width/3.16))
    const lo=k===1&&i>=1&&i<=6?b.spans[0].base:0
    const skip=k===0&&i===6?[[9.9-w.width/2,2.83]]:k===1&&i===8?[[w.width/2,2]]:
      k===1&&i===9?[[-w.width/2,2]]:[]
    const blind=w.width<2.8||k===1&&i===4||k===0&&i===8||k===2&&i===3
    skin(w,n,lo,part.h,lev,'city',skip,blind)
    if(k===1&&i===4){
      w.rect(base,0,7.88,.032,1.201,7.996)
      for(let j=1;j<4;j++)bay(w,0,j*3.1+1.57,1.034,1.719,j)
    }
    // A low covered link with a bank of windows on the courtyard side.
    if(k===2&&i===3){
      for(const y of [4.685,7.785])for(const x of [-1.879,1.879])bay(w,x,y,2.266,1.584,3)
      w.box(ivory,0,2.892,.306,w.width,.29,.629)
      for(let j=0;j<6;j++)bay(w,(j-2.5)*w.width/6,1.64,w.width/6-.121,1.623,j)
    }
  }
  g.use('plain').horizontal(0x77746b,part,part.h)
}
function entrancePlane(g,d,detail){
  const p=d.retailEntry?.p||d
  const w=new Wall(g.use('plain'),p.x,p.z,Math.atan2(-p.nx,p.nz))
  Object.assign(w,{g,detail,retail:g.use('retail')})
  return w
}
function stairs(w,s,side,c){
  const {start,depth,half,height:h,count}=s
  const step=(depth-start)/count
  w.box(0xa9a090,0,h*.5,start*.5,half*2,h,start)
  for(let i=0;i<count;i++){
    const a=depth-(i+.5)*step,y=h*(i+1)/count
    w.box(0xb6aea1,0,y*.5,a,half*2,y,step+.003)
    w.box(0x928c81,0,y-.029,a+step*.5,half*2+.055,.057,.052)
  }
  for(const sign of [-1,1]){
    const x=sign*half
    if(side){
      w.box(c,x,.541,depth*.5,.204,1.082,depth)
      w.box(0x554539,x,1.079,depth*.5,.238,.057,depth+.019)
      w.box(c,x,1.247,start*.5,.228,.347,start+.021)
    }
    if(!side||w.detail){
      const rail=side?0x65554b:steel
      for(const [v,y] of [[.285,h],[start,h],[depth,.103]])
        w.box(rail,x,y+.424,v,.05,.844,.05)
      for(const y of [.5,.862]){
        w.bar(rail,[x,h+y,.285],[x,h+y,start],.031)
        w.bar(rail,[x,h+y,start],[x,.103+y,depth],.031)
      }
    }
  }
}
function notices(w,y,v,l,r){
  const a=0xb03026
  for(const s of [-1,1])w.box(a,s*.799,y,v,1.542,.479,.054)
  label(w,-.799,y,v+.041,1.442,.347,l,'#982824')
  label(w,.799,y,v+.041,1.442,.347,r,'#982824')
}
function door(w,y,c,double){
  const width=double?1.713:1.324
  w.box(dark,0,y+1.085,.102,width+.168,2.232,.177)
  const n=double?2:1,step=width/n
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*step,side=i?-1:1
    w.box(c,x,y+1.076,.206,step-.018,2.126,.074)
    w.box(ivory,x+side*(step/2-.138),y+1.082,.275,.047,.269,.079)
    if(i===0)w.rect(0xe8e5d7,x,y+1.768,.251,.223,.126)
  }
}
function hospitalDoor(g,d,detail){
  const w=entrancePlane(g,d,detail),h=d.stairs.height,street=!!d.retailEntry
  const name=street?'ДЕТСКАЯ БОЛЬНИЦА':'ДЕТСКАЯ ГОРОДСКАЯ'
  stairs(w,d.stairs,true,street?0x845744:0xd19c90)
  door(w,h,street?0x666969:0x603329,!street)
  const width=street?5.159:4.942
  const u=street?-.504:0
  w.box(0x867b75,u,h+2.397,1.173,width,.139,2.417)
  w.box(ivory,u,h+2.713,1.196,width,.575,2.461)
  w.rect(0xcecdca,u,h+2.472,2.442,width,.089)
  for(const side of [-1,1]){
    if(street&&side===-1)continue
    w.box(street?0x714338:ivory,u+side*(width/2-.18),1.559,1.137,.284,3.126,2.263)
  }
  notices(w,h+2.722,2.456,name,street?'им. Л. И. СОКОЛОВОЙ':'ПРИЁМНОЕ ОТДЕЛЕНИЕ')
  label(w,street?-3.281:2.966,2.427,.197,.747,.438,'104','#224b6a')
  if(!detail)return
  if(street){
    // Pair of steel runners for pushchairs, set just above the stair nosings.
    for(const x of [-1.019,-.484])for(const offset of [-.045,.045])
      w.bar(0x544d42,[x+offset,h+.049,1.288],[x+offset,.168,3.067],.038)
    w.box(0xe5be39,1.448,.691,3.083,.277,.219,.048)
    w.ring(0x473d2e,1.448,.675,3.114,.061,.041,12)
    w.box(0xb99d86,-2.14,.497,1.068,1.388,.994,2.124)
    w.box(0x5e4439,-2.14,1.013,1.068,1.41,.054,2.153)
    label(w,-1.147,2.287,.19,.655,.334,'ВХОД','#a53522')
  }else{
    for(let i=0;i<7;i++){
      const a=i/6*1.387,x=-1.52-2.098*(1-Math.cos(a)),v=2.697-2.098*Math.sin(a)
      // Turn the low parapet back toward the wall, clear of the landing.
      w.box(0xc38d7d,x,.341,v,.553,.684,.554)
      w.box(0xe0b097,x,.695,v,.558,.043,.561)
      if(i>1){
        w.cylinder(0x705038,x,.784,v,.218,.204,.257)
        w.cylinder(0x5c7537,x,.944,v,.252,.221,.208)
        for(let j=0;j<3;j++)w.cylinder(j===1?0xf9bd57:0xce4131,x+.134*Math.cos(2*j),1.08,v+.146*Math.sin(2*j),.068,.109,.081)
      }
    }
  }
}
function annex(g,b,detail,kind){
  const clinic=kind==='clinic',d=b.doors.find(d=>d.id===(clinic?382:673))
  const main=clinic?7:9
  for(let i=0;i<b.p.length/2;i++){
    const w=plane(g,b,i,detail),n=Math.max(1,Math.round(w.width/(clinic?3.13:3.34)))
    const x=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
    skin(w,n,0,b.h,b.levels,kind,i===main?[[x,clinic?4.1:4.789]]:[],w.width<3.12)
    if(!clinic&&i===main){
      w.box(0xf7cb59,x,b.h+.373,.119,11.25,.78,.415)
      w.batch.quad(0xe4b442,w.point(x-5.622,b.h+.761,.237),w.point(x+5.622,b.h+.761,.237),
        w.point(x+.107,b.h+2.722,.237),w.point(x-.107,b.h+2.722,.237))
      for(const s of [-1,1])w.bar(0xa73529,[x+s*5.783,b.h+.722,.27],[x,b.h+2.759,.27],.148)
    }
  }
  g.use('plain').horizontal(0x817d73,b,b.h)
  const w=entrancePlane(g,d,detail),h=d.stairs?.height??0
  if(clinic){
    w.box(0xdcd2ba,0,1.619,.078,8.398,3.25,.182)
    for(let i=-5;i<=5;i++)w.rect(0xa99f8c,i*.739,1.61,.174,.017,3.247)
    for(let i=1;i<=4;i++)w.rect(0xa99f8c,0,i*.718,.174,8.397,.017)
    w.box(steel,0,3.415,1.731,8.845,.222,3.559)
    w.box(ivory,0,3.288,1.731,8.679,.064,3.492)
    stairs(w,d.stairs,false,ivory)
    notices(w,2.942,.192,'ДЕТСКАЯ ПОЛИКЛИНИКА','№ 1 · ЧЕХОВА, 21')
    w.rect(0x399a52,2.786,2.019,.2,.972,.643)
    w.rect(paint,2.786,2.019,.215,.38,.103)
    w.rect(paint,2.786,2.019,.217,.111,.373)
  }else{
    w.box(0x8b3839,0,3.218,1.642,8.422,.539,3.47)
    w.rect(0xe5b580,0,3.048,3.404,8.4,.039)
    label(w,0,3.269,3.428,6.426,.32,'ДЕТСКАЯ РЕСПУБЛИКАНСКАЯ КЛИНИЧЕСКАЯ БОЛЬНИЦА','#843331')
    for(const x of [-3.93,3.93])w.box(0x963c37,x,1.553,2.991,.318,3.131,.316)
    for(const x of [-2.235,2.235])for(let i=-1;i<=1;i++)bay(w,x+i*.838,1.553,.722,2.498,2)
  }
  door(w,h,clinic?0x534444:0x843d34,true)
}
export function childHospital(g,b,detail){
  if(detail)for(const d of b.doors)entryWalk(g,d,b,false)
  if(b.childClinic56)return annex(g,b,detail,b.childClinic56)
  b.parts.forEach((p,k)=>buildingWall(g,b,detail,p,k))
  const link=b.spans[0]
  g.use('plain').horizontal(0xb7af9f,link,link.base)
  for(const d of b.doors)hospitalDoor(g,d,detail)
}
