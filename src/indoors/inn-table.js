import {display} from './retail-fixtures.js'
import {seat,cushion} from './inn-fabric.js'
import {both,ink,ivory,gold,walnut,oak,pendant} from './inn-fit.js'

const pi=Math.PI,lemon=0xf5c245

function plate(k,x,z,side,food){
  k.rod(0xa58c75,x,.786,z,.329,.017,.329)
  k.rod(ivory,x,.796,z,.328,.014,.328)
  k.rod(0xe3d5bb,x,.807,z,.263,.013,.263)
  k.box(0xdacfb7,x-.19*side,.788,z,.082,.022,.256)
  for(const s of both){
    const u=x+.19*s*side
    k.box(0x9b9790,u,.802,z+.043*side,.016,.009,.114)
    if(s===1)k.box(0xcec8bc,u-.008,.801,z-.058*side,.027,.009,.114)
    else for(let j=-1;j<=1;j++)k.box(0xc9c6c1,u+.011*j,.807,z-.058*side,.006,.007,.084)
  }
  if(food==='pasta'){
    for(let i=0;i<9;i++){
      const a=i/9*2*pi
      k.box(i%2?0xf9b352:0xe6a13d,x+Math.sin(a)*.078,.823+.018*(i%2),z+Math.cos(a)*.074,.039,.034,.054,a)
      k.ball(0x4d8433,x+Math.sin(a)*.065,.848+.017*(i%2),z+Math.cos(a)*.051,.019,.016,.039,a)
    }
  }else if(food==='rye'){
    for(const s of both){
      k.ball(0xa96a3d,x,.847,z+s*.056,.158,.087,.093,.149*s)
      for(let j=-1;j<=1;j++)k.box(0xd59850,x+.04*j,.882,z+s*.048,.01,.004,.046,.591)
    }
  }else if(food==='steak'){
    k.ball(0x68351f,x-.023,.836,z,.151,.079,.186,.261)
    for(let j=-1;j<=1;j++){
      k.box(ink,x-.026+.033*j,.868,z,.007,.006,.107,.316)
      k.ball(j===0?0xc22c19:0x42723a,x+.077,.836,z+.066*j,.061,.053,.064)
    }
  }else{
    k.box(0xfaf8f1,x,.831,z,.114,.036,.186,.133)
    k.box(0xeddcc4,x+.04,.852,z,.024,.016,.178,.133)
  }
}

function drink(k,x,z,kind){
  const high=kind==='lemon'
  k.rod(0xb9c8c0,x,.788,z,.083,.012,.083)
  if(!high)k.rod(0xabb7af,x,.817,z,.016,.05,.016)
  k.rod(0xaeaca3,x,high?.851:.891,z,.086,high?.137:.108,.086)
  k.rod(high?0xeabc4a:0x874329,x,high?.849:.878,z,.09,high?.098:.063,.09)
  k.box(0xe3e9de,x+.016,.882,z+.042,.011,.078,.008)
  if(high){
    k.rod(lemon,x+.043,.924,z,.057,.014,.057,0,0,pi/2)
    k.rod(0xffeda2,x+.043,.924,z+.009,.047,.005,.047,0,0,pi/2)
    k.rod(0x597337,x-.017,.946,z,.009,.185,.009,0,.187)
  }
}

function wicker(k){
  seat(k.fabric,k,0xcdab76,0,0,false,.827)
  for(const s of both){
    k.rod(oak,s*.227,.636,-.226,.036,.582,.036)
    k.rod(oak,s*.227,.671,-.04,.029,.365,.029,0,0,pi/2)
  }
  for(let i=-5;i<=5;i++)k.rod(0x885827,i*.038,.69,-.337,.011,.281,.011,0,.088,-.131)
  for(let i=0;i<7;i++)k.rod(0xdebd8e,0,.576+i*.036,-.338,.009,.423,.009,0,pi/2)
}

function place(room,x,z,side,i,hue,busy,distance){
  const style=room.profile.code
  const chair=display(room,x,z,side===1?pi:0)
  chair.fabric=room.fabric
  if(style==='trattoria'&&i%2===0)wicker(chair)
  else if(style==='lemon'){
    for(const s of both)for(const d of both)chair.rod(oak,.19*s,.231,d*.17,.037,.454,.037,0,.094*s,-.056*d)
    cushion(room.fabric,chair,hue,0,.442,0,.534,.142,.483)
    for(const s of both)chair.rod(oak,.195*s,.673,-.206,.028,.44,.028)
    cushion(room.fabric,chair,hue,0,.817,-.227,.554,.207,.133)
  }else if(style==='revizor-cafe'){
    seat(room.fabric,chair,hue,0,0,false,1.243)
    for(let j=0;j<3;j++)for(let u=-1;u<=1;u++)chair.rod(0xa77756,u*.114,.962+j*.093,-.357-j*.014,.031,.034,.031,0,0,pi/2)
  }else seat(room.fabric,chair,hue,0,0,style==='club'||style==='rubiton-grill',style==='club'?1.137:1.021)
  if(busy){
    const pair=style==='lemon'?[11,4]:style==='club'?[19,24]:style==='revizor-cafe'?[1,30]:style==='trattoria'?[17,0]:[25,26]
    room.waiting.push({x,z:z+side*.052,variant:pair[room.waiting.length],seated:.484,
      yaw:side===1?0:pi,phase:x-z,speed:0,table:{snack:style==='lemon'||style==='club',
        lemon:style==='lemon',side,height:.774,distance:distance+.052}})
  }
}

