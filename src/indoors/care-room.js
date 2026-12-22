import {medprokat} from './medprokat72.js'
import {clinicBrand} from './festival70.js'
import {hospitalHall} from './child-hospital56.js'
import {treatment} from './baumana46.js'
import {display} from './retail-fixtures.js'
import {plaque} from './hardware-desk.js'
import {closeGlass} from './food-cases.js'
import {plant} from './food-display.js'
import {careDesk} from './care-desk.js'
import {booth,displayStock} from './care-booth.js'
import {foam,grove} from './care-art.js'
import {cabinets,receptionWing} from './care-corners.js'

const half=Math.PI/2,steel=0xa8afb1,coal=0x323944,paper=0xf5f2ea
const fall=[0xa45230,0x6f8035,0xd78c2b,0x8e3835]
function rest(room,f,u,variant,yaw=half){
  const [x,,z]=f.point(u,0,.066)
  ;(room.waiting??=[]).push({x,z,phase:variant*.64,speed:0,yaw,seated:.476,variant})
}
function chair(f,u,c,mode){
  const soft=['medal','kyrli','marx','lobach'].includes(mode)
  const tuft=mode==='medal',tub=mode==='belaya'
  if(tub){
    f.rod(c,u,.399,0,.775,.166,.762)
    for(let i=0;i<8;i++){
      const a=i/7*3.86-1.93
      f.box(c,u+.35*Math.sin(a),.584-.043*a*a,-.353*Math.cos(a),.241,.504,.144,-a)
    }
  }else if(soft){
    f.box(c,u,.348,0,.66,.251,.604)
    f.box(c,u,.656,-.276,.656,.573,.119,0,0,-.091)
    if(tuft)for(let i=0;i<6;i++)f.ball(0x9f281a,u+(i%3-1)*.201,.623+Math.floor(i/3)*.188,-.221,.039,.037,.039)
  }else {
    f.box(c,u,.424,0,.569,.098,.529)
    f.box(c,u,.748,-.241,.569,.341,.068,0,0,-.096)
    for(const s of [-1,1]){
      f.rod(steel,u+s*.251,.551,-.205,.031,.351,.031)
      if(mode==='alpha'||mode==='kirova'){
        f.rod(steel,u+s*.29,.549,.171,.035,.194,.035)
        f.box(0xb18a54,u+s*.29,.648,.034,.052,.044,.391)
      }
    }
  }
  for(const s of [-1,1])for(const v of [-1,1]){
    const h=soft?.241:tub?.359:.392
    f.rod(tub?0xc19454:steel,u+s*.215,h/2,.196*v,.043,h,.043)
    f.rod(coal,u+s*.215,.014,.196*v,.047,.028,.047)
  }
}

