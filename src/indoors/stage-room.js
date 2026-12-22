import {cinemaHall,cinemaSpeakers} from './cinema71.js'
import {palaceAudience,palacePanels} from './palace52.js'
import {desk,display} from './retail-fixtures.js'
import {sign} from './finish.js'
import {text} from './press.js'
import {project} from './stage-projection.js'

const pi=Math.PI,sides=[-1,1]
const ebony=0x1b171e,gold=0xd4a15b,bronze=0x996038,warm=0xffdb9c,
  cream=0xf5dfb2,cocoa=0x724537,wood=0x885738,crimson=0x87283a

// Preserve the longitudinal aisle from the double doors to the cashier.
// The stage opens to the west in room coordinates. The two nearest
// seats at row 3 remain in the camera's blind sector.
function audience(room,film){
  const {width:w,depth:d,profile:p,kit:k}=room
  const rows=p.arc?8:w>19?5:3
  const cols=p.code==='cinemaEL'?5:Math.min(7,Math.floor((d-7.22)/1.62))
  const stride=film?.824:.722,step=film?1.26:1.074
  const shell=film?ebony:p.code==='youth'?0xbf8054:wood
  const deep=film?.742:.628
  room.waiting=[]
  const people=[[2,0,-1,24],[0,1,1,19],[2,1,-1,25],[1,0,1,4]]
  let seat
  for(let j=0;j<rows;j++){
    const elevation=(film?.174:.077)*j+.051
    for(const s of sides){
      const x=-1.935-step*j,length=cols*stride
      const centre=s*(.841+length/2)
      const bank=display(room,x,centre,pi*.5)
      bank.box(film?0x33232e:0x642830,0,elevation/2,0,length+.058,elevation,step)
      bank.block(0,0,length+.051,step)
      bank.lamp(warm,0,elevation-.022,step*.5+.002,length-.082,.022,.019)
      bank.box(ebony,s*length*.5,elevation+.232,0,.062,.214,deep-.11)
      bank.box(shell,s*length*.5,elevation+.616,.022,.073,.065,deep)
      for(let i=0;i<cols;i++){
        const z=s*(.841+stride*(i+.5))
        const b=display(room,x,z,pi*.5),y=elevation
        const paint=p.code==='cinemaEL'&&((!j&&s<0)||(j>0&&i>=3&&s>0))?0x254599:p.seat
        b.box(ebony,0,y+.224,0,.475,.394,.43)
        b.box(shell,0,y+.731,-deep*.439,stride-.087,film?1.156:.882,.091,0,0,-.082)
        b.box(paint,0,y+.403,.044,stride-.124,.149,deep-.057)
        b.box(paint,0,y+.816,-deep*.349,stride-.123,film?.95:.737,.165,0,0,-.117)
        b.rod(paint,0,y+(film?1.247:1.166),-deep*.417,.216,stride-.143,.196,0,pi/2)
        b.box(ebony,-s*stride*.5,y+.322,0,.067,.484,deep-.11)
        b.box(shell,-s*stride*.5,y+.619,.023,.076,.076,deep-.018)
        if(film)b.rod(0x44404a,-s*stride*.5,y+.654,.223,.083,.01,.084)
        const pose={x:x+.037,z,ground:y,yaw:pi/2,seated:.477}
        if(j===2&&!i&&s>0)seat=pose
        const occupied=people.find(([r,c,t])=>r===j&&i===c&&s===t)
        if(occupied)room.waiting.push({...pose,speed:0,variant:occupied[3],phase:j*2.554+i*.306,cheer:true})
      }
    }
  }
  return seat
}

function pipedOrgan(f,s,span,top){
  f.box(0x533833,span,top*.487,.539,1.917,top*.892,.764)
  f.box(gold,span,1.502,.983,1.971,.14,.198)
  for(let i=-5;i<=5;i++){
    const h=top*(.673-.052*Math.abs(i))-.246
    const u=span+s*.16*i,y=1.585+h/2
    f.rod(i%3?0xb7b8b4:0xd9c899,u,y,1.02,.148,h,.148)
    f.box(ebony,u,y-h*.314,1.098,.088,.039,.037)
    f.rod(gold,u,y-h*.298,1.027,.162,.061,.161)
  }
  for(const a of sides){
    f.rod(gold,span+a*.992,top*.456,.952,.094,top*.847,.095)
    f.box(cream,span+a*.916,.882,.966,.123,.93,.12)
  }
}

