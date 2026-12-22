import {display,desk} from './retail-fixtures.js'
import {surface} from './retail-surface.js'
import {text} from './press.js'
import {sign} from './finish.js'
import {plant,bottle,black,oak,steel,ivory} from './food-display.js'
import {painting} from './inn-fit.js'
import {broadcast} from './media-radio.js'

const pi=Math.PI,sides=[-1,1]
const cream=0xf5ebd9,ink=0x171a20,signal=0xff4b2d
const colors=[0x21a5c4,0xc63073,0xf5c739,ink]

function tripod(k,height){
  k.rod(ink,0,height/2,0,.033,height,.033)
  k.rod(black,0,.241,0,.064,.473,.064)
  k.rod(steel,0,height-.261,0,.049,.368,.049)
  k.rod(ink,0,height-.101,0,.074,.053,.074)
  for(let i=0;i<3;i++){
    const a=pi*2*i/3,x=Math.sin(a),z=Math.cos(a)
    k.rod(ink,x*.202,.248,z*.202,.032,.615,.031,a,0,-.685)
    k.rod(ink,x*.098,.173,z*.098,.021,.229,.02,a,0,-1.15)
    k.rod(black,x*.403,.021,z*.403,.075,.041,.074)
  }
  k.block(0,0,.746,.748)
}
function studioLight(room,x,z,yaw,warm){
  const k=display(room,x,z,yaw)
  const y=warm?1.921:2.038
  tripod(k,y)
  k.box(black,0,y+.031,0,.285,.212,.305)
  k.rod(ink,0,y+.117,0,.364,.457,.364,0,0,pi/2)
  k.rod(steel,0,y+.117,-.209,.298,.092,.297,0,0,pi/2)
  for(let j=0;j<4;j++)k.box(black,0,y+.032+j*.043,-.257,.256,.023,.013)
  k.lamp(signal,.084,y+.084,-.268,.034,.014,.021)
  if(warm){
    k.rod(steel,0,y+.117,.211,.395,.058,.395,0,0,pi/2)
    k.rod(0xffaf54,0,y+.117,.244,.359,.049,.359,0,0,pi/2,false)
    k.rod(0xffebad,0,y+.117,.271,.283,.017,.283,0,0,pi/2,false)
    for(const s of sides){
      k.box(black,.232*s,y+.117,.332,.017,.338,.228,.61*s)
      k.box(black,0,y+.117+.232*s,.332,.338,.017,.228,0,0,-.61*s)
    }
  }else{
    for(const s of sides){
      k.box(ink,.281*s,y+.117,.449,.037,.811,.652,.698*s)
      k.box(ink,0,y+.117+.281*s,.449,.829,.029,.652,0,0,-.698*s)
    }
    k.box(black,0,y+.117,.661,1.008,1.043,.089)
    k.lamp(0xfff9df,0,y+.117,.709,.947,.976,.022)
  }
}
function backdrop(room){
  const {width:w,depth:d,height:h}=room,x=w*.5,half=d*.5
  const wall=display(room,-x,0,pi/2)
  const grays=[0x363335,0x464044,0x3c393a,0x524f4f,0x545153]
  const rows=Math.floor(h/.184)
  for(let j=0;j<rows;j++){
    for(let i=0;i<20;i++){
      const u=(i-9.75+.5*(j%2))*.51
      if(Math.abs(u)<1.746&&j<15)continue
      wall.box(grays[(11*j+13*i+(i*j%7))%5],u,.09+j*.184,.047,.5,.176,.045)
    }
  }
  const screen=0xf5eee1
  for(const s of sides){
    wall.rod(ink,s*1.961,1.631,.278,.043,3.257,.043)
    wall.rod(black,s*1.961,.042,.28,.422,.076,.422)
    wall.box(ink,s*1.961,3.011,.301,.085,.517,.312)
    wall.block(s*1.961,.279,.437,.578)
  }
  for(const i of [0,1,2]){
    wall.rod(black,0,2.793+.211*i,.331,.074,3.949,.074,0,pi/2)
    wall.rod([screen,0x6d6c6d,0x385975][i],0,2.793+.211*i,.331,.167,3.706,.167,0,pi/2)
  }
  // A continuous tangent arc, with shared normals and no floor seam.
  const sweep=surface(room,'Циклорама')
  let edges
  for(let i=-1;i<=17;i++){
    const a=i*pi/32
    const y=i===-1?2.798:i===17?.026:.419-.393*Math.sin(a)
    const z=i===-1?.402:i===17?2.286:.795-.393*Math.cos(a)
    const next=sides.map(s=>sweep.point(screen,...wall.point(s*1.846,y,z)))
    if(edges)sweep.quad(edges[0],next[0],next[1],edges[1])
    edges=next
  }
  sweep.finish()
  wall.block(0,.248,3.851,.457)
  const y=.516,a=display(room,-x+1.371,0,pi/2)
  a.rod(black,0,.067,0,.543,.064,.544)
  a.rod(steel,0,.256,0,.096,.399,.096)
  a.rod(ink,0,y-.04,0,.453,.124,.453)
  a.block(0,0,.552,.552)
  room.waiting=[{sitter:true,x:-x+1.37,z:0,variant:9,yaw:pi/2,phase:2.76,seated:.54,speed:0}]
  room.hosts=[{job:'portrait',x:-1.55,z:.011,variant:4,yaw:-pi/2,speed:0}]
  studioLight(room,-x+2.203,1.581,-2.61,true)
  studioLight(room,-x+2.264,-1.514,-.521,false)
  const side=display(room,x,0,-pi/2)
  side.box(0x584239,0,1.041,.14,4.031,2.086,.278)
  side.box(steel,0,1.429,.297,3.781,1.116,.021)
  side.box(0xb9c9cd,0,1.429,.321,3.687,1.051,.042)
  for(let j=0;j<10;j++){
    const u=(j-4.5)*.381
    side.ball(0xfff9cb,u,2.026,.336,.119,.119,.119)
    side.box(0xdae2dd,u,1.423,.347,.015,.985,.008)
    for(const i of [0,1])if((i+j)%3===0)side.rod(i?0x862a2d:ivory,u+.106*i,.963,.53,.068,.193,.068)
  }
  side.box(oak,0,.813,.446,4.168,.097,.788)
  for(const s of sides){
    side.box(0x513d31,s*1.781,.377,.446,.719,.769,.631)
    for(let j=0;j<3;j++){
      side.box(oak,s*1.781,.171+.229*j,.761,.683,.213,.041)
      side.box(steel,s*1.781,.173+.229*j,.791,.208,.02,.021)
    }
    side.rod(black,s*.783,.379,1.197,.084,.661,.084)
    side.rod(ink,s*.783,.051,1.197,.484,.063,.484)
    side.rod(0x863837,s*.783,.664,1.197,.426,.148,.426)
    side.block(s*.783,1.19,.496,.495)
  }
  side.block(0,.45,4.216,.83)
  for(const s of sides){
    painting(side,3.277*s,1.795,1.138,1.553,s===1?2:5,.127)
    plant(room.kit,x-.797,0,s*(half-.861),1.593)
    room.block(x-.797,s*(half-.861),.68,.64)
  }
  const rail=display(room,0,0)
  for(const s of sides)rail.box(ink,-x+1.968,h-.098,s*1.663,3.871,.113,.104)
  rail.box(ink,-x+2.954,h-.131,0,.214,.163,4.077)
  for(let i=-1;i<=1;i++)rail.lamp(0xffecbc,-x+2.954,h-.198,i*1.209,.157,.034,1.021)
}

