import {surface} from './retail-surface.js'
import {desk,display} from './retail-fixtures.js'
import {board} from './food-supermarket-front.js'
import {bakery,bottle,espresso,pendant,plant} from './food-display.js'
import {bar,eating} from './night-furniture.js'

const ivory=0xefe9e1,oak=0xba9064,walnut=0x60432f,coal=0x252327,cream=0xe6ddc9
const pair=[-1,1]
const tones=[0x47638c,0xcc4a59,0x366857,0x925388,0xdb8d42,0xd7b838,0xa9d0a5]
const simple=(code,w,d,color,accent,tiles,evidence='hall')=>({
  tradeRoom:true,family:'counter',h:3.231,w,d,code,color,accent,tiles,evidence,
  linear:true,grid:.58,ceiling:0xeeeae4,rib:0xc2bbb1
})
export function tradePlan48(t){
  const key=t.trade48
  if(key==='tomas')return simple(key,6.873,9.33,0xefece7,0x4d7558,0xddd8cd)
  if(key==='tasty'||key==='tb4k'||key==='king')
    return {...simple(key,5.386,7.413,0xf1ece7,coal,0xd3cfc6,key==='king'?'analogue':'hall'),
      blind:true,ceiling:key==='tb4k'?0x2d3034:ivory,grid:.614}
  if(key==='corner'&&t.type==='baby_goods')return simple('misha',6.525,8.48,0xf6ecd5,0xa63942,0xe3dae0)
  if(key==='dyx')return {...simple('dyx',7.54,8.931,0xb58352,0xa67147,0xd5c4a8),
    family:'night',mode:'brick',chair:0x63442e,ceiling:0x7d5a39,rib:walnut,grid:.632,bpm:0,blind:true}
  if(key==='deli')return {...simple('deli',7.658,9.186,0xe8d6b7,walnut,0x99917b),
    family:'food',code:'home',menu:'house',ceiling:0xe9dbbf,blind:false}
}
function shelf(w,width,wood,hue){
  const n=Math.floor(width/.154)
  w.block(0,.248,width,.495)
  w.box(coal,0,.306,.202,width,.591,.402)
  w.box(wood,0,1.63,.068,width,2.1,.084)
  for(const s of pair)w.box(wood,s*(width-.05)/2,1.621,.214,.05,2.142,.403)
  for(let j=0;j<7;j++){
    const y=.637+.284*j
    w.box(wood,0,y,.227,width,.053,.417)
    for(let i=1;i<n;i++){
      const u=width*(i/n-.5),h=.119+.029*((i+j)%3)
      w.box(tones[(j+Math.floor(i/4))%7],u,y+.027+h/2,.339,.121,h,.127)
      w.box(cream,u,y+.023+h*.46,.405,.071,.04,.011)
    }
  }
  w.box(wood,0,2.644,.24,width,.054,.44)
  w.lamp(hue,0,2.609,.395,width-.12,.021,.081)
}
function accessories(r){
  const {kit:k,width:w,depth:d,height:h,zCounter:z,profile:p}=r
  const rear=display(r,0,-d/2),warm=p.code==='king',tasty=p.code==='tasty'
  const color=warm?0x805124:tasty?0xc2a68a:0xdfcfaf
  desk(r,coal,color,3.396)
  shelf(rear,3.93,color,0xffedcc)
  board(r,r.scene.name,0,2.932,-d/2+.24,3.18,.387,coal)
  for(const s of pair){
    const wall=display(r,s*(w/2-.021),.414,-s*Math.PI/2)
    shelf(wall,3.49,color,0xf5edd6)
    for(let i=0;i<5;i++){
      const v=-1.91+i*.985
      k.box(coal,s*1.443,h-.082,v,.079,.159,.079)
      k.rod(coal,s*1.443,h-.204,v,.097,.14,.097)
      k.lamp(0xece7c9,s*1.443,h-.279,v,.085,.014,.085)
    }
    k.box(coal,s*1.443,h-.053,0,.063,.071,5.41)
  }
  if(tasty){
    for(let i=0;i<3;i++){
      const x=.31+i*.414
      k.rod(i%2?0x564f42:coal,x,1.187,z,.246,.341,.246)
      k.rod(coal,x,1.568,z,.042,.479,.042)
      k.rod(coal,x,1.728,z,.228,.029,.228)
      k.flare(0x564c47,x,1.804,z,.124,.141,.124,0,Math.PI)
    }
    for(let i=0;i<18;i++)k.box(0xd0cec6,-2.553+i*.3,h-.032,0,.021,.062,d)
  }
}
function petRoom(r){
  const {kit:k,width:w,depth:d,zCounter:z}=r
  desk(r,0xb3bbab,ivory,2.934)
  const rear=display(r,0,-d/2)
  shelf(rear,3.513,ivory,0xf9fcf2)
  board(r,'ТОМАС',0,2.925,-d/2+.181,2.206,.442,0x315e44)
  const stand=display(r,-w/2+.027,.888,Math.PI/2)
  stand.box(0x33466b,0,1.155,.318,4.512,2.312,.571)
  stand.block(0,.319,4.512,.641)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const u=(i-1)*1.487,y=.559+j*.68
    stand.box(0x377c92,u,y,.61,1.39,.58,.057)
    stand.lamp(0xdfe9ed,u,y+.261,.678,1.35,.032,.066)
    stand.box(0xd4b886,u,y-.241,.66,1.373,.081,.043)
    for(let n=0;n<5;n++){
      const a=u-.473+n*.216
      stand.ball(tones[(j*3+i+n)%7],a,y+.119*Math.sin(n*i+j),.659,.112,.059,.047)
      stand.box(0x4f9859,a,y-.142,.665,.031,.173,.027,0,n%2?.191:-.132)
    }
  }
  const rack=display(r,w/2-.017,.973,-Math.PI/2)
  rack.box(cream,0,1.263,.139,4.592,2.396,.246)
  rack.block(0,.275,4.619,.555)
  for(let j=0;j<4;j++)for(let i=0;i<14;i++){
    const a=-2.055+i*.313,y=.52+j*.511
    rack.box(ivory,a,y+.183,.297,.228,.144,.038)
    rack.rod(tones[(i+2*j)%7],a,y-.049,.355,.211,.075,.211,0,0,Math.PI/2)
    rack.rod(cream,a,y-.049,.394,.153,.013,.153,0,0,Math.PI/2)
  }
  for(const s of pair){
    const x=s*1.318,a=.814,span=3.294
    r.block(x,a,.788,span)
    for(let i=0;i<6;i++)k.box(ivory,x,.143+i*.3,a,.792,.046,span)
    for(let j=0;j<5;j++)for(let i=0;i<12;i++){
      const v=a+.26*(i-5.5),c=tones[(Math.floor(i/3)+j)%7]
      k.box(c,x,.286+j*.3,v,.699,.233,.234)
      k.box(0xfaf5cb,x-.349*s,.31+j*.3,v,.013,.099,.149)
    }
    for(const side of pair)k.box(0x8e8f91,x,.797,a+side*1.576,.063,1.554,.045)
  }
  for(let i=0;i<3;i++){
    const x=.41+.392*i
    k.flare(tones[i+2],x,1.079,z,.271,.11,.31)
    k.rod(coal,x,1.132,z,.211,.011,.217)
  }
}
function children(r){
  const {kit:k,width:w,depth:d}=r
  desk(r,oak,ivory,2.876)
  board(r,'Мишутка',0,2.498,-d/2+.231,2.894,.584,0xecba38,0,'#a4393c')
  for(const s of pair){
    const rack=display(r,s*(w/2-.022),.294,-s*Math.PI/2)
    rack.block(0,.43,4.792,.871)
    rack.box(0xd7cab6,0,.163,.377,4.817,.263,.733)
    rack.box(0x716b64,0,1.858,.383,4.787,.048,.048)
    for(let i=0;i<16;i++){
      const x=(i-7.5)*.291,c=tones[(i+(s===1?2:0))%7]
      rack.rod(0x635749,x,1.694,.374,.019,.296,.019)
      rack.box(c,x,1.098,.375,.235,.953,.421)
      for(const a of pair)rack.box(c,x,1.177,.375+a*.263,.247,.738,.151,0,0,a*.136)
      rack.box(ivory,x,1.268,.593,.113,.171,.035)
    }
    for(const a of pair)rack.box(0x85848a,a*2.35,.938,.365,.035,1.852,.044)
    const x=s*1.478,front=2.793
    k.box(0xe4c687,x,.356,front,1.049,.712,.813)
    r.block(x,front,1.059,.827)
    for(let i=0;i<3;i++){
      const u=x+.301*(i-1),c=i%2?0xb27542:0xe0c49f
      k.ball(c,u,.927,front,.277,.436,.244)
      k.ball(c,u,1.196,front,.292,.257,.244)
      for(const a of pair){
        k.ball(c,u+a*.107,1.309,front,.101,.103,.071)
        k.ball(coal,u+a*.043,1.223,front+.121,.028,.027,.014)
      }
    }
  }
}
function cafe(r){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=r
  const lunch=r.tenant.trade48==='lunch',finish=lunch?oak:walnut
  desk(r,finish,cream,4.548)
  bakery(r,-1.431,1.017,z,1.53,2,true)
  espresso(k,1.346,1.027,z,coal)
  const rear=display(r,0,-d/2)
  rear.box(finish,0,1.327,.101,4.641,2.61,.156)
  for(let j=0;j<3;j++){
    rear.box(finish,0,.747+j*.447,.221,4.731,.071,.319)
    for(let i=0;i<13;i++)bottle(k,(i-6)*.331,.787+j*.447,-d/2+.311,i+j)
  }
  r.block(0,-d/2+.212,4.76,.446)
  board(r,r.scene.name,0,2.414,-d/2+.193,3.228,.452,lunch?0xc76129:walnut)
  for(const s of pair)pendant(k,s*1.431,h,z,finish,2.256)
  if(lunch){
    const f=display(r,w/2-.031,.703,-Math.PI/2)
    f.box(0xc95027,0,1.609,.043,5.566,3.182,.074)
    f.box(oak,0,1.012,.362,4.717,.065,.692)
    f.box(0x384343,0,1.989,.086,3.724,1.147,.054)
    for(const u of [-1.832,0,1.832])f.box(ivory,u,1.989,.129,.072,1.201,.041)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*1.189
      f.rod(gray,x,.706,1.117,.428,.071,.428)
      for(const s of pair)for(const a of pair)
        f.box(oak,x+s*.146,.344,1.117+a*.133,.031,.68,.032,0,.146*s,-.138*a)
      plant(k,w/2-.31,1.052,.73+x,.34)
    }
    f.block(0,.747,4.779,1.473)
  }
  for(const s of lunch?[-1]:pair){
    const x=s*(w/2-1.217),q=.741
    k.box(0xc8ab82,x,.758,q,1.411,.071,.756)
    for(const a of pair)for(const b of pair)k.box(coal,x+.57*a,.363,q+b*.288,.047,.721,.052)
    for(const a of pair){
      const v=q+a*.776
      k.box(walnut,x,.221,v,1.62,.434,.614)
      k.box(0x866847,x,.457,v,1.625,.119,.557)
      k.box(0x765539,x,.786,v+a*.296,1.615,.736,.126)
    }
    const f=display(r,s*(w/2-.036),q,-s*Math.PI/2)
    f.box(0xa9875c,0,.502,.041,4.823,1.014,.077)
    for(const a of pair)f.box(walnut,0,.983+a*.047,.083,4.882,.029,.072)
    f.box(walnut,0,1.694,.109,.126,.473,.101)
    f.lamp(0xffde96,0,1.876,.197,.224,.326,.191)
    for(let j=0;j<13;j++){
      const u=(j-6)*.146
      f.box(0x997946,u,1.604+.147*Math.sin(u*2),.084,.161,.019,.02,0,.286*Math.cos(u*2))
      f.ball(0x928851,u,1.703+.147*Math.sin(u*2),.079,.077,.14,.018,0,u*.916)
    }
    r.block(x,q,1.649,2.341)
    plant(k,x+s*.54,0,q+1.753,1.42)
    r.block(x+s*.54,q+1.753,.568,.57)
  }
}
function pub(r){
  const {kit:k,width:w,height:h,depth:d}=r
  r.waiting=[]
  r.lighting.color.set(0xffd49e)
  bar(r)
  r.fabric=surface(r,'Банкетки')
  for(const s of pair){
    const x=s*(w/2-1.163)
    eating(r,x,2.034,s===-1)
    for(let i=0;i<15;i++)k.box(i%2?0xad7851:0x9e6945,s*(w/2-.027),.092+i*.207,0,.051,.192,d)
    const rear=-d/2+1.124
    const u=s*(w/2-.783)
    if(s===-1){
      k.box(0x6a2b23,u,1.121,rear,1.114,2.222,.813)
      k.box(0x294351,u,1.025,rear+.424,.969,1.832,.047)
      for(let j=0;j<4;j++)for(let a=0;a<6;a++)bottle(k,u+(a-2.5)*.129,.232+j*.407,rear+.497,a+j)
      k.lamp(0xffd7a4,u,2.095,rear+.414,.966,.148,.073)
      r.block(u,rear+.07,1.146,.985)
    }else{
      k.flare(0x533d32,u,.578,-.797,.538,1.157,.538)
      k.rod(oak,u,1.156,-.797,.991,.087,.981)
      r.block(u,-.797,1.015,1.021)
    }
    pendant(k,u,h,-.622,coal,2.16)
    for(let j=0;j<8;j++)k.box(walnut,s*w*.264,h-.085,(j-3.5)*1.161,w*.53,.175,.094)
  }
  r.fabric.finish()
}
const gray=0x595b56
export function tradeRoom48(r){
  const key=r.tenant.trade48
  if(key==='tomas')return petRoom(r)
  if(key==='corner')return children(r)
  if(key==='lunch'||key==='deli')return cafe(r)
  if(key==='dyx')return pub(r)
  accessories(r)
}