function stageFrame(room,opening,film){
  const {kit:k,profile:p,depth:d,height:h,width:W}=room
  const {width:w,base:y,wall}=opening
  const f=display(room,wall,0,-pi/2)
  const span=w*.5,top=y+(p.stageHeight??w*(film?.498:.485))
  const side=Math.min(1.346,(d-w)*.426)
  const left=span+side
  const depth=p.stageDepth??(film?.452:Math.max(1.804,w*.303))
  f.box(film?0x0c0d12:0x211c22,0,h*.5,-.137,d-.02,h,.272)
  f.box(film?0x211b26:cocoa,0,y*.5,depth*.5,left*2,y,depth)
  f.box(film?ebony:wood,0,y-.036,depth*.5,left*2+.191,.081,depth+.045)
  f.box(film?p.accent:gold,0,y-.126,depth+.008,left*2,.056,.055)
  f.block(0,depth/2,left*2+.193,depth+.037)
  if(film){
    f.box(ebony,0,top+.121,.058,w+.236,.246,.143)
    if(p.code==='cinemaEL')return cinemaSpeakers(f,opening)
    for(const s of sides)for(let j=0;j<3;j++){
      const u=s*(span+side*.756),ay=h*.506+j*.726-.726
      f.box(0x12141d,u,ay,.257,.746,.739,.425)
      f.rod(0x373444,u,ay,.501,.523,.104,.524,0,0,pi/2)
      f.rod(ebony,u,ay,.559,.329,.046,.33,0,0,pi/2)
    }
    return
  }
  if(p.code==='znamen'){
    // Blue dance floor and lacquered parquet on the front of the stage.
    f.box(0x4470a4,0,y+.004,depth*.5,w+.253,.024,depth)
    for(let i=0;i<36;i++)for(let j=0;j<3;j++)
      f.box((i+j)%2?0xb47c49:0xbf8752,(i-17.5)*left/18,.134+.254*j,depth+.019,left/18-.006,.242,.043)
  }
  // Real stage wings hide the puppets when they enter from behind the red
  // columns. The opening is also visible from the side in free exploration.
  const curtain=p.code==='youth'?0xaeafbe:p.code==='shketan'?0x812532:p.code==='opera'?0xad4130:p.accent
  const lining=p.code==='rusarmy'?0xd8bedf:p.code==='lenin'?cream:curtain
  const modern=p.code==='concert'||p.code==='youth'
  f.box(curtain,0,(top+h)/2,depth*.816,w+side*2,h-top+.067,.134)
  f.box(gold,0,top+.171,depth*.848,w+side*2,.067,.092)
  const fringe=p.arc?48:31
  for(let i=0;i<fringe;i++){
    const u=((i+.5)/fringe-.5)*w
    const scale=.5+.5*Math.sin(i/fringe*pi*(p.arc?6:4))
    const offset=.193*scale
    f.rod(curtain,u,(top+h)*.5-offset*.5,depth*.818,w/fringe*1.182,h-top+offset,.154)
    if(!modern)f.rod(gold,u,top-offset+.05,depth*.845,w/fringe*1.151,.076,.173)
  }
  for(const s of sides){
    const x=s*(span+.496*side)
    f.box(ebony,x,top*.5,depth*.921,side,top,.131)
    f.box(ebony,s*(span+.086),top*.5,depth*.47,.147,top,depth*.96)
    f.box(lining,x,(top+y)*.5,depth*.921,side+.136,top-y,.163)
    for(let i=0;i<9;i++){
      const a=s*(span+i*side*.125)
      const r=i===1||i===7?gold:i>3?curtain:lining
      f.rod(r,a,(top+y)*.5,depth*.922,side*.174,top-y+.177,.223)
    }
    if(!modern)f.box(gold,x,top*.56,depth*.935,side+.213,.115,.264)
    if(p.code==='opera')pipedOrgan(f,s,s*(left+1.027),h*.856)
    else if(p.arc){
      for(const d of [0,.297]){
        const u=s*(left+.416+d)
        f.rod(cream,u,h*.5,.378,.42,h,.426)
        for(const y of [.29,h-.484])f.rod(gold,u,y,.381,.541,.313,.541)
      }
    }else{
      const px=s*(left+.562)
      f.box(ebony,px,top*.56,.557,.736,1.756,.406)
      for(const i of [-1,0,1])f.rod(0x363139,px,top*.56+.554*i,.792,.417,.093,.423,0,0,pi*.5)
    }
    if(d*.5-left>1.3){
      const risers=5
      for(let i=0;i<risers;i++){
        const h=(i+1)*y/risers
        f.box(wood,s*(left+.504),h/2,depth-.326*i,1.003,h,.324)
      }
      f.block(s*(left+.503),depth-.611,1.005,1.758)
    }
  }
  // Facing the stage, the proscenium shades are behind the puppets.
  const col=p.code==='concert'?0x969fff:p.code==='rusarmy'?0xffcaf7:warm
  k.box(ebony,wall-depth-.633,top+.48,0,.089,.148,w+.636)
  for(let i=-3;i<=3;i++){
    const z=i*w*.147
    k.rod(ebony,wall-depth-.669,top+.244,z,.248,.42,.248,0,0,.495)
    // The palace has a dedicated chair batch. Its seven recessed emitters
    // share the unlit box batch with the overhead lighting grid.
    if(p.code==='lenin')k.box(col,wall-depth-.687,top+.042,z-.111,.165,.032,.165,0,0,.495,false)
    else k.rod(col,wall-depth-.569,top+.066,z,.221,.042,.221,0,0,.495,false)
  }
}
function upperRing(room){
  const {kit:k,width:w,depth:d,height:h}=room
  const rad=w*.413,b=d*.452,azimuth=pi*.62
  const step=2*azimuth/24
  // A decorative horseshoe behind the stalls, inaccessible from the stalls.
  for(let j=0;j<2;j++){
    const y=h*(.376+.262*j)
    for(let i=0;i<24;i++){
      const a=-azimuth+step*(i+.5)
      const g=display(room,-rad*Math.cos(a),b*Math.sin(a),pi/2+a)
      const length=rad*step*1.016
      g.box(cream,0,y-.308,-1.595,length*1.27,.254,2.067)
      g.box(cream,0,y,.044,length,.806,1.495)
      g.box(crimson,0,y+.397,.743,length,.128,.296)
      g.box(gold,0,y-.352,.801,length,.118,.123)
      g.box(0xd7b88c,0,y,.796,length-.135,.515,.045)
      g.box(cream,0,y,.834,length-.244,.406,.046)
      g.box(gold,0,y,.861,.216,.216,.04,0,pi/4)
      if(i%4===0){
        g.rod(cream,0,h*.5,-.232,.244,h,.244)
        if(!j)g.block(0,-.232,.389,.39)
      }
      if(i%3!==0){
        g.box(crimson,0,y+.629,-.371,length*.657,.654,.171)
        g.box(0x63282e,0,y+.329,-.29,length*.703,.106,.54)
      }
      if(i%2){
        g.box(bronze,0,y+1.66,-.771,.061,1.513,.091)
        g.rod(warm,0,y+1.815,-.56,.235,.441,.235,0,0,0,false)
      }
    }
  }
  k.rod(cream,-1,h-.078,0,5.531,.141,5.531)
  k.rod(gold,-1,h-.149,0,4.637,.159,4.637)
  k.rod(0xe8c993,-1,h-.234,0,4.252,.146,4.252)
  k.rod(bronze,-1,h-.628,0,.142,1.33,.142)
  for(let j=0;j<3;j++){
    const r=1.745-j*.513
    const cy=h-1.159-.474*j
    k.rod(gold,-1,cy,0,2*r,.133,2*r)
    const n=28-j*7
    for(let i=0;i<n;i++){
      const angle=i*2*pi/n,x=-1+Math.cos(angle)*r,z=Math.sin(angle)*r
      k.rod(warm,x,cy-.166,z,.103,.376,.103,0,0,0,false)
      k.ball(i%2?0xd4e7e6:cream,x,cy-.396,z,.14,.324,.14)
    }
  }
}

