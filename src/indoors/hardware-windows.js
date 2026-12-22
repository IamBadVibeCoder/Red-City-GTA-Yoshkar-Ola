import {display} from './retail-fixtures.js'
import {black,steel,plant,ivory,brass,oak} from './food-display.js'
import {plaque,files,monitor,seat,cabinet,rest,ticket} from './hardware-desk.js'

const white=0xefece7,blue=0x202e87,slate=0x3f454b,cream=0xe0d5c3,ink=0x252327
const wall=Math.PI/2
const wood=[0x422616,0x522922,0x8e552c,0x804d31,0xc99054,0xbd966c,0xf5ebca,0xd7d3be,0x786656,0x2a2c2d]
const doorColors=[0x562b23,0xd7ae7a,0x844120,0xe4d6c6,0x57221d,0x333735,0x243b30,0x4e5e68]

export function doorModel(f,index,color=doorColors[index%8],label=true){
  const window=index%3
  f.box(ink,0,.108,.13,1.296,.116,.341)
  f.box(color,0,1.274,.101,1.168,2.284,.131)
  for(const s of [-1,1]){
    f.box(color,s*.536,1.278,.189,.111,2.281,.073)
    f.box(ink,s*.464,1.251,.211,.009,2.19,.017)
  }
  f.box(color,0,2.366,.197,1.144,.122,.061)
  f.box(color,0,1.201,.207,.925,2.138,.052)
  if(window===1){
    for(let i=0;i<5;i++){
      const y=.415+i*.403
      f.box(0x261d1e,.014,y,.237,.179,.339,.022)
      f.box(i%2?0xa9aea2:0xb8b2a1,.014,y,.251,.161,.323,.012)
    }
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const y=.549+i*.67
      f.box(ink,s*.275,y,.244,.193,.544,.019)
      f.box(color,s*.275,y,.261,.182,.519,.028)
    }
  }else if(window===2){
    f.box(0x191c1f,.099,1.222,.239,.524,1.876,.022)
    f.box(color,.099,1.222,.256,.511,1.854,.027)
    for(let i=0;i<4;i++){
      const y=.525+i*.481
      f.box(steel,-.303,y,.242,.139,.419,.01)
      for(let j=0;j<10;j++)f.box(0x798486,-.303,y+(j-4.5)*.043,.252,.132,.007,.014)
    }
  }else for(let i=0;i<7;i++){
    const y=.339+i*.278
    f.box(ink,0,y,.248,.801,.018,.021)
    if(i===2||i===4)f.box(0x9ca5a5,0,y,.254,.799,.009,.021)
  }
  const edge=index===2?.41:-.403
  f.rod(brass,edge,1.261,.267,.086,.051,.086,0,0,wall)
  f.box(brass,edge-Math.sign(edge)*.067,1.264,.322,.181,.032,.031)
  if(label){
    f.box(white,.291,1.834,.299,.202,.093,.017)
    ticket(f,.291,1.834,.31,index,true)
  }
  f.block(0,.176,1.28,.383)
}

export function sampleRack(f){
  for(const s of [-1,1]){
    f.box(slate,s*.467,.96,.175,.038,1.873,.042)
    f.box(steel,s*.467,.048,.215,.062,.051,.438)
  }
  f.box(white,0,1.804,.173,1.087,.176,.052)
  plaque(f,0,1.801,.217,1.069,.177,'ОБРАЗЦЫ',0x375273)
  for(let i=0;i<10;i++){
    const h=.327+i*.141
    f.box(wood[i],0,h,.257,.984,.089,.129)
    f.box(white,0,h-.039,.314,.974,.008,.021)
    f.box(0xdac896,.297,h,.326,.292,.033,.011)
  }
  f.block(0,.22,1.084,.438)
}

