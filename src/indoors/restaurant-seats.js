import {plant} from './food-display.js'
import {display} from './retail-fixtures.js'
import {tableService} from './restaurant-meal.js'
import {marker} from './restaurant-art.js'
import {surface} from './retail-surface.js'
import {cushion} from './inn-fabric.js'
import {kilim,seatPrint} from './restaurant-decor.js'
import {musselPot} from './restaurant-garden.js'

const pi=Math.PI,sides=[-1,1]
const ivory=0xf5ebd6,gold=0xd6ac60,dark=0x342d29,black=0x292526,oak=0xab6d3e
const fabric=new Set(['festival70','silk','china','onar','chateau','feast'])
const informal=new Set(['ram','guests','deep','baku','vine','chicago','inspector','fan','barn','milano','sakura'])
const loop=new Set(['bamboo','vine','dynasty','mountain','silk','shell','supper','nairi','friends','shkaf'])
const mixed=new Set(['chester','terrace','shell'])
const signedTables=new Set([...mixed,'nairi','premiere','guang','yoma','friends','shkaf','shavi','muka','dito','laiver'])

function seat(r,x,z,s,seat,house,bench,quick){
  const k=r.kit
  const formal=fabric.has(house)
  const metal=house==='ludo'?0xc99867:formal?gold:quick||loop.has(house)?black:0x583929
  const w=bench?1.293:.482
  const h=bench?.469:.477
  const back=bench?.699:house==='china'||formal?.606:house==='ludo'?.203:.454
  const at=z+s*(bench?.247:.215)
  if(bench||house==='china'){
    k.box(house==='china'?seat:dark,x,.206,z,w,.394,.477)
    k.box(seat,x,.288,z+s*.243,w-.072,.231,.031)
  }else{
    for(const i of sides)for(const j of sides)k.box(metal,x+i*.163,.218,z+j*.172,.031,.447,.038,0,-.116*i,.117*j)
  }
  if(bench||house==='dynasty'||house==='vine'||house==='deep'||house==='silk'||house==='ludo'||house==='nairi'||
    house==='friends'||house==='shkaf'||house==='premiere'){
    const fabric=r.cushions??=surface(r,'Ткань кресел')
    const g=display(r,0,0)
    cushion(fabric,g,seat,x,h-.07,z,w,.143,bench?.51:.471)
    const height=house==='ludo'?.889:h+back*.441
    cushion(fabric,g,seat,x,height,at,w,back,.141,.136*s,bench&&!signedTables.has(house)&&house!=='deep')
    if(house==='ludo')for(const side of sides)k.box(metal,x+side*.193,.661,at,.031,.437,.035)
  }else{
    k.box(seat,x,h-.056,z,w,.112,bench?.508:.477)
    k.box(seat,x,h+back*.447,at,w,back,bench?.141:.088,0,0,.136*s)
  }
  if(bench){
    for(const i of sides){
      k.box(house==='sakura'?0xb72d25:seat,x+i*.609,.581,z,.095,.284,.536)
      if(house==='sakura')k.box(0xbd3327,x+i*.615,.794,at,.073,.693,.216,0,0,.138*s)
      k.box(0x472e29,x+i*.61,.726,z,.086,.026,.467)
      if(house==='vine')k.box(0x913429,x+i*.473,.603,z-.051*s,.224,.267,.119,i*.36,i*.18)
    }
    if(house==='chester'){
      for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)
        k.ball(0x102e21,x+i*.212+.083*(j%2),.62+j*.153,at-(.09-.021*j)*s,.041,.039,.037)
    }else for(let i=-3;i<=3;i++)k.box(black,x+i*.157,.833,at-.057*s,.006,.47,.008,0,0,.136*s)
  }else if(formal){
    k.box(house==='china'?ivory:gold,x,.865,at+.069*s,.49,.068,.011)
    k.box(metal,x,1.044,at+.036*s,.496,.036,.101,0,0,.136*s)
    if(house==='china'){
      for(const i of sides)k.ball(ivory,x+i*.06,.857,at+.091*s,.156,.095,.046,0,i*.356)
    }
  }else if(loop.has(house)){
    for(const i of sides)k.box(seat,x+i*.209,.649,at-.096*s,.083,.237,.268,-s*i*.273,0,.196*s)
    k.box(seat,x,.913,at+.021*s,.378,.037,.066)
  }
  if(!bench&&mixed.has(house))seatPrint(r,house,x,h+back*.447,at,s)
}

