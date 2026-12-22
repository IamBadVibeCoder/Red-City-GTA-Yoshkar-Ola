import {martial70} from './festival70.js'
import {display} from './retail-fixtures.js'
import {studioMirror} from './fashion-mirror.js'
import {plaque} from './hardware-desk.js'
import {css,text} from './press.js'
import {metronome} from './sport-rhythm.js'
import {segment,blue,chrome,gray,ink,pi,red,sides,tan,white} from './sport-floor.js'

const rubber=0x1e2022,kitMetal=0x666a70
function reflected(c,w,h,p){
  const high=p.mode==='dance'
  const grad=c.createLinearGradient(0,0,w,h)
  grad.addColorStop(0,'#556169');grad.addColorStop(.59,'#97a3a6');grad.addColorStop(1,'#73756f')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.fillStyle=css(p.color);c.fillRect(0,h*.26,w,h*.46)
  c.fillStyle=css(p.tiles);c.fillRect(0,h*.72,w,h*.29)
  c.fillStyle='#ced6d8'
  for(let i=0;i<5;i++){
    const u=i*w/4
    c.fillRect(u-26,h*.328,47,h*.28)
    c.fillStyle='#9ca9ad';c.fillRect(u-4,h*.328,3,h*.28)
    c.fillStyle='#c2d5da';c.fillRect(u+19,h*.328,8,h*.28)
  }
  c.fillStyle='#e1ecdd';c.fillRect(0,h*.24,w,6)
  if(high){
    c.fillStyle='#a2805f';c.fillRect(0,h*.611,w,3)
  }else{
    for(let i=0;i<10;i++){
      const x=18+43*i
      c.fillStyle='#47555d'
      c.fillRect(x-9,189,7,69);c.fillRect(x+11,189,7,65)
      c.fillRect(x-8,187,26,18);c.fillRect(x-8,253,47,9)
      c.fillStyle='#909ba4';c.fillRect(x-8,188,28,2)
      c.fillStyle='#343743';c.fillRect(x-8,232,18,3)
    }
  }
  c.fillStyle='#a0bac583';c.fillRect(0,0,w,h)
  c.fillStyle='#fff9eb26'
  c.beginPath();c.moveTo(0,h*.83);c.lineTo(w*.79,0);c.lineTo(w*.16,0);c.lineTo(0,h*.339);c.fill()
}
function mirror(room,z){
  const f=display(room,room.width/2,z,-pi/2)
  const p=room.profile,high=p.mode==='dance'
  const n=room.depth>15?3:2
  for(let i=0;i<n;i++){
    const u=(i-(n===3?1:0))*2.129
    f.box(0x4c5158,u,1.206,.034,2.127,2.34,.067)
    f.label('training-mirror',332,351,(c,w,h)=>reflected(c,w,h,p),u,1.218,.069,2.083,2.231,false)
    f.block(u,.043,2.129,.151)
    if(high){
      f.rod(tan,u,1.02,.246,.052,2.131,.052,0,pi/2)
      for(const s of sides)f.box(gray,u+s*.753,.994,.156,.036,.041,.201)
    }
  }
  studioMirror(room,room.width/2-.078,z)
}