function proof(k,x,y,z,offset=0){
  k.box(cream,x,y,z,.382,.018,.303,offset)
  for(let j=0;j<4;j++)k.box(colors[j],x+(j-1.5)*.078,y+.012,z,.067,.006,.173)
}

function printOffice(room){
  const {width:w,depth:d,profile:p}=room
  const signShop=p.code==='signs'
  for(const s of sides){
    const u=display(room,s*(w/2-.133),0,-pi/2*s)
    for(let j=0;j<2;j++){
      const x=-1.118+j*2.236
      if(j===0&&s===1){
        // A wide-format printer with a visible colour test and pickup tray.
        for(const v of sides){
          u.box(black,x+v*.817,.514,.473,.097,.976,.093)
          u.box(ink,x+v*.817,.063,.469,.097,.093,.72)
        }
        u.box(0x363e41,x,.447,.521,1.785,.513,.421)
        u.box(black,x,.88,.429,2.072,.207,.637)
        u.box(0xd5d9d3,x,1.111,.399,2.017,.371,.617)
        u.box(ink,x,1.114,.716,1.639,.145,.05)
        for(let q=0;q<7;q++)u.box(0x53575c,x+(q-3)*.199,1.106,.738,.111,.063,.041)
        u.box(cream,x,.868,.79,1.268,.405,.036,0,0,-.231)
        for(let j=0;j<4;j++)u.box(colors[j],x+(j-1.5)*.231,.878,.819,.188,.294,.016,0,0,-.231)
        u.rod(cream,x,.598,.882,.218,1.449,.217,0,pi/2)
        u.lamp(0x7bd3de,x+.886,1.178,.713,.177,.088,.024)
      }else{
        u.box(oak,x,.842,.492,2.215,.103,.771)
        u.box(0xe4dbcd,x,.426,.431,2.112,.736,.589)
        for(let i=0;i<3;i++){
          u.box(cream,x,.186+i*.214,.742,2.054,.191,.041)
          u.box(ink,x,.179+i*.214,.766,.221,.018,.019)
        }
        if(s===-1&&j===0){
          for(let i=0;i<8;i++){
            const t=x+(i-3.5)*.224
            u.rod(colors[i%4],t,1.381,.412,.192,.971,.192)
            u.rod(0xbd8b60,t,1.852,.412,.133,.066,.132)
            u.rod(ink,t,1.886,.412,.096,.006,.093)
          }
        }else for(let i=0;i<3;i++){
          u.box(cream,x+(i-1)*.517,1.02,.512,.414,.249,.35)
          for(let j=0;j<4;j++)u.box(colors[(i+j)%4],x+(i-1)*.517,.927+j*.066,.691,.399,.023,.009)
          proof(u,x+(i-1)*.517,1.161,.51)
        }
      }
      u.block(x,.491,2.219,1.093)
    }
    if(signShop){
      for(let j=0;j<9;j++)u.box(j%2?oak:0xa27241,0,1.965+j*.091,.123,3.645,.077,.064)
      const [x,y,z]=u.point(0,2.326,.17)
      sign(room,x,y,z,3.157,.647,u.yaw,0x34373d,s===1?'БУКВЫ • СВЕТ':'ТАБЛИЧКИ','Вывески')
    }else{
      for(let i=0;i<4;i++)u.box(colors[i],(i-1.5)*.736,2.289,.119,.711,.478,.043)
      u.label('offset',396,56,(c,W,H)=>text(c,'C             M              Y              K',W/2,H/2,W-16,'bold 36px Arial'),
        0,2.29,.148,2.968,.419,false)
    }
    plant(room.kit,s*(w/2-.688),0,d/2-.682,1.161)
    room.block(s*(w/2-.688),d/2-.682,.582,.618)
  }
  proof(room.kit,.859,1.032,room.zCounter-.026)
}
function lesson(k,x,z,recipe){
  const board=recipe===1?0x9f6434:oak
  k.box(board,x,.962,z,.634,.048,.471,.106*recipe)
  k.rod(0xe4b473,x,1.005,z,.347,.039,.347)
  k.rod(recipe?0xf9d577:0xc43526,x,1.032,z,.298,.019,.298)
  for(let j=0;j<7;j++){
    const a=pi*.286*j
    k.rod(recipe===2?0x969534:0xc73c22,x+.103*Math.sin(a),1.047,z+.104*Math.cos(a),.067,.014,.067)
    k.ball(0x488031,x+.089*Math.sin(a+.339),1.065,z+.065*Math.cos(a+.339),.062,.018,.036,.16*j)
  }
  k.rod(0xc19662,x+.499,1.002,z,.104,.416,.104,0,0,1.571)
  k.rod(0xbe7d42,x+.499,1.002,z,.048,.582,.048,0,0,1.571)
  k.flare(0xfaf0df,x-.152,1.023,z-.305,.183,.155,.184,0,pi)
  for(let i=0;i<5;i++){
    const t=i*.416+recipe
    k.ball(i%2?0x8e1811:0xd54a26,x-.16+Math.sin(t)*.05,1.097,z-.302+Math.cos(t)*.04,.057,.061,.061)
  }
}
function kitchen(room){
  const {width:w,depth:d,height:h}=room
  const side=w/2
  for(const s of sides){
    const wall=display(room,s*side,0,-s*pi/2)
    for(let i=0;i<8;i++){
      const u=(i-3.5)*.8
      wall.box(0x514638,u,.466,.388,.792,.932,.702)
      wall.box(0xf4efe7,u,.929,.413,.803,.066,.823)
      if(i===2||i===5){
        wall.box(ink,u,.474,.762,.744,.743,.058)
        wall.box(0x414143,u,.397,.789,.649,.506,.052)
        wall.box(steel,u,.663,.812,.633,.041,.046)
        wall.box(black,u,.979,.43,.713,.029,.575)
        wall.rod(0x3e3a34,u,.994,.44,.49,.004,.49)
        wall.box(steel,u,2.218,.377,.786,.179,.69)
        wall.box(steel,u,(h+2.218)/2,.317,.343,h-2.218,.453)
        wall.lamp(0xffe6bc,u,2.119,.576,.481,.019,.123)
      }else{
        wall.box(0x665c51,u,.461,.739,.739,.814,.042)
        wall.box(ink,u,.801,.787,.376,.029,.029)
        wall.box(0x706b61,u,2.061,.278,.794,.946,.51)
        wall.box(0x463c39,u,2.03,.537,.761,.793,.047)
        wall.box(steel,u,1.678,.564,.248,.021,.027)
        if(i%3===0)plant(wall,u,.953,.425,.608)
        else for(let j=-1;j<2;j++)bottle(wall,u+.176*j,.964,.331,i+j+2)
      }
    }
    wall.block(0,.429,6.435,.859)
    const station=display(room,s*2.636,.68,s*pi/2)
    station.box(0x375142,0,.472,0,4.104,.87,1.017)
    station.box(0xf6f0dc,0,.9,0,4.228,.091,1.219)
    station.box(oak,0,.158,-.516,4.079,.121,.043)
    for(let j=0;j<3;j++){
      const u=(j-1)*1.341
      lesson(station,u,.047,j)
      station.box(0x436452,u,.534,-.526,1.322,.554,.044)
      station.box(steel,u,.741,-.56,.378,.02,.029)
      station.rod(ink,u,(h+2.383)/2,0,.027,h-2.383,.022)
      station.flare(0xa67234,u,2.31,0,.458,.27,.457)
      station.rod(0xffe9aa,u,2.171,0,.406,.02,.406,0,0,0,false)
    }
    station.block(0,0,4.26,1.236)
    const back=display(room,s*(side-1.304),-d/2)
    back.box(0x211c1a,0,1.719,.054,2.186,1.261,.107)
    back.label('shop-chef'+s,352,184,(c,W,H)=>{
      c.fillStyle='#283631'
      c.fillRect(0,0,W,H)
      text(c,s===1?'ТОНКОЕ ТЕСТО':'ДЕЛО ВКУСА',W/2,36,W-23,'bold 28px Georgia')
      text(c,s===1?'Мука   •   Вода   •   Соль':'Кулинарная студия',W/2,88,W-58,'23px Georgia','#efcd76')
      text(c,s===1?'Базилик   и   томаты':'Осеннее меню',W/2,127,W-67,'24px Georgia')
    },0,1.718,.112,2.136,1.19)
  }
  room.hosts=[{job:'cook',x:-1.491,z:.679,variant:11,yaw:-pi/2,speed:0}]
}

export function productionRoom(room){
  const {profile:p,depth:d,zCounter:z}=room
  if(p.mode==='television'||p.mode==='radio')return broadcast(room)
  const color=p.mode==='portrait'?0x584132:p.mode==='cooking'?0x405744:0x395163
  desk(room,color,0xeee9e2,2.857)
  room.kit.box(color,0,2.266,-d/2+.065,3.737,.981,.13)
  sign(room,0,2.266,-d/2+.137,3.657,.919,0,p.accent,room.scene.name,room.shop.label)
  room.kit.lamp(0xffe7b5,0,1.752,-d/2+.156,3.698,.038,.051)
  room.kit.box(cream,.221,1.016,z-.311,.389,.012,.191)
  if(p.mode==='portrait')return backdrop(room)
  if(p.mode==='cooking')return kitchen(room)
  printOffice(room)
}