function setting(k,x,z,number,table,occupied,meal){
  if(meal){
    k.box(ivory,x+.31,.821,z-.168,.132,.023,.234)
    for(let i=0;i<2;i++)k.box(0xabb1ac,x+.29+.042*i,.839,z-.16,.015,.013,.193)
    return
  }
  const place=.817
  for(const s of sides){
    k.rod(ivory,x,place,z+s*.207,.238,.016,.238)
    k.rod(0xe4ccaa,x,.827,z+s*.207,.182,.009,.182)
    if(occupied||number%3===0)for(let l=0;l<4;l++){
      const a=.063*Math.cos(l*1.571),b=.063*Math.sin(l*1.571)
      k.ball([0xd69949,0x904118,0x76a04c,0xa83c1e][l],x+a,.851,z+s*.207+b,.064,.043,.058,l)
    }
    const offset=-s*.183
    k.box(table?0xd4aa6b:ivory,x+offset,.816,z+s*.214,.097,.012,.177)
    k.box(0x9f9992,x+offset,.827,z+s*.214,.012,.011,.133)
    if(!(occupied||meal)){
      k.rod(0xe6e1d3,x+s*.194,.862,z+s*.157,.086,.095,.086)
      k.rod(0x764629,x+s*.194,.913,z+s*.157,.077,.009,.077)
    }
  }
  if(table){
    k.rod(gold,x+.378,.858,z,.078,.099,.078)
    if(number%3===2){
      k.rod(ivory,x+.378,.959,z,.045,.161,.045)
      k.lamp(0xffc568,x+.378,1.061,z,.016,.043,.016)
    }else{
      for(let j=0;j<3;j++){
        const a=j*2.39
        k.rod(0x425928,x+.378-.018*j,.96,z+.023*Math.sin(a),.008,.196,.008,0,.08*j)
        k.ball(j===1?ivory:0xb8382d,x+.378-.039*j,1.062+j*.021,z+.024*Math.sin(a),.084,.078,.083)
      }
    }
  }else{
    k.box(oak,x+.351,.857,z,.095,.094,.104)
    for(let j=0;j<3;j++)k.box(ivory,x+.351,.915,z+j*.016,.081,.099,.013,0,.174*j-.174)
  }
}

function group(r,x,z,index,guests,meal=false){
  const k=r.kit,p=r.profile,house=p.house
  const table=p.route==='table'
  const formal=fabric.has(house)
  const bench=(informal.has(house)||house==='chester'&&x<0||
    house==='shell'&&index%2===0||house==='terrace'&&index%2===1||
    house==='premiere'&&index%2===0||house==='yoma'&&x<0||house==='shkaf'&&index===1)&&!meal
  const two=!guests&&!meal&&!bench&&table&&index%3===0
  const w=bench||two?1.228:meal?1.042:1.021
  const seatTone=house==='lavash'&&x<0?0x363435:house==='ram'&&index%2?0x655e5a:house==='guests'&&index%2?0x83263d:
    house==='auto'&&x<0?0xd8642d:house==='chester'&&!bench?0xeed7b5:house==='shell'&&!bench?0x2d302f:
    house==='terrace'&&!bench?0x99a641:house==='deep'?0x552c50:house==='premiere'&&bench?0xba2522:
    house==='shkaf'&&index%2===0?0x687966:p.upholstery
  const top=house==='festival70'?0xaf2937:formal?(house==='chateau'?0xe9bc50:ivory):house==='lavash'||house==='milano'||house==='deep'||house==='dynasty'||house==='sakura'?0x302a29:
    house==='like'||house==='bamboo'?0xe4cca8:!table?0xd0985d:house==='shell'?0xc4884b:house==='dito'?0xe4ddca:house==='muka'?0xc59e7c:house==='shavi'?0x79a88d:
      house==='shkaf'?0xd8ad7b:house==='premiere'||house==='yoma'?0x413731:house==='friends'?0x267563:
      ['nairi','chester','terrace'].includes(house)?0x54311e:0x885032
  k.box(dark,x,.039,z,.486,.065,.411)
  k.box(black,x,.402,z,.133,.733,.123)
  if((house==='chester'||house==='shkaf'||house==='shavi'||house==='dito')&&!meal&&!bench&&!two)k.rod(top,x,.777,z,.958,.064,.958)
  else k.box(top,x,.777,z,w,.064,.786)
  if(formal){
    for(const s of sides){
      k.box(top,x,.587,z+s*.381,w,.369,.047,0,0,-.111*s)
      for(let j=0;j<5;j++)k.box(top,x+w*.187*(j-2),.589,z+s*.409,.065,.368,.032,0,0,-.111*s)
    }
  }
  if(house==='milano'||house==='dynasty')k.box(gold,x,.763,z,w+.015,.016,.799)
  const reach=bench?.747:.698
  for(const s of sides){
    if(meal&&s<0)continue
    if(two)for(const j of sides)seat(r,x+j*.31,z+s*reach,s,seatTone,house,false,false)
    else seat(r,x,z+s*reach,s,seatTone,house,bench,!table)
    if(guests){
      const guest={x,z:z+s*reach,yaw:s>0?0:pi,phase:x+3.287*s,seated:bench?.469:.477,
        speed:0,variant:guests[s===1?1:0],table:{snack:false,side:s,height:.809,distance:reach}}
      ;(r.waiting??=[]).push(guest)
    }
    r.block(x,z+s*reach,bench?1.292:two?1.121:.499,.594)
  }
  r.block(x,z,w,.813)
  if(house==='nairi')kilim(display(r,x,z,pi/2),0,.81,0,.411,w-.025,true)
  setting(k,x,z,index,table,!!guests,meal)
  if(!meal&&house==='shell')musselPot(k,x-.371,.81,z)
  if(bench&&house==='yoma'){
    for(const i of sides){
      for(const j of sides)k.box(black,x+i*.691,1.687,z+j*1.074,.042,3.376,.043)
      k.box(black,x+i*.691,3.382,z,.067,.067,2.185)
      k.box(black,x,3.381,z+i*1.074,1.409,.067,.049)
    }
    // Include the iron corners in the same footprint as the cushions.
    r.block(x,z,1.426,2.204)
  }
  if(meal)tableService(r,x,z)
}