function deck(room,x,z,hot,p){
  const f=display(room,x,z,pi/2)
  const belt=0x333333
  f.block(0,.026,.912,2.119)
  f.box(kitMetal,0,.104,0,.832,.171,2.028)
  f.box(belt,0,.17,.134,.654,.084,1.811)
  f.box(ink,0,.21,-.864,.872,.133,.411)
  for(const s of sides){
    const u=s*.383
    f.box(ink,u,.184,.131,.096,.092,1.878)
    f.box(chrome,u,.236,.118,.023,.013,1.751)
    segment(f,p.code==='inter'?red:gray,u,.223,-.492,u,1.254,-.816,.071)
    f.box(ink,u,1.241,-.58,.08,.066,.503)
    f.box(p.accent,u,1.241,-.358,.085,.071,.074)
    f.rod(ink,u,.061,.874,.103,.057,.091,0,pi/2)
  }
  f.box(ink,0,1.257,-.784,.869,.227,.162,0,0,-.268)
  f.box(ink,0,1.427,-.862,.584,.325,.094,0,0,-.268)
  f.label('tread'+Number(hot),196,102,(c,w,h)=>{
    c.fillStyle='#121722';c.fillRect(0,0,w,h)
    text(c,hot?'08.7':'00.0',62,31,104,'bold 38px monospace',0x85e89a)
    text(c,'км/ч',154,31,68,'18px Arial',white)
    for(let i=0;i<16;i++){
      c.fillStyle=i<12?'#52aab4':'#e68655'
      c.fillRect(7+11*i,57,7,hot?18+12*Math.sin(i*.461):4)
    }
  },0,1.429,-.803,.468,.268,false,-.267)
  for(let i=-1;i<2;i++)f.rod(i===0?red:i>0?0x5ca873:0xe6b442,i*.092,1.242,-.68,.083,.061,.084,0,0,1.37)
  if(hot){
    // The leg cycle is the one used on the street. Deck height is included
    // in the ankle shadow and standing pose, but not in the visitor routes.
    room.waiting.unshift({runner:true,gesture:'walk',jog:true,variant:room.seed%2?13:8,
      yaw:-pi/2,x:x+.167,z,ground:.213,speed:2.41,phase:0})
  }
}

function barbell(f,u,y,v,p){
  f.rod(0xb1b5b7,u,y,v,.034,2.044,.034,0,pi/2)
  const plates=p.code==='lob'?[0x286924,0x2353a7,0xddb72a]:p.code==='chrome'?[kitMetal,chrome,0x595c5d]:
    p.code==='inter'?[0x991a22,0x881e22,ink]:[ink,0x34373a,0x28282d]
  for(const s of sides){
    for(let j=0;j<3;j++){
      const diameter=.433-.076*j,x=u+s*(.717+j*.074)
      f.rod(plates[j],x,y,v,diameter,.069,diameter,0,pi/2)
    }
    f.rod(chrome,u+s*.932,y,v,.091,.068,.091,0,pi/2)
    f.rod(gray,u+s*.375,y,v,.042,.25,.042,0,pi/2)
  }
}

// Separate steel uprights, catch hooks, locking pins, padding and a plate set.
function pressBench(room,x,z,a,p,pad){
  const f=display(room,x,z,a)
  f.block(0,.111,2.138,2.13)
  const metal=p.code==='chrome'?chrome:p.code==='inter'?red:p.code==='halo'?ink:kitMetal
  for(const s of sides){
    const u=s*.558
    f.box(metal,u,.901,-.546,.076,1.746,.074)
    f.box(metal,u,.072,.054,.084,.093,1.583)
    f.box(metal,u,1.124,-.489,.117,.072,.169)
    f.box(metal,u,1.174,-.422,.101,.109,.045)
    for(let j=0;j<8;j++)f.rod(ink,u,.944+j*.089,-.507,.026,.011,.026,0,0,pi*.5)
    for(const t of sides)f.box(ink,u,.044,t*.733+.059,.112,.084,.126)
    f.box(ink,0,.09,s*.574,.634,.097,.083)
    f.box(kitMetal,0,.258,s*.574,.093,.373,.081)
  }
  f.box(metal,0,.103,-.544,1.236,.107,.079)
  f.box(kitMetal,0,.414,.056,.326,.065,1.435)
  f.box(pad,0,.492,-.178,.359,.116,.971)
  f.box(pad,0,.499,.565,.381,.111,.484)
  barbell(f,0,1.191,-.483,p)
}