function acoustics(room,film){
  const {width:w,depth:d,height:h,profile:p,kit:k}=room
  if(p.arc){
    upperRing(room)
    for(const s of sides)for(let i=0;i<8;i++){
      const u=(i-3.5)*w/8
      k.box(gold,u,1.671,s*(d/2-.06),w/8-.242,2.875,.079)
      k.box(p.color,u,1.67,s*(d/2-.116),w/8-.357,2.748,.061)
      k.box(cream,u,1.666,s*(d/2-.153),.39,.39,.06,0,pi/4)
    }
  }else{
    const b=film?7:5
    for(const s of sides)for(let j=0;j<b;j++){
      const u=(j-(b-1)/2)*w/b,z=s*(d*.5-.07)
      if(film){
        for(let i=0;i<3;i++)k.box(i===2?0x2a2630:p.accent,u,h*(.5+i)/3,z,w/b-.047,h/3-.055,.119)
        k.box(ebony,u,3.8,z-s*.181,.43,.715,.336)
      }
      k.lamp(film?0xe4b49f:warm,u,h-.121,s*d*.311,film?.343:w/(b+3),.084,film?.289:.124)
      k.box(p.accent,u,2.83,z-s*.068,.251,1.281,.119)
      k.lamp(film?0x9c9bff:warm,u,2.83,z-s*.139,.069,1.181,.041)
    }
    const rear=display(room,-w/2,0,pi*.5)
    for(let i=0;i<12;i++){
      const u=(i-5.5)*d/12
      rear.box(i%2?film?0x302a31:p.accent:p.color,u,h/2,.073,d/12-.058,h,.135)
      if(i%3===0)rear.lamp(warm,u,h*.373,.214,.105,1.011,.036)
    }
  }
}