export function diningTable(room,x,z,i,s){
  const k=display(room,x,z),p=room.profile.code
  const short=p==='lemon'||p==='club'
  const marble=p==='rubiton-grill',rev=p==='revizor-cafe'
  const w=short?.968:rev?1.208:1.484,d=short?.731:.96
  const broad=!short&&!rev&&i===1
  const legs=short?[0]:[-.394,.394]
  for(const u of legs){
    k.rod(ink,u,.036,0,.434,.069,.434)
    k.rod(short?oak:ink,u,.389,0,.092,.728,.092)
  }
  k.box(marble?ink:short?(p==='club'?walnut:0xe4c990):rev?0xbc9566:ivory,0,.739,0,w,.068,d)
  if(p==='trattoria'){
    for(const v of both){
      k.box(0xecdcbf,0,.553,v*(d/2-.009),w,.407,.041)
      k.box(0xf3e7d2,v*w/2,.545,0,.025,.401,d)
      for(let j=-2;j<3;j++)k.box(0xebe0cb,j*.229,.558,v*d/2,.062,.413,.023,0,.041*j)
    }
  }
  if(marble){
    for(let j=-2;j<=2;j++)k.box(j%2?0x695a4c:0x7d6856,j*.261,.775,0,.008,.003,.941,.238+j*.051)
  }
  const chairOffset=short?.624:.762
  const hue=p==='lemon'?0x92832e:marble?(i+(s>0?1:0))%2?0x245654:0xbc5c2f:rev?0xd4a477:p==='club'?0x6a3820:0x2d594d
  const host=i===1&&s===1&&room.waiting.length<2
  for(const side of both){
    for(const v of broad?[-.353,.353]:[0]){
      const busy=host&&v<=0
      place(room,x+v,z+side*chairOffset,side,i,hue,busy,chairOffset)
      if(!short||p==='lemon'){
        if(!short)plate(k,v,side*.262,side,i===0?'empty':marble?'steak':rev?'rye':'pasta')
        if(!busy)drink(k,v+side*.249,side*.183,p)
      }else{
        k.rod(0xccb790,.209*side,.786,.169*side,.135,.014,.135)
        if(!busy)drink(k,.209*side,.169*side,p)
      }
    }
  }
  if(short&&p==='club'){
    k.box(oak,0,.813,0,.234,.081,.217)
    k.box(0x3f261c,0,.853,0,.208,.023,.196)
    for(let j=-2;j<=2;j++){
      k.rod(0x906245,.039*j,.868,0,.033,.154,.033,0,0,pi/2)
      k.rod(gold,.039*j,.868,.04,.034,.017,.034,0,0,pi/2)
    }
  }else{
    k.rod(gold,0,.861,0,.096,.167,.096)
    for(const j of [-1,0,1]){
      k.rod(0x54713a,.026*j,.979,0,.011,.216,.011,0,-.331*j)
      k.ball(short?lemon:j===0?0xffead1:0xd99163,.057*j,1.069-.027*Math.abs(j),0,.087,.077,.089)
    }
  }
  k.block(0,0,w+.024,2*chairOffset+.756)
  if(rev||short||marble)pendant(k,0,room.height,0,rev?'crystal':p==='lemon'?'cane':'brass',room.height-2.263)
}
// Slender two-seat tables face the central aisle. Their smaller footprint
// permits an unbroken route from the door to the host.
export function bistro(room,x,z,menu){
  const k=display(room,x,z),dark=room.profile.code==='rubiton-grill'
  k.rod(ink,0,.043,0,.631,.074,.631)
  k.rod(dark?gold:ink,0,.529,0,.089,.974,.089)
  k.rod(gold,0,1.008,0,.738,.048,.738)
  k.rod(dark?ink:0xe9c995,0,1.037,0,.753,.032,.753)
  for(const s of both){
    const v=s*.553
    k.rod(ink,0,.043,v,.316,.065,.316)
    k.rod(gold,0,.36,v,.062,.61,.062)
    k.rod(ink,0,.675,v,.164,.045,.164)
    k.rod(dark?0x32564a:0xb98d5d,0,.732,v,.389,.128,.401)
    k.rod(0x75654e,0,.245,v-.097*s,.026,.339,.026,0,pi/2)
  }
  k.block(0,0,.756,1.514)
  k.box(walnut,0,1.074,0,.24,.036,.122)
  k.box(0xdac6a0,0,1.207,0,.217,.254,.028)
  k.label('daily'+menu,99,128,(c,w,h)=>{
    c.fillStyle=dark?'#3b2b24':'#144338';c.fillRect(0,0,w,h)
    c.strokeStyle='#ebbc7b';c.strokeRect(4,4,w-8,h-8)
    c.fillStyle='#edcb96';c.textAlign='center'
    c.font='bold 17px Georgia';c.fillText('Меню',w/2,26)
    c.font='15px Arial'
    const list=dark?['Бифштекс','Картофель','Брусника']:['Равиоли','Базилик','Моцарелла']
    list.forEach((v,i)=>c.fillText(v,w/2,53+i*22,w-15))
  },0,1.208,.016,.208,.246)
  for(const s of both){
    const u=s*.203,v=.083*s
    k.rod(ivory,u,1.069,v,.153,.022,.153)
    k.rod(dark?0x957953:ivory,u,1.131,v,.098,.116,.098)
    k.rod(walnut,u,1.192,v,.083,.01,.083)
    k.box(dark?0x957953:ivory,u+s*.049,1.124,v,.049,.043,.039)
  }
}