function stack(room,x,z,p,pad){
  const f=display(room,x,z)
  f.block(0,.267,1.718,1.716)
  const color=p.code==='chrome'?chrome:p.code==='halo'?ink:0x666970
  for(const s of sides){
    const u=.662*s
    f.box(color,u,.074,.266,.104,.09,1.662)
    f.box(color,u,1.243,-.436,.101,2.384,.104)
    f.box(color,u,2.358,-.094,.088,.104,.836)
    f.rod(ink,u,2.311,.312,.115,.084,.115,0,pi/2)
    f.rod(chrome,u,1.843,.343,.023,.936,.023)
    f.box(color,u,.689,-.247,.354,1.185,.239)
    for(let j=0;j<11;j++)f.box(j%2?ink:0x36383a,u,.226+j*.081,-.116,.295,.062,.121)
    f.rod(red,u,.468,-.022,.032,.066,.034,0,0,pi/2)
    f.rod(ink,u,1.377,.342,.071,.229,.071,0,pi/2)
    f.box(color,u,1.956,-.124,.043,.115,.576,0,0,.773)
  }
  f.box(color,0,2.376,-.366,1.324,.135,.119)
  f.rod(chrome,0,2.296,.013,.043,1.344,.042,0,pi/2)
  f.box(color,0,.071,-.364,1.411,.092,.121)
  f.box(color,0,.089,.147,.089,.122,1.01)
  f.box(color,0,.263,.457,.084,.396,.089)
  f.box(pad,0,.487,.453,.394,.096,.407)
  f.box(pad,0,.934,.198,.372,.761,.096,0,0,-.082)
  f.rod(ink,0,.636,.69,.131,.529,.134,0,pi/2)
}

function rack(room,x,z,p){
  const f=display(room,x,z)
  f.block(0,.047,2.486,.796)
  const steel=p.code==='chrome'?0xb8bdc0:0x36383a
  for(const s of sides){
    f.box(gray,1.093*s,.418,0,.079,.864,.084,0,0,-.306)
    f.box(ink,1.093*s,.044,.063,.17,.089,.688)
  }
  for(const y of [.46,.811]){
    const v=y>.6?-.136:.117
    for(const s of sides)f.box(gray,0,y,v+s*.132,2.411,.066,.067)
    for(let i=0;i<8;i++){
      const u=(i-3.5)*.291,d=.119+.009*i
      f.rod(chrome,u,y+.079,v,.039,.287,.039,0,0,pi*.5)
      for(const s of sides){
        f.rod(steel,u,y+.079,v+s*.126,d,.101,d,0,0,pi*.5)
        f.rod(p.code==='chrome'?red:chrome,u,y+.079,v+s*.182,d*.39,.012,d*.39,0,0,pi*.5)
      }
    }
  }
}

function mural(room,f,w,h){
  f.label('athlete',414,229,(c,W,H)=>{
    c.fillStyle='#214264';c.fillRect(0,0,W,H)
    for(const [x,a,color] of [[11,94,'#e39727'],[128,-31,'#af503a'],[281,36,'#efa342'],[389,-31,'#d03725']]){
      c.fillStyle=color;c.beginPath();c.moveTo(x,0);c.lineTo(x+a+51,H);c.lineTo(x+a-18,H);c.fill()
    }
    c.lineCap='round'
    c.lineWidth=7;c.strokeStyle='#ffe2a5'
    for(let i=0;i<3;i++){
      const x=93+i*114
      const limb=(a,b,d,e)=>{c.beginPath();c.moveTo(x+a,b);c.lineTo(x+d,e);c.stroke()}
      limb(-12,64,5,129)
      limb(-9,83,-43,59+i*11);limb(-43,59+i*11,-29,32)
      limb(-9,83,27,73);limb(27,73,25,48+i*6)
      limb(5,129,-17,147+i*8);limb(-17,147+i*8,-41,183)
      limb(5,129,34,152);limb(34,152,45,191)
      c.fillStyle='#ffe2a5';c.beginPath();c.arc(x-15,44,13,0,2*pi);c.fill()
    }
  },0,h*.54,.105,w,h*.71)
}