function seating(r){
  const {depth:d,width:w,kit:k,profile:p}=r
  const side=-w/2,z=Math.max(.194,r.zCounter+1.94)
  const f=display(r,side+.533,z,half)
  const count=d<7.8?2:d<10.5?3:4,step=p.code==='belaya'?.899:p.code==='medal'||p.code==='marx'||p.code==='kyrli'?.657:.619
  for(let i=0;i<count;i++){
    const u=(i-(count-1)*.5)*step,c=p.code==='belaya'?(i%2?p.bench:0xe9d4ba):p.bench
    chair(f,u,c,p.code)
  }
  const arms=p.code==='belaya'?.045:.123
  f.block(0,.01,step*count+arms,.892)
  rest(r,f,(count-1)*step*.5,25)
  if(d>10.5&&p.code!=='lobach')rest(r,f,-(count-1)*step*.5,8)
  if(p.code==='lobach'&&w>9.6){
    // Offset from the player's straight aisle. The centre planter and two
    // stacked round sections read as the circular banquette of this branch.
    const x=-1.953
    k.rod(p.bench,x,.359,z,2.351,.24,2.351)
    k.rod(p.bench,x,.672,z,1.293,.521,1.293)
    k.rod(0xece0cf,x,.939,z,1.258,.042,1.258)
    plant(k,x,.963,z,.993,true)
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9
      k.rod(steel,x+1.05*Math.cos(a),.121,z+1.05*Math.sin(a),.048,.242,.048)
    }
    r.block(x,z,2.393,2.399)
    rest(r,display(r,x,z+.821),0,17,Math.PI)
  }
  if(p.code==='mtk'){
    f.box(paper,1.594,.488,-.028,.393,.872,.387)
    f.box(paper,1.594,.969,-.019,.543,.079,.488,0,0,.193)
    for(const s of [-1,1])f.box(0xfbfbf9,1.594+s*.114,1.045,-.032,.216,.043,.338,0,-s*.134,.191)
    f.block(1.594,0,.601,.546)
  }
}
function interiorDoor(f,u,color,index=0,paint=0xeeeae4){
  const label=['КАБИНЕТ','КОНСУЛЬТАЦИИ','ПРИЁМ','АДМИНИСТРАТОР','ОЖИДАНИЕ']
  f.box(0xb2b5ae,u,1.114,.062,1.083,2.228,.114)
  f.box(0x6d7574,u,1.076,.125,.978,2.152,.02)
  f.box(paint,u,1.083,.144,.952,2.114,.031)
  f.box(steel,u+.405,1.031,.176,.088,.154,.041)
  f.box(0x635c51,u+.361,1.042,.216,.147,.025,.031)
  f.box(0x707071,u+.267,1.926,.171,.272,.024,.016)
  f.box(steel,u+.183,1.981,.179,.037,.117,.022)
  plaque(f,u,1.622,.176,.621,.156,label[index],color)
}
function water(f,u){
  f.box(0xdddfd9,u,.471,.266,.348,.932,.388)
  f.box(0x545e68,u,.687,.451,.279,.218,.088)
  f.box(paper,u,.556,.483,.303,.062,.157)
  f.box(steel,u,.27,.462,.293,.311,.028)
  for(const s of [-1,1])f.rod(s>0?0x2868b0:0xc94834,u+s*.081,.759,.523,.04,.109,.04)
  f.rod(0x5ba2c6,u,1.192,.264,.296,.427,.296)
  f.rod(0x85b8d5,u,.966,.264,.139,.129,.139)
  for(let j=0;j<3;j++)f.rod(0x87b6d2,u,1.027+j*.152,.264,.308,.038,.308)
  f.block(u,.302,.452,.557)
}
function board(f,color,width=1.613){
  f.box(color,0,1.595,.066,width,.972,.091)
  plaque(f,0,1.981,.119,width-.045,.189,'ИНФОРМАЦИЯ',color)
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const x=(i-2)*(width-.083)/5,y=1.324+j*.364
    f.box(paper,x,y,.13,width*.165,.309,.016)
    f.box(i%2?0x244e6f:0x9d4444,x,y+.107,.142,width*.121,.018,.012)
    for(let k=0;k<6;k++)f.box(k%2?steel:0x6d7675,x,y+.053-k*.03,.142,width*.131-.008*(k%3),.007,.008)
  }
}