function ticketWindow(room,film,title){
  const {kit:k,zCounter:z,profile:p,width:w,depth:d}=room
  desk(room,film?ebony:p.accent,gold,2.757)
  sign(room,0,.481,z+.387,1.993,.436,0,p.accent,'БИЛЕТЫ','Сеанс • 36 секунд')
  k.box(p.accent,0,2.889,-d*.5+.231,4.099,.896,.273)
  sign(room,0,2.889,-d*.5+.371,3.871,.74,0,film?ebony:p.accent,title,'Начало по звонку')
  const s=display(room,-3.126,-d*.5+.173)
  const n=film?5:12
  s.box(film?ebony:cocoa,0,.497,.451,2.871,1,.731)
  s.box(bronze,0,.99,.451,2.956,.081,.896)
  s.block(0,.451,2.931,.848)
  if(film){
    s.box(ebony,0,1.44,.326,2.641,.843,.583)
    for(let i=0;i<n;i++){
      const u=(i-2)*.49
      s.box(p.accent,u,1.49,.62,.476,.743,.048)
      s.lamp(cream,u,1.49,.678,.384,.08,.063)
      for(let j=0;j<3;j++){
        s.rod(j===1?crimson:cream,u+(j-1)*.139,1.232,.721,.119,.24,.122)
        s.rod(gold,u+(j-1)*.139,1.36,.721,.119,.024,.122)
      }
    }
  }else{
    s.rod(gold,0,2.254,.249,.043,2.648,.043,0,pi/2)
    for(let i=0;i<n;i++){
      const u=(i-5.5)*.212
      const color=[0x302332,0x353b55,0x79523d,0x324140][i%4]
      s.box(ebony,u,2.17,.251,.02,.169,.02)
      s.rod(color,u,1.588,.286,.203,1.014,.413)
      s.rod(color,u,1.716,.445,.106,.758,.119,0,0,-.093)
    }
    s.box(p.accent,0,2.557,.324,2.813,.371,.181)
    sign(room,-3.126,2.557,-d*.5+.6,2.78,.347,0,p.accent,'ГАРДЕРОБ')
  }
  if(w>16.5){
    const u=3.203
    k.box(ebony,u,1.218,-d/2+.299,1.922,2.392,.245)
    const poster=display(room,u,-d/2+.445)
    poster.label('bill',248,298,(g,W,H)=>{
      g.fillStyle=film?'#162847':'#76213c';g.fillRect(0,0,W,H)
      g.strokeStyle='#c58846';g.lineWidth=2;g.strokeRect(8,8,W-16,H-16)
      text(g,film?'К И Н О':'А Ф И Ш А',W/2,36,W-43,'bold 17px sans-serif','#ffd783')
      if(film){
        for(const s of sides){
          const x=W/2+s*42
          g.fillStyle='#ffae48'
          g.beginPath();g.moveTo(x,72);g.lineTo(x-25,126);g.lineTo(x+25,126);g.fill()
        }
        g.fillStyle='#ffae48'
        g.beginPath();g.ellipse(W/2,132,69,46,0,0,pi*2);g.fill()
        g.fillStyle='#4a2521'
        for(const x of [90,157]){g.beginPath();g.arc(x,132,11,0,pi*2);g.fill()}
        g.fillStyle='#db563e'
        g.fillRect(33,162,183,25)
      }else{
        g.lineWidth=7;g.strokeStyle='#ea9a3e'
        g.beginPath();g.arc(109,166,15,0,pi);g.lineTo(124,67);g.stroke()
        g.fillStyle='#faac3a';g.beginPath();g.arc(124,143,72,pi,2*pi);g.fill()
        for(let i=0;i<4;i++){g.beginPath();g.arc(i*36+70,143,18,0,pi);g.fill()}
      }
      text(g,title,W/2,219,W-33,'bold 24px Georgia')
      text(g,film?'короткометражный фильм':'кукольная миниатюра',W/2,254,W-36,'16px sans-serif','#ffd783')
    },0,1.259,0,1.686,2.046,false)
  }
  room.hosts=[{x:1.293,z:z+1.688,job:'presenter',variant:17,yaw:-2.012,speed:0}]
}