export function weights(room){
  const {width:w,depth:d,profile:p,kit:k}=room
  const pad=p.code==='lob'||p.code==='lime'?blue:p.code==='inter'?red:ink
  const large=w>13.7
  const left=-w/2,right=w/2,back=-d/2
  const side=display(room,right,0,-pi/2)
  if(p.code==='martial70'){
    deck(room,left+1.153,-d*.245,true,p)
    martial70(room)
    metronome(room,.101)
    return
  }
  const rows=large?4:2
  for(let j=0;j<rows;j++){
    const z=-d*.161+(j-(rows-1)/2)*1.248
    deck(room,left+1.424,z,j===Math.floor(rows/2),p)
  }
  if(p.wood||p.code==='lob'||p.code==='mural'){
    k.box(0x3c393a,left+1.553,-.011,-d*.161,2.827,.041,rows*1.268+.164)
    k.box(0x423e3d,right-1.694,-d*.00071,-d*.288,3.239,.042,d*.372)
  }
  const pos=d*.23
  mirror(room,pos)
  metronome(room,large?-1.103:-.634)
  rack(room,right-2.192,back+.711,p)
  stack(room,right-1.434,back+2.443,p,pad)
  if(large){
    stack(room,right-3.447,back+2.486,p,pad)
    if(w>16.73)stack(room,right-5.323,back+2.489,p,pad)
    rack(room,left+2.033,back+1.123,p)
    pressBench(room,2.411,1.438,0,p,pad)
    pressBench(room,-2.523,-.091,pi,p,pad)
    if(w>16)pressBench(room,4.708,1.438,0,p,pad)
  }else{
    pressBench(room,-1.993,.333,pi,p,pad)
    pressBench(room,1.966,2.27,0,p,pad)
  }
  if(p.code==='mural'||p.code==='lob'||p.code==='danada'){
    const wall=display(room,right,back+3.038,-pi/2)
    mural(room,wall,4.954,Math.min(3.876,room.height))
  }else if(p.code==='inter'||p.code==='chrome'){
    for(const x of [left+2.611,right-2.611]){
      k.box(p.code==='chrome'?0xa2a39f:red,x,room.height/2,3.371,.296,room.height,.311)
      k.lamp(red,x,room.height-.19,0,.103,.116,d-.193)
      room.block(x,3.371,.303,.312)
    }
  }
  const span=display(room,-w/2,d*.259,pi/2)
  plaque(span,0,2.21,.223,1.631,.343,'ЗОНА ОТДЫХА',p.accent)
}
export function choreography(room){
  const {width:w,depth:d,profile:p}=room
  const rear=-d/2,high=p.code==='ballet',rhythmic=p.code==='grace'
  const f=display(room,w/2,0,-pi/2)
  mirror(room,d*.181)
  metronome(room,-1.259)
  if(p.code==='more64')return more64(room)
  const barre=display(room,-w/2,-1.725,pi/2)
  if(high||rhythmic){
    for(const y of [.742,1.083])barre.rod(tan,0,y,.362,.048,5.712,.048,0,pi/2)
    for(const i of [-1,0,1]){
      const u=i*2.479
      barre.box(gray,u,.553,.372,.042,1.094,.056)
      barre.box(gray,u,.031,.286,.138,.059,.553)
    }
    barre.block(0,.307,5.726,.452)
  }
  const rack=display(room,w/2,-d*.326,-pi/2)
  rack.block(0,.441,2.273,.762)
  for(const s of sides){
    rack.box(gray,1.097*s,.827,.423,.058,1.622,.076)
    rack.box(ink,1.097*s,.064,.412,.117,.068,.784)
  }
  for(const i of [0,1]){
    const y=.161+i*.722
    for(const s of sides)rack.box(kitMetal,0,y,.446+s*.196,2.176,.063,.071)
    for(let j=0;j<3;j++){
      const u=(j-1)*.674
      rack.ball([0x467c93,0xbd5f74,0xcf991c,0x6daa89][(i+j)%4],u,y+.281,.453,.627,.632,.644)
      rack.rod(chrome,u,y+.277,.453,.617,.022,.618)
    }
  }
  const wall=display(room,0,rear)
  for(const s of sides){
    const u=s*(w/2-1.071)
    wall.block(u,.472,.962,.673)
    wall.box(ink,u,.689,.463,.814,1.217,.568)
    wall.box(gray,u,.672,.743,.737,1.119,.043)
    for(const y of [.424,1.006]){
      wall.rod(ink,u,y,.776,.459,.048,.468,0,0,pi/2)
      wall.rod(kitMetal,u,y,.804,.362,.021,.365,0,0,pi/2)
      wall.rod(ink,u,y,.828,.13,.057,.127,0,0,pi/2)
    }
  }
  if(!high){
    for(let j=0;j<2;j++)for(const s of sides){
      const x=s*2.178,z=-.286+j*2.469
      const color=s<0?0x85546d:0x486873
      room.kit.box(color,x,.011,z,.681,.021,1.944)
      room.kit.box(white,x,.023,z+.74,.391,.004,.012)
    }
    f.lamp(0xd0789c,0,room.height-.123,.07,d-.124,.033,.055)
    for(const i of sides){
      room.kit.lamp(0x84ace3,i*w*.45,room.height-.168,0,.053,.042,d-.186)
    }
  }else{
    for(const s of sides){
      const z=rear+3.063+s*1.206
      for(let i=0;i<8;i++){
        const color=i%2?0x723247:0x924657
        f.box(color,z+s*i*.12,1.678,.073,.148,3.257,.083,.392)
      }
    }
  }
  if(rhythmic){
    for(let i=0;i<5;i++){
      const z=d/2-.548-.103*i
      for(let j=0;j<20;j++){
        const a=pi*j/10
        room.kit.box(i%2?p.accent:red,2.195+.501*Math.cos(a),.524+.501*Math.sin(a),z,.035,.177,.034,0,a)
      }
    }
    room.block(2.195,d/2-.789,1.12,.706)
  }
}