export function restaurantSeats(r){
  if(r.profile.house==='deep')deep(r)
  else arrange(r)
  r.cushions?.finish()
}

function deep(r){
  const k=r.kit,seat=r.profile.upholstery
  const f=display(r,-r.width/2,.482,pi/2)
  const cover=r.cushions=surface(r,'Диван у стены')
  // The coffee shop has a continuous banquette against the charcoal wall,
  // with the small dark tables facing out into the room.
  f.box(black,0,.191,.371,6.973,.368,.706)
  f.block(0,.375,6.984,.753)
  for(let i=0;i<8;i++){
    const u=(i-3.5)*.867
    cushion(cover,f,seat,u,.397,.407,.874,.157,.628)
    cushion(cover,f,seat,u,.878,.157,.872,.921,.211,.116)
    for(let n=0;n<3;n++)f.box(dark,u+(n-1)*.201,.831,.259,.006,.52,.014,0,0,.116)
  }
  for(let j=0;j<4;j++){
    const u=(j-1.5)*1.664
    f.rod(dark,u,.057,1.132,.487,.074,.487)
    f.rod(black,u,.414,1.132,.081,.695,.081)
    f.box(black,u,.777,1.132,1.113,.065,.768)
    f.box(0x484441,u,.797,1.132,1.126,.013,.78)
    f.block(u,1.132,1.128,.782)
    for(const s of sides){
      f.rod(ivory,u,.821,1.132+s*.167,.228,.02,.224)
      f.rod(0xe4c583,u,.854,1.132+s*.167,.145,.063,.145)
      f.rod(0xf7a437,u,.892,1.132+s*.167,.148,.014,.148)
      f.box(0xb58a52,u-.202*s,.819,1.132+s*.144,.072,.017,.157)
      f.box(0xc5c3b4,u-.202*s,.834,1.132+s*.144,.013,.011,.197)
    }
    f.ball(0x3e909b,u+.416,.875,1.124,.18,.148,.187)
    for(let i=0;i<8;i++)f.ball(0xc92770,u+.404+.049*Math.cos(i),.938,1.112+.049*Math.sin(i),.076,.038,.033,-i)
    f.rod(0xfcc365,u+.406,.948,1.112,.044,.024,.044)
    const z=1.829
    f.box(0x552c50,u,.407,z,.573,.116,.555)
    f.box(0x552c50,u,.804,z+.256,.571,.831,.081,0,0,.063)
    for(const s of sides)for(const a of sides)f.box(0x513627,u+s*.219,.204,z+a*.186,.039,.398,.042)
    for(const a of sides)f.box(0x3e193b,u+a*.261,.837,z+.214,.018,.693,.012,0,0,.063)
    f.block(u,z,.581,.566)
    if(j===0||j===2)for(const s of sides){
      const [x,,v]=f.point(u,0,1.132+s*.697)
      const guest={x,z:v,yaw:s>0?-pi/2:pi/2,variant:j?14+s:3+s,phase:j+s*3.1,
        seated:s>0?.465:.476,speed:0,table:{snack:true,side:s,height:.809,distance:.697}}
      ;(r.waiting??=[]).push(guest)
    }
  }
  for(let j=0;j<2;j++)group(r,r.width/2-1.198,-.817+j*3.878,j)
}