function playArea(f,c){
  f.rod(c,0,.518,.427,.87,.058,.833)
  f.rod(steel,0,.256,.427,.116,.502,.114)
  f.rod(0x5a7468,0,.042,.427,.47,.062,.438)
  for(const s of [-1,1]){
    const u=.684*s,y=s>0?c:0xe5ca6d
    f.box(y,u,.295,.441,.362,.063,.361)
    f.box(y,u+s*.158,.461,.449,.057,.376,.366)
    for(const a of [-1,1])for(const b of [-1,1])f.rod(steel,u+.142*a,.142,.449+.144*b,.034,.286,.034)
  }
  for(let i=0;i<5;i++){
    f.box(fall[i%4],(i%3-1)*.146,.606,.328+.156*Math.floor(i/3),.126,.119,.122,.163*i)
    f.rod(paper,(i%3-1)*.146,.671,.328+.156*Math.floor(i/3),.071,.024,.071)
  }
  f.block(0,.467,1.946,1.05)
}
function windowGuide(f,p){
  const digital=p.mode==='clinic'||p.mode==='lab'
  if(digital){
    f.box(coal,0,1.799,.087,1.32,.849,.126)
    f.label('queue',294,172,(c,W,H)=>{
      c.fillStyle='#153450';c.fillRect(0,0,W,H)
      c.font='bold 22px Arial';c.fillStyle='#cbdcae'
      c.fillText('ОЖИДАНИЕ',18,32)
      c.fillStyle='#edf5ee';c.font='bold 27px Arial'
      for(let j=0;j<3;j++)c.fillText('А '+(25+j)+'       ОКНО '+(j%2+1),18,71+37*j)
    },0,1.794,.156,1.257,.788,false)
  }else board(f,p.accent)
}
function trim(r){
  const {width:w,depth:d,height:h,profile:p,kit:k}=r
  const c=p.code,m=p.mode
  if(c==='petrov'||m==='family'){
    for(const s of [-1,1]){
      const x=s*(w/2-1.553)
      k.box(c==='petrov'?0x394147:0xe2c857,x,.005,0,c==='petrov'?.29:.046,.009,d-.12)
    }
    if(c==='petrov')k.box(0x394147,0,.005,d/2-1.89,w-2.95,.009,.29)
  }
  if(c==='alpha'){
    k.box(paper,0,h-.107,0,.52,.163,d-.074)
    k.lamp(0xfafefa,0,h-.194,0,.447,.016,d-.082)
  }
  for(const side of [-1,1]){
    const x=side*w/2,ang=-side*half
    const f=display(r,x,0,ang)
    const decorate=(z)=>display(r,x,z,ang)
    if(c==='petrov')foam(f,d-.081,p.color,p.accent)
    if(m==='audio')for(let i=0;i<3;i++)f.box([0x2479a5,0xe96149,0x95b760][i],0,1.393-.153*i,.027,d-.01,.071,.044)
    if(c==='alpha'||c==='belaya'){
      for(let i=0;i<17;i++)f.box(i%3?0xb68859:0xa27855,(d/2-.563-i*.049)*side,h*.52,.034,.044,h*.774,.052)
    }
    if(m==='clinic'||m==='rural')f.box(0x9aaca1,0,.931,.066,d-.039,.082,.053)
    const rear=decorate(-d*.5+1.5)
    if((w>6.11||side<0)&&!(side>0&&receptionWing(r))){
      const paint=c==='kyrli'||c==='kirova'?0xbcafa2:paper
      interiorDoor(rear,0,p.accent,side<0?1:2,paint)
    }
    if(side<0){
      if(m==='family'&&d>8.34)grove(decorate(d/2-1.768),p.color,c==='kyrli'?'mill':'tree')
      else if(c!=='petrov'&&c!=='belaya'&&c!=='medal')windowGuide(decorate(.214),p)
      if(d>10.31)water(decorate(-d/2+2.93),0)
      if(d>8.24&&m!=='family'){
        plant(k,x+.494,.011,d/2-.916,1.543,c==='medal')
        r.block(x+.494,d/2-.916,.548,.563)
      }
      continue
    }
    if(c==='dent12')treatment(r)
    else if(m==='dental'&&d>8.134)displayStock(r,decorate(d*.5-1.685),p)
    else if(m==='family'&&d>8.86){
      const q=decorate(d*.5-1.697)
      playArea(q,c==='kyrli'?0xb33533:0x97ba54)
      grove(q,p.color,'tree')
    }else if(m!=='audio'&&m!=='ortho'&&d>8.11){
      const q=decorate(d*.5-1.647)
      if(m==='lab'||m==='clinic')board(q,p.accent)
      else if(p.station)water(q,0)
      else displayStock(r,q,p)
    }
  }
}

export function careRoom(room){
  if(room.profile.code==='medprokat72')return medprokat(room)
  careDesk(room)
  seating(room)
  cabinets(room)
  booth(room)
  if(room.profile.code==='zdravaki70')clinicBrand(room)
  if(room.profile.paediatric)hospitalHall(room)
  else trim(room)
  closeGlass(room)
}