function blinds(f,w=1.331,pale=false){
  const color=pale?white:0x555859
  f.box(0x8f9ea9,0,1.419,.094,w,2.771,.061)
  for(let i=0;i<39;i++)f.box(i%2?0xa49b93:0xb1aaa5,0,.248+i*.053,.145,w-.078,.041,.039,0,0,.322)
  for(const s of [-1,1]){
    f.box(color,(w/2-.022)*s,1.416,.171,.049,2.732,.064)
    f.box(white,s*(w/2-.207),1.187,.187,.009,1.991,.011)
  }
  for(const y of [.133,2.366,2.768])f.box(color,0,y,.174,w,.068,.068)
  f.box(color,w/2-.139,1.268,.228,.043,.461,.055)
  f.block(0,.121,w,.252)
}
function pedestal(f,color=white){
  f.box(color,0,.566,.242,.429,1.098,.464)
  f.box(ink,0,.856,.444,.338,.331,.121)
  f.box(steel,0,.743,.526,.301,.033,.113)
  f.box(steel,0,1.104,.244,.447,.036,.467)
  for(const s of [-1,1]){
    f.box(s>0?0xc63828:0x2e4960,s*.081,.994,.507,.064,.043,.061)
    f.rod(black,s*.081,.966,.516,.032,.064,.036)
  }
  f.block(0,.244,.468,.517)
}
function raisedWaves(f,width){
  f.label('office-wave',492,296,(c,W,H)=>{
    c.fillStyle='#eeeae2';c.fillRect(0,0,W,H)
    for(let i=-1;i<34;i++){
      for(let j=0;j<2;j++){
        c.beginPath()
        for(let x=0;x<=W;x+=3){
          const y=i*9+j*2+Math.sin((x+i*4)/19)*3+Math.sin(x/34+i*.19)*1.61
          if(!x)c.moveTo(x,y)
          else c.lineTo(x,y)
        }
        c.strokeStyle=j?'#d1cebf':'#fafdf6';c.lineWidth=1.8;c.stroke()
      }
    }
  },0,1.58,.017,width,3.126)
}
function wallBricks(f,span,h){
  f.label('office-white',426,252,(c,W,H)=>{
    c.fillStyle='#c9c9c4';c.fillRect(0,0,W,H)
    for(let i=0;i<24;i++)for(let j=-1;j<12;j++){
      c.fillStyle=(j+i)%2?'#f7f5ef':'#f0efea'
      c.fillRect(j*39+i%2*19,i*11,38,10)
    }
  },0,h*.5,.014,span,h)
}
function cage(k,x,h,z){
  const y=h-.568
  k.rod(black,x,h-.273,z,.013,.563,.013)
  k.rod(black,x,y-.051,z,.049,.12,.052)
  k.rod(0xffefd7,x,y-.193,z,.131,.171,.131,0,0,0,false)
  for(let i=0;i<7;i++){
    const a=2*Math.PI*i/7
    const sx=Math.sin(a),sz=Math.cos(a)
    k.box(black,x+sx*.121,y-.173,z+sz*.121,.011,.351,.012,a,0,-.469)
    k.box(black,x+sx*.206,y-.315,z+sz*.206,.213,.013,.012,a)
    k.box(black,x+sx*.149,y-.391,z+sz*.149,.012,.191,.013,a,0,.623)
    k.box(black,x+sx*.101,y-.469,z+sz*.101,.109,.013,.013,a)
  }
}
function staircase(room){
  // A return stair is visible beyond the sample rack. Only the public
  // landing belongs to this shop. The upper passage stays outside play.
  const {depth:d,width:w}=room
  const back=-d/2
  const f=display(room,w/2-1.153,back)
  for(let i=0;i<7;i++){
    const v=3.641-i*.299,y=.176*(i+1)
    f.box(0xb9a78b,0,y*.5,v,1.978,y,.307)
    f.box(0xdbccba,0,y,v,1.982,.023,.312)
    if(i%2===0)f.box(black,-.924,y+.479,v,.037,.963,.034)
  }
  f.box(0xb5a691,0,.627,.957,1.974,1.254,1.624)
  for(const y of [.393,.671,1.031])f.box(black,-.923,.706+y,2.729,.028,.032,2.347,0,0,.534)
  for(let i=0;i<7;i++){
    const u=-.816-i*.234,y=1.281+i*.226
    f.box(white,u,y*.5,.687,.237,y,1.176)
    f.box(cream,u,y,.684,.245,.039,1.207)
    if(i%2===0)f.box(black,u,y+.463,1.142,.022,.939,.031)
  }
  for(const y of [.332,.627,.912])f.box(black,-1.518,1.961+y,1.142,2.235,.027,.039,0,-.768)
  for(let i=1;i<=5;i++){
    const u=-2.22-i*.234,y=2.637+i*.226
    f.box(white,u,y-.157,.684,.242,.313,1.209)
    f.box(cream,u,y,.684,.245,.031,1.207)
    if(i<=2)f.box(black,u,y+.425,1.142,.022,.864,.031)
  }
  for(const y of [.336,.63,.914])f.box(black,-2.743,3.126+y,1.142,1.59,.027,.039,0,-.766)
  f.block(0,1.937,2.02,3.853)
  f.block(-1.51,.723,1.832,1.339)
}
function counterOffice(room){
  const {width:w,depth:d,height:h,zCounter:z,profile:p,kit:k}=room
  const p11=p.code==='p11',k34=p.code==='k34',p5=p.code==='p5'
  const color=k34?0x243b8a:p11?0x444550:p.accent
  const cap=p11?oak:p5?cream:white
  const far=display(room,0,-d/2)
  const length=p11||k34?5.287:2.527
  const x=p11?-.967:0
  if(k34)raisedWaves(far,w)
  else wallBricks(far,w,h)
  if(!p5){
    const shift=p11?-1.585:0
    const title=p11||k34?'КОМПАНИЯ БАМ':room.scene.name.toLocaleUpperCase('ru')
    plaque(far,shift,p11?2.54:2.468,.197,p11?2.397:3.573,.407,title,blue)
    if(!p11){
      cabinet(display(room,0,-d/2+.028),3.621)
      files(far,1.144,.939,.163)
      far.box(black,-1.136,1.088,.177,.567,.285,.255)
      far.box(white,-1.131,1.216,.201,.477,.047,.245)
    }
  }
  const f=display(room,x,z)
  f.box(white,0,.474,0,length,.941,.739)
  f.box(cap,0,.984,0,length+.094,.066,.813)
  f.block(0,0,length+.102,.871)
  const sides=p11?[-1,1]:k34?[-1,1]:[1]
  for(const s of sides){
    const u=p11?s<0?-1.764:2.078:k34?1.882*s:.777
    monitor(f,u,1.019,.067,k34?0xe1e2ca:ink)
    if(!p5)seat(room,x+u,z+.935,Math.PI,color,k34?steel:ink,k34)
    if(p11){
      for(const a of [-1,1])f.box(black,u,.49,.375,1.667,.033,.023,0,.502*a)
      cage(k,x+u,h,z)
    }
  }
  for(const s of [-1,1])f.box(p11?black:steel,s*(length*.5-.051),.472,.383,.059,.937,.061)
  if(k34){
    monitor(f,0,1.016,.134,0xe1e2ca)
    for(const s of [-1,1])seat(room,1.107*s,z+.985,Math.PI,color,steel,true)
  }
  const u=p11?-1.764:k34?-1.882:null
  if(u!==null)room.waiting=[{x:x+u,z:z+.928,variant:k34?4:27,seated:.477,yaw:0,phase:2.27,speed:0}]
}
export function windows(room){
  const {profile:p,width:w,depth:d,kit:k}=room
  const p11=p.code==='p11',p5=p.code==='p5',k34=p.code==='k34'
  if(p11)staircase(room)
  counterOffice(room)
  if(p11){
    rest(room,1,w/2-.494,1.569,0xe8dfce,24)
    pedestal(display(room,w/2,-.435,-wall),black)
    sampleRack(display(room,-w/2,1.247,wall))
    const f=display(room,-w/2,-.64,wall)
    blinds(f,2.348,true)
  }else if(p5){
    const z=-d/2
    for(const s of [-1,1])doorModel(display(room,.855*s,z),s<0?2:1,s<0?0x7d2221:0x20332e,false)
    const x=-w/2
    for(let i=0;i<4;i++)blinds(display(room,x,z+.977+i*1.334,wall),1.341)
    const f=display(room,w/2,-.18,-wall)
    sampleRack(f)
    pedestal(display(room,w/2,1.126,-wall))
    const rack=display(room,2.164,z)
    for(const s of [-1,1])rack.box(steel,s*.257,1.174,.178,.017,2.104,.018)
    rack.box(steel,0,.085,.189,.614,.039,.434)
    for(let i=0;i<4;i++){
      const y=.481+i*.416
      rack.box(steel,0,y,.216,.608,.046,.193)
      rack.box(i%2?white:blue,0,y+.151,.239,.227,.268,.044,0,0,-.219)
    }
    rack.block(0,.199,.621,.471)
    plant(k,-1.739,.021,z+.683,.986)
    room.block(-1.739,z+.683,.459,.494)
  }else{
    blinds(display(room,-w/2,-1.26,wall),2.373,k34)
    sampleRack(display(room,w/2,-.816,-wall))
    pedestal(display(room,w/2,.726,-wall))
    if(!k34){
      blinds(display(room,w/2,2.215,-wall),1.797,true)
      sampleRack(display(room,-w/2,.667,wall))
    }
    plant(k,w/2-.558,.019,-d/2+.573,1.191,true)
    room.block(w/2-.558,-d/2+.573,.513,.494)
  }
}