function arrange(r){
  const {width:w,depth:d,zCounter:z,profile:p}=r
  const fancy=p.route==='table',center=Math.min(3.535,w/2-1.339)
  const last=d/2-2.044,first=z+(p.route==='buffet'?3.986:2.134)
  const near=first+.57*(last-first)
  const amount=Math.max(1,Math.min(3,Math.floor((last-first)/2.751)+1))
  const outer=Math.min(w/2-1.347,center+2.891)
  if(fancy){
    // Leave the entire inside lane on the right for the serving sequence.
    const u=Math.min(1.751,last)
    group(r,center,u,0,null,true)
    const assigned=signedTables.has(p.house)
    const f=display(r,center,u,0)
    if(assigned){
      // The pendant or leaf rail runs directly above the interactive table.
      // A low brass place card leaves both the overheads and the tray clear.
      marker(f,'СТОЛИК № 12',p.accent,.354,.937,.289,.264,.092)
      marker(display(r,center+.354,u,pi),'№ 12',p.accent,0,.937,-.242,.264,.092)
      f.box(p.accent,.354,.937,.266,.275,.104,.036)
      f.rod(gold,.354,.849,.266,.017,.082,.017)
      f.rod(gold,.354,.816,.266,.112,.014,.112)
    }else{
      marker(f,'СТОЛИК № 12',p.accent,0,2.476,0,.983,.218)
      f.box(p.accent,0,2.476,-.037,1.04,.268,.065)
      for(const i of sides)f.box(gold,i*.38,(r.height+2.602)/2,0,.014,r.height-2.602,.014)
    }
    const startCenter=amount>1?first:near
    const endCenter=amount>1?last:near
    const count=Math.max(1,Math.min(amount,Math.floor((endCenter-startCenter)/2.58)+1))
    for(let i=0;i<count;i++){
      const v=count===1?near:startCenter+(endCenter-startCenter)*i/(count-1)
      group(r,assigned?-2.707:-center,v,1+i,i===Math.floor(count*.5)?[1,16]:null)
    }
    if(assigned)group(r,center+.282,first,8,outer<=center+2.212?[12,11]:null)
    if(outer>center+2.212&&p.house!=='ludo'){
      for(const s of sides)for(let i=0;i<amount;i++){
        const v=amount===1?near:first+(last-first)*i/(amount-1)
        if(s<0&&(p.house==='bamboo'||p.house==='chicago'))continue
        group(r,s*outer,v,4+i+(s+1),s>0&&i===0?[12,11]:null)
      }
    }
  }else{
    if(w<6.45)return
    if(p.route==='espresso'||w<9.5){
      const x=w/2-1.182
      for(let i=0;i<amount;i++){
        const v=amount===1?last:first+(last-first)*i/(amount-1)
        const side=i*2<amount?-1:1
        group(r,side*x,v,i,i===0?[8,17]:null)
        if(w>7.23&&p.route==='espresso'||w>7.615&&p.route==='quick')group(r,-side*x,v,i+2)
      }
      return
    }
    for(const s of sides){
      const x=Math.min(w/2-1.166,p.route==='court'?4.547:p.house==='auto'?4.942:p.route==='buffet'?3.817:4.29)
      if(p.house==='auto'||p.house==='dobro'||p.house==='lunch'){
        const n=p.house==='auto'?2:amount
        for(let i=0;i<n;i++)group(r,s*(p.house==='auto'?3.423:x+1.57),first+(last-first)*i/Math.max(1,n-1),2+i)
        if(p.house==='auto'&&amount===1)continue
      }
      for(let i=0;i<amount;i++){
        const v=amount===1?last:first+(last-first)*i/(amount-1)
        if(p.separateCafe&&s<0&&i===0)continue
        group(r,s*x,v,i+(s+1),i===amount-1&&s<0?[3,20]:null)
        if(p.route!=='court'&&w/2-x>3.74&&(!p.separateCafe||s>0||i>0))group(r,s*(x+2.854),v,2+i,i===0&&s===1?[16,25]:null)
      }
    }
  }
}

export function grass(k,x,z,w,n=21){
  k.box(0x40342c,x,.378,z,w,.756,.489)
  k.box(0x32281b,x,.761,z,w-.054,.041,.448)
  for(let i=0;i<n;i++){
    const a=x+w*((i+.625)/n-.5)
    k.ball([0x6a8b33,0x8dab48,0x849e20][i%3],a,.853+.039*Math.cos(i),z+.087*Math.sin(i),w/n*1.548,.156+.113*(i%3),.205,0,.361*Math.sin(5*i))
  }
}

export function largePlant(r,x,z){
  plant(r.kit,x,0,z,1.63)
  r.block(x,z,.593,.593)
}
