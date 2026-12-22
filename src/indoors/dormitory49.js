import {display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {text} from './press.js'
import {both,ink,oak,walnut,ivory,pot} from './inn-fit.js'

function label(a,x,y,v,title){
  a.label('dorm-letter-'+title,96,132,(c,w,h)=>{
    c.fillStyle='#fffaec'
    c.fillRect(0,0,w,h)
    text(c,title,w/2,23,w*.88,'bold 14px Arial','#384853')
    c.fillStyle='#97938c'
    for(let i=0;i<8;i++)c.fillRect(10,40+i*9,76-(i%3)*7,2)
  },x,y,v,.211,.296)
}
function watchPost(r){
  const {width:w,depth:d,zCounter:z}=r
  const steel=0x9ea5a8,light=0xeee9dd
  const rear=display(r,0,-d/2),desk=display(r,0,z)
  for(let i=-5;i<=5;i+=2){
    const x=i*.538
    r.kit.box(0x9f9e96,x,.004,0,.535,.007,d-.032)
    for(let j=0;j<13;j++)r.kit.box(0x858682,x,.009,j*.629-3.66,.541,.002,.006)
  }
  // The key cabinet is behind the watch desk. The strip visible above
  // the counter is open where a player talks to the attendant.
  rear.box(oak,1.891,1.344,.124,2.589,1.498,.231)
  for(let j=0;j<6;j++)for(let i=0;i<13;i++){
    const x=.784+i*.187,y=.752+j*.227
    rear.box(light,x,y,.245,.144,.048,.024)
    rear.box(ink,x,y+.057,.249,.018,.039,.037)
    if((i+j)%3)rear.box(0x666253,x,y+.047,.265,.022,.112,.029,0,.161)
  }
  rear.box(walnut,-.978,1.074,.042,1.27,2.17,.071)
  rear.box(0x433833,-.978,1.04,.094,1.128,2.082,.041)
  rear.box(steel,-1.426,1.021,.151,.146,.039,.086)
  for(let i=0;i<2;i++){
    const x=-2.881+i*.578
    rear.box(light,x,1.118,.144,.568,.837,.264)
    rear.box(0xab3728,x,1.009,.279,.198,.204,.028)
    rear.box(light,x,1.009,.303,.042,.121,.023)
    rear.box(light,x,1.009,.303,.119,.047,.023)
    label(rear,x,1.916,.065,i?'Памятка':'Телефоны')
  }
  const left=-.384,right=w/2-.012,width=right-left,u=(left+right)/2
  desk.box(0xad6843,u,.557,0,width,1.105,.671)
  desk.box(walnut,u,1.134,0,width+.057,.069,.749)
  desk.block(u,0,width+.071,.743)
  for(let i=0;i<4;i++){
    const x=left+i*width/3
    desk.box(steel,x,1.112,.349,.029,2.21,.047)
    if(i>0)label(desk,x-.309,.898,.356,['','Пропуска','Расписание','Вахта'][i])
  }
  for(const h of [1.328,1.955,2.221]){
    const x=h<1.6?(u+width/6):u
    desk.box(steel,x,h,.35,h<1.6?width*2/3:width,.035,.042)
  }
  desk.box(steel,u,1.788,.351,width,.015,.039)
  for(let i=0;i<10;i++)desk.box(i%3?ivory:0x5c6562,1.202+i*.147,1.369,.122,.136,.398,.224)
  // Half-height turnstile and the low swinging gate. Both have real
  // collisions, with a separate straight approach to the public counter.
  for(const x of [-3.187,-2.36,-1.138]){
    desk.rod(steel,x,.538,.016,.051,1.069,.051)
    desk.rod(steel,x,.024,.016,.123,.048,.123)
  }
  for(const y of [.563,1.022])desk.box(steel,-2.156,y,.019,2.112,.036,.038)
  desk.box(steel,-1.106,.544,-.066,.098,1.074,.685)
  desk.box(light,-1.106,1.045,-.066,.224,.151,.721)
  for(let i=0;i<3;i++){
    const a=2.094*i
    desk.rod(steel,-.774,.679+Math.cos(a)*.222,Math.sin(a)*.222,.031,.711,.031,0,Math.PI/2)
  }
  label(desk,-1.669,.815,.044,'Проход')
  desk.block(-1.966,0,3.012,.653)
  desk.box(0xdac972,-.971,.012,.643,1.467,.008,.075,-.706)
  const notices=display(r,-w/2,-1.64,Math.PI/2)
  notices.box(walnut,0,1.539,.059,3.141,1.147,.098)
  for(let i=0;i<8;i++){
    notices.box(0xd6ccb3,-1.309+.37*i,1.534,.122,.352,1.067,.041)
    for(const s of both)label(notices,-1.309+.37*i,1.509+s*.211,.15,i%2?'Собрание':'Справки')
  }
  sign(r,1.646,2.534,z+.197,2.291,.353,0,0x985139,'Общежитие № 9 • ПГТУ')
  pot(r,w/2-.585,2.041,true)
}

function study(r){
  const {width:w}=r
  const wall=display(r,w/2-.052,.477,-Math.PI/2)
  const steel=0x505150
  for(let i=-1;i<=1;i++){
    const x=i*1.375
    wall.box(0x334f3c,x,2.296,.036,1.34,.953,.067)
    wall.box(ivory,x,1.804,.047,1.389,.031,.089)
    wall.box(0xc69268,x,.757,.448,1.367,.062,.896)
    wall.box(oak,x,.41,.162,1.32,.596,.044)
    for(const s of both)wall.box(oak,x+s*.633,.378,.469,.074,.751,.806)
    wall.box(ink,x,.817,.318,.316,.044,.226)
    wall.box(steel,x,1.046,.318,.073,.449,.062)
    wall.box(ink,x,1.187,.334,.671,.431,.063)
    wall.box(0x394857,x,1.191,.369,.626,.393,.012)
    wall.box(steel,x,.821,.692,.504,.043,.144)
    wall.box(walnut,x,.472,1.147,.454,.057,.414)
    wall.box(walnut,x,.832,1.346,.465,.246,.042)
    for(const s of both)wall.box(steel,x+.171*s,.432,1.327,.032,.851,.034)
    wall.block(x,.699,1.37,1.396)
  }
}

export function residence(r){
  if(r.profile.wing==='p9'){watchPost(r);return true}
  if(r.profile.wing==='p6')study(r)
  return false
}