// Zapadnaya 21. A grey practice floor without mats, a continuous wooden
// barre opposite the mirrored wall and a turquoise waiting area.
function more64(room){
  const {kit:k,width:w,depth:d,height:h,zCounter:z}=room
  const rear=-d/2,grey=0x9ca6a6,sky=0x1397b0,pale=0xe6e1d7
  const wall=display(room,0,rear)
  wall.box(sky,0,1.556,.025,4.168,3.057,.039)
  wall.box(white,0,2.822,.177,4.273,.069,.327)
  for(const s of sides){
    const u=s*3.911
    wall.block(u,.187,1.459,.297)
    wall.box(pale,u,1.177,.074,1.382,2.347,.135)
    wall.box(0x224755,u,1.127,.151,1.144,2.251,.055)
    wall.box(sky,u,1.137,.191,.995,2.067,.046)
    wall.box(chrome,u+.346,1.118,.241,.184,.042,.054)
  }
  for(const s of [-1,0,1]){
    k.box(0xf1c389,s*.718,.491,z+.424,.676,.72,.034)
    for(const a of sides)k.box(tan,s*.718+a*.336,.472,z+.452,.042,.699,.038)
  }
  wall.box(white,0,3.135,.764,w,.411,1.523)
  wall.box(0xb9c2c2,0,2.935,1.461,w,.041,.087)
  for(const u of [-4.54,-2.116,2.116,4.54])wall.lamp(0xffead9,u,2.911,1.176,.192,.019,.193)
  const barre=display(room,-w*.5+.011,-.954,pi/2)
  barre.rod(tan,0,1.069,.449,.057,6.886,.059,0,pi/2)
  barre.rod(tan,0,.758,.449,.057,6.886,.059,0,pi/2)
  for(let i=0;i<5;i++){
    const u=(i-2)*1.667
    barre.box(grey,u,.526,.441,.047,1.066,.062)
    barre.box(grey,u,.038,.367,.145,.05,.611)
  }
  barre.block(0,.356,6.913,.526)
  const glass=display(room,w*.5,0,-pi/2)
  for(const dir of sides){
    const u=dir<0?d*.181+2.129:-3.493
    glass.box(0x46525c,u,1.206,.032,2.113,2.34,.067)
    glass.label('training-mirror',332,351,(c,w,h)=>reflected(c,w,h,room.profile),u,1.218,.069,2.083,2.231,false)
    glass.rod(tan,u,1.02,.246,.052,2.131,.052,0,pi/2)
    glass.block(u,.109,2.126,.297)
  }
  // Square light panels in a suspended ceiling, as seen in the main studio.
  for(let i=0;i<7;i++){
    const z=(i-3)*1.52
    k.box(0xbfc4c2,0,h-.106,z,w,.019,.028)
    for(let j=-2;j<=2;j++){
      const x=j*2.085
      k.box(grey,x,h-.115,z,.705,.032,.709)
      k.lamp(0xfffef2,x,h-.139,z,.64,.029,.641)
    }
  }
  k.box(white,w*.5-.169,2.862,-2.761,.334,.382,1.476)
  k.box(grey,w*.5-.293,2.722,-2.761,.099,.071,1.344)
}