function displayCase(room,film){
  const {kit:k,profile:p,width:w,depth:d}=room
  const f=display(room,w>17?3.846:2.923,d/2,pi)
  const frame=film?ebony:bronze
  f.box(frame,0,.393,.493,2.761,.786,.753)
  f.box(p.accent,0,1.531,.141,2.762,1.442,.148)
  f.box(gold,0,.81,.493,2.803,.074,.783)
  for(const s of sides){
    for(const t of [.283,.759])f.rod(frame,s*1.321,1.44,t,.063,1.641,.063)
  }
  f.box(frame,0,2.244,.493,2.819,.146,.792)
  f.lamp(warm,0,2.151,.623,2.591,.037,.179)
  f.block(0,.448,2.846,.907)
  if(film){
    // Two reels, spindle and lens, behind the rail by the entrance.
    f.box(ebony,0,1.143,.506,1.097,.443,.381)
    for(const s of sides){
      f.rod(bronze,s*.399,1.658,.506,.681,.166,.681,0,0,pi/2)
      for(let j=0;j<5;j++){
        const a=j*2*pi/5+1.63*s
        f.rod(ebony,s*.399+Math.cos(a)*.194,1.658+.194*Math.sin(a),.602,.18,.025,.18,0,0,pi/2)
      }
      f.rod(cream,s*.399,1.658,.608,.106,.022,.111,0,0,pi/2)
    }
    f.rod(bronze,.65,1.222,.506,.201,.331,.201,0,pi/2)
    f.rod(0x4d6265,.837,1.222,.506,.253,.061,.251,0,pi/2)
  }else if(p.code==='opera'){
    for(const s of sides){
      f.rod(cocoa,s*.545,.894,.48,.729,.092,.441)
      if(s>0)for(let i=-6;i<=6;i++){
        const height=.357-.032*Math.abs(i)
        f.rod(gold,s*.545+i*.043,.923+height/2,.511,.054,height,.054)
        f.ball(cream,s*.545+i*.043,.923+height,.508,.053,.095,.073)
      }
      else for(let j=0;j<2;j++){
        const x=s*.545+(j-.5)*.198
        f.rod(0xe4bda9,x,1.15,.496,.193,.491,.16,0,.18)
        f.rod(0xb78b6e,x-.022,1.222,.54,.139,.259,.108,0,.18)
        for(const y of [-1,1])f.box(0xdfb1a1,x+y*.034,1.511,.506,.023,.383,.017,0,.354*y)
      }
    }
  }else{
    for(let i=0;i<3;i++){
      const u=(i-1)*.753
      f.rod(cream,u,1.159,.515,.343,.575,.312)
      for(const s of sides)f.rod(i%2?p.accent:0x957052,u+s*.226,1.245,.515,.13,.433,.14,0,.389*s)
      f.rod(i%2?gold:crimson,u,1.22,.526,.358,.103,.313)
      f.ball(0xf8c394,u,1.576,.514,.402,.433,.408)
      f.rod(p.accent,u,1.79,.511,.427,.166,.412)
      for(const s of sides)f.ball(ebony,u+s*.073,1.584,.705,.041,.067,.042)
    }
  }
  if(w>16){
    // Leave the central pedestrian route and the sight line to the ticket
    // window open. The post bases coincide with the blocked segment.
    const x=1.647,zc=d*.5-2.139
    for(const u of [0,1.783]){
      k.rod(frame,x+u,.501,zc,.048,.946,.048)
      k.rod(frame,x+u,.044,zc,.339,.068,.339)
      k.rod(gold,x+u,.986,zc,.114,.118,.114)
    }
    room.block(x+.8915,zc,2.129,.353)
    for(let i=0;i<12;i++){
      const t=(i+.5)/12
      k.box(p.accent,x+t*1.783,.929-.281*Math.sin(pi*t),zc,.18,.069,.061,0,-.479*Math.cos(pi*t))
    }
  }
}

export function stageRoom(room){
  const {width:w,depth:d,height:h,profile:p}=room
  const film=p.mode==='film',base=film?.806:.91
  const width=Math.min(d-5.822,p.code==='october'?10:10.593,(h-base-(film?.286:.91))*2)
  const opening={width,base,wall:w*.5-.287}
  const seat=p.code==='lenin'?palaceAudience(room):audience(room,film)
  stageFrame(room,opening,film)
  if(p.code==='lenin')palacePanels(room)
  else if(p.code!=='cinemaEL')acoustics(room,film)
  project(room,seat,opening)
  if(p.code==='cinemaEL')return cinemaHall(room)
  ticketWindow(room,film,room.screen.title)
  displayCase(room,film)
}
